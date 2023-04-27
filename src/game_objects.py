import pygame

class Gigglestone:
    def __init__(self, x, y, radius):
        self.x = x
        self.y = y
        self.radius = radius
        self.collected = False

    def draw(self, screen, scroll_offset):
        if not self.collected:
            pygame.draw.circle(screen, (255, 255, 0), (self.x, self.y - scroll_offset), self.radius)

    def get_rect(self):
        return pygame.Rect(self.x - self.radius, self.y - self.radius, self.radius * 2, self.radius * 2)



class Spike:
    def __init__(self, x, y, width, height):
        self.x = x
        self.y = y
        self.width = width
        self.height = height

    def draw(self, screen, scroll_offset):
        pygame.draw.rect(screen, (255, 0, 255), (self.x, self.y - scroll_offset, self.width, self.height))

    def get_rect(self):
        return pygame.Rect(self.x, self.y, self.width, self.height)


class Goal:
    def __init__(self, x, y):
        self.x = x
        self.y = y
        self.width = 32
        self.height = 32

    def draw(self, screen, scroll_offset):
        pygame.draw.rect(screen, (255, 255, 0), (self.x, self.y - scroll_offset, self.width, self.height))

    def get_rect(self):
        return pygame.Rect(self.x, self.y, self.width, self.height)

