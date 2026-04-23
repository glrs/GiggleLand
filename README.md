# GiggleLand

GiggleLand is a whimsical 2D platformer prototype built with Python and Pygame.

## Story

Dr. Gloom trapped the world's happiness and laughter inside magical stones called Gigglestones and scattered them across the land. With joy sealed away, the world became gloomy, dull, and lifeless.

The player's job is not to destroy the world around them, but to restore it. By collecting Gigglestones and releasing the happiness stored inside them, the player slowly brings color, warmth, and silliness back to GiggleLand.

## Current Project Status

This repository already contains an early playable prototype with:

- player movement, jumping, crouching, gravity, health, and lives
- platform, spike, Gigglestone, and goal collisions
- a start screen and game over screen
- horizontal and vertical scrolling
- a HUD with Gigglestone, heart, and health bar art
- two prototype levels

The current codebase is still an early foundation rather than a finished game. The world, story, bosses, themed environments, and happiness-restoration presentation still need to be built on top of the prototype.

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

- `src/giggleland.py`: main game loop and gameplay flow
- `src/player.py`: player state and movement helpers
- `src/game_objects.py`: Gigglestones, spikes, and the goal object
- `src/game_platform.py`: platform data and drawing
- `src/score.py`: HUD rendering and progression counters
- `src/levels.py`: dynamic level loading and reset logic
- `levels/`: level definitions
- `assets/`: game art and HUD art

## Near-Term Roadmap

1. Stabilize the prototype so it is easy to run and extend.
2. Improve the current platforming feel and reset flow.
3. Build a polished first vertical slice based on the Candy Forest idea.
4. Add clearer happiness-restoration feedback to the world and HUD.
5. Introduce Dr. Gloom's helpers, minibosses, and chapter progression.

## Vision For The First Playable Slice

The strongest next milestone is a small but polished chapter where the current prototype becomes recognizably GiggleLand:

- one themed level such as the Candy Forest
- collectible Gigglestones with visible restoration feedback
- one miniboss encounter tied to Dr. Gloom's influence
- stronger presentation for the opening and level-complete moments

That gives the project a real identity while keeping the scope manageable.
