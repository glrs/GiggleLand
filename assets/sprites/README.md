# Sprite Conventions

GiggleLand now supports optional state-based player sprites.

## Player Folder

Place player sprite frames in:

- `assets/sprites/player/`

Supported state names:

- `idle`
- `run`
- `jump`
- `fall`
- `crouch`
- `hurt`

## File Naming

You can provide either a single PNG for a state or multiple numbered frames.

Examples:

- `idle.png`
- `run_0.png`
- `run_1.png`
- `run_2.png`
- `jump.png`
- `hurt_0.png`
- `hurt_1.png`

## Canvas Guidance

The current player animation system scales sprites to a working frame size of `48x72`.

Recommended setup:

- transparent PNG files
- keep the character's feet near the bottom center of the frame
- leave a little headroom for jump and hurt poses
- keep all frames for a state aligned consistently

## Behavior

- the game automatically flips the sprite when the player faces left
- if a state has no sprite frames yet, GiggleLand falls back to its built-in procedural animation for that state
- movement effects such as jump stretch, landing squash, crouch compression, and hurt wobble are applied on top of the selected frame

This means sprite art can be added gradually without breaking the game while the final look is still being designed.
