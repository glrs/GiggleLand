import pygame

def start_screen(screen, width, height):
    while True:
        screen.fill((0, 0, 0))
        draw_text(screen, "GiggleLand", 48, width // 2, height // 4)
        draw_text(screen, "Press Enter to start", 32, width // 2, height // 2)
        draw_text(screen, "Press Escape to quit", 32, width // 2, height * 3 // 4)
        pygame.display.flip()

        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                return False
            if event.type == pygame.KEYDOWN:
                if event.key == pygame.K_RETURN:
                    return True
                if event.key == pygame.K_ESCAPE:
                    return False
        pygame.time.wait(10)

def game_over_screen(screen, width, height):
    while True:
        screen.fill((0, 0, 0))
        draw_text(screen, "Game Over", 48, width // 2, height // 4)
        draw_text(screen, "Press Enter to restart", 32, width // 2, height // 2)
        draw_text(screen, "Press Escape to quit", 32, width // 2, height * 3 // 4)
        pygame.display.flip()

        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                return False
            if event.type == pygame.KEYDOWN:
                if event.key == pygame.K_RETURN:
                    return True
                if event.key == pygame.K_ESCAPE:
                    return False
        pygame.time.wait(10)


def draw_text(surface, text, size, x, y):
    font = pygame.font.Font(None, size)
    text_surface = font.render(text, True, (255, 255, 255))
    text_rect = text_surface.get_rect()
    text_rect.midtop = (x, y)
    surface.blit(text_surface, text_rect)