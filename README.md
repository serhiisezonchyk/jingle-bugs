# Jingle Bugs

A New Year tower defense game about an IT team, five releases for Santa, AI nobody asked for, and one very angry chatbot — GrinchGPT.

**Play:** https://serhiisezonchyk.github.io/jingle-bugs/

> The game itself is in Ukrainian.

## What it's about

The PROD Christmas-tree server has to survive December. Out of GrinchGPT's portal, along a snowy path, crawl bugs, "just 5 minutes" meetings, "tiny changes" from the PM, AI hallucinations and legacy code. Hire a team, level it up from Junior to Senior, and don't let Uptime drop to zero.

- **Tutorial** "First day at work" — the team lead explains step by step who does what.
- **5 chapters**, each with its own map, a story cutscene styled as a work chat, and a boss at the end.
- **6 heroes:** Dev, QA, Designer, AI assistant, Team Lead, DevOps.
- **Field guide** with all heroes and enemies (bosses stay a surprise).
- Notifications from coworkers with choices, Jira tasks with rewards, stars for Uptime.
- 8-bit music: "Shchedryk" in the menu, "Jingle Bells" in game, Grieg for the bosses.

## Controls

| Action | How |
|---|---|
| Pick a hero | card at the bottom or `1`–`6` |
| Place | click a free tile next to the path |
| Upgrade / fire | click a hero, `U` to upgrade |
| Start the wave early | "Зараз" button or `Space` (coffee bonus) |
| Field guide | `G` |
| Pause / menu | `Esc` |
| Map | drag with the mouse, wheel or pinch to zoom, `0` to reset |

## Tech

- A single `index.html` file: no build step, no backend, no database.
- [three.js](https://threejs.org/) r128 from a CDN, Rubik and Unbounded fonts from Google Fonts.
- Music is synthesized in the browser with the Web Audio API.
- Progress is saved in the browser's `localStorage` (key `ytree-progress`).

### Run locally

Open `index.html` in a browser, or start a static server:

```sh
python3 -m http.server 8000
# http://localhost:8000
```

Debug mode: add `?debug` to the URL to get a `G` object in the console.

### Deploy

GitHub Pages: Settings → Pages → Deploy from a branch → `main`, `/ (root)`.

## Music

All melodies are in the public domain: "Shchedryk" (M. Leontovych, 1916), "Jingle Bells" (J. Pierpont, 1857), "In the Hall of the Mountain King" (E. Grieg, 1875).

---

Made for the "Anti-Grinch Strike" advent event. GrinchGPT is a fictional character.
