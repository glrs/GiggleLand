import os
import sys

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from src.game_objects import Bully, Gigglestone, Goal, Spike
from src.game_platform import Platform


def build_level_data():
    return {
        'name': 'Candy Forest',
        'subtitle': 'The sugar pines have forgotten how to grin.',
        'objective_hint': 'Collect every Gigglestone and reach the bright gate.',
        'intro_dialogue': [
            {
                'speaker': 'Sprout Scout',
                'accent': (173, 247, 209),
                'lines': [
                    'Candy Forest used to sparkle like a parade float.',
                    'Now Grumble Kid stomps around because Dr. Gloom told him smiles are silly.',
                ],
            },
            {
                'speaker': 'Sprout Scout',
                'accent': (255, 223, 166),
                'lines': [
                    'Collect every Gigglestone you can find.',
                    'When your joy is bright enough, share it with Grumble Kid and the gate will wake up.',
                ],
            },
        ],
        'redeem_dialogue': [
            {
                'speaker': 'Grumble Kid',
                'accent': (255, 214, 141),
                'lines': [
                    'Whoa... warm fuzzies? That is new.',
                    'I thought being gloomy was the only way to be tough.',
                ],
            },
            {
                'speaker': 'Grumble Kid',
                'accent': (190, 255, 219),
                'lines': [
                    'The gate should glow for you now.',
                    'Go on. I am going to help the candy trees practice smiling again.',
                ],
            },
        ],
        'complete_text': [
            'Candy Forest twirls back into color.',
            'Grumble Kid is laughing instead of blocking the path.',
        ],
        'theme': {
            'sky_top_gloom': (64, 56, 96),
            'sky_bottom_gloom': (122, 101, 130),
            'sky_top_joy': (92, 188, 255),
            'sky_bottom_joy': (255, 199, 236),
            'mist_color': (46, 31, 70),
            'sun_gloom': (162, 136, 173),
            'sun_joy': (255, 236, 150),
        },
        'platform_style': {
            'top_gloom': (139, 126, 161),
            'top_joy': (255, 128, 188),
            'body_gloom': (94, 78, 117),
            'body_joy': (255, 201, 126),
            'trim_gloom': (196, 188, 217),
            'trim_joy': (255, 248, 250),
            'detail': 'sprinkles',
            'detail_palette': [(255, 236, 142), (125, 228, 255), (255, 162, 210)],
        },
        'decorations': [
            {'type': 'lollipop_tree', 'x': 110, 'y': 540, 'height': 120, 'color': (255, 102, 166)},
            {'type': 'gumdrop', 'x': 255, 'y': 545, 'size': 30, 'color': (166, 110, 255)},
            {'type': 'lollipop_tree', 'x': 540, 'y': 510, 'height': 95, 'color': (255, 183, 90)},
            {'type': 'gumdrop', 'x': 760, 'y': 470, 'size': 24, 'color': (112, 221, 179)},
            {'type': 'lollipop_tree', 'x': 1120, 'y': 455, 'height': 110, 'color': (255, 135, 200)},
            {'type': 'gumdrop', 'x': 1340, 'y': 480, 'size': 26, 'color': (255, 205, 105)},
            {'type': 'lollipop_tree', 'x': 1760, 'y': 520, 'height': 130, 'color': (118, 219, 255)},
            {'type': 'gumdrop', 'x': 2020, 'y': 430, 'size': 28, 'color': (255, 142, 164)},
            {'type': 'candy_cane', 'x': 1460, 'y': 462, 'height': 92},
        ],
        'platforms': [
            Platform(0, 540, 300, 40),
            Platform(360, 500, 220, 28),
            Platform(660, 440, 210, 28),
            Platform(960, 390, 230, 28),
            Platform(1280, 450, 230, 28),
            Platform(1620, 500, 250, 28),
            Platform(1940, 405, 180, 28),
        ],
        'gigglestones': [
            Gigglestone(170, 500, 18),
            Gigglestone(470, 458, 18),
            Gigglestone(1080, 348, 18),
            Gigglestone(1725, 458, 18),
        ],
        'spikes': [
            Spike(285, 500, 40, 15),
            Spike(890, 560, 40, 15),
            Spike(1520, 560, 40, 15),
        ],
        'bully': Bully(1705, 432, patrol_left=1650, patrol_right=1845, speed=2, name='Grumble Kid'),
        'level_height': 1000,
        'level_width': 2200,
        'goal': Goal(2028, 336),
        'scroll_x_offset': 0,
        'scroll_y_offset': 0,
        'start_x': 120,
        'start_y': 476,
    }


level_data = build_level_data()


def reset_level_data(level):
    level.level_data = build_level_data()
    return level.level_data
