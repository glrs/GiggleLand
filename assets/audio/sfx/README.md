# Sound effects

Put short OGG sound effects in this folder with these exact filenames:

- `jump.ogg`
- `land.ogg`
- `hurt.ogg`
- `life_lost.ogg`
- `gigglestone_collect.ogg`
- `enemy_redeem.ogg`

The game loads these files through `src/sound_manager.py`. Missing files are ignored, so sound effects can be added or swapped independently from the code.

## Timing notes

Short SFX should start immediately in the source file. If a sound still feels late after preloading and explicit mixer initialization, check whether the delay is in the event hook or in the system audio path.

The mixer latency settings are in `src/sound_manager.py`:

```python
AUDIO_FREQUENCY = 44100
AUDIO_SIZE = -16
AUDIO_CHANNELS = 2
AUDIO_BUFFER = 512
```

`AUDIO_BUFFER` is the main latency knob. Lower values such as `256` can feel snappier but may crackle on some machines. Higher values such as `1024` or `2048` are safer but add more delay.

`SoundManager` also starts a near-silent looping keepalive sound when audio initializes. This is meant to keep the OS audio stream awake so very short SFX do not pay a wake-up delay on playback.

On Linux, `src/giggleland.py` sets `PULSE_LATENCY_MSEC=30` before importing pygame. This nudges PulseAudio or PipeWire-Pulse toward a smaller system-side queue.

To see when the game calls each sound, run with:

```bash
GIGGLELAND_SFX_DEBUG=1 python src/giggleland.py
```

If the `[sfx] play ...` line prints immediately but the sound is still late, the delay is probably coming from the OS/SDL audio backend rather than the game event timing. You can test alternate SDL backends from the terminal:

```bash
SDL_AUDIODRIVER=pipewire python src/giggleland.py
SDL_AUDIODRIVER=alsa python src/giggleland.py
```

If one of those is much snappier, the gameplay code is firing on time and the default SDL audio backend is the source of the lag. If the debug print itself appears late, the relevant `play_sound(...)` call should be moved earlier in the gameplay code.
