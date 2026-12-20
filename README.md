# GiggleLand

**[Offline game](index.html)** · **[Download trailer (MP4)](trailer.mp4)** · **[Original Pygame guide](PYGAME.md)**

Dr. Gloom trapped the laughter of GiggleLand inside magical stones. Help Giggle restore four places and find out why the Doctor wanted silence in the first place.

https://github.com/user-attachments/assets/8d3f844e-2239-46a5-ade4-ab2aa684d7a9

Download `index.html` and open it in a recent desktop browser. You can copy that one file anywhere. It contains the entire game, all the art, the typeface, sound samples and music. Audio starts with your first click, tap or keypress.

## How to play

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move | Left and right arrows or A and D | Direction buttons |
| Crouch | Down arrow or S | — |
| Jump | Space, Up, W or Z | Up button |
| Share a laugh | X or Shift | Heart button |
| Choose or advance | Enter or Space | Tap |
| Skip dialogue, go back or pause | Escape | Pause button during play |
| Toggle sound | M | Speaker on the title or pause screen |
| Toggle full screen | F outside the Music Box | Expand button when supported |

Hold jump to go higher. **Laugh near the top of a jump** for one extra boost before you land. The same move turns storm clouds friendly for a few seconds. Jump through ledges from below, ride winged platforms and step on a spring to launch.

Find all six Gigglestones in each chapter. Get close to your new friend or share a laugh in their direction. A glowing gate takes you onward. At the clocktower, listen to the Doctor and calm the clouds around him.

| Chapter | Who you'll meet | What to listen for |
| --- | --- | --- |
| Candy Forest | Grumble Kid | A swinging tune in the sugar pines |
| Dancing Beach | Hermit Sid | A bossa rhythm under the waves |
| Melody Metropolis | Mope Maestro | Rooftops that play notes when you land |
| Gloom’s Clocktower | Dr. Gloom | A ticking waltz and two squeaky boots |

### Stars and songs

Three optional stars are tucked away in every chapter. Finish the chapter to bank them. Finding all three, even across separate clears, unlocks that chapter's tune in **Chapters → Music Box**. Finishing the story unlocks the finale. Choose a song with the left and right arrows, switch between the two arrangements, and play along with **A S D F G H J K** or tap the piano. Try playing two notes together.

### Progress

Flags restore your hearts. If you fall or run out of hearts, you keep the collectibles and return to the last flag. Continue resumes from a flag or the beginning of the chapter. The final storm starts over if you leave mid-encounter. You can replay any unlocked chapter. Restart Chapter on the pause screen clears that attempt while keeping finished stars and best times.

Saves use the browser's local storage. Keep using the same browser profile and file location. Moving the file or clearing site data can hide or erase a save. If storage is unavailable, the pause screen says “Session only”. This edition uses its own saves, separate from the Python game's save_data.json.

## Development

This is a browser rewrite based on the [original Pygame story and prototype](PYGAME.md). It keeps the first three locations, Gigglestones and the redemption mechanic. Hermit Sid, the clocktower finale, the laugh boost and the playable Music Box are additions to this edition.

Use a recent Node.js release to rebuild the single file. The build and simulation tests use only Node's built-in libraries.

```sh
node build.mjs
node tests/playthrough.cjs
node tests/recovery.cjs
```

The playthrough drives the 120 Hz movement simulation with recorded button presses. The recovery tests cover missed jumps, save reconstruction, gate locks, damage and dialogue ordering. With Playwright and Google Chrome available, `node tests/browser.cjs` also runs the bundled file, tests keyboard and touch input, finishes the campaign, plays the Music Box and checks persistence after reload.

- Edit `shell.html`, `js/` and the assets, then rebuild. Changes made directly to the generated `index.html` are overwritten.
- `chapters.js` contains the dialogue, platform layouts, tip triggers, collectibles and hazards. `stage.js` runs the simulation in 480 × 270 world coordinates.
- `game.js` manages scenes, input and persistence. `ui.js` draws menus, touch controls and the HUD.
- `art.js`, `world.js`, `terrain.js` and `magic.js` handle sprite sheets, lighting, scenery, actors, checkpoints and effects.
- `audio.js` contains the original Web Audio score and synthesized effects. To change the six OGG samples, replace them in `audio/` and run `python3 audio/pack.py` before rebuilding.

## Credits and source art

The player poses, hearts, portrait and Gigglestones come from the supplied local art sheets. The title, chapter panoramas and eight friend poses were generated with the built-in image tool. The [art notes](art/README.md) include all prompts and asset names.

The local interface samples come from [Kenney Interface Sounds](audio/Kenney-CC0.txt) under CC0. Jersey 10 is distributed under the [SIL Open Font License](fonts/OFL.txt).
