import math
import os
import sys

# Linux PulseAudio/PipeWire-Pulse can add a large queue even when pygame uses a small mixer buffer.
# This must be set before pygame initializes SDL audio.
if sys.platform.startswith("linux"):
    os.environ.setdefault("PULSE_LATENCY_MSEC", os.environ.get("GIGGLELAND_PULSE_LATENCY_MSEC", "10"))

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import pygame

from ui_screens import (
    dialogue_sequence_screen,
    game_over_screen,
    level_complete_screen,
    redemption_moment_screen,
    start_screen,
)
from player import Player
from save_data import clear_save_data, has_saved_progress, load_save_data, unlock_level
from score import Score
from levels import load_level
from sound_manager import configure_audio, play_sound, preload_sounds

WIDTH = 800
HEIGHT = 600
FPS = 60


def initialize_pygame():
    configure_audio()
    if not pygame.get_init():
        pygame.init()
    preload_sounds()


def clamp(value, lower, upper):
    return max(lower, min(value, upper))


def interpolate_color(start_color, end_color, ratio):
    return tuple(int(start_color[i] + (end_color[i] - start_color[i]) * ratio) for i in range(3))


def draw_vertical_gradient(surface, top_color, bottom_color):
    width, height = surface.get_size()
    for y in range(height):
        blend = y / max(height - 1, 1)
        color = interpolate_color(top_color, bottom_color, blend)
        pygame.draw.line(surface, color, (0, y), (width, y))


def all_gigglestones_collected(level_data):
    gigglestones = level_data.get('gigglestones', [])
    if not gigglestones:
        return True
    return all(gigglestone.collected for gigglestone in gigglestones)


def get_restoration_ratio(score):
    return clamp(score.visual_collected_percentage / 100, 0, 1)


def get_available_saved_level():
    saved_level = max(1, load_save_data().get('unlocked_level', 1))
    while saved_level > 1 and load_level(saved_level) is None:
        saved_level -= 1
    return saved_level


def build_game_state(start_level):
    playable_level = max(1, start_level)
    level = load_level(playable_level)
    while level is None and playable_level > 1:
        playable_level -= 1
        level = load_level(playable_level)

    if level is None:
        return None, None, None

    score = Score(WIDTH, current_level=playable_level)
    level_data = level.level_data
    reset_progress_for_level(score, level_data)
    player = player_init(level_data)
    return score, level, player


def draw_theme_background(screen, level_data, restoration_ratio):
    theme = level_data.get('theme', {})
    top_color = interpolate_color(theme.get('sky_top_gloom', (60, 72, 102)), theme.get('sky_top_joy', (116, 210, 255)), restoration_ratio)
    bottom_color = interpolate_color(theme.get('sky_bottom_gloom', (118, 103, 124)), theme.get('sky_bottom_joy', (255, 218, 176)), restoration_ratio)
    draw_vertical_gradient(screen, top_color, bottom_color)

    sun_color = interpolate_color(theme.get('sun_gloom', (180, 178, 194)), theme.get('sun_joy', (255, 242, 166)), restoration_ratio)
    sun_radius = int(28 + 34 * restoration_ratio)
    pygame.draw.circle(screen, sun_color, (screen.get_width() - 110, 100), sun_radius)

    overlay_alpha = int((1 - restoration_ratio) * 95)
    if overlay_alpha > 0:
        overlay = pygame.Surface(screen.get_size(), pygame.SRCALPHA)
        overlay.fill((*theme.get('mist_color', (38, 30, 58)), overlay_alpha))
        screen.blit(overlay, (0, 0))


def draw_decorations(screen, level_data, restoration_ratio):
    scroll_x_offset = level_data['scroll_x_offset']
    scroll_y_offset = level_data['scroll_y_offset']

    for decoration in level_data.get('decorations', []):
        draw_x = decoration['x'] - scroll_x_offset
        draw_y = decoration['y'] - scroll_y_offset
        decoration_type = decoration.get('type')

        if decoration_type == 'lollipop_tree':
            height = decoration.get('height', 100)
            trunk_color = interpolate_color((84, 60, 76), (144, 98, 76), restoration_ratio)
            candy_color = interpolate_color((120, 103, 131), decoration.get('color', (255, 120, 180)), restoration_ratio)
            pygame.draw.rect(screen, trunk_color, (draw_x - 6, draw_y - height, 12, height), border_radius=6)
            pygame.draw.circle(screen, candy_color, (draw_x, draw_y - height), 28)
            pygame.draw.circle(screen, (255, 255, 255), (draw_x - 10, draw_y - height - 8), 6)
            pygame.draw.circle(screen, (255, 255, 255), (draw_x + 10, draw_y - height + 8), 5)
        elif decoration_type == 'gumdrop':
            size = decoration.get('size', 24)
            gumdrop_color = interpolate_color((109, 96, 126), decoration.get('color', (255, 190, 90)), restoration_ratio)
            pygame.draw.ellipse(screen, gumdrop_color, (draw_x - size, draw_y - size, size * 2, size * 1.4))
            pygame.draw.circle(screen, (255, 255, 255), (draw_x - size // 3, draw_y - size // 2), max(3, size // 6))
        elif decoration_type == 'candy_cane':
            height = decoration.get('height', 84)
            pole_rect = pygame.Rect(draw_x - 7, draw_y - height, 14, height)
            pygame.draw.rect(screen, (255, 255, 255), pole_rect, border_radius=7)
            for stripe_y in range(pole_rect.top, pole_rect.bottom, 14):
                pygame.draw.line(screen, (255, 102, 123), (pole_rect.left, stripe_y), (pole_rect.right, stripe_y + 8), 4)
            pygame.draw.arc(screen, (255, 255, 255), pygame.Rect(draw_x - 18, draw_y - height - 10, 36, 36), 3.14, 6.28, 12)
            pygame.draw.arc(screen, (255, 102, 123), pygame.Rect(draw_x - 18, draw_y - height - 10, 36, 36), 3.4, 5.8, 4)
        elif decoration_type == 'palm_tree':
            height = decoration.get('height', 110)
            leaf_color = interpolate_color((106, 118, 110), decoration.get('color', (110, 232, 156)), restoration_ratio)
            trunk_color = interpolate_color((95, 79, 65), (168, 126, 82), restoration_ratio)
            pygame.draw.rect(screen, trunk_color, (draw_x - 5, draw_y - height, 10, height), border_radius=5)
            leaf_y = draw_y - height
            pygame.draw.line(screen, leaf_color, (draw_x, leaf_y), (draw_x - 35, leaf_y - 16), 6)
            pygame.draw.line(screen, leaf_color, (draw_x, leaf_y), (draw_x + 35, leaf_y - 10), 6)
            pygame.draw.line(screen, leaf_color, (draw_x, leaf_y), (draw_x - 30, leaf_y + 14), 6)
            pygame.draw.line(screen, leaf_color, (draw_x, leaf_y), (draw_x + 28, leaf_y + 16), 6)
        elif decoration_type == 'beach_ball':
            size = decoration.get('size', 22)
            pygame.draw.circle(screen, (255, 245, 255), (draw_x, draw_y - size), size)
            pygame.draw.circle(screen, (255, 110, 124), (draw_x - 6, draw_y - size), size // 2)
            pygame.draw.circle(screen, (255, 205, 90), (draw_x + 5, draw_y - size - 5), size // 2)
            pygame.draw.circle(screen, (86, 210, 255), (draw_x + 5, draw_y - size + 6), size // 2)
        elif decoration_type == 'shell':
            size = decoration.get('size', 20)
            shell_color = interpolate_color((145, 130, 136), decoration.get('color', (255, 190, 140)), restoration_ratio)
            shell_rect = pygame.Rect(draw_x - size, draw_y - size, size * 2, size)
            pygame.draw.ellipse(screen, shell_color, shell_rect)
            for offset in range(-size + 6, size, 6):
                pygame.draw.line(screen, (255, 250, 255), (draw_x + offset, draw_y - size + 4), (draw_x + offset // 2, draw_y), 1)
        elif decoration_type == 'note_lamp':
            height = decoration.get('height', 118)
            pole_color = interpolate_color((93, 82, 115), decoration.get('pole_color', (158, 126, 204)), restoration_ratio)
            note_color = interpolate_color((145, 137, 165), decoration.get('color', (255, 214, 122)), restoration_ratio)
            pygame.draw.rect(screen, pole_color, (draw_x - 5, draw_y - height, 10, height), border_radius=5)
            pygame.draw.line(screen, note_color, (draw_x + 8, draw_y - height + 14), (draw_x + 8, draw_y - height + 54), 5)
            pygame.draw.circle(screen, note_color, (draw_x - 4, draw_y - height + 50), 9)
            pygame.draw.circle(screen, note_color, (draw_x + 16, draw_y - height + 38), 8)
            pygame.draw.line(screen, note_color, (draw_x + 8, draw_y - height + 14), (draw_x + 20, draw_y - height + 20), 5)
        elif decoration_type == 'speaker_stack':
            width = decoration.get('width', 58)
            height = decoration.get('height', 86)
            body_color = interpolate_color((78, 72, 100), decoration.get('color', (132, 96, 178)), restoration_ratio)
            cone_color = interpolate_color((122, 116, 142), decoration.get('cone_color', (255, 214, 141)), restoration_ratio)
            trim_color = interpolate_color((166, 165, 186), (255, 247, 230), restoration_ratio)
            body_rect = pygame.Rect(draw_x - width // 2, draw_y - height, width, height)
            pygame.draw.rect(screen, body_color, body_rect, border_radius=12)
            pygame.draw.rect(screen, trim_color, body_rect, 2, border_radius=12)
            for center_y in (body_rect.y + 24, body_rect.y + height - 24):
                pygame.draw.circle(screen, trim_color, (draw_x, center_y), 14)
                pygame.draw.circle(screen, cone_color, (draw_x, center_y), 7)
        elif decoration_type == 'drum_bloom':
            size = decoration.get('size', 24)
            drum_color = interpolate_color((122, 103, 127), decoration.get('color', (255, 132, 148)), restoration_ratio)
            rim_color = interpolate_color((188, 180, 193), decoration.get('rim_color', (255, 242, 226)), restoration_ratio)
            drum_rect = pygame.Rect(draw_x - size, draw_y - size, size * 2, int(size * 1.35))
            pygame.draw.ellipse(screen, drum_color, drum_rect)
            pygame.draw.ellipse(screen, rim_color, drum_rect, 3)
            pygame.draw.line(screen, rim_color, (draw_x - size - 8, draw_y - size - 12), (draw_x - 4, draw_y - 4), 3)
            pygame.draw.line(screen, rim_color, (draw_x + size + 8, draw_y - size - 10), (draw_x + 4, draw_y - 4), 3)
        elif decoration_type == 'horn_flower':
            height = decoration.get('height', 78)
            stem_color = interpolate_color((90, 96, 116), decoration.get('stem_color', (92, 212, 164)), restoration_ratio)
            bloom_color = interpolate_color((154, 144, 162), decoration.get('color', (255, 204, 94)), restoration_ratio)
            glow_color = interpolate_color((220, 212, 224), (255, 245, 192), restoration_ratio)
            pygame.draw.line(screen, stem_color, (draw_x, draw_y), (draw_x, draw_y - height), 6)
            pygame.draw.line(screen, stem_color, (draw_x, draw_y - height + 22), (draw_x - 20, draw_y - height + 6), 4)
            pygame.draw.line(screen, stem_color, (draw_x, draw_y - height + 34), (draw_x - 18, draw_y - height + 24), 4)
            horn_rect = pygame.Rect(draw_x - 4, draw_y - height - 10, 46, 24)
            pygame.draw.ellipse(screen, bloom_color, horn_rect)
            pygame.draw.circle(screen, glow_color, (draw_x + 28, draw_y - height + 2), 10)
            pygame.draw.circle(screen, bloom_color, (draw_x + 28, draw_y - height + 2), 16, 3)


def draw_restoration_effects(screen, level_data, restoration_ratio):
    if restoration_ratio <= 0:
        return

    overlay = pygame.Surface(screen.get_size(), pygame.SRCALPHA)
    ticks = pygame.time.get_ticks() / 220
    scroll_x_offset = level_data['scroll_x_offset']
    scroll_y_offset = level_data['scroll_y_offset']

    sun_center = (screen.get_width() - 110, 100)
    sun_glow_radius = int(74 + 44 * restoration_ratio + 6 * math.sin(ticks))
    pygame.draw.circle(overlay, (255, 241, 176, int(28 + 54 * restoration_ratio)), sun_center, sun_glow_radius)

    for index, decoration in enumerate(level_data.get('decorations', [])[:6]):
        base_height = decoration.get('height', decoration.get('size', 24))
        sparkle_x = int(decoration['x'] - scroll_x_offset + math.sin(ticks + index) * 8)
        sparkle_y = int(decoration['y'] - scroll_y_offset - base_height + math.cos(ticks * 0.9 + index) * 6)

        if sparkle_x < -20 or sparkle_x > screen.get_width() + 20:
            continue
        if sparkle_y < -20 or sparkle_y > screen.get_height() + 20:
            continue

        pulse = 0.5 + 0.5 * math.sin(ticks * 1.4 + index * 1.7)
        alpha = int((18 + 78 * pulse) * restoration_ratio)
        sparkle_arm = 4 + int(4 * restoration_ratio)
        sparkle_color = (255, 244, 192, alpha)
        pygame.draw.circle(overlay, sparkle_color, (sparkle_x, sparkle_y), 2 + int(2 * restoration_ratio))
        pygame.draw.line(overlay, sparkle_color, (sparkle_x - sparkle_arm, sparkle_y), (sparkle_x + sparkle_arm, sparkle_y), 2)
        pygame.draw.line(overlay, sparkle_color, (sparkle_x, sparkle_y - sparkle_arm), (sparkle_x, sparkle_y + sparkle_arm), 2)

    if restoration_ratio >= 0.35:
        shimmer_y = 122 + int(5 * math.sin(ticks * 0.7))
        pygame.draw.ellipse(
            overlay,
            (255, 227, 170, int(16 + 32 * restoration_ratio)),
            (48, shimmer_y, screen.get_width() - 96, 22),
        )

    screen.blit(overlay, (0, 0))


def draw_objects(screen, level_data, score):
    restoration_ratio = get_restoration_ratio(score)
    scroll_x_offset = level_data['scroll_x_offset']
    scroll_y_offset = level_data['scroll_y_offset']
    platform_style = level_data.get('platform_style', {})

    draw_theme_background(screen, level_data, restoration_ratio)
    draw_decorations(screen, level_data, restoration_ratio)

    for platform in level_data['platforms']:
        platform.draw(screen, scroll_x_offset, scroll_y_offset, platform_style, restoration_ratio)

    draw_restoration_effects(screen, level_data, restoration_ratio)

    for gigglestone in level_data['gigglestones']:
        gigglestone.draw(screen, scroll_x_offset, scroll_y_offset)

    for spike in level_data['spikes']:
        spike.draw(screen, scroll_x_offset, scroll_y_offset)

    bully = level_data.get('bully')
    if bully is not None:
        bully.draw(screen, scroll_x_offset, scroll_y_offset, can_be_redeemed=all_gigglestones_collected(level_data))

    goal_unlocked = bully is None or bully.redeemed
    level_data['goal'].draw(screen, scroll_x_offset, scroll_y_offset, unlocked=goal_unlocked)


def render_scene(screen, level_data, score, player):
    draw_objects(screen, level_data, score)
    player.draw(screen, level_data['scroll_x_offset'], level_data['scroll_y_offset'])
    score.draw(screen, player)
    draw_level_banner(screen, level_data)


def check_collisions(player, level_data, prev_x, prev_y, score):
    collided = False
    player_rect = player.get_rect()
    landing_tolerance = 4

    for platform in level_data['platforms']:
        platform_rect = platform.get_rect()
        horizontal_overlap = player_rect.right > platform_rect.left and player_rect.left < platform_rect.right
        standing_on_top = (
            horizontal_overlap
            and player.vertical_velocity >= 0
            and prev_y + player.height <= platform_rect.top + landing_tolerance
            and player.y + player.height >= platform_rect.top - landing_tolerance
        )

        if not player_rect.colliderect(platform_rect) and not standing_on_top:
            continue

        collided = True

        if player_rect.colliderect(platform_rect) and (prev_x + player.width <= platform_rect.left or prev_x >= platform_rect.right):
            player.x = float(prev_x)
            player.horizontal_velocity = 0
            player_rect = player.get_rect()
            continue

        if prev_y + player.height <= platform_rect.top + landing_tolerance and player.vertical_velocity >= 0:
            player.land_on(platform_rect.top - player.height)
        elif player_rect.colliderect(platform_rect) and prev_y >= platform_rect.bottom - landing_tolerance and player.vertical_velocity < 0:
            player.bump_head(platform_rect.bottom)

        player_rect = player.get_rect()

    if not collided:
        player.grounded = False
        player.jumping = True

    for spike in level_data['spikes']:
        if player_rect.colliderect(spike.get_rect()):
            player_lost_life = player.take_damage(1)
            if player_lost_life:
                if player.lives <= 0:
                    return 'game_over'
                return 'player_lost_life'

    for gigglestone in level_data['gigglestones']:
        if player_rect.colliderect(gigglestone.get_rect()) and not gigglestone.collected:
            gigglestone.collected = True
            score.increase_score(1)

    total_collected = sum(1 for gigglestone in level_data['gigglestones'] if gigglestone.collected)
    score.update_collected_percentage(total_collected, len(level_data['gigglestones']))

    return collided


def check_goal_collision(player, level_data):
    bully = level_data.get('bully')
    if bully is not None and not bully.redeemed:
        return False

    return player.get_rect().colliderect(level_data['goal'].get_rect())


def handle_events():
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            pygame.quit()
            sys.exit()


def handle_key_presses(player, keys):
    move_direction = 0
    if keys[pygame.K_LEFT]:
        move_direction -= 1
    if keys[pygame.K_RIGHT]:
        move_direction += 1
    player.apply_horizontal_input(move_direction)

    jump_pressed = keys[pygame.K_UP]
    if jump_pressed and not player.jump_was_held:
        player.queue_jump()
    player.jump_was_held = jump_pressed

    if keys[pygame.K_DOWN]:
        player.crouch(True)
    else:
        player.crouch(False)


def update_bully(player, level_data):
    bully = level_data.get('bully')
    if bully is None:
        return None

    bully.update()
    if player.get_rect().colliderect(bully.get_rect()):
        if bully.redeemed:
            return None
        if all_gigglestones_collected(level_data):
            bully.redeem()
            player.horizontal_velocity = 0
            return 'bully_redeemed'

        player_lost_life = player.take_damage(1)
        if player_lost_life:
            if player.lives <= 0:
                return 'game_over'
            return 'player_lost_life'

    return None


def player_lost(player):
    if player.y > HEIGHT + 120:
        player.lives -= 1
        play_sound("life_lost")
        if player.lives > 0:
            player.reset()
            return False
        return True
    if player.health <= 0 and player.lives <= 0:
        return True
    return False


def player_init(level_data):
    return Player(level_data['start_x'], level_data['start_y'])


def reset_progress_for_level(score, level_data):
    score.update_collected_percentage(0, len(level_data['gigglestones']))
    score.snap_visual_progress()


def draw_level_banner(screen, level_data):
    title_font = pygame.font.Font(None, 34)
    hint_font = pygame.font.Font(None, 26)

    title = level_data.get('name', 'GiggleLand')
    subtitle = level_data.get('subtitle', '')
    bully = level_data.get('bully')

    if bully is not None and not bully.redeemed:
        if all_gigglestones_collected(level_data):
            hint = f"Touch {bully.name} to share the Gigglestones' joy."
        else:
            hint = f"Collect every Gigglestone before facing {bully.name}."
    else:
        hint = level_data.get('objective_hint', 'Reach the bright gate.')

    title_surface = title_font.render(title, True, (255, 255, 255))
    subtitle_surface = hint_font.render(subtitle, True, (255, 234, 180))
    hint_surface = hint_font.render(hint, True, (232, 246, 255))

    title_box = pygame.Surface((max(title_surface.get_width(), subtitle_surface.get_width()) + 24, 62), pygame.SRCALPHA)
    title_box.fill((28, 32, 58, 160))
    screen.blit(title_box, (WIDTH // 2 - title_box.get_width() // 2, 10))
    screen.blit(title_surface, (WIDTH // 2 - title_surface.get_width() // 2, 18))
    screen.blit(subtitle_surface, (WIDTH // 2 - subtitle_surface.get_width() // 2, 42))

    hint_box = pygame.Surface((hint_surface.get_width() + 28, 34), pygame.SRCALPHA)
    hint_box.fill((23, 26, 44, 170))
    screen.blit(hint_box, (WIDTH // 2 - hint_box.get_width() // 2, HEIGHT - 44))
    screen.blit(hint_surface, (WIDTH // 2 - hint_surface.get_width() // 2, HEIGHT - 38))


def maybe_show_level_intro(screen, level_data, shown_level_dialogues):
    level_name = level_data.get('name', 'GiggleLand')
    if level_name in shown_level_dialogues:
        return True

    intro_dialogue = level_data.get('intro_dialogue')
    shown_level_dialogues.add(level_name)
    if not intro_dialogue:
        return True

    return dialogue_sequence_screen(screen, WIDTH, HEIGHT, level_name, intro_dialogue)


def run_game(score, level_data, player):
    global screen

    initialize_pygame()

    screen = pygame.display.set_mode((WIDTH, HEIGHT))
    pygame.display.set_caption('GiggleLand')

    clock = pygame.time.Clock()
    lost = False
    level_completed = False
    redeem_dialogue_shown = False
    pending_redeem_dialogue = None
    pending_redeem_title = None

    while not lost:
        clock.tick(FPS)

        handle_events()

        keys = pygame.key.get_pressed()
        handle_key_presses(player, keys)

        prev_x = player.x
        prev_y = player.y

        player.update_motion()
        player.x = clamp(player.x, 0, level_data['level_width'] - player.width)
        lost = player_lost(player)

        bully_result = update_bully(player, level_data)
        if bully_result == 'game_over':
            return False, player
        if bully_result == 'player_lost_life':
            player.reset()
        if bully_result == 'bully_redeemed' and not redeem_dialogue_shown:
            bully = level_data.get('bully')
            pending_redeem_dialogue = level_data.get('redeem_dialogue')
            pending_redeem_title = f"{bully.name} brightens" if bully is not None else 'The gloom softens'
            redeem_dialogue_shown = True

        collision_result = check_collisions(player, level_data, prev_x, prev_y, score)
        if collision_result == 'game_over':
            return False, player
        if collision_result == 'player_lost_life':
            player.reset()

        if player.damage_cooldown > 0:
            player.damage_cooldown -= 1

        player.update_visuals()

        scroll_x_threshold = WIDTH // 2
        if player.x - level_data['scroll_x_offset'] < scroll_x_threshold:
            level_data['scroll_x_offset'] = max(int(player.x - scroll_x_threshold), 0)
        elif player.x - level_data['scroll_x_offset'] > WIDTH - scroll_x_threshold:
            level_data['scroll_x_offset'] = min(int(player.x - (WIDTH - scroll_x_threshold)), level_data['level_width'] - WIDTH)

        scroll_y_threshold = HEIGHT // 3
        if player.y - level_data['scroll_y_offset'] < scroll_y_threshold:
            level_data['scroll_y_offset'] = max(int(player.y - scroll_y_threshold), 0)
        elif player.y - level_data['scroll_y_offset'] > HEIGHT - scroll_y_threshold:
            level_data['scroll_y_offset'] = min(int(player.y - (HEIGHT - scroll_y_threshold)), level_data['level_height'] - HEIGHT)

        score.tick_visual_progress()
        render_scene(screen, level_data, score, player)
        pygame.display.flip()

        if pending_redeem_dialogue:
            redemption_moment_screen(
                screen,
                WIDTH,
                HEIGHT,
                pending_redeem_title,
                [
                    'The Gigglestones glow warmly.',
                    'The gloomy spell finally loosens its grip.',
                ],
                (255, 214, 141),
            )
            dialogue_sequence_screen(screen, WIDTH, HEIGHT, level_data.get('name', 'GiggleLand'), pending_redeem_dialogue)
            pending_redeem_dialogue = None
            pending_redeem_title = None

        level_completed = check_goal_collision(player, level_data)
        if level_completed:
            break

    return level_completed, player


def main():
    initialize_pygame()

    screen = pygame.display.set_mode((WIDTH, HEIGHT))
    pygame.display.set_caption('GiggleLand')

    saved_level = get_available_saved_level()
    can_continue = has_saved_progress() and saved_level > 1
    start_action = start_screen(screen, WIDTH, HEIGHT, can_continue=can_continue, continue_level=saved_level)
    if start_action == 'quit':
        pygame.quit()
        return

    if start_action == 'new_game':
        clear_save_data()
        start_level = 1
    else:
        start_level = saved_level

    score, level, player = build_game_state(start_level)
    if level is None or score is None or player is None:
        print('Failed to load the starting level.')
        pygame.quit()
        return

    level_data = level.level_data
    shown_level_dialogues = set()

    running = True
    while running:
        if not maybe_show_level_intro(screen, level_data, shown_level_dialogues):
            break

        level_completed, player = run_game(score, level_data, player)

        if level_completed:
            completed_title = level_data.get('name', 'Level Complete')
            completed_text = level_data.get('complete_text', ['The world feels brighter already.'])
            completed_level_number = score.level
            next_level_number = completed_level_number + 1
            next_level = load_level(next_level_number)
            is_final = next_level is None

            if next_level is not None:
                unlock_level(next_level_number)
            else:
                unlock_level(completed_level_number)

            if not level_complete_screen(screen, WIDTH, HEIGHT, completed_title, completed_text, is_final=is_final):
                break

            if is_final:
                break

            score.increase_level()
            level = next_level
            level_data = level.level_data
            reset_progress_for_level(score, level_data)
            player.update_start_position(level_data['start_x'], level_data['start_y'])
            player.reset()
        else:
            if player.lives <= 0:
                restart = game_over_screen(screen, WIDTH, HEIGHT)
                if restart:
                    restart_level = get_available_saved_level() if has_saved_progress() else 1
                    score, level, player = build_game_state(restart_level)
                    if level is None or score is None or player is None:
                        break
                    level_data = level.level_data
                    shown_level_dialogues.clear()
                else:
                    break
            else:
                level_data = level.reset()
                reset_progress_for_level(score, level_data)
                player.update_start_position(level_data['start_x'], level_data['start_y'])
                player.reset()

    pygame.quit()
    print('Thanks for playing!')


if __name__ == '__main__':
    main()
