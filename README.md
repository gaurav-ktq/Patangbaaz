# 🪁 PATANGBAAZ: Aasmaan Ka Sultan

![Patangbaaz cover](docs/cover.png)

A kite-fighting arcade game for **Makar Sankranti**, playable in the browser on phones and computers.

**▶️ Play now:** https://gaurav-ktq.github.io/patangbaaz/

> ✏️ **EDIT THIS:** check the link above. It is correct only if your repository is named `patangbaaz`. Then delete this note.

## 1. Project overview and objectives
Patangbaaz puts you on a city rooftop, flying a kite and cutting rivals out of the sky. You earn coins, unlock better kites and manja, and climb six rooftops.

Objectives:
- A skill-based kite duel that is easy to learn.
- Smooth play on basic phones and laptops.
- Progress that is saved, with offline play after the first load.

## 2. Festival theme and concept
On Makar Sankranti, which marks the sun's move into Capricorn and the harvest season, rooftops in many Indian cities fill with kites. Flyers cross strings in a *pench*, shout **"Kai po che!"** after a cut, and chase falling kites. The game turns those three moments into its core loop: **duel, cut, loot**.

## 3. Game features and gameplay mechanics
### What makes it different
- **Dheel-Kheench duel:** when strings cross, you answer the rival's move with its opposite. Timing and reading the rival decide the winner.
- **Kite looting:** a cut kite drifts down. Fly into it for bonus coins and a higher score.

| Rival | Your answer | Touch | Keyboard |
|---|---|---|---|
| Pulls (*kheench*) | Give slack (*dheel*) | Swipe up and hold, or Dheel button | Shift |
| Slackens (*dheel*) | Pull (*kheench*) | Swipe down and hold, or Kheench button | Space |

Fly by dragging on the sky, or with WASD / arrow keys. Escape pauses on a keyboard.

### Winning
Cut the target number of kites before the timer ends. You have 3 lives.

| Level | Rooftop | Kites to cut | Time | Reward |
|---|---|---|---|---|
| 1 | Gali No. 1 | 2 | 90s | 100 |
| 2 | Purana Bazaar | 3 | 105s | 140 |
| 3 | Riverside Terrace | 4 | 120s | 180 |
| 4 | Royal Haveli | 4 | 120s | 220 |
| 5 | Makar Sankranti Maidan | 5 | 135s | 280 |
| 6 | Sky Champion Arena | 6 | 150s | 400 |

### Scoring and coins
- Cut: 20 coins. Looted kite: 10 coins. Level reward as above.
- Score is based on lives left, kites looted and time left. 60% earns two stars, 85% earns three.
- Bonuses: 50 coins for three stars, 30 for looting every kite.

### Also included
- 6 kites and 5 fictional manjas with different handling; two of each are free.
- Shifting wind, and rivals that get faster and hunt you more at higher levels.
- First-time tutorial, pause menu, two camera views, volume and mute.

## 4. Technology stack and tools used
| Area | Used |
|---|---|
| Game and UI | HTML5 Canvas, CSS, JavaScript (ES modules) |
| Sound | Web Audio API (generated in code) |
| Saving | LocalStorage |
| Offline | Service Worker and web app manifest |
| Hosting | GitHub Pages |
| Tools | Git, Claude (AI assistant), Canva (cover image) |

No framework, build step or package dependencies.

## 5. System architecture and project structure
```mermaid
flowchart LR
  Input[Touch / keyboard] --> UI[ui.js: screens and game loop]
  UI --> Game[game.js: physics, AI, duel, scoring]
  Data[data.js: kites, manjas, levels] --> UI
  Game --> Art[art.js: artwork]
  UI <--> Save[save.js: LocalStorage]
  UI --> Audio[audio.js]
  Game --> Audio
```

```
patangbaaz/
├── index.html       entry page
├── css/style.css    interface styles
├── src/
│   ├── ui.js        screens, input, tutorial, game loop
│   ├── game.js      movement, rival AI, duel, scoring, drawing
│   ├── art.js       kite, workshop and map artwork
│   ├── data.js      kites, manjas, levels
│   ├── save.js      saved progress and purchases
│   └── audio.js     sound effects
├── sw.js            offline cache
├── manifest.json    web app settings
├── docs/            cover and screenshots
├── LICENSE
└── README.md
```

## 6. Installation, setup and execution
You need Git, Python 3 (or any static file server) and a modern browser.

```bash
git clone https://github.com/gaurav-ktq/patangbaaz.git
cd patangbaaz
python3 -m http.server 8000
```
Open http://localhost:8000. Opening `index.html` directly will not work, because ES modules need a server.

**Deploy:** Settings → Pages → Deploy from a branch → `main`, `/ (root)`.

## 7. Screenshots
> ✏️ **EDIT THIS:** put four screenshots in `docs/` with exactly these names: `select.png`, `map.png`, `duel.png`, `result.png`. Then delete this note.

| Kite selection | Rooftop map |
|---|---|
| ![Kite selection](docs/select.png) | ![Rooftop map](docs/map.png) |
| **Pench duel** | **Result** |
| ![Pench duel](docs/duel.png) | ![Result](docs/result.png) |

## 8. Credits and references
- **Developer:** Gaurav Kumar ([GitHub](https://github.com/gaurav-ktq), [LinkedIn](https://linkedin.com/in/gaurav-ktq))
- **AI assistance:** Claude, used for design and code.
- **Artwork and sound:** game graphics and effects are generated in code.
- **Cover image:** made with Canva.
- **Font:** [Lilita One](https://fonts.google.com/specimen/Lilita+One), Open Font License.
- **Layout reference:** screen flow inspired by the mobile game *Mountain Climb 4x4*. No code or artwork from it is used.

## License
MIT. See [LICENSE](LICENSE).
