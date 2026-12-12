# Auto Battle — Browser Game Systems

## Current playable client
The React/Vite browser client provides a responsive navigation shell, character creation, a local character profile, an active auto-battle loop, inventory inspection/equipping, quest progress panels, region navigation, profession pages, a codex and browser-local save data.

## Source layout
- `src/main.tsx` — browser entry point.
- `src/App.tsx` — application shell, navigation and page composition.
- `src/game.css` — responsive game presentation.
- `src/data/game.ts` — character, enemy, item and reward definitions.
- `src/data/world.ts` — region and activity catalogues.
- `src/data/professions.ts` — gathering and crafting profession definitions.
- `src/data/skills.ts` — skill and talent catalogue.
- `src/lib/save.ts` — versioned browser save storage.
- `src/lib/progression.ts` — level and experience rules.
- `src/lib/inventory.ts` — equipment validation and gear-power helpers.

## Progression
The character level cap is 720. Experience requirements scale with current level. Level-ups increase maximum health and attack and restore the character to full health. The browser client persists the current character, inventory, currency, potion count, region and activity log in local storage.

## Combat
Combat is an interval-driven client simulation. The player and current enemy exchange attacks; armor mitigates incoming damage. Defeating an enemy grants experience and currency, and may generate a catalogue item. Boss encounters are selected as less frequent, higher-health encounters.

## Content catalogues
The initial content catalogues are original placeholder game content intended to be expanded. The world and dungeon definitions are not claims of complete multiplayer instances. The profession and skill catalogues are structured data; they are not yet fully wired to a server-authoritative crafting or skill execution service.

## Persistence and multiplayer boundary
Browser saves are local to the current browser profile and device. They are not cloud accounts or synchronized multiplayer saves. Real-time multiplayer, secure authentication, matchmaking, shared guilds, trading, chat and authoritative combat require a deployed backend with server-side validation.

## Development
Install dependencies with `npm install`, run locally with `npm run dev`, and build with `npm run build`. The Vite app is configured through the repository's existing `vite.config.ts`.
