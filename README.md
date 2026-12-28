# Jingle Bugs

A New Year tower defense game about an IT team, five releases for Santa, AI nobody asked for, and one very angry chatbot — GrinchGPT.

**Play:** https://serhiisezonchyk.github.io/jingle-bugs/

> The game is in Ukrainian and English: the switch is on the home screen, or add `?lang=en` / `?lang=uk` to the link.

## What it's about

The PROD Christmas-tree server has to survive December. Out of GrinchGPT's portal, along a snowy path, crawl bugs, "just 5 minutes" meetings, "tiny changes" from the PM, AI hallucinations and legacy code. Hire a team, level it up from Junior to Senior, and don't let Uptime drop to zero.

- **Tutorial** "First day at work" — the team lead explains step by step who does what.
- **5 chapters + bonus chapters 6 "Postmortem" and 7 "Two Fronts"** (two portals, two separate paths, twin bosses), each with its own map, a story cutscene styled as a work chat, and a boss with its own model and tricks at the end.
- **Maps that play differently:** seven themed locations (open space, AI lab, legacy basement, snowy roof, launch pad, quiet post-release office, data center), different board sizes, the tree in different places, and terrain mechanics: coffee points (+20% damage), Wi-Fi dead zones (no AI), ice (enemies move faster), holes in the floor, and a bridge in chapter 5 that opens a third path mid-level.
- **9 heroes:** Dev, QA, Designer, AI assistant, Team Lead, DevOps, Product Owner, Security, Intern.
- **Specializations:** at level 3 every hero picks one of two branches (Dev → 10x Engineer or Architect, QA → QA Automation or Pentester, and so on).
- **Neighbour synergies:** Dev next to QA crits, Designer next to Dev hits harder and wider, DevOps next to Security strikes faster, an Intern next to a Dev grows twice as fast, and two AIs side by side hallucinate more. Links are previewed before you hire.
- **Incidents:** every second wave something breaks (Wi-Fi, the coffee machine, investors on a tour). Click the markers within 10 seconds for a coffee bonus or live with the consequences.
- **Elite enemies:** a rare enemy is a bit tougher, faster or hides its health, and pays more coffee.
- **Boss skills:** every boss has its own move with a counter: click a hero to save it from `rm -rf`, let QA dissolve decoys, break armour with many hits, burst down a stand-up, mix hero types against an adapting AGI, and so on.
- **Release of the day:** one 10-wave map with the same waves and modifiers for everyone, seeded by the local date, no perks, no backend. The result can be copied as text for a chat.
- **Target priority** per hero: first, last, strongest, closest.
- **Team abilities** with cooldowns: Hackathon, Regression, Redesign, Generate a Fix, Overtime, Rollback, Sprint Budget, IP Block.
- **13 enemy types**, including the new Scope Creep, Merge Conflict, Flaky Test, Tech Debt and Recruiter.
- **Overtime 31.12** — endless mode after chapter 5: a new random map every run (theme, size, path and terrain), procedural waves, a boss every 10 waves, a retro bonus every 5, a personal record.
- **Challenges** for completed chapters (Juniors only, AI-first, Friday deploy, Budget cut…) that award medals.
- **Meta-progression:** stars, medals and 24 achievements give XP for permanent perks; after each chapter you pick a retro bonus for the next one.
- **Field guide** with all heroes, branches, abilities and enemies (bosses stay a surprise).
- Notifications from coworkers with choices, Jira tasks with rewards, stars for Uptime, a next-wave preview, undo for a fresh hire, a "Share" result card.
- 8-bit music: "We Wish You a Merry Christmas" in the menu, "Jingle Bells" in game, Grieg for the bosses.

## Controls

| Action | How |
|---|---|
| Pick a hero | card at the bottom or `1`–`9` |
| Place | click a free tile next to the path |
| Upgrade / fire | click a hero, `U` to upgrade, pick a branch at level 3 |
| Target priority | click a hero, `F` |
| Abilities | buttons above the team or `Q W E R T Y A S` |
| Undo a hire | `Ctrl+Z` / `Cmd+Z` within 6 seconds (100% refund) |
| Start the wave early | "Now" button or `Space` (coffee bonus) |
| Field guide | `G` |
| Pause / menu | `Esc` |
| Map | drag with the mouse, wheel or pinch to zoom, `0` to reset |

## Tech

- Plain HTML, CSS and classic `<script>` files: no build step, no backend, no database. Works straight from `file://`.
  - `index.html` — markup
  - `css/style.css` — styles
  - `js/core.js` → `en.js` → `i18n.js` → `data.js` → `scene.js` → `state.js` → `ui.js` → `game.js` → `live.js` → `bosses.js` → `daily.js` → `menu.js` → `main.js` — loaded in this order and share globals: helpers; levels, heroes, enemies and meta data; three.js scene and meshes; state, run modifiers and audio; HUD, abilities, tasks and notifications; towers, enemies, waves, endless mode and achievements; menu, cutscenes, tutorial and guide; input, camera, loop and boot.
- [three.js](https://threejs.org/) r128 from a CDN, Rubik and Unbounded fonts from Google Fonts.
- Texts are written in Ukrainian in the code and wrapped in `_t`; `js/en.js` maps each of them to English. A text missing there is shown in Ukrainian.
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

All melodies are in the public domain: "We Wish You a Merry Christmas" (traditional English carol), "Jingle Bells" (J. Pierpont, 1857), "In the Hall of the Mountain King" (E. Grieg, 1875).

---

Made for the "Anti-Grinch Strike" advent event. GrinchGPT is a fictional character.
