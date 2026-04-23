import json
import os

SAVE_FILE_NAME = 'save_data.json'


def get_save_path():
    project_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    return os.path.join(project_root, SAVE_FILE_NAME)


def get_default_save_data():
    return {
        'unlocked_level': 1,
    }


def load_save_data():
    save_path = get_save_path()
    if not os.path.exists(save_path):
        return get_default_save_data()

    try:
        with open(save_path, 'r', encoding='utf-8') as save_file:
            loaded_data = json.load(save_file)
    except (json.JSONDecodeError, OSError, ValueError):
        return get_default_save_data()

    save_data = get_default_save_data()
    save_data['unlocked_level'] = max(1, int(loaded_data.get('unlocked_level', 1)))
    return save_data


def has_saved_progress():
    return os.path.exists(get_save_path())


def write_save_data(save_data):
    safe_data = get_default_save_data()
    safe_data['unlocked_level'] = max(1, int(save_data.get('unlocked_level', 1)))

    with open(get_save_path(), 'w', encoding='utf-8') as save_file:
        json.dump(safe_data, save_file, indent=2)


def unlock_level(level_number):
    save_data = load_save_data()
    if level_number > save_data['unlocked_level']:
        save_data['unlocked_level'] = level_number
        write_save_data(save_data)
    elif not has_saved_progress():
        write_save_data(save_data)


def clear_save_data():
    save_path = get_save_path()
    if os.path.exists(save_path):
        try:
            os.remove(save_path)
        except OSError:
            pass
