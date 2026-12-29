# Caldera

A comic-style steampunk real-time strategy game that runs in the browser. A floating island, up to 55 provinces, one great boiler keeping it all in the air. Build, arm, negotiate, then take it. The game UI is in Italian.

## Play

GitHub Pages: https://mayday-gaming.github.io/caldera/

Run it locally (ES modules need a web server, there is no build step):

```sh
npm start   # http://localhost:8080
npm test
```

Three.js and the fonts load from public CDNs, so the first load needs a connection.

## How it works

- **Win** by governing enough provinces, or by holding the Heart, the central boiler, long enough.
- **Secret objectives**: each leader draws one of two. Complete it, then hold it while everyone watches the countdown.
- **Four leaders**, each with a trait and a power. The three you don't pick become rivals.
- **Economy**: coal and iron feed foundries, steel builds walkers and airships. High pressure speeds everything up until something explodes.
- **Battles**: assault beats fire, fire beats trench, trench beats assault.
- **Supply lines**: provinces cut off from the capital by rail produce half, can't recruit, fight worse and lose troops. Rival railways can be sabotaged.
- **Fog of war**, scouts, diplomacy, four eras of discoveries, uprisings and other island events.

| Input | Action |
| --- | --- |
| Click / right click | Select / move or attack |
| Drag, wheel, Q E | Pan, zoom, rotate |
| 1 2 3 | Pressure valve |
| Z X C | Battle orders |
| R F T O | Leader power, scout, discoveries, objectives |
| Space | Pause |

## Architecture

The rules never touch the screen. Game state is plain JSON, so it can be saved, restored and simulated in Node.

| File | Role |
| --- | --- |
| `js/world.js` | Map generation: hexes, provinces, railways |
| `js/sim.js` | Game rules and state |
| `js/goals.js` | Secret objectives |
| `js/ai.js` | Rival factions |
| `js/view.js` | Three.js scene, read-only over the state |
| `js/models.js`, `js/portraits.js` | Procedural models and leader portraits |
| `js/quality.js` | Adaptive rendering quality |
| `js/audio.js` | Adaptive music and sound effects, fully synthesized |
| `js/ui.js`, `js/main.js` | Interface, input, game loop |
