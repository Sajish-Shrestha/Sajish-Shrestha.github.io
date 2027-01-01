# Sajish Shrestha, game developer portfolio

A plain HTML, CSS and JavaScript website with a playable 3D mini game, Bug Bash. There is no build step: what is in this folder is what gets hosted.

## Where things are

| Path | What it holds |
| --- | --- |
| `index.html` | All the text, links and game entries |
| `css/base.css` | Colours, type and shared elements |
| `css/hero.css` | First screen and the game's buttons and score |
| `css/games.css` | Game list |
| `css/sections.css` | About, skills, contact and footer |
| `css/responsive.css` | Phone and tablet layout |
| `js/page.js` | Eyes that follow the pointer, video behaviour |
| `js/game/settings.js` | Bug Bash numbers: round length, speed, points, ranks |
| `js/game/main.js` | Bug Bash rules, score, input and frame loop |
| `js/game/room.js` | The messy bedroom: floor, window and everything lying around |
| `js/game/world.js`, `bugs.js`, `hammer.js`, `goo.js` | The ramen table, television, bugs, mallet and splats |
| `js/game/shapes.js`, `sound.js` | Toon shading helpers and beeps |
| `media/` | Trailers and their poster images |

## Run it on your computer

Opening `index.html` by double-clicking shows the page but not the 3D game, because browsers block script modules from local files. Start a small server in this folder instead:

```
python -m http.server 8000
```

Then open http://localhost:8000.

## Add a game

1. Put the video (MP4) and a poster image (JPG) in `media/`.
2. In `index.html`, copy one `<article>` under "My games" and change its text and file names. For a tall phone video, copy the Up & Up one.
