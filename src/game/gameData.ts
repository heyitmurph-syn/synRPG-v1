export type SceneId = 'rusty-flagon' | 'wyverne-bridge';

export type CharacterId = 'gm-bram' | 'player-lyra' | 'npc-torin' | 'npc-mira';

export type DieType = 4 | 6 | 8 | 10 | 12 | 20;

export const DICE_TYPES: DieType[] = [4, 6, 8, 10, 12, 20];

export interface SceneInfo {
  id: SceneId;
  name: string;
  region: string;
  description: string;
  imageUrl: string;
  mapPin: { xPercent: number; yPercent: number };
}

export interface MapLandmark {
  id: string;
  name: string;
  xPercent: number;
  yPercent: number;
  sceneId?: SceneId;
  note: string;
}

export interface CharacterProfile {
  id: CharacterId;
  name: string;
  role: string;
  group: 'GM' | 'You' | 'Party' | 'NPC';
  portraitUrl?: string;
  initials: string;
  summary: string;
  presentIn: SceneId[];
}

export interface AbilityStat {
  key: 'STR' | 'DEX' | 'CON' | 'INT' | 'WIS' | 'CHA';
  label: string;
  score: number;
  modifier: number;
}

export interface HeroSheetData {
  name: string;
  title: string;
  armorClass: number;
  speedFt: number;
  gold: number;
  maxHp: number;
  startingHp: number;
  abilities: AbilityStat[];
  gear: string[];
}

export const REGION_MAP_URL = '/src/assets/images/region_map_1797353773398.jpg';

export const SCENES: Record<SceneId, SceneInfo> = {
  'rusty-flagon': {
    id: 'rusty-flagon',
    name: 'The Rusty Flagon',
    region: "River's Edge · Oakenvale",
    description: 'Oak tables glow under iron lanterns while a pine fire crackles in the stone hearth.',
    imageUrl: '/src/assets/images/tavern_scene_1797353773505.jpg',
    mapPin: { xPercent: 52, yPercent: 54 },
  },
  'wyverne-bridge': {
    id: 'wyverne-bridge',
    name: 'Old Wyverne Bridge',
    region: 'Weeping Pines · Oakenvale',
    description: 'Mist curls across the mossy stone arches where a brass lantern sways on the signpost.',
    imageUrl: '/src/assets/images/forest_scene_1797353773562.jpg',
    mapPin: { xPercent: 70, yPercent: 59 },
  },
};

export const MAP_LANDMARKS: MapLandmark[] = [
  {
    id: 'rusty-flagon',
    name: 'The Rusty Flagon',
    xPercent: 46,
    yPercent: 47,
    sceneId: 'rusty-flagon',
    note: 'Warm riverside tavern run by Bram Alder.',
  },
  {
    id: 'wyverne-bridge',
    name: 'Old Wyverne Bridge',
    xPercent: 72,
    yPercent: 64,
    sceneId: 'wyverne-bridge',
    note: 'Stone crossing into the Weeping Pines.',
  },
  {
    id: 'kharons-keep',
    name: "Kharon's Keep",
    xPercent: 34,
    yPercent: 25,
    note: 'Ruined hilltop watchtower overlooking the valley.',
  },
];

export const CHARACTERS: Record<CharacterId, CharacterProfile> = {
  'gm-bram': {
    id: 'gm-bram',
    name: 'Bram Alder',
    role: 'AI Game Master · Innkeeper',
    group: 'GM',
    portraitUrl: '/src/assets/images/portrait_gm_1797353773881.jpg',
    initials: 'BA',
    summary: 'Keeps the fire warm and knows every rumor crossing Oakenvale.',
    presentIn: ['rusty-flagon', 'wyverne-bridge'],
  },
  'player-lyra': {
    id: 'player-lyra',
    name: 'Lyra Vance',
    role: 'Level 3 Ranger',
    group: 'You',
    portraitUrl: '/src/assets/images/portrait_hero_1797353777007.jpg',
    initials: 'LV',
    summary: 'Sharp-eyed scout tracking lantern signals along the river.',
    presentIn: ['rusty-flagon', 'wyverne-bridge'],
  },
  'npc-torin': {
    id: 'npc-torin',
    name: 'Torin Forgehand',
    role: 'Dwarven Blacksmith',
    group: 'Party',
    portraitUrl: '/src/assets/images/portrait_companion_1797353779148.jpg',
    initials: 'TF',
    summary: 'Stalwart ally with a heavy hammer and an ear for old stonework.',
    presentIn: ['rusty-flagon', 'wyverne-bridge'],
  },
  'npc-mira': {
    id: 'npc-mira',
    name: 'Mira Fenwick',
    role: 'Village Apothecary',
    group: 'NPC',
    initials: 'MF',
    summary: 'Brews silverleaf tonics and sells dried herbs near the pier.',
    presentIn: ['rusty-flagon'],
  },
};

export const CHARACTER_LIST: CharacterProfile[] = [
  CHARACTERS['gm-bram'],
  CHARACTERS['player-lyra'],
  CHARACTERS['npc-torin'],
  CHARACTERS['npc-mira'],
];

export const HERO_SHEET: HeroSheetData = {
  name: 'Lyra Vance',
  title: 'Level 3 Ranger · Scout',
  armorClass: 15,
  speedFt: 30,
  gold: 42,
  maxHp: 28,
  startingHp: 24,
  abilities: [
    { key: 'STR', label: 'Strength', score: 12, modifier: 1 },
    { key: 'DEX', label: 'Dexterity', score: 17, modifier: 3 },
    { key: 'CON', label: 'Constitution', score: 14, modifier: 2 },
    { key: 'INT', label: 'Intelligence', score: 11, modifier: 0 },
    { key: 'WIS', label: 'Wisdom', score: 16, modifier: 3 },
    { key: 'CHA', label: 'Charisma', score: 10, modifier: 0 },
  ],
  gear: [
    'Yew Longbow (+5 to hit, 1d8+3)',
    'Cloak of Pine Needles',
    'Brass Trail Compass',
    '2x Healing Draughts',
  ],
};
