import pygame

class Player:
    def __init__(self, x, y):
        self.x = x
        self.y = y
        self.start_x = x
        self.start_y = y
        self.width = 32
        self.height = 64
        self.original_height = 64
        self.max_health = 5
        self.health = 5
        self.lives = 3
        self.direction = "right"
        self.velocity = 0
        self.acceleration = 1
        self.max_velocity = 5
        self.gravity = 1
        self.jumping = False
        self.crouching = False
        self.damage_cooldown = 0  # Add a cooldown timer for taking damage

    def draw(self, screen, scroll_x_offset, scroll_y_offset):
        pygame.draw.rect(screen, (255, 0, 0), (self.x - scroll_x_offset, self.y - scroll_y_offset, self.width, self.height))

    def get_rect(self):
        return pygame.Rect(self.x, self.y, self.width, self.height)
    
    def jump(self):
        if not self.jumping:
            self.y -= 150  # Adjust the jump height as needed.
            self.jumping = True

    def crouch(self, crouching):
        if crouching and not self.crouching:
            self.y += self.height // 2
            self.height = self.original_height // 2
        elif not crouching and self.crouching:
            self.y -= self.height
            self.height = self.original_height
        self.crouching = crouching

    def take_damage(self, damage):
        if self.damage_cooldown <= 0:
            self.health -= damage
            self.damage_cooldown = 30  # Set the cooldown timer to 30 frames

        if self.health <= 0:
            self.lives -= 1
            self.reset()
            return True  # Return True if the player's health is depleted
        return False

    def reset(self, reset_lives=False):
        self.x = self.start_x
        self.y = self.start_y
        self.health = self.max_health  # Reset health to full
        self.jumping = False
        self.gravity = 0
        if reset_lives:
            self.lives = 3

    def update_start_position(self, x, y):
        self.start_x = x
        self.start_y = y
        self.x = x
        self.y = y

