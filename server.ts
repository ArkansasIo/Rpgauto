import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const API_VERSION = '1.0';
const PORT = 3000;
const HOST = '0.0.0.0';
const MAX_LEVEL = 720;
const PVE_CRIT_CAP = 0.7;
const PVE_DODGE_CAP = 0.5;
const PVE_BLOCK_CAP = 0.75;

type RaceId = 'human' | 'elf' | 'dwarf' | 'orc' | 'halfling' | 'undead' | 'draconic';
type ClassId = 'warrior' | 'paladin' | 'rogue' | 'ranger' | 'mage' | 'cleric' | 'warlock' | 'bard';
type EnemyTier =
  | 'trash'
  | 'veteran'
  | 'elite'
  | 'champion'
  | 'dungeon_boss'
  | 'world_boss'
  | 'raid_boss'
  | 'mythic';
type EnemyRank = 'normal' | 'veteran' | 'elite' | 'champion' | 'boss' | 'mythic' | 'ascended';

interface Attributes {
  strength: number;
  dexterity: number;
  constitution: number;
  intelligence: number;
  wisdom: number;
  vitality: number;
  spirit: number;
  luck: number;
  willpower: number;
  charisma: number;
}

interface CombatStats {
  max_hp: number;
  max_mp: number;
  attack: number;
  spell_power: number;
  armor: number;
  magic_resist: number;
  crit_chance: number;
  crit_multiplier: number;
  dodge_chance: number;
  block_chance: number;
}

interface CharacterRecord {
  id: string;
  name: string;
  race: RaceId;
  class_id: ClassId;
  level: number;
  xp: number;
  attributes: Attributes;
}

interface AccountRecord {
  account_id: string;
  username: string;
  password_hash: string;
}

interface CatalogProc {
  id: string;
  kind: string;
  chance: number;
  internal_cooldown: number;
  dps_equivalent: number;
}

interface CatalogItem {
  id: string;
  name: string;
  kind: 'weapon' | 'armor' | 'trinket';
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic';
  required_level: number;
  slot: string | null;
  pve: {
    base_damage: number;
    armor: number;
    magic_resist: number;
    max_hp: number;
    stats: Record<string, number>;
    procs: CatalogProc[];
  };
  pvp: {
    base_damage: number;
    armor: number;
    magic_resist: number;
    max_hp: number;
    stats: Record<string, number>;
    pvp_power: number;
  };
}

const VALID_RACES = new Set<RaceId>(['human', 'elf', 'dwarf', 'orc', 'halfling', 'undead', 'draconic']);
const VALID_CLASSES = new Set<ClassId>([
  'warrior',
  'paladin',
  'rogue',
  'ranger',
  'mage',
  'cleric',
  'warlock',
  'bard',
]);

const RACE_BONUSES: Record<RaceId, Partial<Attributes>> = {
  human: {},
  elf: { dexterity: 2, intelligence: 2, constitution: -1 },
  dwarf: { constitution: 3, vitality: 2, dexterity: -1 },
  orc: { strength: 3, vitality: 2, intelligence: -1 },
  halfling: { dexterity: 3, luck: 2, strength: -1 },
  undead: { spirit: 3, willpower: 2, charisma: -1 },
  draconic: { strength: 2, charisma: 2, wisdom: 1 },
};

const TIER_BASELINES: Record<EnemyTier, number> = {
  trash: 0.7,
  veteran: 1.35,
  elite: 2.5,
  champion: 3.25,
  dungeon_boss: 10.0,
  world_boss: 40.0,
  raid_boss: 100.0,
  mythic: 200.0,
};

const RANK_MULTIPLIERS: Record<EnemyRank, number> = {
  normal: 1.0,
  veteran: 1.2,
  elite: 1.5,
  champion: 2.0,
  boss: 3.0,
  mythic: 8.0,
  ascended: 15.0,
};

const RARITY_MULT: Record<CatalogItem['rarity'], number> = {
  common: 1.0,
  uncommon: 1.05,
  rare: 1.15,
  epic: 1.3,
  legendary: 1.5,
  mythic: 1.8,
};

const STAT_WEIGHTS: Record<string, number> = {
  physical_power: 1.0,
  spell_power: 1.0,
  armor: 0.4,
  magic_resist: 0.4,
  max_hp: 0.12,
  crit_chance: 1800,
  crit_damage: 600,
  attack_speed: 1400,
  cast_speed: 1400,
  cdr: 1500,
  life_steal: 1600,
  evasion: 1200,
  block_chance: 1100,
  damage_reduction: 2000,
  tenacity: 1.2,
  poise: 1.0,
  mp_regen: 15,
  shield_power: 0.6,
};

const CATALOG: CatalogItem[] = [
  {
    id: 'ashen_blade',
    name: 'Ashen Blade',
    kind: 'weapon',
    rarity: 'epic',
    required_level: 60,
    slot: 'main_hand',
    pve: {
      base_damage: 1200,
      armor: 0,
      magic_resist: 0,
      max_hp: 0,
      stats: { physical_power: 200, crit_chance: 0.05 },
      procs: [{ id: 'ashen_burn', kind: 'burn', chance: 0.25, internal_cooldown: 10, dps_equivalent: 300 }],
    },
    pvp: {
      base_damage: 650,
      armor: 0,
      magic_resist: 0,
      max_hp: 0,
      stats: { physical_power: 100, tenacity: 50 },
      pvp_power: 100,
    },
  },
  {
    id: 'stormbringer',
    name: 'Stormbringer',
    kind: 'weapon',
    rarity: 'legendary',
    required_level: 70,
    slot: 'main_hand',
    pve: {
      base_damage: 1650,
      armor: 0,
      magic_resist: 0,
      max_hp: 0,
      stats: { physical_power: 260, crit_chance: 0.07 },
      procs: [{ id: 'chain_shock', kind: 'burn', chance: 0.15, internal_cooldown: 12, dps_equivalent: 450 }],
    },
    pvp: {
      base_damage: 880,
      armor: 0,
      magic_resist: 0,
      max_hp: 0,
      stats: { physical_power: 140, tenacity: 70 },
      pvp_power: 130,
    },
  },
  {
    id: 'nightpiercer',
    name: 'Nightpiercer',
    kind: 'weapon',
    rarity: 'rare',
    required_level: 50,
    slot: 'main_hand',
    pve: {
      base_damage: 700,
      armor: 0,
      magic_resist: 0,
      max_hp: 0,
      stats: { crit_chance: 0.08, attack_speed: 0.1 },
      procs: [{ id: 'venom', kind: 'poison', chance: 0.35, internal_cooldown: 6, dps_equivalent: 180 }],
    },
    pvp: {
      base_damage: 420,
      armor: 0,
      magic_resist: 0,
      max_hp: 0,
      stats: { crit_chance: 0.03, evasion: 0.02 },
      pvp_power: 60,
    },
  },
  {
    id: 'worldbreaker',
    name: 'Worldbreaker',
    kind: 'weapon',
    rarity: 'mythic',
    required_level: 80,
    slot: 'main_hand',
    pve: {
      base_damage: 2100,
      armor: 0,
      magic_resist: 0,
      max_hp: 0,
      stats: { physical_power: 350, life_steal: 0.05, crit_damage: 0.4 },
      procs: [{ id: 'soul_drain', kind: 'bleed', chance: 0.3, internal_cooldown: 8, dps_equivalent: 600 }],
    },
    pvp: {
      base_damage: 0,
      armor: 0,
      magic_resist: 0,
      max_hp: 0,
      stats: {},
      pvp_power: 0,
    },
  },
  {
    id: 'flame_helm',
    name: 'Flame Guard Helm',
    kind: 'armor',
    rarity: 'epic',
    required_level: 60,
    slot: 'head',
    pve: { armor: 450, magic_resist: 180, max_hp: 800, base_damage: 0, stats: { damage_reduction: 0.02 }, procs: [] },
    pvp: { armor: 270, magic_resist: 108, max_hp: 400, base_damage: 0, stats: { tenacity: 60 }, pvp_power: 0 },
  },
  {
    id: 'flame_chest',
    name: 'Flame Guard Breastplate',
    kind: 'armor',
    rarity: 'epic',
    required_level: 60,
    slot: 'chest',
    pve: { armor: 900, magic_resist: 350, max_hp: 1500, base_damage: 0, stats: { block_chance: 0.05 }, procs: [] },
    pvp: {
      armor: 540,
      magic_resist: 210,
      max_hp: 750,
      base_damage: 0,
      stats: { tenacity: 120, damage_reduction: 0.03 },
      pvp_power: 0,
    },
  },
  {
    id: 'flame_legs',
    name: 'Flame Guard Greaves',
    kind: 'armor',
    rarity: 'epic',
    required_level: 60,
    slot: 'legs',
    pve: { armor: 700, magic_resist: 260, max_hp: 1100, base_damage: 0, stats: { poise: 40 }, procs: [] },
    pvp: { armor: 420, magic_resist: 156, max_hp: 550, base_damage: 0, stats: { tenacity: 90 }, pvp_power: 0 },
  },
  {
    id: 'shadow_hood',
    name: 'Shadowweave Hood',
    kind: 'armor',
    rarity: 'rare',
    required_level: 50,
    slot: 'head',
    pve: {
      armor: 120,
      magic_resist: 300,
      max_hp: 400,
      base_damage: 0,
      stats: { spell_power: 60, cdr: 0.03 },
      procs: [],
    },
    pvp: { armor: 72, magic_resist: 180, max_hp: 200, base_damage: 0, stats: { cast_speed: 0.05 }, pvp_power: 0 },
  },
  {
    id: 'shadow_robe',
    name: 'Shadowweave Robe',
    kind: 'armor',
    rarity: 'rare',
    required_level: 50,
    slot: 'chest',
    pve: {
      armor: 200,
      magic_resist: 550,
      max_hp: 650,
      base_damage: 0,
      stats: { spell_power: 110, mp_regen: 8 },
      procs: [],
    },
    pvp: { armor: 120, magic_resist: 330, max_hp: 325, base_damage: 0, stats: { magic_resist: 100 }, pvp_power: 0 },
  },
  {
    id: 'ember_heart',
    name: 'Ember Heart',
    kind: 'trinket',
    rarity: 'epic',
    required_level: 60,
    slot: 'trinket_1',
    pve: {
      base_damage: 0,
      armor: 0,
      magic_resist: 0,
      max_hp: 0,
      stats: { spell_power: 120 },
      procs: [{ id: 'inferno', kind: 'burn', chance: 0.2, internal_cooldown: 45, dps_equivalent: 800 }],
    },
    pvp: { base_damage: 0, armor: 0, magic_resist: 0, max_hp: 0, stats: { tenacity: 40 }, pvp_power: 0 },
  },
  {
    id: 'sentinel_charm',
    name: "Sentinel's Charm",
    kind: 'trinket',
    rarity: 'epic',
    required_level: 60,
    slot: 'trinket_1',
    pve: { base_damage: 0, armor: 0, magic_resist: 0, max_hp: 0, stats: { shield_power: 400 }, procs: [] },
    pvp: {
      base_damage: 0,
      armor: 0,
      magic_resist: 0,
      max_hp: 0,
      stats: { damage_reduction: 0.04, tenacity: 80 },
      pvp_power: 0,
    },
  },
  {
    id: 'liberation_talisman',
    name: 'Liberation Talisman',
    kind: 'trinket',
    rarity: 'rare',
    required_level: 40,
    slot: 'trinket_2',
    pve: { base_damage: 0, armor: 0, magic_resist: 0, max_hp: 0, stats: {}, procs: [] },
    pvp: { base_damage: 0, armor: 0, magic_resist: 0, max_hp: 0, stats: { tenacity: 150 }, pvp_power: 0 },
  },
];

const CATALOG_MAP = new Map<string, CatalogItem>(CATALOG.map((item) => [item.id, item]));

function computeItemPower(item: CatalogItem, pvp: boolean): number {
  const table = pvp ? item.pvp : item.pve;
  const stats: Record<string, number> = {
    ...table.stats,
    armor: (table.stats.armor ?? 0) + table.armor,
    magic_resist: (table.stats.magic_resist ?? 0) + table.magic_resist,
    max_hp: (table.stats.max_hp ?? 0) + table.max_hp,
  };
  let total = table.base_damage * 0.5;
  for (const [k, v] of Object.entries(stats)) {
    total += v * (STAT_WEIGHTS[k] ?? 1.0);
  }
  if (!pvp) {
    for (const p of item.pve.procs) {
      total += p.dps_equivalent * 0.25 * 1.2;
    }
  }
  return Math.round(total * RARITY_MULT[item.rarity] * 10) / 10;
}

function defaultAttributes(): Attributes {
  return {
    strength: 10,
    dexterity: 10,
    constitution: 10,
    intelligence: 10,
    wisdom: 10,
    vitality: 10,
    spirit: 10,
    luck: 10,
    willpower: 10,
    charisma: 10,
  };
}

function computeCombatStats(character: CharacterRecord): CombatStats {
  const bonus = RACE_BONUSES[character.race];
  const a: Attributes = {
    strength: character.attributes.strength + (bonus.strength ?? 0),
    dexterity: character.attributes.dexterity + (bonus.dexterity ?? 0),
    constitution: character.attributes.constitution + (bonus.constitution ?? 0),
    intelligence: character.attributes.intelligence + (bonus.intelligence ?? 0),
    wisdom: character.attributes.wisdom + (bonus.wisdom ?? 0),
    vitality: character.attributes.vitality + (bonus.vitality ?? 0),
    spirit: character.attributes.spirit + (bonus.spirit ?? 0),
    luck: character.attributes.luck + (bonus.luck ?? 0),
    willpower: character.attributes.willpower + (bonus.willpower ?? 0),
    charisma: character.attributes.charisma + (bonus.charisma ?? 0),
  };
  return {
    max_hp: a.vitality * 15 + a.constitution * 10,
    max_mp: a.spirit * 5 + a.intelligence * 10,
    attack: a.strength * 2 + a.dexterity,
    spell_power: a.intelligence * 2 + a.wisdom,
    armor: a.constitution * 2 + a.vitality,
    magic_resist: a.wisdom + a.spirit,
    crit_chance: Math.min(PVE_CRIT_CAP, Math.max(0, 0.02 + a.dexterity / 500)),
    crit_multiplier: 1.5,
    dodge_chance: Math.min(PVE_DODGE_CAP, Math.max(0, 0.01 + a.dexterity / 400)),
    block_chance: Math.min(PVE_BLOCK_CAP, 0),
  };
}

function xpForLevel(level: number): number {
  return Math.floor(Math.pow(level, 2.5) * 500);
}

function hashPassword(password: string, saltHex?: string): string {
  const salt = saltHex ? Buffer.from(saltHex, 'hex') : crypto.randomBytes(16);
  const digest = crypto.pbkdf2Sync(password, salt, 100_000, 32, 'sha256');
  return `pbkdf2_sha256$100000$${salt.toString('hex')}$${digest.toString('hex')}`;
}

function verifyPassword(password: string, encoded: string): boolean {
  const parts = encoded.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2_sha256') return false;
  const [, roundsStr, saltHex, digestHex] = parts;
  const rounds = Number(roundsStr);
  if (!Number.isFinite(rounds) || rounds <= 0) return false;
  const digest = crypto.pbkdf2Sync(password, Buffer.from(saltHex, 'hex'), rounds, 32, 'sha256');
  const expected = Buffer.from(digestHex, 'hex');
  return digest.length === expected.length && crypto.timingSafeEqual(digest, expected);
}

// In-memory state (matches Python ApiApp in-memory development adapter)
const accounts = new Map<string, AccountRecord>();
const sessions = new Map<string, string>();
const characters = new Map<string, CharacterRecord>();

function accountForRequest(req: Request): AccountRecord | null {
  const header = req.header('Authorization') ?? '';
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  const accountId = sessions.get(token);
  if (!accountId) return null;
  return accounts.get(accountId) ?? null;
}

const app = express();
app.use(express.json());

app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', api_version: API_VERSION });
});

app.post('/v1/auth/register', (req: Request, res: Response) => {
  const { username, password, account_id } = req.body ?? {};
  if (!username || !password) {
    res.status(400).json({ code: 'bad_request', message: 'username and password are required' });
    return;
  }
  const normalized = String(username).trim().toLowerCase();
  for (const existing of accounts.values()) {
    if (existing.username.toLowerCase() === normalized) {
      res.status(400).json({ code: 'bad_request', message: 'username already exists' });
      return;
    }
  }
  const id = String(account_id || crypto.randomUUID());
  accounts.set(id, {
    account_id: id,
    username: String(username).trim(),
    password_hash: hashPassword(String(password)),
  });
  res.json({ account_id: id });
});

app.post('/v1/auth/login', (req: Request, res: Response) => {
  const { username, password } = req.body ?? {};
  if (!username || !password) {
    res.status(400).json({ code: 'bad_request', message: 'username and password are required' });
    return;
  }
  const normalized = String(username).trim().toLowerCase();
  let found: AccountRecord | null = null;
  for (const account of accounts.values()) {
    if (account.username.toLowerCase() === normalized) {
      found = account;
      break;
    }
  }
  if (!found || !verifyPassword(String(password), found.password_hash)) {
    res.status(400).json({ code: 'bad_request', message: 'invalid credentials' });
    return;
  }
  const token = crypto.randomBytes(24).toString('base64url');
  sessions.set(token, found.account_id);
  res.json({ token, account_id: found.account_id });
});

app.post('/v1/auth/logout', (req: Request, res: Response) => {
  const token = String(req.body?.token ?? '');
  sessions.delete(token);
  res.json({ ok: true });
});

app.get('/v1/characters', (req: Request, res: Response) => {
  const account = accountForRequest(req);
  if (!account) {
    res.status(401).json({ code: 'unauthorized', message: 'missing or invalid token' });
    return;
  }
  const list = Array.from(characters.values()).map((c) => ({
    id: c.id,
    name: c.name,
    level: c.level,
    race: c.race,
    class: c.class_id,
  }));
  res.json({ characters: list });
});

app.post('/v1/characters', (req: Request, res: Response) => {
  const body = req.body ?? {};
  if (!body.name || typeof body.name !== 'string') {
    res.status(400).json({ code: 'bad_request', message: 'name is required' });
    return;
  }
  const race = (body.race ?? 'human') as RaceId;
  const classId = (body.class_id ?? 'warrior') as ClassId;
  if (!VALID_RACES.has(race) || !VALID_CLASSES.has(classId)) {
    res.status(400).json({ code: 'bad_request', message: 'invalid race or class_id' });
    return;
  }
  const character: CharacterRecord = {
    id: crypto.randomUUID(),
    name: body.name.trim(),
    race,
    class_id: classId,
    level: 1,
    xp: 0,
    attributes: defaultAttributes(),
  };
  characters.set(character.id, character);
  res.status(201).json({ id: character.id, name: character.name, level: character.level });
});

app.get('/v1/characters/:id', (req: Request, res: Response) => {
  const character = characters.get(String(req.params.id));
  if (!character) {
    res.status(404).json({ code: 'not_found', message: 'character not found' });
    return;
  }
  const stats = computeCombatStats(character);
  res.json({
    id: character.id,
    name: character.name,
    level: character.level,
    xp: character.xp,
    race: character.race,
    class: character.class_id,
    max_level: MAX_LEVEL,
    stats: character.attributes,
    combat: {
      max_hp: stats.max_hp,
      max_mp: stats.max_mp,
      attack: stats.attack,
      spell_power: stats.spell_power,
      armor: stats.armor,
      magic_resist: stats.magic_resist,
      crit_chance: stats.crit_chance,
      crit_multiplier: stats.crit_multiplier,
      dodge_chance: stats.dodge_chance,
      block_chance: stats.block_chance,
    },
  });
});

app.post('/v1/characters/:id/grant-xp', (req: Request, res: Response) => {
  const character = characters.get(String(req.params.id));
  if (!character) {
    res.status(404).json({ code: 'not_found', message: 'character not found' });
    return;
  }
  const rawAmount = Number(req.body?.amount ?? 0);
  if (!Number.isFinite(rawAmount) || rawAmount < 0) {
    res.status(400).json({ code: 'bad_request', message: 'amount must be a non-negative number' });
    return;
  }
  const amount = Math.floor(rawAmount);
  let levelsGained = 0;
  if (amount > 0 && character.level < MAX_LEVEL) {
    character.xp += amount;
    while (character.level < MAX_LEVEL && character.xp >= xpForLevel(character.level + 1)) {
      character.level += 1;
      levelsGained += 1;
    }
  }
  if (character.level >= MAX_LEVEL) {
    character.level = MAX_LEVEL;
    character.xp = Math.min(character.xp, xpForLevel(MAX_LEVEL));
  }
  res.json({
    id: character.id,
    xp: character.xp,
    level: character.level,
    max_level: MAX_LEVEL,
    xp_to_next: character.level >= MAX_LEVEL ? 0 : xpForLevel(character.level + 1),
    levels_gained: levelsGained,
  });
});

app.post('/v1/characters/:id/combat', (req: Request, res: Response) => {
  const character = characters.get(String(req.params.id));
  if (!character) {
    res.status(404).json({ code: 'not_found', message: 'character not found' });
    return;
  }
  const tier = (req.body?.enemy_tier ?? 'trash') as EnemyTier;
  const rank = (req.body?.enemy_rank ?? 'normal') as EnemyRank;
  if (!(tier in TIER_BASELINES) || !(rank in RANK_MULTIPLIERS)) {
    res.status(400).json({ code: 'bad_request', message: 'invalid enemy_tier or enemy_rank' });
    return;
  }
  const enemyName = String(req.body?.enemy_name || 'Opponent');
  const playerStats = computeCombatStats(character);
  let playerHp = playerStats.max_hp;

  const scale = TIER_BASELINES[tier] * RANK_MULTIPLIERS[rank] * (1 + (character.level - 1) * 0.12);
  let enemyHp = Math.max(20, Math.round(110 * scale));
  const enemyAttack = Math.max(4, Math.round(14 * scale));
  const enemyArmor = Math.round(12 * scale);

  const log: string[] = [];
  let rounds = 0;

  while (playerHp > 0 && enemyHp > 0 && rounds < 100) {
    rounds += 1;
    if (Math.random() < 0.05) {
      log.push(`${character.name} misses ${enemyName}.`);
    } else {
      const raw = Math.max(1, 10 + Math.floor(playerStats.attack / 2));
      let dmg = Math.max(1, Math.floor((raw * 100) / (100 + enemyArmor)));
      if (Math.random() < playerStats.crit_chance) {
        dmg = Math.floor(dmg * playerStats.crit_multiplier);
      }
      enemyHp = Math.max(0, enemyHp - dmg);
      log.push(`${character.name} hits ${enemyName} for ${dmg} damage.`);
    }
    if (enemyHp > 0 && playerHp > 0) {
      if (Math.random() < playerStats.dodge_chance) {
        log.push(`${enemyName} misses ${character.name}.`);
      } else {
        const raw = Math.max(1, Math.floor(TIER_BASELINES[tier] * 5) + Math.floor(enemyAttack / 2));
        const dmg = Math.max(1, Math.floor((raw * 100) / (100 + playerStats.armor)));
        playerHp = Math.max(0, playerHp - dmg);
        log.push(`${enemyName} hits ${character.name} for ${dmg} damage.`);
      }
    }
  }

  res.json({
    victory: playerHp > 0 && enemyHp === 0,
    rounds,
    player_hp: playerHp,
    player_max_hp: playerStats.max_hp,
    enemy_alive: enemyHp > 0,
    log,
  });
});

app.get('/v1/enemies', (_req: Request, res: Response) => {
  res.json({
    tiers: TIER_BASELINES,
    ranks: RANK_MULTIPLIERS,
  });
});

app.get('/v1/catalog', (_req: Request, res: Response) => {
  res.json({
    items: CATALOG.map((item) => ({
      id: item.id,
      name: item.name,
      kind: item.kind,
      rarity: item.rarity,
      level: item.required_level,
      pve_power: computeItemPower(item, false),
      pvp_power: computeItemPower(item, true),
    })),
  });
});

app.get('/v1/catalog/:item_id', (req: Request, res: Response) => {
  const item = CATALOG_MAP.get(String(req.params.item_id));
  if (!item) {
    res.status(404).json({ code: 'not_found', message: 'item not found' });
    return;
  }
  res.json({
    id: item.id,
    name: item.name,
    kind: item.kind,
    rarity: item.rarity,
    slot: item.slot,
    pve: {
      base_damage: item.pve.base_damage,
      stats: item.pve.stats,
      procs: item.pve.procs.map((p) => p.id),
    },
    pvp: {
      base_damage: item.pvp.base_damage,
      stats: item.pvp.stats,
      pvp_power: item.pvp.pvp_power,
    },
    pve_power: computeItemPower(item, false),
    pvp_power: computeItemPower(item, true),
  });
});

// Root license/doc files referenced by docs/game.html credits links
for (const docFile of ['LICENSE.md', 'LICENSE-AUTOBATTLE.md', 'CONTRIBUTING.md', 'README.md']) {
  app.get(`/${docFile}`, (_req: Request, res: Response) => {
    res.sendFile(path.join(__dirname, docFile));
  });
}

// Serve structured rules/*.json catalogs and Markdown GDD index safely per RULES_DATA_CATALOG.md
const VALID_RULE_CATALOGS = new Set([
  'profiles',
  'abilities',
  'character-options',
  'combat',
  'spells',
  'items',
  'creatures',
  'encounters',
  'feats-talents',
  'conditions',
  'progression',
  'loot-crafting',
  'quests-world',
]);

app.get('/v1/rules', (_req: Request, res: Response) => {
  const docsDir = path.join(__dirname, 'docs');
  const mdFiles = fs
    .readdirSync(docsDir)
    .filter((f) => f.endsWith('.md'))
    .sort();
  res.json({
    schema_version: '1.0.0',
    catalogs: Array.from(VALID_RULE_CATALOGS),
    markdown_docs: mdFiles,
  });
});

app.get('/v1/rules/:catalog', (req: Request, res: Response) => {
  const catalog = String(req.params.catalog || '').replace(/\.json$/i, '');
  if (!VALID_RULE_CATALOGS.has(catalog)) {
    res.status(404).json({ code: 'not_found', message: 'unknown rules catalog' });
    return;
  }
  const filePath = path.join(__dirname, 'docs', 'rules', `${catalog}.json`);
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    res.type('application/json').send(raw);
  } catch {
    res.status(404).json({ code: 'not_found', message: 'rules catalog file unavailable' });
  }
});

// Serve the original Auto Battle browser edition & documentation from docs/
const docsDir = path.join(__dirname, 'docs');
app.use(express.static(docsDir));

app.use((_req: Request, res: Response) => {
  res.status(404).sendFile(path.join(docsDir, '404.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Auto Battle server running on http://${HOST}:${PORT}`);
});
