# Auto Battle

Auto Battle is an original fantasy RPG and auto-battler project. This repository contains the browser client, a TypeScript game/API server and an expanding RPG systems library.

## Project

- **Repository:** https://github.com/ArkansasIo/Rpgauto
- **Default branch:** `main`
- **Browser client:** React + TypeScript + Vite
- **Server:** TypeScript + Express
- **Game progression:** Character levels 1–720
- **Persistence:** Browser-local save data in the current client; server-side persistence and multiplayer require configured backend services.

## Browser game features

The browser client includes:
- Character creation with seven playable races and eight classes.
- Character profile, core attributes, health, attack, armor and experience progression.
- Automatic encounter simulation with enemy ranks, boss encounters, combat logs, rewards and loot.
- Inventory inspection and equipment actions.
- Skills and talents, quest progress, region navigation, dungeon/raid catalogue and professions.
- Responsive desktop and mobile navigation.
- Browser-local save/load for character progression, currency, inventory, potions, region and activity log.

The current browser combat loop is a local simulation. It is not authoritative multiplayer combat.

## RPG systems library

The repository's RPG domain and server foundations cover character progression, combat, item catalogs, enemies, encounters, equipment, world activities and MMO-oriented data structures. The browser content catalogues are original starter content and can be expanded without replacing the existing server architecture.

## Source layout

- `src/main.tsx` — browser entry point.
- `src/App.tsx` — application shell and game screens.
- `src/game.css` — responsive game styling.
- `src/data/game.ts` — character, item, enemy and reward data.
- `src/data/world.ts` — regions and dungeon/raid definitions.
- `src/data/professions.ts` — gathering and crafting professions.
- `src/data/skills.ts` — skill and talent catalogue.
- `src/lib/save.ts` — browser save/load.
- `src/lib/progression.ts` — experience and level-up rules.
- `src/lib/inventory.ts` — equipment validation and gear power helpers.
- `server.ts` — Express server and existing game/API logic.
- `docs/ARCHITECTURE.md` — architecture overview.
- `docs/BROWSER_GAME_SYSTEMS.md` — browser game systems and current limitations.

## Development

Install dependencies:

```sh
npm install
```

Run the configured development server:

```sh
npm run dev
```

Run the TypeScript build check:

```sh
npm run build
```

The repository's existing scripts and server configuration are retained. The browser save is local to one browser profile and does not provide cloud synchronization.

## Multiplayer boundary

Real-time multiplayer, secure accounts, authoritative combat, matchmaking, shared guilds, synchronized chat, trading and cloud saves require a deployed backend with authentication, persistence, validation and operational monitoring. Do not treat local browser state or catalogue definitions as completed online services.

## Content and licensing

Use original game names, writing, designs and assets. Third-party game names and references remain the property of their respective owners; no third-party proprietary art, audio, lore or data is implied to be included under this project's license. See the repository license files for applicable terms.
