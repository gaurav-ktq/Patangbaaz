# Patangbaaz: Aasmaan Ka Sultan

A kite-fighting arcade game for **Makar Sankranti**, the harvest festival when Indian rooftops fill with kites.

**Play:** add your deployed link here

## Objectives
A quick, skill-based game that runs on basic phones and laptops, offline after the first load.

## What makes it different
- **Dheel-Kheench duel:** when strings cross, read the rival. If they pull (*kheench*), give slack (*dheel*). If they slacken, pull. Timing decides the cut, not chance.
- **Kite looting:** a cut kite drifts down on the wind. Catch it for extra coins, as children do on festival day.

## Features
6 rooftops, 6 kites, 5 fictional manjas, shifting wind, rival kites that hunt more at higher levels, stars, coins, saved progress, two camera views, touch and keyboard controls, offline play.

## Controls
| Action | Keyboard | Touch |
|---|---|---|
| Fly | WASD / arrows | Drag on the sky |
| Kheench / Dheel | Space / Shift | Swipe down / up and hold, or use the buttons |
| Pause | Escape | Pause button |

## Stack
HTML5 Canvas, CSS, JavaScript ES modules, Web Audio, Service Worker, LocalStorage. No build step or dependencies.

## Structure
```
index.html        entry page
css/style.css     interface styles
src/data.js       kites, manjas, levels
src/save.js       persistence and purchases
src/audio.js      synthesised sound effects
src/art.js        kite, workshop and map artwork
src/game.js       physics, rival AI, combat, scoring, drawing
src/ui.js         screens, input, game loop
sw.js             offline cache
```
Data flows one way: `ui.js` reads input, `game.js` updates the match, `ui.js` saves the result.

## Run locally
```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

## Deploy
Push to a public GitHub repo, then Settings → Pages → Deploy from a branch → `main`, `/ (root)`.

## Screenshots
Add images to `docs/` and link them here.

## Credits
Built by Gaurav Kumar with AI assistance (Claude). Graphics and sounds are generated in code. Fonts: Lilita One (Google Fonts, OFL).
