import pygame


class Score:
    def __init__(self, WIDTH, current_level=1):
        self.WIDTH = WIDTH
        self.score = 0
        self.level = current_level
        self.collected_percentage = 0
        self.visual_collected_percentage = 0

        # Images for the HUD - Gigglestone
        self.gigglestone_image = pygame.image.load('assets/rsz_golden_gigglestone.png').convert_alpha()
        self.gigglestone_image = pygame.transform.scale(self.gigglestone_image, (30, 30))

        # Images for the HUD - Lives
        self.heart_image = pygame.image.load("assets/HUD/heart.png")
        self.heart_image = pygame.transform.scale(self.heart_image, (25, 25))

        # Images for the HUD - Health
        scaling_factor = 1.4
        self.health_bar_img = scale_image(pygame.image.load('assets/HUD/health_bar_decoration.png'), scaling_factor)
        self.health_img = scale_image(pygame.image.load('assets/HUD/health_bar.png'), scaling_factor)

    def increase_score(self, points):
        self.score += points

    def increase_level(self):
        self.level += 1

    def reset(self):
        self.score = 0
        self.level = 1
        self.collected_percentage = 0
        self.visual_collected_percentage = 0

    def snap_visual_progress(self):
        self.visual_collected_percentage = self.collected_percentage

    def tick_visual_progress(self):
        delta = self.collected_percentage - self.visual_collected_percentage
        if abs(delta) < 0.2:
            self.visual_collected_percentage = self.collected_percentage
            return

        self.visual_collected_percentage += delta * 0.18

    def draw(self, screen, player):
        font = pygame.font.Font(None, 36)
        level_text = font.render(f"Level: {self.level}", True, (255, 255, 255))
        restored_text = font.render(f"Joy Restored: {int(self.visual_collected_percentage)}%", True, (255, 255, 255))

        score_text = font.render(f'x {self.score}', True, (255, 255, 255))
        score_text_rect = score_text.get_rect()
        score_text_rect.centery = self.gigglestone_image.get_rect().centery
        screen.blit(self.gigglestone_image, (8, 5))
        screen.blit(score_text, (self.gigglestone_image.get_width() + 10, score_text_rect.y + 5))

        for i in range(player.lives):
            heart_x = 10 + i * (self.heart_image.get_width() + 5)
            screen.blit(self.heart_image, (heart_x, 40))

        health_bar_x = 10
        health_bar_y = 70
        screen.blit(self.health_bar_img, (health_bar_x, health_bar_y))

        health_width = max(0, int((player.health / player.max_health) * (self.health_bar_img.get_width() - 14)))
        if health_width > 0:
            health_indicator = pygame.transform.scale(self.health_img, (health_width, self.health_img.get_height()))
            screen.blit(health_indicator, (health_bar_x + 14, health_bar_y))

        level_x = self.WIDTH - level_text.get_width() - 10
        restored_x = self.WIDTH - restored_text.get_width() - 10
        screen.blit(level_text, (level_x, 10))
        screen.blit(restored_text, (restored_x, 40))

    def update_collected_percentage(self, collected_gigglestones, total_gigglestones):
        if total_gigglestones <= 0:
            self.collected_percentage = 0
            self.visual_collected_percentage = 0
            return

        self.collected_percentage = (collected_gigglestones / total_gigglestones) * 100


def scale_image(image, scaling_factor):
    original_width, original_height = image.get_size()
    new_width = int(original_width * scaling_factor)
    new_height = int(original_height * scaling_factor)
    return pygame.transform.scale(image, (new_width, new_height))
