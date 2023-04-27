import pygame

class Score:
    def __init__(self, WIDTH, current_level = 1):
        self.WIDTH = WIDTH
        self.score = 0
        self.level = current_level
        self.collected_percentage = 0

    def increase_score(self, points):
        self.score += points

    def increase_level(self):
        self.level += 1

    def reset(self):
        self.score = 0
        self.level = 1

    def draw(self, screen, player):
        font = pygame.font.Font(None, 36)
        score_text = font.render(f"Score: {self.score}", True, (255, 255, 255))
        level_text = font.render(f"Level: {self.level}", True, (255, 255, 255))
        # Draw player's lives and health
        lives_text = font.render(f"Lives: {player.lives}", True, (255, 255, 255))
        health_text = font.render(f"Health: {player.health}", True, (255, 255, 255))

        screen.blit(score_text, (10, 10))
        screen.blit(lives_text, (10, 40))
        screen.blit(health_text, (10, 70))
        screen.blit(level_text, (self.WIDTH - 150, 10))

    def update_collected_percentage(self, collected_gigglestones, total_gigglestones):
        self.collected_percentage = (collected_gigglestones / total_gigglestones) * 100