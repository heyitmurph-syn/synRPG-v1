import type { GameState } from '../game/gameState';

/**
 * HOW TWO-WINDOW SYNC WORKS (Beginner Guide):
 *
 * 1. BroadcastChannel is like a private walkie-talkie built into the browser.
 *    Any browser tab or popup window opened on this same website can tune into
 *    the same channel name ("gametable-stage-sync").
 *
 * 2. Whenever something happens on the Control screen (a new chat message, a
 *    dice roll, a scene change, or toggling the map), Control calls
 *    `broadcastState(nextState)` to send a JSON snapshot over the channel.
 *
 * 3. The Stage window listens with `channel.onmessage`. The instant a message
 *    arrives, Stage updates its React state—no server or database needed!
 *
 * 4. When a brand-new Stage window first opens, it sends a `REQUEST_STATE`
 *    ping. Control hears that ping and immediately replies with the latest
 *    game state so both monitors start perfectly in sync.
 */

export const SYNC_CHANNEL_NAME = 'gametable-stage-sync';
const STORAGE_KEY = 'gametable-latest-state-v1';

export type SyncPacket =
  | { type: 'STATE_UPDATE'; payload: GameState; senderId: string }
  | { type: 'REQUEST_STATE'; senderId: string };

/**
 * Saves a copy of the latest state in localStorage as a fallback, so even if
 * someone opens the Stage screen directly without Control open yet, it still
 * loads the most recent session state.
 */
export function saveStateSnapshot(state: GameState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

export function loadStateSnapshot(): GameState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameState;
    if (parsed && Array.isArray(parsed.messages) && parsed.sceneId) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export interface SyncConnection {
  sendState: (state: GameState) => void;
  requestState: () => void;
  close: () => void;
}

/**
 * Opens a BroadcastChannel connection for either the Control or Stage screen.
 * - `onStateReceived`: called whenever the OTHER window sends updated state.
 * - `onStateRequested`: called on Control when a newly popped-out Stage window
 *   asks for the current state.
 */
export function createStageSync(options: {
  onStateReceived: (state: GameState) => void;
  onStateRequested?: () => void;
}): SyncConnection {
  // Unique ID per window so a window ignores its own echoed messages.
  const senderId = `win-${Math.random().toString(36).slice(2, 9)}`;

  // Check for BroadcastChannel support (supported in all modern browsers).
  const channel =
    typeof BroadcastChannel !== 'undefined'
      ? new BroadcastChannel(SYNC_CHANNEL_NAME)
      : null;

  if (channel) {
    channel.onmessage = (event: MessageEvent<SyncPacket>) => {
      const packet = event.data;
      if (!packet || packet.senderId === senderId) return;

      if (packet.type === 'STATE_UPDATE') {
        options.onStateReceived(packet.payload);
      } else if (packet.type === 'REQUEST_STATE') {
        options.onStateRequested?.();
      }
    };
  }

  // Backup listener: localStorage 'storage' events also fire across windows on
  // the same origin if BroadcastChannel is unavailable.
  const handleStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY || !event.newValue) return;
    try {
      const next = JSON.parse(event.newValue) as GameState;
      if (next && Array.isArray(next.messages)) {
        options.onStateReceived(next);
      }
    } catch {
      // Ignore malformed storage data.
    }
  };

  window.addEventListener('storage', handleStorage);

  return {
    sendState(state: GameState) {
      saveStateSnapshot(state);
      channel?.postMessage({
        type: 'STATE_UPDATE',
        payload: state,
        senderId,
      } satisfies SyncPacket);
    },
    requestState() {
      channel?.postMessage({
        type: 'REQUEST_STATE',
        senderId,
      } satisfies SyncPacket);
    },
    close() {
      // Always close the channel when the React component unmounts.
      channel?.close();
      window.removeEventListener('storage', handleStorage);
    },
  };
}

/**
 * Opens the Stage screen in a separate browser window via `window.open`
 * so the user can drag it onto their second monitor.
 */
export function openStageWindow(): { opened: boolean; windowRef: Window | null } {
  const url = new URL(window.location.href);
  url.searchParams.set('view', 'stage');

  const popup = window.open(
    url.toString(),
    'GameTableStageWindow',
    'width=1280,height=800,menubar=no,toolbar=no,location=no,status=no',
  );

  if (popup) {
    popup.focus();
    return { opened: true, windowRef: popup };
  }
  return { opened: false, windowRef: null };
}
