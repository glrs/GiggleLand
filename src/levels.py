import importlib
import os


class Level:
    def __init__(self, level_data, reset_func=None, level_factory=None):
        self.level_data = level_data
        self.reset_func = reset_func
        self.level_factory = level_factory

    def reset(self):
        if self.reset_func is not None:
            updated_level_data = self.reset_func(self)
            if updated_level_data is not None:
                self.level_data = updated_level_data
        elif self.level_factory is not None:
            self.level_data = self.level_factory()

        return self.level_data


def load_level(level_number):
    try:
        levels_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'levels')
        level_module_name = f"level_{level_number}"
        spec = importlib.util.spec_from_file_location(level_module_name, os.path.join(levels_path, f"{level_module_name}.py"))
        level_module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(level_module)

        level_factory = getattr(level_module, "build_level_data", None)
        level_data = level_factory() if level_factory is not None else level_module.level_data
        reset_func = getattr(level_module, "reset_level_data", None)
    except (ImportError, FileNotFoundError):
        return None

    return Level(level_data, reset_func=reset_func, level_factory=level_factory)
