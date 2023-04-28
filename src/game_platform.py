import pygame

class Platform:
    def __init__(self, x, y, width, height):
        self.x = x
        self.y = y
        self.width = width
        self.height = height

    def draw(self, screen, scroll_x_offset, scroll_y_offset):
        pygame.draw.rect(screen, (0, 255, 0), (self.x - scroll_x_offset, self.y - scroll_y_offset, self.width, self.height))

    def get_rect(self):
        return pygame.Rect(self.x, self.y, self.width, self.height)

