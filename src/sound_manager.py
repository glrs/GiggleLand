from pathlib import Path

import pygame


REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_SFX_DIR = REPO_ROOT / "assets" / "audio" / "sfx"

SOUND_FILES = {
    "jump": "jump.ogg",
    "land": "land.ogg",
    "hurt": "hurt.ogg",
    "life_lost": "life_lost.ogg",
    "gigglestone_collect": "gigglestone_collect.ogg",
    "enemy_redeem": "enemy_redeem.ogg",
}

SOUND_VOLUMES = {
    "jump": 0.45,
    "land": 0.35,
    "hurt": 0.55,
    "life_lost": 0.65,
    "gigglestone_collect": 0.55,
    "enemy_redeem": 0.65,
}


class SoundManager:
    def __init__(self, sfx_dir=DEFAULT_SFX_DIR):
        self.sfx_dir = Path(sfx_dir)
        self.enabled = True
        self._mixer_ready = False
        self._sounds = {}
        self._missing = set()

    def configure(self):
        if pygame.mixer.get_init():
            self._mixer_ready = True
            return

        # Smaller buffers trade a little CPU for snappier short SFX playback.
        pygame.mixer.pre_init(44100, -16, 2, 512)

    def preload(self):
        if not self.enabled:
            return

        for sound_name in SOUND_FILES:
            self._get_sound(sound_name)

    def play(self, sound_name):
        if not self.enabled:
            return

        sound = self._get_sound(sound_name)
        if sound is None:
            return

        sound.play()

    def _get_sound(self, sound_name):
        if sound_name in self._sounds:
            return self._sounds[sound_name]
        if sound_name in self._missing:
            return None

        filename = SOUND_FILES.get(sound_name)
        if filename is None:
            self._missing.add(sound_name)
            return None

        if not self._ensure_mixer_ready():
            return None

        sound_path = self.sfx_dir / filename
        if not sound_path.exists():
            self._missing.add(sound_name)
            return None

        try:
            sound = pygame.mixer.Sound(str(sound_path))
        except pygame.error:
            self._missing.add(sound_name)
            return None

        sound.set_volume(SOUND_VOLUMES.get(sound_name, 0.5))
        self._sounds[sound_name] = sound
        return sound

    def _ensure_mixer_ready(self):
        if self._mixer_ready:
            return True
        if pygame.mixer.get_init():
            self._mixer_ready = True
            return True

        try:
            pygame.mixer.init()
        except pygame.error:
            self.enabled = False
            return False

        self._mixer_ready = True
        return True


_sound_manager = SoundManager()


def configure_audio():
    _sound_manager.configure()


def preload_sounds():
    _sound_manager.preload()


def play_sound(sound_name):
    _sound_manager.play(sound_name)
