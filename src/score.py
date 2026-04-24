import math

import pygame


class Score:
    def __init__(self, WIDTH, current_level=1):
        self.WIDTH = WIDTH
        self.score = 0
        self.level = current_level
        self.collected_percentage = 0
        self.visual_collected_percentage = 0
        self.collected_gigglestones = 0
        self.total_gigglestones = 0

        self.portrait_image = self._build_portrait_badge()
        self.heart_full_image = pygame.transform.scale(pygame.image.load("assets/HUD/heart.png").convert_alpha(), (25, 25))
        self.heart_half_image = self._build_half_heart(self.heart_full_image)
        self.heart_empty_image = self._build_empty_heart(self.heart_full_image)
        self.gigglestone_image = pygame.transform.scale(
            pygame.image.load("assets/rsz_golden_gigglestone.png").convert_alpha(),
            (30, 30),
        )
        self.vial_gigglestone_image = pygame.transform.scale(self.gigglestone_image, (18, 18))
        self.vial_size = (260, 64)

    def increase_score(self, points):
        self.score += points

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
        heart_y = 62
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
        vial_rect = pygame.Rect(8, 94, *self.vial_size)
        self._draw_vial_frame(screen, vial_rect)

        if self.total_gigglestones <= 0 or self.collected_gigglestones <= 0:
            return

        capacity = max(1, min(self.total_gigglestones, 6))
        collected = min(self.collected_gigglestones, capacity)
        left_x = vial_rect.left + 30
        right_x = vial_rect.right - 30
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

    def _draw_vial_frame(self, screen, rect):
        surface = pygame.Surface(rect.size, pygame.SRCALPHA)
        outer = surface.get_rect()
        inner = outer.inflate(-10, -12)

        pygame.draw.rect(surface, (242, 173, 205, 185), outer, border_radius=outer.height // 2)
        pygame.draw.rect(surface, (255, 235, 247, 230), outer, 3, border_radius=outer.height // 2)
        pygame.draw.rect(surface, (206, 226, 255, 70), inner, border_radius=inner.height // 2)
        pygame.draw.rect(surface, (255, 248, 252, 150), inner, 2, border_radius=inner.height // 2)

        left_cap = pygame.Rect(8, 14, 20, outer.height - 28)
        right_cap = pygame.Rect(outer.width - 28, 14, 20, outer.height - 28)
        pygame.draw.rect(surface, (244, 200, 118, 210), left_cap, border_radius=8)
        pygame.draw.rect(surface, (244, 200, 118, 210), right_cap, border_radius=8)
        pygame.draw.rect(surface, (134, 77, 98, 120), left_cap, 2, border_radius=8)
        pygame.draw.rect(surface, (134, 77, 98, 120), right_cap, 2, border_radius=8)

        pygame.draw.ellipse(surface, (255, 255, 255, 75), pygame.Rect(20, 10, 70, 18))
        pygame.draw.ellipse(surface, (255, 255, 255, 35), pygame.Rect(132, 16, 84, 16))
        pygame.draw.circle(surface, (255, 245, 250, 180), (84, 22), 2)
        pygame.draw.circle(surface, (255, 245, 250, 160), (188, 48), 2)
        pygame.draw.circle(surface, (255, 245, 250, 120), (222, 22), 2)

        screen.blit(surface, rect.topleft)

    def _build_portrait_badge(self):
        surface = pygame.Surface((56, 56), pygame.SRCALPHA)
        frame_rect = pygame.Rect(0, 0, 56, 56)
        inner_rect = frame_rect.inflate(-8, -8)

        pygame.draw.rect(surface, (242, 173, 205, 235), frame_rect, border_radius=14)
        pygame.draw.rect(surface, (255, 236, 246, 255), frame_rect, 3, border_radius=14)
        pygame.draw.rect(surface, (112, 74, 111, 210), inner_rect, border_radius=11)
        pygame.draw.circle(surface, (244, 84, 103), (28, 23), 15)
        pygame.draw.circle(surface, (255, 246, 211), (20, 17), 4)
        pygame.draw.circle(surface, (255, 246, 211), (31, 13), 5)
        pygame.draw.circle(surface, (255, 246, 211), (39, 21), 4)
        pygame.draw.circle(surface, (255, 221, 184), (28, 31), 10)
        pygame.draw.circle(surface, (52, 37, 45), (24, 29), 2)
        pygame.draw.circle(surface, (52, 37, 45), (32, 29), 2)
        pygame.draw.arc(surface, (151, 60, 74), pygame.Rect(22, 31, 12, 8), 0.1, 3.0, 2)
        pygame.draw.rect(surface, (92, 147, 63), (18, 39, 20, 8), border_radius=4)
        return surface

    def _build_half_heart(self, full_heart):
        image = full_heart.copy()
        cover_rect = pygame.Rect(image.get_width() // 2, 0, image.get_width() // 2, image.get_height())
        shadow = pygame.Surface(cover_rect.size, pygame.SRCALPHA)
        shadow.fill((66, 39, 57, 185))
        image.blit(shadow, cover_rect.topleft)
        return image

    def _build_empty_heart(self, full_heart):
        image = full_heart.copy()
        tint = pygame.Surface(image.get_size(), pygame.SRCALPHA)
        tint.fill((66, 39, 57, 195))
        image.blit(tint, (0, 0), special_flags=pygame.BLEND_RGBA_MULT)
        return image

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
