import sys
import os

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from src.game_objects import Gigglestone, Spike, Goal
from src.game_platform import Platform

level_data = {
    'platforms': [
        Platform(100, 500, 200, 20),
        Platform(350, 400, 200, 20),
        Platform(600, 300, 200, 20),
    ],
    'gigglestones': [
        Gigglestone(150, 470, 15),
        Gigglestone(400, 370, 15),
    ],
    'spikes': [
        Spike(200, 490, 40, 15),
        Spike(450, 390, 40, 15),
    ],
    'level_height': 1000,
    'level_width': 2000,
    'goal': Goal(750, 250),
    'scroll_x_offset': 0,
    'scroll_y_offset': 0,
    'start_x': 100,
    'start_y': 200,
}


def reset_level_data(level):
    # Reset gigglestones, enemies, and any other level-specific data here
    # For example:
    level.level_data['gigglestones'] = [
        Gigglestone(150, 450, 10),
        Gigglestone(400, 350, 10),
    ]

    return level.level_data
