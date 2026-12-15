import { useCallback, useEffect, useRef, useState } from 'react';
import { ControlScreen } from './components/ControlScreen';
import { StageScreen } from './components/StageScreen';
import {
  applyGameAction,
  createInitialGameState,
  GameAction,
  GameState,
} from './game/gameState';
import {
  createStageSync,
  loadStateSnapshot,
  openStageWindow,
  saveStateSnapshot,
  SyncConnection,
} from './sync/stageSync';

function isStageUrlMode(): boolean {
  const params = new URLSearchParams(window.location.search);
  return params.get('view') === 'stage';
}

export default function App() {
  // Check if this browser window was opened as "?view=stage" (second monitor).
  const [isPopoutStage] = useState<boolean>(() => isStageUrlMode());

  // Single-monitor users can also preview the Stage inside the main tab.
  const [inlinePreviewStage, setInlinePreviewStage] = useState(false);
  const [popupBlockedNotice, setPopupBlockedNotice] = useState(false);

  // Load any recent snapshot from localStorage so a popped-out Stage starts synced.
  const [gameState, setGameState] = useState<GameState>(
    () => loadStateSnapshot() ?? createInitialGameState(),
  );

  // Keep a ref to the latest state and active BroadcastChannel connection.
  const stateRef = useRef(gameState);
  stateRef.current = gameState;
  const syncRef = useRef<SyncConnection | null>(null);

  // Connect this window to BroadcastChannel ("gametable-stage-sync").
  useEffect(() => {
    const sync = createStageSync({
      // When the OTHER window sends updated state, apply it immediately.
      onStateReceived: (incomingState) => {
        setGameState((prev) =>
          incomingState.updatedAt >= prev.updatedAt ? incomingState : prev,
        );
      },
      // When a newly opened Stage window asks for the current state, reply!
      onStateRequested: () => {
        if (!isPopoutStage) {
          sync.sendState(stateRef.current);
        }
      },
    });

    syncRef.current = sync;

    // If this window is the Stage screen, ask Control for the latest state.
    if (isPopoutStage) {
      document.title = 'GameTable — Stage Screen';
      sync.requestState();
    } else {
      document.title = 'GameTable — Control Screen';
      saveStateSnapshot(stateRef.current);
    }

    return () => {
      sync.close();
      syncRef.current = null;
    };
  }, [isPopoutStage]);

  // Runs any game action locally AND broadcasts the resulting state to the other window.
  const dispatchAndSync = useCallback((action: GameAction) => {
    setGameState((prev) => {
      const next = applyGameAction(prev, action);
      if (next !== prev) {
        syncRef.current?.sendState(next);
      }
      return next;
    });
  }, []);

  const handlePopOutStage = useCallback(() => {
    // Save latest state before opening the popup so Stage has fresh data on frame 1.
    saveStateSnapshot(stateRef.current);
    const result = openStageWindow();
    setPopupBlockedNotice(!result.opened);
  }, []);

  // Render the Stage screen if opened via "?view=stage" OR via inline preview.
  if (isPopoutStage || inlinePreviewStage) {
    return (
      <StageScreen
        state={gameState}
        isInlinePreview={!isPopoutStage && inlinePreviewStage}
        onBackToControl={() => setInlinePreviewStage(false)}
        onToggleMap={() => dispatchAndSync({ type: 'TOGGLE_STAGE_MAP' })}
        onSelectScene={(sceneId) => dispatchAndSync({ type: 'SET_SCENE', sceneId })}
      />
    );
  }

  return (
    <ControlScreen
      state={gameState}
      popupBlockedNotice={popupBlockedNotice}
      onSendMessage={(text) => dispatchAndSync({ type: 'SEND_PLAYER_MESSAGE', text })}
      onRollDie={(die, modifier, label) =>
        dispatchAndSync({ type: 'ROLL_DICE', die, modifier, label })
      }
      onSelectScene={(sceneId) => dispatchAndSync({ type: 'SET_SCENE', sceneId })}
      onToggleMap={() => dispatchAndSync({ type: 'TOGGLE_STAGE_MAP' })}
      onSpotlightSpeaker={(speakerId) =>
        dispatchAndSync({ type: 'SPOTLIGHT_SPEAKER', speakerId })
      }
      onAdjustHp={(delta) => dispatchAndSync({ type: 'ADJUST_HP', delta })}
      onPopOutStage={handlePopOutStage}
      onPreviewStageInline={() => {
        setPopupBlockedNotice(false);
        setInlinePreviewStage(true);
      }}
      onResetDemo={() => dispatchAndSync({ type: 'RESET_DEMO' })}
    />
  );
}
