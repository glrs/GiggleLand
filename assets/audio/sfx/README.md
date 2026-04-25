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

Short SFX should start immediately in the source file. If a sound still feels late after preloading, check the OGG for leading silence and trim it in an audio editor before changing game code.

The mixer latency knob is in `src/sound_manager.py`:

```python
pygame.mixer.pre_init(44100, -16, 2, 512)
```

The final value is the audio buffer. Lower values such as `256` can feel snappier but may crackle on some machines. Higher values such as `1024` or `2048` are safer but add more delay.
