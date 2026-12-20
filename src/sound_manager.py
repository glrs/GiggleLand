import os
from array import array
from pathlib import Path

import pygame


REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_SFX_DIR = REPO_ROOT / "assets" / "audio" / "sfx"
AUDIO_FREQUENCY = 44100
AUDIO_SIZE = -16
AUDIO_CHANNELS = 2
AUDIO_BUFFER = int(os.environ.get("GIGGLELAND_AUDIO_BUFFER", "256"))
KEEPALIVE_SECONDS = 1
DEBUG_SFX = os.environ.get("GIGGLELAND_SFX_DEBUG") == "1"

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
        self._keepalive_sound = None
        self._keepalive_channel = None

    def configure(self):
        if pygame.mixer.get_init():
            self._mixer_ready = True
            self._debug(f"mixer already initialized: {pygame.mixer.get_init()}")
            self._start_keepalive()
            return

        # Open the mixer before pygame.init() can choose higher-latency defaults.
        pygame.mixer.pre_init(AUDIO_FREQUENCY, AUDIO_SIZE, AUDIO_CHANNELS, AUDIO_BUFFER)
        if self._ensure_mixer_ready():
            pygame.mixer.set_num_channels(16)
            self._start_keepalive()
            self._debug(f"mixer initialized: {pygame.mixer.get_init()}, requested buffer={AUDIO_BUFFER}")

    def preload(self):
        if not self.enabled:
            return

        self._start_keepalive()
        for sound_name in SOUND_FILES:
            self._get_sound(sound_name)
        self._debug(f"preloaded sounds: {sorted(self._sounds)}")

    def play(self, sound_name):
        if not self.enabled:
            return

        sound = self._get_sound(sound_name)
        if sound is None:
            return

        self._start_keepalive()
        self._debug(f"play {sound_name}: tick={pygame.time.get_ticks()}ms length={sound.get_length():.3f}s")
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
            self._debug(f"missing sound: {sound_path}")
            return None

        try:
            sound = pygame.mixer.Sound(str(sound_path))
        except pygame.error as error:
            self._missing.add(sound_name)
            self._debug(f"failed loading {sound_path}: {error}")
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
            pygame.mixer.init(
                frequency=AUDIO_FREQUENCY,
                size=AUDIO_SIZE,
                channels=AUDIO_CHANNELS,
                buffer=AUDIO_BUFFER,
            )
        except pygame.error as error:
            self.enabled = False
            self._debug(f"audio disabled: {error}")
            return False

        self._mixer_ready = True
        return True

    def _start_keepalive(self):
        if not self._mixer_ready or not self.enabled:
            return
        if self._keepalive_channel is not None and self._keepalive_channel.get_busy():
            return

        if self._keepalive_sound is None:
            sample_count = AUDIO_FREQUENCY * KEEPALIVE_SECONDS * AUDIO_CHANNELS
            # Alternate the quietest 16-bit samples so the stream stays active without being audible.
            samples = array("h", (1 if index % 2 == 0 else -1 for index in range(sample_count)))
            self._keepalive_sound = pygame.mixer.Sound(buffer=samples)

        self._keepalive_channel = self._keepalive_sound.play(loops=-1)
        self._debug("started near-silent audio keepalive")

    def _debug(self, message):
        if DEBUG_SFX:
            print(f"[sfx] {message}")


_sound_manager = SoundManager()


def configure_audio():
    _sound_manager.configure()


def preload_sounds():
    _sound_manager.preload()


def play_sound(sound_name):
    _sound_manager.play(sound_name)
