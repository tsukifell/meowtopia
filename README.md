<p align="center">
  <img src="assets/icons/icon-192.png" width="96" height="96" alt="Meowtopia icon: a pixel-art orange cat">
</p>

<h1 align="center">Meowtopia</h1>

<p align="center">
  A cozy pixel-art virtual pet game. Adopt a cat, keep it happy, and take it on trips around town.<br>
  Plain HTML, CSS and JavaScript. No frameworks, no build step, no network requests. It works offline.
</p>

<p align="center">
  <img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-bba8ee">
  <img alt="No dependencies" src="https://img.shields.io/badge/dependencies-0-7fd69a">
  <img alt="PWA ready" src="https://img.shields.io/badge/PWA-ready-ffc6d6">
</p>

<p align="center">
  <img src="docs/promo-1920x1080.png" alt="Meowtopia promo: the title, a feature list, seven cats in different colours, and the handheld console showing an orange cat in the park">
</p>

---

## Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Quick start](#quick-start)
- [How to play](#how-to-play)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Saving, offline time and backups](#saving-offline-time-and-backups)
- [Progressive Web App](#progressive-web-app)
- [Notifications](#notifications)
- [Accessibility](#accessibility)
- [Browser support](#browser-support)
- [Privacy](#privacy)
- [Extending the game](#extending-the-game)
- [License](#license)

## Features

- **Adopt your own cat.** Choose a name and one of 7 colours: orange, white, black, gray, cream, brown or pink.
- **Five care actions** that change the cat's stats: Feed, Play, Sleep, Clean and Pet.
- **Needs that change over time.** Hunger, happiness, energy and cleanliness (0–100) go down as time passes. The cat's face, pose and thought bubbles show how it feels.
- **Pixel-art animation** of the cat idling, walking, eating, playing, sleeping, happy and sad. Every sprite is generated in code.
- **Progression:** coins, XP, levels with level-up rewards, a daily bonus and a good-care bonus.
- **Shop:** buy food in packs, and collect 7 keychains that hang from your console and jingle when tapped.
- **Six places to visit:** Home, Park, Beach, Cat Cafe, Forest Camp and Snowy Hill. Outdoor places follow your clock, with a day and a night look.
- **Console themes:** paint the handheld in 7 colours, from Lavender to Midnight.
- **Saves itself** in the browser. Time spent away is simulated when you come back.
- **Backup and restore** your cat as a `.json` file. A reset can be undone.
- **Installable PWA** that runs offline once installed.
- **Notifications** when your cat wakes up fully rested or gets hungry, sad, tired or dirty, with a built-in test button.
- **Retro sound effects** made live with the Web Audio API. They can be turned off.
- **Responsive** layout for phones and desktops. Works with mouse, touch and keyboard.

## Screenshots

![Four gameplay scenes: an orange cat eating at the beach, a white cat playing with yarn at the forest camp, a gray cat napping on Snowy Hill at night, and a hungry black cat at the cat cafe](docs/gameplay.png)

These images were rendered with the game's own drawing code (`sprite.js`, `scenes.js`, `pixelfont.js`), so they show exactly the in-game pixels.

## Quick start

### Play locally (no install needed)

```bash
git clone https://github.com/<your-username>/meowtopia.git
cd meowtopia
open index.html          # macOS. On Windows: start index.html. On Linux: xdg-open index.html
```

Opening `index.html` straight from disk works. Only the PWA parts (install and offline cache) need a web server, because browsers allow service workers only on `https://` or `localhost`.

### Run with a local server (to try the PWA)

Any static file server will do. For example:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

### Deploy to GitHub Pages

1. Push this folder to a GitHub repository.
2. Go to **Settings → Pages**. Set **Source** to *Deploy from a branch* and choose `main` / `root`.
3. Your game will be live at `https://<your-username>.github.io/<repo-name>/`. It can be installed as an app from there.

All paths are relative, so the game works from a sub-folder with no extra configuration.

## How to play

### Care actions

| Action | Effect | Rules |
|---|---|---|
| **Feed** | +30 hunger, +3 happiness, uses 1 food | Needs food in stock. Not while asleep. Refused when the cat is full (≥ 95). |
| **Play** | +18 happiness, −12 energy, −6 hunger, −6 cleanliness | Needs energy ≥ 15 and hunger ≥ 10. Not while asleep. |
| **Sleep / Wake** | Restores energy (+12 per minute) | Refused when energy ≥ 90. The cat wakes on its own at 100. Waking it early (< 40 energy) makes it grumpy. |
| **Clean** | +40 cleanliness, +2 happiness | Not while asleep. Refused when already clean (≥ 95). |
| **Pet** | +7 happiness (+3 while asleep) | Always allowed. A short cooldown stops spamming. |

Each action has a short cooldown, shown as a bar on its button. Buttons that can't be used right now are greyed out, and their tooltip says why.

### Needs over time

| Stat | Loss per minute while awake |
|---|---|
| Hunger | 1.2 |
| Happiness | 0.9 |
| Energy | 0.7 |
| Cleanliness | 0.6 |

- While the cat sleeps, needs fall at 35% of the normal speed.
- A starving cat (hunger 0) loses happiness and energy faster. So does a very dirty cat.
- Stats are always kept between 0 and 100. The cat never dies.

### Progression and economy

- New cats start with **30 coins** and **5 food**.
- Actions reward XP and coins. For example, Play gives +6 XP and +5 coins.
- **Level up** at `20 + (level − 1) × 15` XP. Each level-up pays `10 + 5 × level` coins.
- **Good-care bonus:** every minute the cat is awake with an average stat of 60 or more, you get +2 coins and +1 XP.
- **Daily bonus:** the first visit of each day gives `20 + 5 × level` coins.
- **Shop prices:**

  | Item | Price (coins) |
  |---|---|
  | Food ×1 | 8 |
  | Food ×5 | 35 |
  | Food ×12 | 80 |
  | Heart keychain | 30 |
  | Star keychain | 40 |
  | Paw keychain | 50 |
  | Berry keychain | 60 |
  | Fish keychain | 75 |
  | Gold Bell keychain | 90 |
  | Mini Me keychain (your own cat's face) | 150 |

### Places

Use the **◀ ▶** buttons under the screen, or tap the place name to open the map. Each place has its own ambient life:

| Place | Highlights |
|---|---|
| Home | Cozy room with a window that matches the real time of day |
| Park | Trees, a bench and a lamp post. Butterflies by day, fireflies by night. |
| Beach | Moving waves, a palm tree, a beach umbrella and glints on the sea |
| Cat Cafe | Chalkboard menu, cake display and a steaming coffee machine |
| Forest Camp | A tent, mushrooms and a flickering campfire with embers |
| Snowy Hill | Snow-capped mountains, a snowman and falling snow |

Places only change the scenery; they don't change stats. The cat can't travel while it is asleep.

### Controls

| Key | Action |
|---|---|
| `1`–`6` | Feed, Play, Sleep, Clean, Pet, Shop |
| `←` / `→` | Travel to the previous / next place |
| `Enter` | Adopt (on the adopt screen) |
| `Esc` | Close a dialog |

## Tech stack

| Layer | Technology |
|---|---|
| Markup | HTML5 |
| Styling | CSS3: custom properties for theming, stepped `box-shadow` pixel borders, `steps()` animations, media queries |
| Logic | Vanilla JavaScript (ES5-style, `'use strict'`, IIFE modules) |
| Graphics | Canvas 2D API with `image-rendering: pixelated` |
| Typography | A custom 5×7 bitmap font drawn on canvas (no web fonts) |
| Audio | Web Audio API: oscillators and gain envelopes (no audio files) |
| Storage | `localStorage` |
| Offline / install | Service Worker, Cache Storage, Web App Manifest |
| Backups | `Blob` + object URL download; `FileReader` upload |

**Zero dependencies:** no npm, no bundler, no transpiler, no CDN, no external fonts or images.

## Architecture

### Project structure

```text
meowtopia/
├── index.html              # Page structure: console shell, screens, meters, buttons, dialog
├── manifest.webmanifest    # PWA metadata (name, colours, icons)
├── sw.js                   # Service worker: precaches every file, serves cache-first
├── css/
│   └── style.css           # Pixel UI, console themes, animations, responsive layout
├── js/
│   ├── pixelfont.js        # 5x7 bitmap font -> <canvas>
│   ├── sprite.js           # Procedural cat sprite, props, particles, drawing helpers
│   ├── scenes.js           # The six places, drawn procedurally
│   ├── audio.js            # Web Audio sound effects
│   ├── cat.js              # Game rules: stats, actions, XP, shop, keychains, mood
│   ├── storage.js          # localStorage, validation, offline time, backup import/export
│   ├── pwa.js              # Manifest injection, service worker registration, install prompt
│   ├── notify.js           # System notifications (Notification API / service worker)
│   ├── ui.js               # DOM rendering, buttons, toasts, dialogs, themes, keychain
│   └── game.js             # Boot, game loop, cat behaviour, rendering, event handlers
├── assets/
│   └── icons/              # App icons (generated from the cat sprite)
└── docs/                   # Promo and gameplay images used in this README
```

### Module design

Each file is a classic `<script>` that defines one global module through an IIFE (`var Cat = (function () { ... })();`). ES modules are deliberately avoided: browsers block `type="module"` scripts on `file://`, and the game must work when `index.html` is opened directly.

```mermaid
flowchart TD
    G[game.js<br/>loop · behaviour · rendering] --> UI[ui.js<br/>DOM · dialogs · themes]
    G --> C[cat.js<br/>rules & state changes]
    G --> SS[storage.js<br/>SaveStore]
    G --> SC[scenes.js]
    G --> SP[sprite.js]
    G --> A[audio.js<br/>Sfx]
    G --> P[pwa.js]
    G --> N[notify.js]
    UI --> PF[pixelfont.js]
    UI --> SP
    UI --> C
    SC --> SP
    SC --> PF
    SS --> C
    SS --> SP
    SS --> SC
```

The scripts load in dependency order: `pixelfont → sprite → scenes → audio → cat → storage → pwa → notify → ui → game`.

| Module | Responsibility | Touches the DOM? |
|---|---|---|
| `Cat` | All game rules as pure functions over a plain state object: `simulate`, `canDo`, `perform`, `addXp`, `buy`, `buyKeychain`, `mood` | No |
| `SaveStore` | Reading and writing state, validating it, migrating old keys, computing time away, building and parsing backups | No (only `localStorage`) |
| `Sprite` / `Scenes` | Turning a "look" description into pixels; drawing places, props and particles | Canvas only |
| `PixelFont` | Rendering text to canvas | Creates canvases |
| `UI` | Turning state into DOM: meters, HUD, buttons, toasts, dialogs, themes, keychain | Yes |
| `Sfx` | Sound effects, unlocked by the first user gesture | No |
| `Pwa` | Install prompt and service worker, only on secure origins | Head tags only |
| `Notify` | Permission handling and showing notifications (through the service worker when there is one) | No |
| `game.js` | Wiring: owns the state, runs the loops, handles events | Through `UI` |

Game rules (`cat.js`) and persistence (`storage.js`) have no DOM dependencies, so they can be tested in Node with `vm`.

### Game loop

There are two independent loops:

1. **Simulation tick** (`setInterval`, 1 s). Advances the stats by the real time passed (`Date.now()` delta), auto-wakes the cat, pays bonuses, raises warnings and autosaves every 10 s. If more than 5 s passed (hidden tab, sleeping laptop), that time counts as "away" time and decays at half speed.
2. **Render loop** (`requestAnimationFrame`). Updates the cat's behaviour (idle, walking, hops, blinking), works out its pose and expression from its state and current action, updates particles, and draws the scene and any scene transition.

### Rendering pipeline

- **The cat** is built on a 32×32 grid from basic shapes: ellipses for the head and body, triangles for the ears, 2×2 blocks for the tail. An automatic pass then outlines the silhouette, and the face (eyes, mouth, blush, tears, dirt) is stamped on top. A *look* object such as `{ pose: 'sit', eyes: 'happy', mouth: 'open', tail: 1 }` fully describes a frame. Built grids are cached by look.
- **Colours** are palette keys (`o` outline, `b` body, `l` light, …), so all 7 cat colours share exactly the same shapes.
- **The scene** is drawn at 96×64 logical pixels and scaled up with `image-rendering: pixelated`.
- **UI text, icons and keychains** are small canvases drawn at whole-number scales, so they stay crisp.
- **App icons** were generated from the same sprite code.

### Data model

```js
{
  name: 'MOCHI', color: 'pink',
  hunger: 80, happiness: 80, energy: 85, cleanliness: 90,   // 0–100
  level: 1, xp: 0, coins: 30, food: 5,
  sleeping: false,
  scene: 'home', shell: 'lavender',
  keychains: ['heart'], keychain: 'heart',
  lastSaved: 1765432100000, lastDaily: '2026-12-11', createdAt: 1765432100000
}
```

## Saving, offline time and backups

- **Autosave** happens after every action and purchase, every 10 seconds, and when the page is hidden or closed.
- **Storage keys:**

  | Key | Contents |
  |---|---|
  | `meowtopia.save.v1` | The cat |
  | `meowtopia.settings.v1` | Sound and notification settings, and the time of the last backup |
  | `meowtopia.lastReset.v1` | A copy of the cat from before the last reset, used for undo |

  Saves from the old `catPixel.*` keys are migrated automatically.
- **Offline time:** when the game reopens, `elapsed = now − lastSaved` is simulated at **half speed**, capped at **72 hours**. A sleeping cat keeps regaining energy and wakes up at 100. A clock that was set backwards counts as zero time.
- **Validation:** every loaded or imported value is checked against its type, clamped to its valid range, and matched against the lists of known colours, places, keychains and themes. Corrupted JSON starts a fresh game instead of crashing.
- **Backups:** **DATA → Download backup** saves a file such as `meowtopia-mochi-2026-12-11.json`:

  ```json
  {
    "app": "meowtopia",
    "format": 1,
    "exportedAt": "2026-12-11T09:30:00.000Z",
    "save": { "name": "MOCHI", "color": "pink", "...": "..." }
  }
  ```

  Restore it from **DATA → Restore from file**, or from the **Restore backup** button on the adopt screen. The restore dialog shows a preview of the cat and asks for confirmation before anything is replaced. Files over 200 KB, or files that aren't Meowtopia backups, are rejected.
- A restored cat comes back exactly as it was backed up: no decay for the time the file was stored, and no extra daily bonus.
- **Undo reset:** after a reset, the adopt screen offers **Bring back [name]**.

> Clearing your browser's site data deletes the save and the undo copy. Keep a backup file if your cat matters to you.

## Progressive Web App

- `pwa.js` adds the manifest and registers `sw.js`, but only on secure origins (`https://`, `localhost`). On `file://` it does nothing, and the game runs as a normal page.
- The service worker precaches every game file and answers cache-first, so the installed app works fully offline. Old caches are deleted when a new version activates.
- An **Install app** button appears in the DATA menu when the browser offers installation. On iOS, the menu shows how to use *Share → Add to Home Screen* instead.
- Once installed, the game asks the browser to keep its storage persistent (`navigator.storage.persist()`), which lowers the chance of the save being evicted.

## Notifications

Open **ALERTS** in the footer and tap **Turn on**. The browser asks for permission once.

| You get a notification when… | Example |
|---|---|
| The cat wakes up fully rested (energy reaches 100) | *Mochi woke up fully rested! Time to play.* |
| Hunger drops below 25 | *Mochi is hungry! Come and fill the food bowl.* |
| Happiness drops below 25 | *Mochi is feeling lonely. Come and play!* |
| Energy drops below 20 | *Mochi is very tired and needs a nap.* |
| Cleanliness drops below 25 | *Mochi needs a bath!* |

- Notifications only appear while you are **not** looking at the game. When the game is visible, the in-game messages already cover it.
- Each warning fires once, and again only after that stat has recovered by 10 points. Tapping a notification brings the game back to the front.
- **Testing:** in **ALERTS**, **Send test now** shows a sample notification right away. **Test in 10 sec** waits so you can switch to another tab or minimise the window, and see it the way a real alert would arrive.
- **Limitation:** Meowtopia has no server, so there is no push. Notifications can only fire while the game is still running: an open tab (even in the background) or a minimised app window. A fully closed tab or app cannot notify. Mobile systems may also pause a backgrounded app after a while.
- Notifications need a secure origin (`https://` or `localhost`). On Android they are shown through the service worker. On iOS/iPadOS (16.4+) they work only in the installed app.

## Accessibility

- All buttons have `aria-label`s. Every pixel-text canvas comes with screen-reader text.
- The colour picker is a radio group that works with the arrow keys. Dialogs use `role="dialog"`, close with `Esc` and return focus to where it was.
- Status changes and notifications are announced through `aria-live` regions.
- Meters use `role="meter"` with live values.
- `prefers-reduced-motion` turns animations down.

## Browser support

Modern Chrome, Edge, Firefox and Safari, on desktop and mobile. The game needs Canvas 2D and `localStorage`. Sound needs the Web Audio API; installation needs Service Worker support (Chromium browsers and Safari on iOS/iPadOS 16.4+).

## Privacy

Meowtopia makes **no network requests**: no analytics, no cookies, no accounts. All data stays in your browser's `localStorage`, or in backup files that you download yourself.

## Extending the game

| To… | Do this |
|---|---|
| Add a place | Add an entry to `Scenes.LIST` and a draw function to `DRAW` in `js/scenes.js`. Ambient particles go in `ambient()` in `js/game.js`. |
| Add a keychain | Add `{ id, label, price }` to `KEYCHAINS` in `js/cat.js` and a pixel map with the same id to `CHARMS` in `js/ui.js`. |
| Add a console theme | Add the id to `SHELLS` in `js/cat.js`, an entry to `THEMES` in `js/ui.js`, and a `body[data-shell="…"]` block in `css/style.css`. |
| Tune the balance | Edit `DECAY`, `SLEEP_ENERGY_GAIN`, `OFFLINE_FACTOR`, `COOLDOWN`, `SHOP` and the rewards in `perform()` in `js/cat.js`. |
| Add a notification | Call `notifyEvent(tag, text)` in `js/game.js`. The warning texts are in `NOTIFY_TEXT`. |
| Ship an update to installed players | Bump `CACHE_VERSION` in `sw.js`. If you add a file, also add it to `FILES`. |

## License

Released under the [MIT License](LICENSE).
