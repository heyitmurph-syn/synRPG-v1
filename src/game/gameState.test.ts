import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyGameAction,
  createInitialGameState,
  formatRollSummary,
  getLatestSubtitle,
  rollDie,
} from './gameState';

test('initial state includes 4 starter messages and defaults to The Rusty Flagon', () => {
  const state = createInitialGameState(1000);
  assert.equal(state.sceneId, 'rusty-flagon');
  assert.equal(state.messages.length, 4);
  assert.equal(state.activeSpeakerId, 'gm-bram');
  assert.equal(state.heroHp, 24);
  assert.equal(state.heroMaxHp, 28);
});

test('rollDie produces deterministic bounds and totals with modifiers', () => {
  const low = rollDie(20, 3, 'Wisdom', () => 0, 100);
  assert.equal(low.natural, 1);
  assert.equal(low.total, 4);

  const high = rollDie(20, 3, 'Wisdom', () => 0.999, 100);
  assert.equal(high.natural, 20);
  assert.equal(high.total, 23);
  assert.equal(formatRollSummary(high), 'Wisdom (d20 + 3): 23 (nat 20)');
});

test('SEND_PLAYER_MESSAGE appends player message and scripted GM reply', () => {
  const initial = createInitialGameState(1000);
  const next = applyGameAction(initial, {
    type: 'SEND_PLAYER_MESSAGE',
    text: 'I walk to Old Wyverne Bridge',
    timestamp: '8:20 PM',
    now: 2000,
  });

  assert.equal(next.messages.length, 6);
  assert.equal(next.messages[4].speakerId, 'player-lyra');
  assert.equal(next.messages[5].speakerId, 'gm-bram');
  assert.equal(next.sceneId, 'wyverne-bridge');
  assert.equal(next.activeSpeakerId, 'gm-bram');
});

test('SEND_PLAYER_MESSAGE ignores empty or whitespace-only messages', () => {
  const initial = createInitialGameState(1000);
  const next = applyGameAction(initial, {
    type: 'SEND_PLAYER_MESSAGE',
    text: '   ',
    now: 2000,
  });
  assert.equal(next.messages.length, 4);
});

test('ROLL_DICE records roll in chat, updates lastRoll, and updates latest subtitle', () => {
  const initial = createInitialGameState(1000);
  const next = applyGameAction(initial, {
    type: 'ROLL_DICE',
    die: 12,
    rng: () => 0.5,
    timestamp: '8:21 PM',
    now: 3000,
  });

  assert.equal(next.messages.length, 5);
  assert.ok(next.lastRoll);
  assert.equal(next.lastRoll.die, 12);
  assert.equal(next.lastRoll.natural, 7);
  const subtitle = getLatestSubtitle(next);
  assert.equal(subtitle.speakerName, 'Lyra Vance');
  assert.match(subtitle.text, /Rolled d12: 7/);
});

test('ADJUST_HP clamps cleanly between 0 and maxHp', () => {
  const initial = createInitialGameState(1000);
  const healed = applyGameAction(initial, { type: 'ADJUST_HP', delta: 20, now: 2000 });
  assert.equal(healed.heroHp, 28);

  const downed = applyGameAction(healed, { type: 'ADJUST_HP', delta: -100, now: 3000 });
  assert.equal(downed.heroHp, 0);
});

test('TOGGLE_STAGE_MAP and SPOTLIGHT_SPEAKER update stage presentation state', () => {
  const initial = createInitialGameState(1000);
  const withMap = applyGameAction(initial, { type: 'TOGGLE_STAGE_MAP', now: 2000 });
  assert.equal(withMap.showMapOnStage, true);

  const spotlight = applyGameAction(withMap, {
    type: 'SPOTLIGHT_SPEAKER',
    speakerId: 'npc-torin',
    now: 3000,
  });
  assert.equal(spotlight.activeSpeakerId, 'npc-torin');
});
