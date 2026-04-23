import os
import sys

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import pygame

from ui_screens import start_screen, game_over_screen
from player import Player
from score import Score
from levels import load_level

# Set up the display
WIDTH = 800
HEIGHT = 600
FPS = 60


def check_collisions(player, level_data, prev_x, prev_y, score):
    collided = False
    player_rect = player.get_rect()

    for platform in level_data['platforms']:
        platform_rect = platform.get_rect()

        if player_rect.colliderect(platform_rect):
            collided = True
            if prev_x + player.width <= platform_rect.left or prev_x >= platform_rect.right:
                player.x = prev_x
            else:
                if prev_y < platform_rect.top:
                    player.y = platform_rect.top - player.height
                    player.jumping = False
                    player.gravity = 0
                elif prev_y + player.height > platform_rect.top:
                    player.y = platform_rect.bottom
                    player.jumping = True

    if not collided:
        player.jumping = True
        player.gravity = 6

    for spike in level_data['spikes']:
        if player_rect.colliderect(spike.get_rect()):
            player_lost_life = player.take_damage(1)
            if player_lost_life:
                if player.lives <= 0:
                    return "game_over"
                return "player_lost_life"

    for gigglestone in level_data['gigglestones']:
        if player_rect.colliderect(gigglestone.get_rect()) and not gigglestone.collected:
            gigglestone.collected = True
            score.increase_score(1)

    total_collected = sum(1 for gigglestone in level_data['gigglestones'] if gigglestone.collected)
    score.update_collected_percentage(total_collected, len(level_data['gigglestones']))

    return collided


def check_goal_collision(player, goal):
    player_rect = player.get_rect()
    goal_rect = goal.get_rect()
    return player_rect.colliderect(goal_rect)


def handle_events():
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            pygame.quit()
            sys.exit()


def handle_key_presses(player, keys):
    if keys[pygame.K_LEFT]:
        if player.direction == "right":
            player.direction = "left"
            player.velocity = 0
        player.velocity += player.acceleration
        if player.velocity > player.max_velocity:
            player.velocity = player.max_velocity
        player.x -= player.velocity
        if player.x < 0:
            player.x = 0
    elif keys[pygame.K_RIGHT]:
        if player.direction == "left":
            player.direction = "right"
            player.velocity = 0
        player.velocity += player.acceleration
        if player.velocity > player.max_velocity:
            player.velocity = player.max_velocity
        player.x += player.velocity
    else:
        if player.velocity > player.acceleration:
            player.velocity -= player.acceleration
        elif player.velocity < -player.acceleration:
            player.velocity += player.acceleration
        else:
            player.velocity = 0

    if keys[pygame.K_UP]:
        player.jump()
    if keys[pygame.K_DOWN]:
        player.crouch(True)
    else:
        player.crouch(False)


def draw_objects(screen, level_data, scroll_x_offset, scroll_y_offset):
    screen.fill((0, 0, 255))

    for platform in level_data['platforms']:
        platform.draw(screen, scroll_x_offset, scroll_y_offset)

    for gigglestone in level_data['gigglestones']:
        gigglestone.draw(screen, scroll_x_offset, scroll_y_offset)

    for spike in level_data['spikes']:
        spike.draw(screen, scroll_x_offset, scroll_y_offset)

    level_data['goal'].draw(screen, scroll_x_offset, scroll_y_offset)


def player_lost(player):
    if player.y > HEIGHT:
        player.lives -= 1
        if player.lives > 0:
            player.reset()
            return False
        return True
    elif player.health <= 0 and player.lives <= 0:
        return True
    return False


def player_init(level_data):
    return Player(level_data['start_x'], level_data['start_y'])


def reset_progress_for_level(score, level_data):
    score.update_collected_percentage(0, len(level_data['gigglestones']))


def run_game(score, level_data, player):
    global screen

    if not pygame.get_init():
        pygame.init()

    screen = pygame.display.set_mode((WIDTH, HEIGHT))
    pygame.display.set_caption('GiggleLand')

    clock = pygame.time.Clock()
    lost = False

    while not lost:
        clock.tick(FPS)

        handle_events()

        keys = pygame.key.get_pressed()
        handle_key_presses(player, keys)

        prev_x = player.x
        prev_y = player.y

        player.y += player.gravity
        lost = player_lost(player)

        collision_result = check_collisions(player, level_data, prev_x, prev_y, score)

        if collision_result == "game_over":
            lost = True
            return False, player
        elif collision_result == "player_lost_life":
            player.reset()

        player.damage_cooldown -= 1

        scroll_x_threshold = WIDTH // 2
        if player.x - level_data['scroll_x_offset'] < scroll_x_threshold:
            level_data['scroll_x_offset'] = max(player.x - scroll_x_threshold, 0)
        elif player.x - level_data['scroll_x_offset'] > WIDTH - scroll_x_threshold:
            level_data['scroll_x_offset'] = min(player.x - (WIDTH - scroll_x_threshold), level_data['level_width'] - WIDTH)

        scroll_y_threshold = HEIGHT // 3
        if player.y - level_data['scroll_y_offset'] < scroll_y_threshold:
            level_data['scroll_y_offset'] = max(player.y - scroll_y_threshold, 0)
        elif player.y - level_data['scroll_y_offset'] > HEIGHT - scroll_y_threshold:
            level_data['scroll_y_offset'] = min(player.y - (HEIGHT - scroll_y_threshold), level_data['level_height'] - HEIGHT)

        draw_objects(screen, level_data, level_data['scroll_x_offset'], level_data['scroll_y_offset'])
        player.draw(screen, level_data['scroll_x_offset'], level_data['scroll_y_offset'])
        score.draw(screen, player)

        pygame.display.flip()

        if check_goal_collision(player, level_data['goal']):
            print("Level completed!")
            break

    return check_goal_collision(player, level_data['goal']), player


def main():
    if not pygame.get_init():
        pygame.init()

    screen = pygame.display.set_mode((WIDTH, HEIGHT))
    pygame.display.set_caption('GiggleLand')

    score = Score(WIDTH, current_level=1)
    level = load_level(score.level)

    if level is None:
        print("Failed to load the first level.")
        return

    level_data = level.level_data
    reset_progress_for_level(score, level_data)
    player = player_init(level_data)

    if not start_screen(screen, WIDTH, HEIGHT):
        pygame.quit()
        return

    running = True
    while running:
        level_completed, player = run_game(score, level_data, player)

        if level_completed:
            score.increase_level()
            level = load_level(score.level)

            if level:
                level_data = level.level_data
                reset_progress_for_level(score, level_data)
                player.update_start_position(level_data['start_x'], level_data['start_y'])
                player.reset()
            else:
                break
        else:
            if player.lives <= 0:
                restart = game_over_screen(screen, WIDTH, HEIGHT)
                if restart:
                    score.reset()
                    level = load_level(score.level)
                    level_data = level.level_data if level else None
                    if level_data is None:
                        break

                    reset_progress_for_level(score, level_data)
                    player = player_init(level_data)
                else:
                    break
            else:
                level_data = level.reset()
                reset_progress_for_level(score, level_data)
                player.update_start_position(level_data['start_x'], level_data['start_y'])
                player.reset()

    pygame.quit()
    print("Thanks for playing!")


if __name__ == "__main__":
    main()
