import pygame

from sound_manager import play_sound


class Gigglestone:
    def __init__(self, x, y, radius):
        self.x = x
        self.y = y
        self.radius = radius
        self.collected = False
        self.image = pygame.image.load("assets/rsz_golden_gigglestone.png").convert_alpha()
        self.scaled_image = pygame.transform.scale(self.image, (radius * 2, radius * 2))

    def draw(self, screen, scroll_x_offset, scroll_y_offset):
        if not self.collected:
            screen.blit(self.scaled_image, (self.x - self.radius - scroll_x_offset, self.y - self.radius - scroll_y_offset))

    def get_rect(self):
        return pygame.Rect(self.x - self.radius, self.y - self.radius, self.radius * 2, self.radius * 2)


class Spike:
    def __init__(self, x, y, width, height):
        self.x = x
        self.y = y
        self.width = width
        self.height = height
        self.image = pygame.image.load("assets/four_conjoined_spikes.png")

    def draw(self, screen, scroll_x_offset, scroll_y_offset):
        screen.blit(self.image, (self.x - scroll_x_offset, self.y - scroll_y_offset))

    def get_rect(self):
        return pygame.Rect(self.x, self.y, self.width, self.height)


class Bully:
    def __init__(self, x, y, width=56, height=68, patrol_left=None, patrol_right=None, speed=2, name="Grumble Kid"):
        self.x = x
        self.y = y
        self.width = width
        self.height = height
        self.patrol_left = patrol_left if patrol_left is not None else x - 60
        self.patrol_right = patrol_right if patrol_right is not None else x + 60
        self.speed = speed
        self.direction = 1
        self.name = name
        self.redeemed = False

    def update(self):
        if self.redeemed:
            return

        self.x += self.speed * self.direction
        if self.x <= self.patrol_left:
            self.x = self.patrol_left
            self.direction = 1
        elif self.x + self.width >= self.patrol_right:
            self.x = self.patrol_right - self.width
            self.direction = -1

    def draw(self, screen, scroll_x_offset, scroll_y_offset, can_be_redeemed=False):
        draw_x = self.x - scroll_x_offset
        draw_y = self.y - scroll_y_offset
        rect = pygame.Rect(draw_x, draw_y, self.width, self.height)
        shadow_rect = pygame.Rect(0, 0, self.width - 12, 12)

        shadow_surface = pygame.Surface((shadow_rect.width, shadow_rect.height), pygame.SRCALPHA)
        pygame.draw.ellipse(shadow_surface, (60, 30, 80, 120), shadow_surface.get_rect())
        screen.blit(shadow_surface, (draw_x + 6, draw_y + self.height - 10))

        if not self.redeemed:
            aura_surface = pygame.Surface((self.width + 24, self.height + 24), pygame.SRCALPHA)
            aura_color = (120, 60, 160, 70 if not can_be_redeemed else 120)
            pygame.draw.ellipse(aura_surface, aura_color, aura_surface.get_rect())
            screen.blit(aura_surface, (draw_x - 12, draw_y - 12))

        body_color = (255, 195, 120) if self.redeemed else (86, 58, 112)
        shirt_color = (248, 116, 144) if self.redeemed else (57, 34, 78)
        eye_color = (62, 28, 35) if self.redeemed else (250, 250, 255)

        pygame.draw.rect(screen, shirt_color, rect, border_radius=16)
        pygame.draw.circle(screen, body_color, (draw_x + self.width // 2, draw_y + 18), 16)
        pygame.draw.rect(screen, body_color, (draw_x + 10, draw_y + 24, self.width - 20, self.height - 22), border_radius=12)
        pygame.draw.rect(screen, shirt_color, (draw_x + 10, draw_y + 34, self.width - 20, self.height - 20), border_radius=12)

        pygame.draw.circle(screen, eye_color, (draw_x + 21, draw_y + 17), 2)
        pygame.draw.circle(screen, eye_color, (draw_x + self.width - 21, draw_y + 17), 2)

        mouth_rect = pygame.Rect(draw_x + 16, draw_y + 18, self.width - 32, 10)
        if self.redeemed:
            pygame.draw.arc(screen, (120, 50, 40), mouth_rect, 0.2, 2.9, 2)
        else:
            pygame.draw.arc(screen, (255, 255, 255), mouth_rect, 3.4, 6.0, 2)

        if can_be_redeemed and not self.redeemed:
            pygame.draw.circle(screen, (255, 215, 120), (draw_x + self.width // 2, draw_y - 6), 4)
            pygame.draw.circle(screen, (255, 240, 170), (draw_x + self.width // 2 - 10, draw_y + 2), 3)
            pygame.draw.circle(screen, (255, 240, 170), (draw_x + self.width // 2 + 10, draw_y + 2), 3)

    def get_rect(self):
        return pygame.Rect(self.x, self.y, self.width, self.height)

    def redeem(self):
        self.redeemed = True
        play_sound("enemy_redeem")


class Goal:
    def __init__(self, x, y):
        self.x = x
        self.y = y
        self.width = 48
        self.height = 68

    def draw(self, screen, scroll_x_offset, scroll_y_offset, unlocked=True):
        draw_x = self.x - scroll_x_offset
        draw_y = self.y - scroll_y_offset
        frame_rect = pygame.Rect(draw_x, draw_y, self.width, self.height)

        frame_color = (255, 223, 124) if unlocked else (90, 83, 116)
        fill_color = (161, 239, 184) if unlocked else (46, 42, 63)

        pygame.draw.rect(screen, frame_color, frame_rect, border_radius=14)
        pygame.draw.rect(screen, fill_color, frame_rect.inflate(-10, -10), border_radius=10)
        pygame.draw.rect(screen, (255, 255, 255), frame_rect, 2, border_radius=14)

        if unlocked:
            pygame.draw.circle(screen, (255, 245, 187), (draw_x + self.width // 2, draw_y + 20), 8)
            pygame.draw.line(screen, (255, 245, 187), (draw_x + self.width // 2, draw_y + 8), (draw_x + self.width // 2, draw_y + 32), 2)
            pygame.draw.line(screen, (255, 245, 187), (draw_x + 14, draw_y + 20), (draw_x + self.width - 14, draw_y + 20), 2)
        else:
            pygame.draw.rect(screen, (186, 186, 214), (draw_x + 17, draw_y + 28, 14, 16), border_radius=3)
            pygame.draw.arc(screen, (186, 186, 214), pygame.Rect(draw_x + 16, draw_y + 14, 16, 22), 3.14, 6.28, 2)

    def get_rect(self):
        return pygame.Rect(self.x, self.y, self.width, self.height)
