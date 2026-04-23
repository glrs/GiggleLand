import pygame


def start_screen(screen, width, height):
    story_lines = [
        "Dr. Gloom hid the world's laughter inside magical Gigglestones.",
        "Now GiggleLand feels washed out, wobbly, and sad.",
        "Find the stones. Share their joy. Wake the world back up.",
    ]
    control_lines = [
        "Left / Right: Move",
        "Up: Jump",
        "Down: Crouch",
        "Enter: Begin the rescue",
        "Escape: Leave for now",
    ]

    while True:
        draw_gradient(screen, (53, 34, 90), (255, 133, 162))
        panel_rect = pygame.Rect(width // 2 - 290, 50, 580, 500)
        draw_panel(screen, panel_rect)
        draw_text(screen, "GiggleLand", 60, (255, 247, 255), width // 2, 88)
        draw_text(screen, "A world trying to remember how to smile", 24, (255, 223, 166), width // 2, 148)
        story_end = draw_wrapped_lines(screen, story_lines, 28, (245, 241, 255), width // 2, 208, 8, 450)
        draw_text(screen, "Controls", 30, (173, 247, 209), width // 2, max(324, story_end + 18))
        draw_wrapped_lines(screen, control_lines, 24, (240, 240, 255), width // 2, max(366, story_end + 58), 6, 360)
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
    lines = [
        "Dr. Gloom's gloom rolled back in for a moment.",
        "The Gigglestones are still waiting for you.",
    ]

    while True:
        draw_gradient(screen, (39, 30, 58), (113, 74, 117))
        panel_rect = pygame.Rect(width // 2 - 250, 118, 500, 320)
        draw_panel(screen, panel_rect, panel_color=(33, 26, 49), alpha=225)
        draw_text(screen, "The Gloom Won This Round", 42, (255, 221, 232), width // 2, 154)
        draw_wrapped_lines(screen, lines, 26, (238, 234, 248), width // 2, 226, 8, 390)
        draw_text(screen, "Press Enter to try again", 27, (173, 247, 209), width // 2, 320)
        draw_text(screen, "Press Escape to rest", 24, (255, 223, 166), width // 2, 360)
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


def dialogue_sequence_screen(screen, width, height, title, dialogue_entries):
    index = 0
    total_entries = len(dialogue_entries)

    while True:
        current_entry = dialogue_entries[index]
        accent_color = current_entry.get('accent', (173, 247, 209))
        body_lines = current_entry.get('lines', [])
        speaker = current_entry.get('speaker', 'Narrator')

        draw_gradient(screen, (43, 46, 88), (157, 100, 175))
        panel_rect = pygame.Rect(width // 2 - 300, 82, 600, 396)
        draw_panel(screen, panel_rect, panel_color=(28, 27, 50), alpha=228)
        draw_text(screen, title, 40, (255, 247, 225), width // 2, 116)
        draw_text(screen, speaker, 28, accent_color, width // 2, 172)
        draw_wrapped_lines(screen, body_lines, 24, (240, 242, 255), width // 2, 224, 8, 470)
        draw_text(screen, f"{index + 1}/{total_entries}", 22, (255, 223, 166), width // 2, panel_rect.bottom - 86)
        draw_text(screen, "Enter: next", 24, (190, 255, 219), width // 2, panel_rect.bottom - 58)
        draw_text(screen, "Escape: skip", 22, (255, 223, 166), width // 2, panel_rect.bottom - 32)
        pygame.display.flip()

        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                return False
            if event.type == pygame.KEYDOWN:
                if event.key == pygame.K_ESCAPE:
                    return False
                if event.key == pygame.K_RETURN:
                    index += 1
                    if index >= total_entries:
                        return True
        pygame.time.wait(10)


def level_complete_screen(screen, width, height, title, body_lines, is_final=False):
    heading = f"{title} Restored!" if not is_final else "GiggleLand Is Laughing Again"
    footer = "Press Enter to continue" if not is_final else "Press Enter to celebrate the next chapter later"

    while True:
        draw_gradient(screen, (55, 86, 135), (255, 193, 110))
        panel_rect = pygame.Rect(width // 2 - 278, 104, 556, 344)
        draw_panel(screen, panel_rect, panel_color=(34, 57, 88), alpha=220)
        draw_text(screen, heading, 44, (255, 247, 225), width // 2, 140)
        draw_wrapped_lines(screen, body_lines, 28, (239, 247, 255), width // 2, 218, 10, 430)
        draw_text(screen, footer, 24, (190, 255, 219), width // 2, 360)
        draw_text(screen, "Press Escape to stop here", 22, (255, 223, 166), width // 2, 394)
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


def draw_gradient(surface, top_color, bottom_color):
    width, height = surface.get_size()
    for y in range(height):
        blend = y / max(height - 1, 1)
        color = tuple(int(top_color[i] + (bottom_color[i] - top_color[i]) * blend) for i in range(3))
        pygame.draw.line(surface, color, (0, y), (width, y))


def draw_panel(surface, rect, panel_color=(29, 31, 61), alpha=210):
    shadow_surface = pygame.Surface((rect.width + 16, rect.height + 18), pygame.SRCALPHA)
    pygame.draw.rect(shadow_surface, (0, 0, 0, 70), shadow_surface.get_rect(), border_radius=30)
    surface.blit(shadow_surface, (rect.x - 4, rect.y + 8))

    panel_surface = pygame.Surface((rect.width, rect.height), pygame.SRCALPHA)
    pygame.draw.rect(panel_surface, (*panel_color, alpha), panel_surface.get_rect(), border_radius=26)
    pygame.draw.rect(panel_surface, (255, 255, 255, 100), panel_surface.get_rect(), 2, border_radius=26)
    surface.blit(panel_surface, rect.topleft)


def wrap_text(text, font, max_width):
    words = text.split()
    if not words:
        return [""]

    lines = []
    current_line = words[0]
    for word in words[1:]:
        candidate = f"{current_line} {word}"
        if font.size(candidate)[0] <= max_width:
            current_line = candidate
        else:
            lines.append(current_line)
            current_line = word
    lines.append(current_line)
    return lines


def draw_wrapped_lines(surface, lines, size, color, center_x, start_y, gap, max_width):
    font = pygame.font.Font(None, size)
    current_y = start_y
    line_height = font.get_height()

    for line in lines:
        if line == "":
            current_y += line_height // 2
            continue

        for wrapped_line in wrap_text(line, font, max_width):
            text_surface = font.render(wrapped_line, True, color)
            text_rect = text_surface.get_rect()
            text_rect.midtop = (center_x, current_y)
            surface.blit(text_surface, text_rect)
            current_y += line_height + gap

    return current_y


def draw_text(surface, text, size, color, x, y):
    font = pygame.font.Font(None, size)
    text_surface = font.render(text, True, color)
    text_rect = text_surface.get_rect()
    text_rect.midtop = (x, y)
    surface.blit(text_surface, text_rect)
