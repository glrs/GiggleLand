import importlib
import os


class Level:
    def __init__(self, level_data, reset_func):
        self.level_data = level_data
        self.reset_func = reset_func

    def reset(self):
        # Reset the player's position
        self.reset_func(self)


def load_level(level_number):
    try:
        levels_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'levels')
        level_module_name = f"level_{level_number}"
        spec = importlib.util.spec_from_file_location(level_module_name, os.path.join(levels_path, f"{level_module_name}.py"))
        level_module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(level_module)
        level_data = level_module.level_data
        reset_func = level_module.reset_level_data
    except (ImportError, FileNotFoundError):
        return None  # No more levels available

    return Level(level_data, reset_func)


