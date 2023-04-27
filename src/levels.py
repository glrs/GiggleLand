# from levels import level_1
# from levels import level_2
# from levels import level_3
# from levels import level_4
# ...
# levels = [
#     level_1,
#     level_2,
#     # level_3,
#     # level_4,
#     # ...
# ]

import importlib
import copy
import os

def load_level(level_number, reset=False):
    try:
        levels_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'levels')
        level_module_name = f"level_{level_number}"
        spec = importlib.util.spec_from_file_location(level_module_name, os.path.join(levels_path, f"{level_module_name}.py"))
        level_module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(level_module)
        level_data = copy.deepcopy(level_module.level_data)
    except (ImportError, FileNotFoundError):
        return None  # No more levels available

    if reset:
        level_data.reset_level_data()

    return level_data


