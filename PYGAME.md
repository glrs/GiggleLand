# GiggleLand

GiggleLand is a whimsical 2D platformer prototype built with Python and Pygame.

## Story

Dr. Gloom trapped the world's happiness and laughter inside magical stones called Gigglestones and scattered them across the land. With joy sealed away, the world became gloomy, dull, and lifeless.

The player's job is not to destroy the world around them, but to restore it. By collecting Gigglestones and releasing the happiness stored inside them, the player slowly brings color, warmth, and silliness back to GiggleLand.

## Current Project Status

This repository now contains a stronger early vertical slice with:

- smoother player movement with buffered jumps, coyote time, gentler acceleration, and invulnerability flicker feedback
- sprite-ready player animation states for `idle`, `run`, `jump`, `fall`, `crouch`, and `hurt`
- procedural jump stretch, landing squash, crouch compression, and hurt wobble while final art is still in progress
- platform, spike, Gigglestone, bully, and goal interactions
- cleaner start, dialogue, game-over, and chapter-complete presentation with wrapped story text
- horizontal and vertical scrolling
- a HUD with Gigglestone, heart, health bar, and joy-restoration progress
- themed Candy Forest, Dancing Beach, and Melody Metropolis chapter art instead of placeholder debug rectangles
- brighter restoration ambience as the world heals during each chapter
- lightweight save support so unlocked chapters can be continued later
- a themed Candy Forest chapter with a redeemable Dr. Gloom helper encounter
- a playful Dancing Beach follow-up level with its own intro beat
- a musical-city finale with keyboard platforms, speaker-garden scenery, and a second redeemable helper encounter

The project is still an early foundation rather than a finished game, but it now expresses the tone and direction of GiggleLand much more clearly.

## Run Locally

Run the game from the repository root so the relative asset paths resolve correctly.

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python src/giggleland.py
```

On Windows PowerShell, activate the virtual environment with:

```powershell
.\.venv\Scripts\Activate.ps1
```

## Save Progress

GiggleLand now writes a small `save_data.json` file in the repository root.

- finishing a chapter unlocks the next one for future runs
- the title screen offers `Continue` when a later chapter has been unlocked
- pressing `N` on the title screen starts fresh from Chapter 1 and clears saved progress

## Sprite Pipeline

Player sprites can now be added incrementally under `assets/sprites/player/`.

- supported states are `idle`, `run`, `jump`, `fall`, `crouch`, and `hurt`
- each state can use either a single file like `jump.png` or numbered frames like `run_0.png`, `run_1.png`, and `run_2.png`
- if a state does not have art yet, the game falls back to its built-in procedural animation for that state

See `assets/sprites/README.md` for the current folder and naming convention.

## Project Structure

- `src/giggleland.py`: main game loop, chapter flow, themed drawing, dialogue hooks, save integration, and gameplay rules
- `src/player.py`: player state, motion tuning, and sprite-ready animation hooks
- `src/character_visuals.py`: optional sprite loading, animation-state selection, and fallback player visuals
- `src/game_objects.py`: Gigglestones, spikes, bully encounter logic, and the goal gate
- `src/game_platform.py`: themed platform data and drawing
- `src/save_data.py`: lightweight JSON save helpers for unlocked chapter progress
- `src/score.py`: HUD rendering and restoration counters
- `src/levels.py`: dynamic level loading and reset logic
- `src/ui_screens.py`: start, dialogue, game-over, and level-complete screens
- `levels/`: level definitions and chapter data
- `assets/`: game art and HUD art

## Near-Term Roadmap

1. Design and integrate the first real protagonist sprite sheet.
2. Expand Dr. Gloom's helpers into more distinct miniboss personalities and visuals.
3. Build more themed chapters beyond Melody Metropolis.
4. Add more bespoke art for hazards, gates, and environmental storytelling props.
5. Deepen the restoration system so each chapter transforms more dramatically.
6. Add optional progression modes later, such as chapter-select or a stricter old-school restart style.

## Current Vertical Slice

The current playable direction centers on a simple restoration loop:

- enter a gloomy themed area
- learn what the area lost through a short story beat
- recover scattered Gigglestones
- use that restored joy to redeem a gloomy helper or unlock the path forward
- finish the chapter with the world visibly brighter than before

That loop gives GiggleLand a real identity and is the right foundation for building future chapters beyond the candy, beach, and musical-city zones.
