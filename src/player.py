import pygame

from character_visuals import PlayerVisualController
from sound_manager import play_sound


class Player:
    def __init__(self, x, y):
        self.x = float(x)
        self.y = float(y)
        self.start_x = float(x)
        self.start_y = float(y)
        self.width = 32
        self.height = 64
        self.original_height = 64
        self.max_health = 6
        self.health = 6
        self.lives = 3
        self.direction = "right"
        self.horizontal_velocity = 0.0
        self.vertical_velocity = 0.0
        self.acceleration = 0.7
        self.friction = 0.55
        self.max_run_speed = 5.8
        self.gravity_acceleration = 0.72
        self.max_fall_speed = 12
        self.jump_velocity = -12.8
        self.jumping = False
        self.crouching = False
        self.grounded = False
        self.coyote_time_frames = 8
        self.jump_buffer_frames = 8
        self.coyote_timer = 0
        self.jump_buffer_timer = 0
        self.jump_was_held = False
        self.damage_cooldown = 0
        self.visuals = PlayerVisualController()

    def draw(self, screen, scroll_x_offset, scroll_y_offset):
        self.visuals.draw(screen, self, scroll_x_offset, scroll_y_offset)

    def update_visuals(self):
        self.visuals.update(self)

    def get_rect(self):
        return pygame.Rect(int(self.x), int(self.y), self.width, self.height)

    def apply_horizontal_input(self, move_direction):
        if move_direction < 0:
            self.direction = "left"
            self.horizontal_velocity = max(self.horizontal_velocity - self.acceleration, -self.max_run_speed)
        elif move_direction > 0:
            self.direction = "right"
            self.horizontal_velocity = min(self.horizontal_velocity + self.acceleration, self.max_run_speed)
        else:
            if self.horizontal_velocity > 0:
                self.horizontal_velocity = max(0, self.horizontal_velocity - self.friction)
            elif self.horizontal_velocity < 0:
                self.horizontal_velocity = min(0, self.horizontal_velocity + self.friction)

    def queue_jump(self):
        self.jump_buffer_timer = self.jump_buffer_frames

    def update_motion(self):
        if self.grounded:
            self.coyote_timer = self.coyote_time_frames
        elif self.coyote_timer > 0:
            self.coyote_timer -= 1

        if self.jump_buffer_timer > 0:
            self.jump_buffer_timer -= 1

        if self.jump_buffer_timer > 0 and self.coyote_timer > 0:
            self.vertical_velocity = self.jump_velocity
            self.grounded = False
            self.jumping = True
            self.coyote_timer = 0
            self.jump_buffer_timer = 0
            self.visuals.on_jump_launch()
            play_sound("jump")

        self.vertical_velocity = min(self.vertical_velocity + self.gravity_acceleration, self.max_fall_speed)
        self.x += self.horizontal_velocity
        self.y += self.vertical_velocity

    def land_on(self, top_y):
        just_landed = not self.grounded
        self.y = float(top_y)
        self.vertical_velocity = 0
        self.grounded = True
        self.jumping = False
        self.coyote_timer = self.coyote_time_frames
        if just_landed:
            self.visuals.on_landed()
            play_sound("land")

    def bump_head(self, new_y):
        self.y = float(new_y)
        self.vertical_velocity = max(0, self.vertical_velocity)

    def crouch(self, crouching):
        if crouching and not self.crouching and self.grounded:
            self.y += self.height // 2
            self.height = self.original_height // 2
        elif not crouching and self.crouching:
            self.y -= self.height
            self.height = self.original_height
        self.crouching = crouching

    def take_damage(self, damage):
        damage_applied = False
        if self.damage_cooldown <= 0:
            self.health -= damage
            self.damage_cooldown = 45
            self.vertical_velocity = min(self.vertical_velocity, -5)
            self.horizontal_velocity *= -0.5
            self.visuals.on_hurt()
            damage_applied = True

        if self.health <= 0:
            self.lives -= 1
            if damage_applied:
                play_sound("life_lost")
            self.reset()
            return True

        if damage_applied:
            play_sound("hurt")
        return False

    def reset(self):
        self.x = self.start_x
        self.y = self.start_y
        self.health = self.max_health
        self.horizontal_velocity = 0
        self.vertical_velocity = 0
        self.grounded = False
        self.jumping = False
        self.crouching = False
        self.height = self.original_height
        self.coyote_timer = 0
        self.jump_buffer_timer = 0
        self.jump_was_held = False
        self.damage_cooldown = 0
        self.visuals.reset()

    def update_start_position(self, x, y):
        self.start_x = float(x)
        self.start_y = float(y)
        self.x = float(x)
        self.y = float(y)
