import pygame

class Gigglestone:
    def __init__(self, x, y, radius):
        self.x = x
        self.y = y
        self.radius = radius
        self.collected = False

    def draw(self, screen, scroll_x_offset, scroll_y_offset):
        if not self.collected:
            pygame.draw.circle(screen, (255, 255, 0), (self.x - scroll_x_offset, self.y - scroll_y_offset), self.radius)

    def get_rect(self):
        return pygame.Rect(self.x - self.radius, self.y - self.radius, self.radius * 2, self.radius * 2)



class Spike:
    def __init__(self, x, y, width, height):
        self.x = x
        self.y = y
        self.width = width
        self.height = height
        self.image = pygame.image.load("/home/anastasios/Documents/git/GiggleLand/assets/four_conjoined_spikes.png")

    def draw(self, screen, scroll_x_offset, scroll_y_offset):
        # pygame.draw.rect(screen, (255, 0, 255), (self.x - scroll_x_offset, self.y - scroll_y_offset, self.width, self.height))
        screen.blit(self.image, (self.x - scroll_x_offset, self.y - scroll_y_offset))

    def get_rect(self):
        return pygame.Rect(self.x, self.y, self.width, self.height)


class Goal:
    def __init__(self, x, y):
        self.x = x
        self.y = y
        self.width = 32
        self.height = 32

    def draw(self, screen, scroll_x_offset, scroll_y_offset):
        pygame.draw.rect(screen, (255, 255, 0), (self.x - scroll_x_offset, self.y - scroll_y_offset, self.width, self.height))

    def get_rect(self):
        return pygame.Rect(self.x, self.y, self.width, self.height)

