import math

import pygame

from sound_manager import play_sound


class Score:
    def __init__(self, WIDTH, current_level=1):
        self.WIDTH = WIDTH
        self.score = 0
        self.level = current_level
        self.collected_percentage = 0
        self.visual_collected_percentage = 0
        self.collected_gigglestones = 0
        self.total_gigglestones = 0

        self.portrait_image = self._load_scaled_ui_image("assets/ui/portrait_panel.png", (56, 56))
        self.heart_full_image = self._load_scaled_ui_image("assets/ui/heart_full.png", (28, 28))
        self.heart_half_image = self._load_scaled_ui_image("assets/ui/heart_half.png", (28, 28))
        self.heart_empty_image = self._load_scaled_ui_image("assets/ui/heart_empty.png", (28, 28))
        self.vial_image = pygame.transform.smoothscale(
            pygame.image.load("assets/ui/vial_final.png").convert_alpha(),
            (260, 64),
        )
        self.gigglestone_image = pygame.transform.scale(
            pygame.image.load("assets/rsz_golden_gigglestone.png").convert_alpha(),
            (30, 30),
        )
        self.vial_gigglestone_image = pygame.transform.scale(self.gigglestone_image, (18, 18))
        self.vial_size = self.vial_image.get_size()

    def increase_score(self, points):
        self.score += points
        play_sound("gigglestone_collect")

    def increase_level(self):
        self.level += 1

    def reset(self):
        self.score = 0
        self.level = 1
        self.collected_percentage = 0
        self.visual_collected_percentage = 0
        self.collected_gigglestones = 0
        self.total_gigglestones = 0

    def snap_visual_progress(self):
        self.visual_collected_percentage = self.collected_percentage

    def tick_visual_progress(self):
        delta = self.collected_percentage - self.visual_collected_percentage
        if abs(delta) < 0.2:
            self.visual_collected_percentage = self.collected_percentage
            return

        self.visual_collected_percentage += delta * 0.18

    def draw(self, screen, player):
        life_font = pygame.font.Font(None, 34)
        small_font = pygame.font.Font(None, 30)

        self._draw_lives(screen, player, life_font)
        self._draw_health(screen, player)
        self._draw_vial(screen)
        self._draw_level_progress(screen, small_font)

    def _draw_lives(self, screen, player, font):
        portrait_x = 8
        portrait_y = 6
        screen.blit(self.portrait_image, (portrait_x, portrait_y))

        lives_text = font.render(f"x {player.lives}", True, (255, 245, 238))
        text_x = portrait_x + self.portrait_image.get_width() + 10
        text_y = portrait_y + (self.portrait_image.get_height() - lives_text.get_height()) // 2 - 1
        self._blit_text_shadow(screen, lives_text, (text_x, text_y))

    def _draw_health(self, screen, player):
        heart_slots = max(1, math.ceil(player.max_health / 2))
        heart_y = 64
        heart_spacing = self.heart_full_image.get_width() + 4
        max_height = max(
            self.heart_full_image.get_height(),
            self.heart_half_image.get_height(),
            self.heart_empty_image.get_height(),
        )
        baseline_y = heart_y + max_height

        for index in range(heart_slots):
            remaining = player.health - (index * 2)
            if remaining >= 2:
                image = self.heart_full_image
            elif remaining == 1:
                image = self.heart_half_image
            else:
                image = self.heart_empty_image

            heart_x = 8 + index * heart_spacing
            screen.blit(image, (heart_x, baseline_y - image.get_height()))

    def _draw_level_progress(self, screen, font):
        level_text = font.render(f"Level: {self.level}", True, (255, 255, 255))
        restored_text = font.render(f"Joy Restored: {int(self.visual_collected_percentage)}%", True, (255, 255, 255))

        level_x = self.WIDTH - level_text.get_width() - 10
        restored_x = self.WIDTH - restored_text.get_width() - 10
        self._blit_text_shadow(screen, level_text, (level_x, 8))
        self._blit_text_shadow(screen, restored_text, (restored_x, 34))

    def _draw_vial(self, screen):
        vial_rect = pygame.Rect(8, 102, *self.vial_size)
        screen.blit(self.vial_image, vial_rect.topleft)

        if self.total_gigglestones <= 0 or self.collected_gigglestones <= 0:
            return

        capacity = max(1, min(self.total_gigglestones, 6))
        collected = min(self.collected_gigglestones, capacity)
        left_x = vial_rect.left + 34
        right_x = vial_rect.right - 34
        center_y = vial_rect.centery

        for index in range(collected):
            if capacity == 1:
                stone_center_x = vial_rect.centerx
            else:
                progress = index / (capacity - 1)
                stone_center_x = left_x + int((right_x - left_x) * progress)

            stone_x = stone_center_x - self.vial_gigglestone_image.get_width() // 2
            stone_y = center_y - self.vial_gigglestone_image.get_height() // 2
            screen.blit(self.vial_gigglestone_image, (stone_x, stone_y))

    def _load_scaled_ui_image(self, path, size):
        image = pygame.image.load(path).convert_alpha()
        fitted = self._scale_to_fit(image, size)
        canvas = pygame.Surface(size, pygame.SRCALPHA)
        x = (size[0] - fitted.get_width()) // 2
        y = (size[1] - fitted.get_height()) // 2
        canvas.blit(fitted, (x, y))
        return canvas

    def _scale_to_fit(self, image, max_size):
        max_width, max_height = max_size
        scale = min(max_width / image.get_width(), max_height / image.get_height())
        width = max(1, int(image.get_width() * scale))
        height = max(1, int(image.get_height() * scale))
        return pygame.transform.smoothscale(image, (width, height))

    def _blit_text_shadow(self, screen, text_surface, position):
        shadow = text_surface.copy()
        shadow.fill((35, 24, 52), special_flags=pygame.BLEND_RGBA_MULT)
        screen.blit(shadow, (position[0] + 2, position[1] + 2))
        screen.blit(text_surface, position)

    def update_collected_percentage(self, collected_gigglestones, total_gigglestones):
        self.collected_gigglestones = collected_gigglestones
        self.total_gigglestones = total_gigglestones

        if total_gigglestones <= 0:
            self.collected_percentage = 0
            self.visual_collected_percentage = 0
            return

        self.collected_percentage = (collected_gigglestones / total_gigglestones) * 100
