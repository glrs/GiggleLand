import os
import sys

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from src.game_objects import Gigglestone, Goal, Spike
from src.game_platform import Platform


def build_level_data():
    return {
        'name': 'Dancing Beach',
        'subtitle': 'The palm trees are almost swaying again.',
        'objective_hint': 'Sweep up the last Gigglestones and sprint to the gate.',
        'intro_dialogue': [
            {
                'speaker': 'Wave Whistler',
                'accent': (123, 240, 172),
                'lines': [
                    'The beach used to dance all day with the tide.',
                    'Dr. Gloom muffled the music, but the breeze still remembers the rhythm.',
                ],
            },
            {
                'speaker': 'Wave Whistler',
                'accent': (255, 223, 166),
                'lines': [
                    'This chapter is gentler, but do not lose your bounce.',
                    'Gather the last stones here and race the laughter to the finish.',
                ],
            },
        ],
        'complete_text': [
            'The beach is singing with color again.',
            'This is a strong foundation for the next chapter.',
        ],
        'theme': {
            'sky_top_gloom': (78, 92, 112),
            'sky_bottom_gloom': (143, 136, 122),
            'sky_top_joy': (79, 201, 255),
            'sky_bottom_joy': (255, 226, 145),
            'mist_color': (31, 57, 74),
            'sun_gloom': (168, 174, 182),
            'sun_joy': (255, 239, 159),
        },
        'platform_style': {
            'top_gloom': (157, 151, 136),
            'top_joy': (249, 214, 132),
            'body_gloom': (115, 105, 98),
            'body_joy': (206, 162, 96),
            'trim_gloom': (196, 198, 203),
            'trim_joy': (255, 249, 236),
            'detail': 'foam',
            'foam_gloom': (192, 194, 201),
            'foam_joy': (255, 250, 238),
        },
        'decorations': [
            {'type': 'palm_tree', 'x': 120, 'y': 545, 'height': 125, 'color': (100, 228, 142)},
            {'type': 'shell', 'x': 330, 'y': 548, 'size': 24, 'color': (255, 168, 151)},
            {'type': 'beach_ball', 'x': 780, 'y': 470, 'size': 24},
            {'type': 'palm_tree', 'x': 1160, 'y': 462, 'height': 110, 'color': (123, 240, 172)},
            {'type': 'shell', 'x': 1480, 'y': 520, 'size': 28, 'color': (255, 213, 142)},
            {'type': 'beach_ball', 'x': 1880, 'y': 435, 'size': 26},
        ],
        'platforms': [
            Platform(0, 540, 340, 40),
            Platform(420, 500, 220, 28),
            Platform(760, 452, 240, 28),
            Platform(1120, 410, 260, 28),
            Platform(1500, 470, 250, 28),
            Platform(1850, 420, 210, 28),
        ],
        'gigglestones': [
            Gigglestone(200, 500, 18),
            Gigglestone(880, 410, 18),
            Gigglestone(1600, 428, 18),
        ],
        'spikes': [
            Spike(660, 560, 40, 15),
            Spike(1410, 560, 40, 15),
        ],
        'level_height': 1000,
        'level_width': 2150,
        'goal': Goal(1925, 352),
        'scroll_x_offset': 0,
        'scroll_y_offset': 0,
        'start_x': 100,
        'start_y': 476,
    }


level_data = build_level_data()


def reset_level_data(level):
    level.level_data = build_level_data()
    return level.level_data
