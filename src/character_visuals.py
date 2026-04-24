import base64
from collections import deque
import io
import math
from pathlib import Path

import pygame

PLAYER_STATES = ('idle', 'run', 'jump', 'fall', 'crouch', 'hurt')
PLAYER_FRAME_SIZE = (48, 72)


class AnimationSet:
    def __init__(self, base_path, states, frame_size, state_fps=None):
        self.base_path = Path(base_path)
        self.states = states
        self.frame_size = frame_size
        self.state_fps = state_fps or {}
        self.animations = self._load_animations()

    def _load_animations(self):
        animations = {}
        for state in self.states:
            frames = []
            index = 0

            while True:
                numbered_path = self.base_path / f'{state}_{index}.png'
                if not numbered_path.exists():
                    break
                frames.append(self._load_frame(numbered_path))
                index += 1

            if not frames:
                single_path = self.base_path / f'{state}.png'
                if single_path.exists():
                    frames.append(self._load_frame(single_path))

            if not frames:
                embedded_surface = self._load_embedded_frame(state)
                if embedded_surface is not None:
                    frames.append(embedded_surface)

            if frames:
                animations[state] = frames
        return animations

    def _load_frame(self, path):
        image = pygame.image.load(str(path)).convert_alpha()
        return prepare_sprite_surface(image, self.frame_size)

    def _load_embedded_frame(self, state):
        embedded_dir = self.base_path.parent / 'player_embedded'
        chunk_paths = sorted(embedded_dir.glob(f'{state}_*.b64'))
        if not chunk_paths:
            single_chunk = embedded_dir / f'{state}.b64'
            if single_chunk.exists():
                chunk_paths = [single_chunk]

        if not chunk_paths:
            return None

        encoded = ''.join(chunk_path.read_text() for chunk_path in chunk_paths)
        image_bytes = base64.b64decode(encoded)
        image = pygame.image.load(io.BytesIO(image_bytes), f'{state}.png').convert_alpha()
        return prepare_sprite_surface(image, self.frame_size)

    def get_frame(self, state, animation_tick):
        frames = self.animations.get(state) or self.animations.get('idle')
        if not frames:
            return None

        fps = self.state_fps.get(state, 6)
        ticks_per_frame = max(1, int(60 / max(fps, 1)))
        frame_index = (animation_tick // ticks_per_frame) % len(frames)
        return frames[frame_index]


class PlayerVisualController:
    def __init__(self):
        self.animation_set = AnimationSet(
            'assets/sprites/player',
            PLAYER_STATES,
            PLAYER_FRAME_SIZE,
            state_fps={
                'idle': 4,
                'run': 10,
                'jump': 1,
                'fall': 2,
                'crouch': 2,
                'hurt': 8,
            },
        )
        self.current_state = 'idle'
        self.animation_tick = 0
        self.state_timer = 0
        self.jump_launch_timer = 0
        self.land_squash_timer = 0
        self.hurt_timer = 0
        self.run_cycle_timer = 0

    def update(self, player):
        next_state = self._resolve_state(player)
        if next_state != self.current_state:
            self.current_state = next_state
            self.animation_tick = 0
            self.state_timer = 0
        else:
            self.animation_tick += 1
            self.state_timer += 1

        self.run_cycle_timer += 1
        self.jump_launch_timer = max(0, self.jump_launch_timer - 1)
        self.land_squash_timer = max(0, self.land_squash_timer - 1)
        self.hurt_timer = max(0, self.hurt_timer - 1)

    def draw(self, screen, player, scroll_x_offset, scroll_y_offset):
        sprite_surface = self.animation_set.get_frame(self.current_state, self.animation_tick)
        using_loaded_sprite = sprite_surface is not None
        if sprite_surface is None:
            sprite_surface = self._draw_fallback_sprite(player)
        else:
            sprite_surface = sprite_surface.copy()

        scale_x, scale_y, offset_x, offset_y = self._get_motion_transform(player, using_loaded_sprite)
        if self.hurt_timer > 0:
            sprite_surface = tint_surface(sprite_surface, (255, 130, 145), 42)

        if player.direction == 'left':
            sprite_surface = pygame.transform.flip(sprite_surface, True, False)

        target_width = max(1, int(sprite_surface.get_width() * scale_x))
        target_height = max(1, int(sprite_surface.get_height() * scale_y))
        sprite_surface = pygame.transform.smoothscale(sprite_surface, (target_width, target_height))

        if player.damage_cooldown > 0 and (player.damage_cooldown // 4) % 2 == 0:
            sprite_surface.set_alpha(170)

        feet_x = int(player.x - scroll_x_offset + player.width // 2)
        feet_y = int(player.y - scroll_y_offset + player.height)
        draw_x = feet_x - target_width // 2 + offset_x
        draw_y = feet_y - target_height + offset_y
        screen.blit(sprite_surface, (draw_x, draw_y))

    def on_jump_launch(self):
        self.jump_launch_timer = 8

    def on_landed(self):
        self.land_squash_timer = 10

    def on_hurt(self):
        self.hurt_timer = 18

    def reset(self):
        self.current_state = 'idle'
        self.animation_tick = 0
        self.state_timer = 0
        self.jump_launch_timer = 0
        self.land_squash_timer = 0
        self.hurt_timer = 0
        self.run_cycle_timer = 0

    def _resolve_state(self, player):
        if self.hurt_timer > 0 and player.damage_cooldown > 0:
            return 'hurt'
        if player.crouching and player.grounded:
            return 'crouch'
        if not player.grounded:
            return 'jump' if player.vertical_velocity < -1.5 else 'fall'
        if abs(player.horizontal_velocity) > 0.7:
            return 'run'
        return 'idle'

    def _get_motion_transform(self, player, using_loaded_sprite=False):
        scale_x = 1.0
        scale_y = 1.0
        offset_x = 0
        offset_y = 0

        bob = math.sin(self.run_cycle_timer * 0.42)
        if using_loaded_sprite:
            if self.current_state == 'idle':
                offset_y += 11
            elif self.current_state == 'run':
                offset_y += int(abs(bob) * 2)
            elif self.current_state == 'jump':
                offset_y -= 2
            elif self.current_state == 'fall':
                offset_y += 1
            elif self.current_state == 'hurt':
                offset_x += int(math.sin(self.run_cycle_timer * 1.4) * 3)

            if self.jump_launch_timer > 0:
                offset_y -= int(3 * (self.jump_launch_timer / 8))
            return scale_x, scale_y, offset_x, offset_y

        if self.current_state == 'run':
            offset_y += int(abs(bob) * 2)
            scale_x += 0.02
            scale_y -= 0.02
        elif self.current_state == 'jump':
            scale_x -= 0.05
            scale_y += 0.08
            offset_y -= 4
        elif self.current_state == 'fall':
            scale_x -= 0.02
            scale_y += 0.06
            offset_y += 1
        elif self.current_state == 'crouch':
            scale_x += 0.1
            scale_y -= 0.18
            offset_y += 8
        elif self.current_state == 'hurt':
            scale_x += 0.1
            scale_y -= 0.08
            offset_x += int(math.sin(self.run_cycle_timer * 1.4) * 3)

        if self.jump_launch_timer > 0:
            pop = self.jump_launch_timer / 8
            scale_x -= 0.05 * pop
            scale_y += 0.07 * pop
            offset_y -= int(5 * pop)

        if self.land_squash_timer > 0:
            squash = self.land_squash_timer / 10
            scale_x += 0.12 * squash
            scale_y -= 0.14 * squash
            offset_y += int(6 * squash)

        return scale_x, scale_y, offset_x, offset_y

    def _draw_fallback_sprite(self, player):
        width, height = PLAYER_FRAME_SIZE
        surface = pygame.Surface((width, height), pygame.SRCALPHA)
        body_color = (255, 124, 146) if self.current_state == 'hurt' else (255, 98, 126)
        suit_color = (255, 162, 186) if self.current_state == 'crouch' else (255, 118, 150)
        face_color = (255, 227, 198)
        outline_color = (124, 34, 70)
        sparkle_color = (255, 244, 205)

        body_rect = pygame.Rect(12, 18, 24, 40)
        head_center = (24, 18)
        if self.current_state == 'run':
            head_center = (24, 17 + int(abs(math.sin(self.run_cycle_timer * 0.42)) * 2))
        elif self.current_state == 'jump':
            head_center = (24, 15)
        elif self.current_state == 'fall':
            head_center = (24, 19)

        pygame.draw.ellipse(surface, (50, 34, 63, 70), (11, 56, 26, 8))
        pygame.draw.rect(surface, body_color, body_rect, border_radius=12)
        pygame.draw.rect(surface, suit_color, (12, 31, 24, 27), border_radius=10)
        pygame.draw.circle(surface, face_color, head_center, 12)
        pygame.draw.circle(surface, outline_color, (head_center[0] - 5, head_center[1] - 1), 2)
        pygame.draw.circle(surface, outline_color, (head_center[0] + 5, head_center[1] - 1), 2)

        mouth_rect = pygame.Rect(head_center[0] - 7, head_center[1] + 1, 14, 10)
        if self.current_state == 'hurt':
            pygame.draw.arc(surface, outline_color, mouth_rect, 3.4, 6.05, 2)
        else:
            pygame.draw.arc(surface, outline_color, mouth_rect, 0.1, 3.0, 2)

        arm_y = 34
        leg_y = 56
        left_arm_end = (10, 42)
        right_arm_end = (38, 42)
        left_leg_end = (17, 68)
        right_leg_end = (31, 68)

        if self.current_state == 'run':
            stride = 4 if (self.animation_tick // 6) % 2 == 0 else -4
            left_arm_end = (8, 40 - stride)
            right_arm_end = (40, 40 + stride)
            left_leg_end = (17 - stride // 2, 68)
            right_leg_end = (31 + stride // 2, 68)
        elif self.current_state == 'jump':
            left_arm_end = (12, 24)
            right_arm_end = (36, 24)
            left_leg_end = (18, 64)
            right_leg_end = (30, 64)
        elif self.current_state == 'fall':
            left_arm_end = (8, 46)
            right_arm_end = (40, 46)
            left_leg_end = (18, 70)
            right_leg_end = (30, 70)
        elif self.current_state == 'crouch':
            arm_y = 42
            leg_y = 58
            left_arm_end = (12, 50)
            right_arm_end = (36, 50)
            left_leg_end = (19, 64)
            right_leg_end = (29, 64)
        elif self.current_state == 'hurt':
            left_arm_end = (8, 30)
            right_arm_end = (40, 48)
            left_leg_end = (17, 67)
            right_leg_end = (33, 64)

        pygame.draw.line(surface, outline_color, (12, arm_y), left_arm_end, 4)
        pygame.draw.line(surface, outline_color, (36, arm_y), right_arm_end, 4)
        pygame.draw.line(surface, outline_color, (20, leg_y), left_leg_end, 4)
        pygame.draw.line(surface, outline_color, (28, leg_y), right_leg_end, 4)

        if self.current_state in ('jump', 'fall'):
            pygame.draw.circle(surface, sparkle_color, (8, 20), 3)
            pygame.draw.circle(surface, sparkle_color, (40, 14), 2)
        elif self.current_state == 'hurt':
            pygame.draw.circle(surface, (255, 210, 120), (7, 10), 3)
            pygame.draw.circle(surface, (255, 210, 120), (41, 9), 2)

        return surface


def prepare_sprite_surface(image, frame_size):
    image = remove_light_backdrop(image)
    image = remove_edge_backdrop(image)
    bounding_rect = image.get_bounding_rect(min_alpha=1)
    if bounding_rect.width <= 0 or bounding_rect.height <= 0:
        return pygame.transform.scale(image, frame_size)

    trimmed = pygame.Surface((bounding_rect.width, bounding_rect.height), pygame.SRCALPHA)
    trimmed.blit(image, (0, 0), bounding_rect)

    frame_width, frame_height = frame_size
    scale = min(frame_width / trimmed.get_width(), frame_height / trimmed.get_height())
    scaled_width = max(1, int(trimmed.get_width() * scale))
    scaled_height = max(1, int(trimmed.get_height() * scale))
    fitted = pygame.transform.smoothscale(trimmed, (scaled_width, scaled_height))

    canvas = pygame.Surface(frame_size, pygame.SRCALPHA)
    draw_x = (frame_width - scaled_width) // 2
    draw_y = frame_height - scaled_height
    canvas.blit(fitted, (draw_x, draw_y))
    return canvas


def remove_light_backdrop(image):
    cleaned = image.copy()
    width, height = cleaned.get_size()
    for x in range(width):
        for y in range(height):
            color = cleaned.get_at((x, y))
            if is_light_backdrop(color):
                cleaned.set_at((x, y), pygame.Color(255, 255, 255, 0))
    return cleaned


def remove_edge_backdrop(image):
    cleaned = image.copy()
    width, height = cleaned.get_size()
    if width == 0 or height == 0:
        return cleaned

    visited = set()
    queue = deque()
    for x in range(width):
        queue.append((x, 0))
        queue.append((x, height - 1))
    for y in range(height):
        queue.append((0, y))
        queue.append((width - 1, y))

    while queue:
        x, y = queue.popleft()
        if (x, y) in visited or x < 0 or y < 0 or x >= width or y >= height:
            continue
        visited.add((x, y))

        color = cleaned.get_at((x, y))
        if color.a == 0:
            continue
        if not is_flattened_backdrop(color):
            continue

        cleaned.set_at((x, y), pygame.Color(0, 0, 0, 0))
        queue.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))

    return cleaned


def is_light_backdrop(color):
    return min(color.r, color.g, color.b) > 225 and max(color.r, color.g, color.b) - min(color.r, color.g, color.b) < 18


def is_flattened_backdrop(color):
    return color.r <= 8 and color.g <= 8 and color.b <= 8


def tint_surface(surface, color, amount):
    tinted_surface = surface.copy()
    overlay = pygame.Surface(surface.get_size(), pygame.SRCALPHA)
    overlay.fill((*color, amount))
    tinted_surface.blit(overlay, (0, 0), special_flags=pygame.BLEND_RGBA_ADD)
    return tinted_surface
