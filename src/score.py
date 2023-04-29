import pygame

class Score:
    def __init__(self, WIDTH, current_level = 1):
        self.WIDTH = WIDTH
        self.score = 0
        self.level = current_level
        self.collected_percentage = 0

        # Images for the HUD - Gigglestone
        self.gigglestone_image = pygame.image.load('assets/rsz_golden_gigglestone.png').convert_alpha()
        self.gigglestone_image = pygame.transform.scale(self.gigglestone_image, (30, 30))

        # Images for the HUD - Lives
        self.heart_image = pygame.image.load("assets/HUD/heart.png")
        self.heart_image = pygame.transform.scale(self.heart_image, (25, 25))

        # Images for the HUD - Health
        scaling_factor = 1.4  # Adjust this value as needed
        self.health_bar_img = scale_image(pygame.image.load('assets/HUD/health_bar_decoration.png'), scaling_factor)
        self.health_img = scale_image(pygame.image.load('assets/HUD/health_bar.png'), scaling_factor)

    def increase_score(self, points):
        self.score += points

    def increase_level(self):
        self.level += 1

    def reset(self):
        self.score = 0
        self.level = 1

    def draw(self, screen, player):
        font = pygame.font.Font(None, 36)
        # score_text = font.render(f"Score: {self.score}", True, (255, 255, 255))
        level_text = font.render(f"Level: {self.level}", True, (255, 255, 255))
        # Draw player's lives and health
        # lives_text = font.render(f"Lives: {player.lives}", True, (255, 255, 255))
        # health_text = font.render(f"Health: {player.health}", True, (255, 255, 255))

        # Position the score text
        score_text = font.render(f'x {self.score}', True, (255, 255, 255))
        score_text_rect = score_text.get_rect()
        score_text_rect.centery = self.gigglestone_image.get_rect().centery
        screen.blit(self.gigglestone_image, (8, 5))
        screen.blit(score_text, (self.gigglestone_image.get_width() + 10, score_text_rect.y + 5))

        # Draw lives as hearts
        for i in range(player.lives):
            heart_x = 10 + i * (self.heart_image.get_width() + 5)
            screen.blit(self.heart_image, (heart_x, 40))

        # Render the health bar
        health_bar_x = 10
        health_bar_y = 70
        screen.blit(self.health_bar_img, (health_bar_x, health_bar_y))

        # Render the health indicator
        health_width = int((player.health / player.max_health) * (self.health_bar_img.get_width() - 14))
        health_indicator = pygame.transform.scale(self.health_img, (health_width, self.health_img.get_height()))
        screen.blit(health_indicator, (health_bar_x + 14, health_bar_y))

        # screen.blit(score_text, (10, 10))
        # screen.blit(lives_text, (10, 40))
        # screen.blit(health_text, (10, 70))
        screen.blit(level_text, (self.WIDTH - 150, 10))

    def update_collected_percentage(self, collected_gigglestones, total_gigglestones):
        self.collected_percentage = (collected_gigglestones / total_gigglestones) * 100


def scale_image(image, scaling_factor):
    original_width, original_height = image.get_size()
    new_width = int(original_width * scaling_factor)
    new_height = int(original_height * scaling_factor)
    return pygame.transform.scale(image, (new_width, new_height))
