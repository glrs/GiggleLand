import os
import sys

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from src.game_objects import Bully, Gigglestone, Goal, Spike
from src.game_platform import Platform


def build_level_data():
    return {
        'name': 'Melody Metropolis',
        'subtitle': 'The brass balconies have forgotten their encore.',
        'objective_hint': 'Let the rooftops sing again and reach the glowing gate.',
        'intro_dialogue': [
            {
                'speaker': 'City Guide',
                'accent': (160, 244, 225),
                'lines': [
                    'Melody Metropolis used to swing from rooftop to rooftop.',
                    'Now the speaker towers only mumble because Dr. Gloom talked the city into stage fright.',
                ],
            },
            {
                'speaker': 'City Guide',
                'accent': (255, 223, 166),
                'lines': [
                    'Collect every Gigglestone you can hear humming.',
                    'When the rhythm comes back, share it with Mope Maestro so the final gate will join the chorus.',
                ],
            },
        ],
        'redeem_dialogue': [
            {
                'speaker': 'Mope Maestro',
                'accent': (255, 214, 141),
                'lines': [
                    'Wait... the rooftops are humming with me again.',
                    'Dr. Gloom told me quiet was classy, but this feels much better.',
                ],
            },
            {
                'speaker': 'Mope Maestro',
                'accent': (190, 255, 219),
                'lines': [
                    'Go on and take the gate. I am going to help the tuba towers belt out their encore.',
                ],
            },
        ],
        'complete_text': [
            'Melody Metropolis erupts into applause.',
            'GiggleLand is laughing loudly enough to wake the whole world back up.',
        ],
        'theme': {
            'sky_top_gloom': (52, 58, 96),
            'sky_bottom_gloom': (120, 91, 117),
            'sky_top_joy': (108, 210, 255),
            'sky_bottom_joy': (255, 180, 126),
            'mist_color': (31, 25, 56),
            'sun_gloom': (155, 142, 172),
            'sun_joy': (255, 231, 125),
        },
        'platform_style': {
            'top_gloom': (156, 148, 173),
            'top_joy': (255, 194, 109),
            'body_gloom': (92, 85, 123),
            'body_joy': (255, 132, 167),
            'trim_gloom': (212, 209, 220),
            'trim_joy': (255, 248, 240),
            'detail': 'keys',
            'ivory_gloom': (208, 206, 214),
            'ivory_joy': (255, 250, 242),
            'ebony_gloom': (78, 83, 105),
            'ebony_joy': (87, 52, 120),
        },
        'decorations': [
            {'type': 'note_lamp', 'x': 132, 'y': 540, 'height': 126, 'color': (255, 208, 120)},
            {'type': 'speaker_stack', 'x': 430, 'y': 494, 'width': 56, 'height': 84, 'color': (125, 98, 176), 'cone_color': (255, 209, 132)},
            {'type': 'drum_bloom', 'x': 790, 'y': 448, 'size': 24, 'color': (255, 134, 150), 'rim_color': (255, 245, 228)},
            {'type': 'horn_flower', 'x': 1080, 'y': 392, 'height': 82, 'color': (255, 203, 92), 'stem_color': (98, 220, 172)},
            {'type': 'note_lamp', 'x': 1460, 'y': 540, 'height': 118, 'color': (255, 174, 95)},
            {'type': 'speaker_stack', 'x': 1855, 'y': 495, 'width': 60, 'height': 90, 'color': (136, 106, 188), 'cone_color': (255, 220, 152)},
            {'type': 'drum_bloom', 'x': 2148, 'y': 438, 'size': 26, 'color': (255, 159, 122), 'rim_color': (255, 245, 214)},
            {'type': 'horn_flower', 'x': 2390, 'y': 386, 'height': 78, 'color': (255, 226, 110), 'stem_color': (118, 232, 188)},
        ],
        'platforms': [
            Platform(0, 540, 300, 40),
            Platform(360, 500, 220, 28),
            Platform(700, 446, 220, 28),
            Platform(1020, 392, 240, 28),
            Platform(1370, 446, 220, 28),
            Platform(1710, 500, 250, 28),
            Platform(2040, 438, 220, 28),
            Platform(2320, 384, 180, 28),
        ],
        'gigglestones': [
            Gigglestone(190, 500, 18),
            Gigglestone(470, 458, 18),
            Gigglestone(1120, 350, 18),
            Gigglestone(1835, 458, 18),
            Gigglestone(2390, 342, 18),
        ],
        'spikes': [
            Spike(320, 560, 40, 15),
            Spike(940, 560, 40, 15),
            Spike(1620, 560, 40, 15),
        ],
        'bully': Bully(2100, 370, patrol_left=2060, patrol_right=2240, speed=2, name='Mope Maestro'),
        'level_height': 1000,
        'level_width': 2520,
        'goal': Goal(2408, 316),
        'scroll_x_offset': 0,
        'scroll_y_offset': 0,
        'start_x': 120,
        'start_y': 476,
    }


level_data = build_level_data()


def reset_level_data(level):
    level.level_data = build_level_data()
    return level.level_data
