import sys
import os

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import pygame
import sys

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

    # Check for collisions with platforms
    for platform in level_data['platforms']:
        platform_rect = platform.get_rect()

        if player_rect.colliderect(platform_rect):
            collided = True
            # Horizontal collision
            if prev_x + player.width <= platform_rect.left or prev_x >= platform_rect.right:
                player.x = prev_x
            # Vertical collision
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

    # Check for collisions with spikes
    for spike in level_data['spikes']:
        if player_rect.colliderect(spike.get_rect()):
            player_lost_life = player.take_damage(1)  # Adjust the damage value as needed
            if player_lost_life:
                if player.lives <= 0:
                    return "game_over"
                else:
                    return "player_lost_life"

    # Check for collisions with gigglestones
    collected_gigglestones = 0
    for gigglestone in level_data['gigglestones']:
        if player_rect.colliderect(gigglestone.get_rect()) and not gigglestone.collected:
            gigglestone.collected = True
            score.increase_score(1)  # You can adjust the points as needed
            # level_data['gigglestones'].remove(gigglestone)  # Remove the gigglestone when collected
            collected_gigglestones += 1

    score.update_collected_percentage(collected_gigglestones, len(level_data['gigglestones']))

    return collided


def check_goal_collision(player, goal):
    player_rect = player.get_rect()
    goal_rect = goal.get_rect()

    if player_rect.colliderect(goal_rect):
        return True

    return False


def get_colliding_platform(player, level_data):
    player_rect = player.get_rect()
    for platform in level_data['platforms']:
        if player_rect.colliderect(platform.get_rect()):
            return platform.get_rect()
    return None


def handle_events():
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            pygame.quit()
            sys.exit()


def handle_key_presses(player, keys):
    if keys[pygame.K_LEFT]:
        if player.direction == "right":
            player.direction = "left"
            player.velocity = 0  # Reset velocity when changing direction
        player.velocity += player.acceleration
        if player.velocity > player.max_velocity:
            player.velocity = player.max_velocity
        player.x -= player.velocity  # Move left by subtracting velocity
        if player.x < 0:  # Prevent the player from moving past the left edge of the level
            player.x = 0
    elif keys[pygame.K_RIGHT]:
        if player.direction == "left":
            player.direction = "right"
            player.velocity = 0  # Reset velocity when changing direction
        player.velocity += player.acceleration
        if player.velocity > player.max_velocity:
            player.velocity = player.max_velocity
        player.x += player.velocity  # Move right by adding velocity
        # if player.x > level_data['level_width'] - player.width:  # Prevent the player from moving past the right edge of the level
        #     player.x = level_data['level_width'] - player.width
    else:
        # Slow down the player when no movement key is pressed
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


def draw_objects(screen, level_data, player, scroll_y_offset):
    screen.fill((0, 0, 255))  # Fill the screen with a blue background

    # Calculate the horizontal scroll offset based on the player's position
    screen_width = screen.get_width()
    half_screen_width = screen_width // 2
    scroll_x_offset = player.x - half_screen_width

    # Clamp the horizontal scroll offset to the level's edges
    if scroll_x_offset < 0:
        scroll_x_offset = 0
    elif scroll_x_offset > level_data['level_width'] - screen_width:
        scroll_x_offset = level_data['level_width'] - screen_width

    # Draw platforms
    for platform in level_data['platforms']:
        platform.draw(screen, scroll_x_offset, scroll_y_offset)

    # Draw gigglestones
    for gigglestone in level_data['gigglestones']:
        gigglestone.draw(screen, scroll_x_offset, scroll_y_offset)

    # Draw spikes
    for spike in level_data['spikes']:
        spike.draw(screen, scroll_x_offset, scroll_y_offset)

    # Draw the goal object
    level_data['goal'].draw(screen, scroll_x_offset, scroll_y_offset)


def player_lost(player):
    if player.y > HEIGHT:
        player.lives -= 1
        if player.lives > 0:
            player.reset()
            return False
        else:
            return True
    elif player.health <= 0 and player.lives <= 0:
        return True
    return False


def player_init(level_data):
    return Player(level_data['start_x'], level_data['start_y'])



def run_game(score, level_data, player):
    global screen

    # Initialize Pygame if not already initialized
    if not pygame.get_init():
        pygame.init()

    screen = pygame.display.set_mode((WIDTH, HEIGHT))
    pygame.display.set_caption('GiggleLand')

    clock = pygame.time.Clock()

    lost = False

    print("Starting run_game loop")

    # Game loop
    while not lost:
        clock.tick(FPS)

        # Handle events
        run = handle_events()

        # Check for key presses and update player position
        keys = pygame.key.get_pressed()
        handle_key_presses(player, keys)

        # Store player's previous position
        prev_x = player.x
        prev_y = player.y

        player.y += player.gravity

        # Check if the player is lost
        lost = player_lost(player)

        # Check for collisions and revert player position if necessary
        collision_result = check_collisions(player, level_data, prev_x, prev_y, score)

        if collision_result == "game_over":
            lost = True
            return False, player  # This will signal that the game is over
        elif collision_result == "player_lost_life":
            player.reset()  # Reset the player's position and health

        # Decrease the damage cooldown value
        player.damage_cooldown -= 1

        # Update the scroll_x_offset based on player's x position
        scroll_x_threshold = WIDTH // 2  # Change the threshold to half the screen width
        if player.x - level_data['scroll_x_offset'] < scroll_x_threshold:
            level_data['scroll_x_offset'] = max(player.x - scroll_x_threshold, 0)
        elif player.x - level_data['scroll_x_offset'] > WIDTH - scroll_x_threshold:
            level_data['scroll_x_offset'] = min(player.x - (WIDTH - scroll_x_threshold), level_data['level_width'] - WIDTH)

        # Update the scroll y offset
        scroll_threshold = HEIGHT // 3  # Change the threshold to 1/3 of the screen height
        # scroll_speed = 5  # Adjust this value to control the scrolling speed
        if player.y - level_data['scroll_y_offset'] < scroll_threshold:
            level_data['scroll_y_offset'] = max(player.y - scroll_threshold, 0)
        elif player.y - level_data['scroll_y_offset'] > HEIGHT - scroll_threshold:
            level_data['scroll_y_offset'] = min(player.y - (HEIGHT - scroll_threshold), level_data['level_height'] - HEIGHT)


        # Draw game objects
        draw_objects(screen, level_data, player, level_data['scroll_y_offset'])

        # Draw the player
        player.draw(screen, level_data['scroll_x_offset'], level_data['scroll_y_offset'])

        # Draw the score
        score.draw(screen, player)

        # Update the display
        pygame.display.flip()

        # In the main game loop, after calling check_collisions()
        level_completed = check_goal_collision(player, level_data['goal'])
        if level_completed:
            print("Level completed!")
            break

    return level_completed, player


def main():
    # Initialize Pygame if not already initialized
    if not pygame.get_init():
        pygame.init()

    screen = pygame.display.set_mode((WIDTH, HEIGHT))
    pygame.display.set_caption('GiggleLand')

    score = Score(WIDTH, current_level=1)
    level = load_level(score.level)
    level_data = level.level_data

    if level_data is None:
        print("Failed to load the first level.")
        return

    player = player_init(level_data)

    # Show start screen
    if not start_screen(screen, WIDTH, HEIGHT):
        pygame.quit()
        return

    print("Starting main game loop")
    running = True

    while running:
        level_completed, player = run_game(score, level_data, player)

        if level_completed:
            score.increase_level()
            level = load_level(score.level)

            if level: # Check if there are no more levels available
                level_data = level.level_data

                # Update the player's position to the new level's starting position
                player.update_start_position(level.level_data['start_x'], level.level_data['start_y'])
            else:
                break  # Exit the loop if all levels are completed
        else:
            if player.lives <= 0:
                # Display the game over screen and wait for the user's choice
                restart = game_over_screen(screen, WIDTH, HEIGHT)
                if restart:
                    score.reset()  # Reset the score and start from level 1
                    level = load_level(score.level)
                    level_data = level.level_data if level else None

                    # Reset the player's lives and position
                    # player.reset(reset_lives=True, start_x=level_data['start_x'], start_y=level_data['start_y'])
                    del player
                    player = player_init(level_data)
                else:
                    break # Exit the loop if the game is quit or all levels are completed
            else:
                # If the player has lives left, simply restart the current level
                level_data = level.reset()
                # player.reset() # Reseting player when health is 0 is currently handled by player.take_damage()

    pygame.quit()
    print("Thanks for playing!")


if __name__ == "__main__":
    main()
