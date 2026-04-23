import pygame


def get_font(size, bold=False):
    return pygame.font.SysFont('arial', size, bold=bold)


def start_screen(screen, width, height, can_continue=False, continue_level=1):
    story_lines = [
        "Dr. Gloom hid the world's laughter inside magical Gigglestones.",
        "Now GiggleLand feels washed out, wobbly, and sad.",
        "Find the stones. Share their joy. Wake the world back up.",
    ]

    if can_continue:
        control_lines = [
            f"Enter: Continue from Chapter {continue_level}",
            "N: Start over from Chapter 1",
            "Escape: Leave for now",
        ]
    else:
        control_lines = [
            "Left / Right: Move",
            "Up: Jump",
            "Down: Crouch",
            "Enter: Begin the rescue",
            "Escape: Leave for now",
        ]

    while True:
        draw_gradient(screen, (53, 34, 90), (255, 133, 162))
        panel_rect = pygame.Rect(width // 2 - 290, 44, 580, 510)
        draw_panel(screen, panel_rect)
        draw_text(screen, "GiggleLand", 52, (255, 247, 255), width // 2, 80, bold=True)
        draw_text(screen, "A world trying to remember how to smile", 20, (255, 223, 166), width // 2, 136)

        story_size = 21 if can_continue else 22
        story_width = 430 if can_continue else 450
        story_end = draw_wrapped_lines(screen, story_lines, story_size, (245, 241, 255), width // 2, 188, 5, story_width)

        section_y = max(300, story_end + 8)
        heading_y = section_y + 12
        controls_y = heading_y + 34
        controls_size = 17 if can_continue else 19

        draw_divider(screen, width // 2, section_y, 400, (255, 255, 255, 45))
        draw_text(screen, "Controls" if not can_continue else "Journey", 24, (173, 247, 209), width // 2, heading_y, bold=True)
        controls_end = draw_wrapped_lines(screen, control_lines, controls_size, (240, 240, 255), width // 2, controls_y, 4, 360)

        if can_continue:
            note_y = min(panel_rect.bottom - 40, controls_end + 14)
            draw_text(screen, "Your brightest chapter stays unlocked between runs.", 17, (255, 238, 196), width // 2, note_y)

        pygame.display.flip()

        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                return 'quit'
            if event.type == pygame.KEYDOWN:
                if event.key == pygame.K_RETURN:
                    return 'continue' if can_continue else 'new_game'
                if event.key == pygame.K_n and can_continue:
                    return 'new_game'
                if event.key == pygame.K_ESCAPE:
                    return 'quit'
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
        draw_text(screen, "The Gloom Won This Round", 34, (255, 221, 232), width // 2, 154, bold=True)
        draw_wrapped_lines(screen, lines, 21, (238, 234, 248), width // 2, 222, 6, 380)
        draw_hint_chips(screen, [("Enter: try again", (173, 247, 209)), ("Escape: rest", (255, 223, 166))], width // 2, 344)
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
        speaker = current_entry.get('speaker', '')

        draw_gradient(screen, (43, 46, 88), (157, 100, 175))
        panel_rect = pygame.Rect(width // 2 - 300, 82, 600, 396)
        draw_panel(screen, panel_rect, panel_color=(28, 27, 50), alpha=228)
        draw_text(screen, title, 16, (255, 223, 166), width // 2, 114, bold=True)
        draw_text(screen, "A gentle voice cuts through the gloom", 26, (255, 247, 225), width // 2, 142, bold=True)
        if speaker:
            draw_badge(screen, speaker, accent_color, width // 2, 186)
        draw_wrapped_lines(screen, body_lines, 20, (240, 242, 255), width // 2, 228, 6, 452)
        draw_divider(screen, width // 2, panel_rect.bottom - 78, 408, (255, 255, 255, 55))
        draw_text(screen, f"{index + 1}/{total_entries}", 16, (255, 223, 166), width // 2, panel_rect.bottom - 68, bold=True)
        draw_hint_chips(screen, [("Enter: next", (190, 255, 219)), ("Escape: skip", (255, 223, 166))], width // 2, panel_rect.bottom - 38)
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


def redemption_moment_screen(screen, width, height, title, body_lines, accent_color, duration_ms=900):
    snapshot = screen.copy()
    start_time = pygame.time.get_ticks()

    while True:
        elapsed = pygame.time.get_ticks() - start_time
        if elapsed >= duration_ms:
            return True

        screen.blit(snapshot, (0, 0))
        overlay = pygame.Surface((width, height), pygame.SRCALPHA)
        overlay.fill((18, 15, 33, 110))
        screen.blit(overlay, (0, 0))

        panel_rect = pygame.Rect(width // 2 - 220, height // 2 - 86, 440, 172)
        draw_panel(screen, panel_rect, panel_color=(40, 34, 62), alpha=236)
        draw_text(screen, title, 24, accent_color, width // 2, panel_rect.y + 30, bold=True)
        draw_wrapped_lines(screen, body_lines, 19, (247, 244, 255), width // 2, panel_rect.y + 74, 5, 320)
        pygame.display.flip()

        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                return False
            if event.type == pygame.KEYDOWN:
                return True

        pygame.time.wait(10)


def level_complete_screen(screen, width, height, title, body_lines, is_final=False):
    heading = f"{title} Restored!" if not is_final else "GiggleLand Is Laughing Again"

    while True:
        draw_gradient(screen, (55, 86, 135), (255, 193, 110))
        panel_rect = pygame.Rect(width // 2 - 278, 104, 556, 344)
        draw_panel(screen, panel_rect, panel_color=(34, 57, 88), alpha=220)
        draw_text(screen, heading, 36, (255, 247, 225), width // 2, 140, bold=True)
        draw_wrapped_lines(screen, body_lines, 22, (239, 247, 255), width // 2, 214, 8, 418)
        draw_hint_chips(
            screen,
            [("Enter: continue", (190, 255, 219)), ("Escape: stop here", (255, 223, 166))],
            width // 2,
            388,
        )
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


def draw_badge(surface, text, accent_color, center_x, y):
    font = get_font(15, bold=True)
    badge_width = font.size(text)[0] + 24
    badge_rect = pygame.Rect(center_x - badge_width // 2, y, badge_width, 24)
    badge_surface = pygame.Surface((badge_rect.width, badge_rect.height), pygame.SRCALPHA)
    pygame.draw.rect(badge_surface, (*accent_color, 55), badge_surface.get_rect(), border_radius=14)
    pygame.draw.rect(badge_surface, (*accent_color, 180), badge_surface.get_rect(), 1, border_radius=14)
    surface.blit(badge_surface, badge_rect.topleft)
    draw_text(surface, text, 15, accent_color, center_x, y + 3, bold=True)


def draw_divider(surface, center_x, y, width, color):
    divider_surface = pygame.Surface((width, 2), pygame.SRCALPHA)
    pygame.draw.line(divider_surface, color, (0, 1), (width, 1), 2)
    surface.blit(divider_surface, (center_x - width // 2, y))


def draw_hint_chips(surface, hints, center_x, y):
    font = get_font(15, bold=True)
    chip_specs = []
    total_width = 0
    for label, color in hints:
        width = font.size(label)[0] + 20
        chip_specs.append((label, color, width))
        total_width += width
    total_width += max(0, len(chip_specs) - 1) * 10

    current_x = center_x - total_width // 2
    for label, color, chip_width in chip_specs:
        chip_rect = pygame.Rect(current_x, y, chip_width, 24)
        chip_surface = pygame.Surface((chip_rect.width, chip_rect.height), pygame.SRCALPHA)
        pygame.draw.rect(chip_surface, (*color, 38), chip_surface.get_rect(), border_radius=13)
        pygame.draw.rect(chip_surface, (*color, 150), chip_surface.get_rect(), 1, border_radius=13)
        surface.blit(chip_surface, chip_rect.topleft)
        draw_text(surface, label, 15, color, chip_rect.centerx, chip_rect.y + 3, bold=True)
        current_x += chip_width + 10


def wrap_text(text, font, max_width):
    words = text.split()
    if not words:
        return ['']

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
    font = get_font(size)
    current_y = start_y
    line_height = font.get_height()

    for line in lines:
        if line == '':
            current_y += line_height // 2
            continue

        for wrapped_line in wrap_text(line, font, max_width):
            text_surface = font.render(wrapped_line, True, color)
            text_rect = text_surface.get_rect()
            text_rect.midtop = (center_x, current_y)
            surface.blit(text_surface, text_rect)
            current_y += line_height + gap

    return current_y


def draw_text(surface, text, size, color, x, y, bold=False):
    font = get_font(size, bold=bold)
    text_surface = font.render(text, True, color)
    text_rect = text_surface.get_rect()
    text_rect.midtop = (x, y)
    surface.blit(text_surface, text_rect)
