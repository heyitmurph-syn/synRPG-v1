import {
  CHARACTERS,
  CharacterId,
  DieType,
  HERO_SHEET,
  SCENES,
  SceneId,
} from './gameData';

export interface DiceRollResult {
  die: DieType;
  natural: number;
  modifier: number;
  total: number;
  label?: string;
  rolledAt: number;
}

export interface ChatMessage {
  id: string;
  speakerId: CharacterId;
  text: string;
  timestamp: string;
  roll?: DiceRollResult;
}

export interface GameState {
  sceneId: SceneId;
  messages: ChatMessage[];
  activeSpeakerId: CharacterId;
  showMapOnStage: boolean;
  lastRoll: DiceRollResult | null;
  heroHp: number;
  heroMaxHp: number;
  updatedAt: number;
}

export const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    speakerId: 'gm-bram',
    text: 'Rain taps against the leaded windows of The Rusty Flagon. A fresh fire crackles in the hearth as Bram slides two warm mugs across the oak table.',
    timestamp: '8:12 PM',
  },
  {
    id: 'msg-2',
    speakerId: 'npc-torin',
    text: 'Saw a strange amber lantern swinging by Old Wyverne Bridge at dusk, Lyra. Nobody from River’s Edge goes into the Weeping Pines after sundown.',
    timestamp: '8:13 PM',
  },
  {
    id: 'msg-3',
    speakerId: 'player-lyra',
    text: 'I check my bowstring and lean closer to the map. Did anyone see who hung that lantern?',
    timestamp: '8:14 PM',
  },
  {
    id: 'msg-4',
    speakerId: 'gm-bram',
    text: 'Bram lowers his voice and taps the bridge on his parchment map. “Roll a Wisdom check—or step out toward the bridge—if you want to catch the trail before the fog thickens.”',
    timestamp: '8:15 PM',
  },
];

export function createInitialGameState(now = Date.now()): GameState {
  return {
    sceneId: 'rusty-flagon',
    messages: INITIAL_MESSAGES,
    activeSpeakerId: 'gm-bram',
    showMapOnStage: false,
    lastRoll: null,
    heroHp: HERO_SHEET.startingHp,
    heroMaxHp: HERO_SHEET.maxHp,
    updatedAt: now,
  };
}

export function formatTimeLabel(date = new Date()): string {
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function rollDie(
  die: DieType,
  modifier = 0,
  label?: string,
  rng: () => number = Math.random,
  now = Date.now(),
): DiceRollResult {
  const clampedRng = Math.min(Math.max(rng(), 0), 0.999999);
  const natural = Math.floor(clampedRng * die) + 1;
  return {
    die,
    natural,
    modifier,
    total: natural + modifier,
    label,
    rolledAt: now,
  };
}

export function formatModifier(mod: number): string {
  return mod >= 0 ? `+${mod}` : `${mod}`;
}

export function formatRollSummary(roll: DiceRollResult): string {
  const prefix = roll.label ? `${roll.label} (d${roll.die}` : `Rolled d${roll.die}`;
  if (roll.modifier === 0) {
    return roll.label ? `${prefix}): ${roll.total}` : `${prefix}: ${roll.total}`;
  }
  const sign = roll.modifier > 0 ? '+' : '-';
  const absMod = Math.abs(roll.modifier);
  return roll.label
    ? `${prefix} ${sign} ${absMod}): ${roll.total} (nat ${roll.natural})`
    : `${prefix} ${sign} ${absMod}: ${roll.total} (nat ${roll.natural})`;
}

export function createMockGmReply(
  playerInput: string,
  sceneId: SceneId,
  messageCount: number,
): { speakerId: CharacterId; text: string; nextSceneId?: SceneId } {
  const lower = playerInput.toLowerCase();

  if (lower.includes('bridge') || lower.includes('forest') || lower.includes('woods') || lower.includes('leave')) {
    return {
      speakerId: 'gm-bram',
      nextSceneId: 'wyverne-bridge',
      text: 'You step into the cool pine air and follow the muddy lane to Old Wyverne Bridge. The brass lantern sways gently above fresh bootprints leading into the mist.',
    };
  }

  if (lower.includes('tavern') || lower.includes('flagon') || lower.includes('back') || lower.includes('hearth')) {
    return {
      speakerId: 'gm-bram',
      nextSceneId: 'rusty-flagon',
      text: 'The heavy oak door swings open to the smell of roasting chestnuts and cedar smoke. Warm firelight welcomes you back inside The Rusty Flagon.',
    };
  }

  if (lower.includes('torin') || lower.includes('blacksmith') || lower.includes('dwarf')) {
    return {
      speakerId: 'npc-torin',
      text: 'Torin hoists his hammer onto his shoulder with a grin. “Say the word, Lyra—my boots are already laced and the mist doesn’t scare me.”',
    };
  }

  if (lower.includes('mira') || lower.includes('potion') || lower.includes('herb') || lower.includes('heal')) {
    return {
      speakerId: 'npc-mira',
      text: 'Mira tucks a small glass vial of glowing silverleaf tonic into your palm. “Keep this dry. One sip will steady your breath if things turn rough.”',
    };
  }

  const tavernReplies = [
    'Bram leans on the timber bar and nods slowly. “Smart move. The ferryman mentioned muddy prints near the east pier just before sunset.”',
    'A hush settles near the hearth as the fire pops. Bram gestures toward the weathered parchment map pinned beside the mantle.',
    'Torin taps a brass coin on the table. “If we follow the brook past Old Wyverne Bridge, we’ll spot whoever lit that lantern before midnight.”',
  ];

  const bridgeReplies = [
    'Owl wings brush the canopy overhead. Beneath the bridge’s stone arch, a brass key glints beside a folded wax-sealed note.',
    'The mist parts for a heartbeat, revealing the jagged silhouette of Kharon’s Keep up on the ridge. Something flickers in the highest window.',
    'Torin kneels beside the signpost and inspects the iron hook. “Freshly oiled,” he whispers. “Someone hung this lantern less than an hour ago.”',
  ];

  const pool = sceneId === 'wyverne-bridge' ? bridgeReplies : tavernReplies;
  const text = pool[messageCount % pool.length];
  const speakerId: CharacterId = text.startsWith('Torin') ? 'npc-torin' : 'gm-bram';
  return { speakerId, text };
}

export function createDiceReaction(roll: DiceRollResult): string {
  if (roll.die === 20 && roll.natural === 20) {
    return 'Natural 20! Everything clicks into sharp focus—you spot a hidden detail nobody else could have noticed.';
  }
  if (roll.die === 20 && roll.natural === 1) {
    return 'Natural 1—your boot slips on a loose pebble, drawing a curious glance across the room.';
  }
  if (roll.total >= Math.ceil(roll.die * 0.7)) {
    return `A strong result (${roll.total}). The odds lean comfortably in your favor.`;
  }
  return `Result recorded (${roll.total}). Steady footing—how do you want to press forward?`;
}

export type GameAction =
  | { type: 'SEND_PLAYER_MESSAGE'; text: string; timestamp?: string; now?: number }
  | { type: 'ROLL_DICE'; die: DieType; modifier?: number; label?: string; rng?: () => number; timestamp?: string; now?: number }
  | { type: 'SET_SCENE'; sceneId: SceneId; now?: number }
  | { type: 'SPOTLIGHT_SPEAKER'; speakerId: CharacterId; now?: number }
  | { type: 'TOGGLE_STAGE_MAP'; show?: boolean; now?: number }
  | { type: 'ADJUST_HP'; delta: number; now?: number }
  | { type: 'HYDRATE_STATE'; state: GameState }
  | { type: 'RESET_DEMO'; now?: number };

export function applyGameAction(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'SEND_PLAYER_MESSAGE': {
      const trimmed = action.text.trim();
      if (!trimmed) return state;

      const now = action.now ?? Date.now();
      const timeLabel = action.timestamp ?? formatTimeLabel(new Date(now));
      const playerMsg: ChatMessage = {
        id: `msg-${now}-p`,
        speakerId: 'player-lyra',
        text: trimmed,
        timestamp: timeLabel,
      };

      const reply = createMockGmReply(trimmed, state.sceneId, state.messages.length);
      const gmMsg: ChatMessage = {
        id: `msg-${now}-gm`,
        speakerId: reply.speakerId,
        text: reply.text,
        timestamp: timeLabel,
      };

      return {
        ...state,
        sceneId: reply.nextSceneId ?? state.sceneId,
        messages: [...state.messages, playerMsg, gmMsg],
        activeSpeakerId: reply.speakerId,
        updatedAt: now,
      };
    }

    case 'ROLL_DICE': {
      const now = action.now ?? Date.now();
      const timeLabel = action.timestamp ?? formatTimeLabel(new Date(now));
      const roll = rollDie(action.die, action.modifier ?? 0, action.label, action.rng, now);
      const rollMsg: ChatMessage = {
        id: `msg-${now}-roll`,
        speakerId: 'player-lyra',
        text: `${formatRollSummary(roll)} — ${createDiceReaction(roll)}`,
        timestamp: timeLabel,
        roll,
      };

      return {
        ...state,
        messages: [...state.messages, rollMsg],
        activeSpeakerId: 'player-lyra',
        lastRoll: roll,
        updatedAt: now,
      };
    }

    case 'SET_SCENE': {
      if (state.sceneId === action.sceneId) return state;
      const now = action.now ?? Date.now();
      const scene = SCENES[action.sceneId];
      const sceneMsg: ChatMessage = {
        id: `msg-${now}-scene`,
        speakerId: 'gm-bram',
        text: `Scene shifted to ${scene.name}. ${scene.description}`,
        timestamp: formatTimeLabel(new Date(now)),
      };
      return {
        ...state,
        sceneId: action.sceneId,
        messages: [...state.messages, sceneMsg],
        activeSpeakerId: 'gm-bram',
        updatedAt: now,
      };
    }

    case 'SPOTLIGHT_SPEAKER': {
      const now = action.now ?? Date.now();
      return {
        ...state,
        activeSpeakerId: action.speakerId,
        updatedAt: now,
      };
    }

    case 'TOGGLE_STAGE_MAP': {
      const now = action.now ?? Date.now();
      const nextShow = action.show !== undefined ? action.show : !state.showMapOnStage;
      return {
        ...state,
        showMapOnStage: nextShow,
        updatedAt: now,
      };
    }

    case 'ADJUST_HP': {
      const now = action.now ?? Date.now();
      const clamped = Math.max(0, Math.min(state.heroMaxHp, state.heroHp + action.delta));
      return {
        ...state,
        heroHp: clamped,
        updatedAt: now,
      };
    }

    case 'HYDRATE_STATE': {
      return action.state;
    }

    case 'RESET_DEMO': {
      return createInitialGameState(action.now ?? Date.now());
    }

    default:
      return state;
  }
}

export function getLatestSubtitle(state: GameState): {
  speakerName: string;
  speakerRole: string;
  text: string;
  roll?: DiceRollResult;
} {
  const latest = state.messages[state.messages.length - 1];
  const spotlightChar = CHARACTERS[state.activeSpeakerId];

  if (!latest) {
    return {
      speakerName: spotlightChar.name,
      speakerRole: spotlightChar.role,
      text: SCENES[state.sceneId].description,
    };
  }

  const msgSpeaker = CHARACTERS[latest.speakerId];
  return {
    speakerName: msgSpeaker.name,
    speakerRole: msgSpeaker.role,
    text: latest.text,
    roll: latest.roll,
  };
}
