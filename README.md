<div align="center">

<a href="https://mayday-gaming.github.io/caldera/"><img src="docs/cover.jpg" alt="Title screen: the floating island of Caldera split into provinces, with the comic-book logo" width="860"></a>

# Caldera

**A comic-style steampunk strategy game on a floating island. Build, arm, negotiate, then take it.**

[![Play in your browser](https://img.shields.io/badge/▶_play-in_your_browser-d9a520?style=for-the-badge)](https://mayday-gaming.github.io/caldera/)

![version: 0.1.0](https://img.shields.io/badge/version-0.1.0-3f8f88) ![platform: desktop browser](https://img.shields.io/badge/platform-desktop_browser-555) ![language: Italian](https://img.shields.io/badge/language-Italian-555)

</div>

A floating island, up to 55 provinces, and one great boiler keeping it all in the air. Four leaders want it. You are one of them.

Caldera is a real-time strategy game drawn like a comic book, in 3D, that runs in the browser. The game interface is in Italian.

## Features

- **Three ways to win**: govern enough provinces, hold the Heart (the central boiler) long enough, or complete a secret objective and keep it while everyone watches the countdown
- **Four leaders**, each with a trait and a power; the three you do not pick become your rivals, each with its own personality
- **Economy under pressure**: coal and iron feed the foundries, steel builds walkers and airships, and high pressure speeds everything up until something explodes
- **Battles** with orders that beat each other: assault beats fire, fire beats trench, trench beats assault
- **Supply lines**: provinces cut off from the capital by rail produce half, cannot recruit, fight worse and lose troops, and rival railways can be sabotaged
- Fog of war, scouts, diplomacy, four eras of discoveries, uprisings and island events
- Adaptive music and sound effects, fully synthesised

## Controls

| Input | Action |
| --- | --- |
| Click / right click | Select / move or attack |
| Drag, wheel, `Q` `E` | Pan, zoom, rotate |
| `1` `2` `3` | Pressure valve |
| `Z` `X` `C` | Battle orders |
| `R` `F` `T` `O` | Leader power, scout, discoveries, objectives |
| `Space` | Pause |

## Architecture

The rules never touch the screen. Game state is plain JSON, so it can be saved, restored and
simulated in Node.

| File | Role |
| --- | --- |
| `js/world.js` | Map generation: hexes, provinces, railways |
| `js/sim.js` | Game rules and state |
| `js/goals.js` | Secret objectives |
| `js/ai.js` | Rival factions |
| `js/view.js` | Three.js scene, read-only over the state |
| `js/models.js`, `js/portraits.js` | Procedural models and leader portraits |
| `js/quality.js` | Adaptive rendering quality |
| `js/audio.js` | Adaptive music and sound effects |
| `js/ui.js`, `js/main.js` | Interface, input, game loop |

## Run it locally

ES modules need a web server; there is no build step.

```sh
npm start   # http://localhost:8080
npm test    # rules, map generation, battles and save games, in Node
```

Three.js and the fonts load from public CDNs, so the first load needs a connection.

## Built with

- [three.js](https://threejs.org) for the comic-style 3D island
- Plain ES modules, no build
- Node's built-in test runner

## Changelog and authors

- What changed in each version: [CHANGELOG.md](CHANGELOG.md)
- Who made what, and the work by others it uses: [AUTHORS.md](AUTHORS.md)

---

<div align="center">

<sub>Part of <a href="https://mayday-gaming.github.io/"><b>Mayday Gaming</b></a>, hand-made games that run in the browser · made by <a href="https://github.com/its-me-mayday">Luca Maggio</a></sub>

</div>
