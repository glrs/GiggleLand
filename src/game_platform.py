import pygame


def blend_color(start_color, end_color, ratio):
    return tuple(int(start_color[i] + (end_color[i] - start_color[i]) * ratio) for i in range(3))


class Platform:
    def __init__(self, x, y, width, height):
        self.x = x
        self.y = y
        self.width = width
        self.height = height

    def draw(self, screen, scroll_x_offset, scroll_y_offset, style=None, restoration_ratio=0.0):
        draw_rect = pygame.Rect(
            int(self.x - scroll_x_offset),
            int(self.y - scroll_y_offset),
            self.width,
            self.height,
        )

        if draw_rect.right < -40 or draw_rect.left > screen.get_width() + 40:
            return
        if draw_rect.bottom < -40 or draw_rect.top > screen.get_height() + 40:
            return

        style = style or {}
        top_color = blend_color(style.get('top_gloom', (120, 120, 120)), style.get('top_joy', (0, 255, 0)), restoration_ratio)
        body_color = blend_color(style.get('body_gloom', (86, 86, 86)), style.get('body_joy', (0, 200, 0)), restoration_ratio)
        trim_color = blend_color(style.get('trim_gloom', (170, 170, 170)), style.get('trim_joy', (255, 255, 255)), restoration_ratio)

        shadow_surface = pygame.Surface((draw_rect.width + 18, draw_rect.height + 18), pygame.SRCALPHA)
        pygame.draw.ellipse(shadow_surface, (25, 16, 35, 80), shadow_surface.get_rect())
        screen.blit(shadow_surface, (draw_rect.x - 4, draw_rect.y + draw_rect.height - 2))

        pygame.draw.rect(screen, body_color, draw_rect, border_radius=16)

        top_height = min(max(12, self.height // 2), self.height)
        top_rect = pygame.Rect(draw_rect.x, draw_rect.y, draw_rect.width, top_height)
        pygame.draw.rect(screen, top_color, top_rect, border_radius=16)
        pygame.draw.line(screen, trim_color, (draw_rect.left + 8, draw_rect.top + top_height - 2), (draw_rect.right - 8, draw_rect.top + top_height - 2), 3)
        pygame.draw.rect(screen, (*trim_color,), draw_rect, 2, border_radius=16)

        detail_mode = style.get('detail', 'plain')
        if detail_mode == 'sprinkles':
            detail_palette = style.get('detail_palette', [(255, 236, 142), (125, 228, 255), (255, 162, 210)])
            for index, offset in enumerate(range(18, max(20, draw_rect.width - 10), 28)):
                sprinkle_x = draw_rect.x + offset
                sprinkle_y = draw_rect.y + 7 + (index % 3) * 4
                color = detail_palette[(index + self.x // 24) % len(detail_palette)]
                pygame.draw.line(screen, color, (sprinkle_x, sprinkle_y), (sprinkle_x + 7, sprinkle_y + 3), 3)
        elif detail_mode == 'foam':
            foam_color = blend_color(style.get('foam_gloom', (189, 192, 199)), style.get('foam_joy', (255, 249, 236)), restoration_ratio)
            for offset in range(12, max(14, draw_rect.width - 8), 24):
                radius = 6 if (offset // 24) % 2 == 0 else 4
                pygame.draw.circle(screen, foam_color, (draw_rect.x + offset, draw_rect.y + 8), radius)
        elif detail_mode == 'keys':
            ivory_color = blend_color(style.get('ivory_gloom', (205, 205, 214)), style.get('ivory_joy', (255, 248, 240)), restoration_ratio)
            ebony_color = blend_color(style.get('ebony_gloom', (77, 82, 105)), style.get('ebony_joy', (78, 47, 110)), restoration_ratio)
            key_width = 24
            inset_x = 10
            white_key_height = min(draw_rect.height - 6, top_height + 10)
            key_count = max(2, (draw_rect.width - inset_x * 2) // key_width)

            for index in range(key_count):
                key_x = draw_rect.x + inset_x + index * key_width
                white_rect = pygame.Rect(key_x, draw_rect.y + 4, key_width - 4, white_key_height)
                if white_rect.right > draw_rect.right - inset_x + 2:
                    break
                pygame.draw.rect(screen, ivory_color, white_rect, border_radius=5)
                pygame.draw.rect(screen, trim_color, white_rect, 1, border_radius=5)

            black_key_width = max(8, key_width // 2)
            black_key_height = min(draw_rect.height - 10, top_height + 2)
            for index in range(max(1, key_count - 1)):
                if index % 7 in (2, 6):
                    continue
                black_x = draw_rect.x + inset_x + index * key_width + key_width - black_key_width // 2
                black_rect = pygame.Rect(black_x, draw_rect.y + 4, black_key_width, black_key_height)
                if black_rect.right > draw_rect.right - inset_x + 4:
                    break
                pygame.draw.rect(screen, ebony_color, black_rect, border_radius=4)

    def get_rect(self):
        return pygame.Rect(self.x, self.y, self.width, self.height)
