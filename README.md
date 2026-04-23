# GiggleLand

GiggleLand is a whimsical 2D platformer prototype built with Python and Pygame.

## Story

Dr. Gloom trapped the world's happiness and laughter inside magical stones called Gigglestones and scattered them across the land. With joy sealed away, the world became gloomy, dull, and lifeless.

The player's job is not to destroy the world around them, but to restore it. By collecting Gigglestones and releasing the happiness stored inside them, the player slowly brings color, warmth, and silliness back to GiggleLand.

## Current Project Status

This repository now contains a stronger early vertical slice with:

- player movement, jumping, crouching, gravity, health, and lives
- platform, spike, Gigglestone, bully, and goal interactions
- a stronger start screen, game over screen, and chapter-complete presentation
- horizontal and vertical scrolling
- a HUD with Gigglestone, heart, health bar, and joy-restoration progress
- a themed Candy Forest chapter with a redeemable Dr. Gloom helper encounter
- a playful Dancing Beach follow-up level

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

## Project Structure

- `src/giggleland.py`: main game loop, chapter flow, themed drawing, and gameplay rules
- `src/player.py`: player state and movement helpers
- `src/game_objects.py`: Gigglestones, spikes, bully encounter logic, and the goal gate
- `src/game_platform.py`: platform data and drawing
- `src/score.py`: HUD rendering and restoration counters
- `src/levels.py`: dynamic level loading and reset logic
- `levels/`: level definitions and chapter data
- `assets/`: game art and HUD art

## Near-Term Roadmap

1. Improve the feel of movement, jumps, landing, and hazards.
2. Replace more remaining placeholder geometry with world-specific art and shapes.
3. Add dialogue and clearer story beats around Dr. Gloom and the helpers.
4. Introduce more restoration effects in the world when Gigglestones are recovered.
5. Add save/progression support so chapter progress persists.

## Current Vertical Slice

The current playable direction centers on a simple restoration loop:

- enter a gloomy themed area
- recover scattered Gigglestones
- use that restored joy to redeem a gloomy helper or unlock the path forward
- finish the chapter with the world visibly brighter than before

That loop gives GiggleLand a real identity and is the right foundation for building future chapters such as the musical city or beach zones.
