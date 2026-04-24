import base64
import io
from pathlib import Path

import pygame


REPO_ROOT = Path(__file__).resolve().parent.parent


def load_embedded_image(name, group="ui"):
    asset_path = REPO_ROOT / "assets" / f"{group}_embedded" / f"{name}.b64"
    encoded = "".join(asset_path.read_text().split())
    image_bytes = base64.b64decode(encoded)
    return pygame.image.load(io.BytesIO(image_bytes), f"{name}.png").convert_alpha()


def load_image_with_fallback(name, fallback_path=None, group="ui"):
    try:
        return load_embedded_image(name, group=group)
    except (OSError, pygame.error, ValueError):
        if fallback_path is None:
            raise
        return pygame.image.load(fallback_path).convert_alpha()
