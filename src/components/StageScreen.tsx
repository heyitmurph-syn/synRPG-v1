import { useState } from 'react';
import { ArrowLeft, Dices, Map, MapPin, X } from 'lucide-react';
import {
  CHARACTERS,
  CharacterId,
  MAP_LANDMARKS,
  REGION_MAP_URL,
  SCENES,
  SceneId,
} from '../game/gameData';
import { GameState, getLatestSubtitle } from '../game/gameState';
import { PortraitAvatar } from './PortraitAvatar';

interface StageScreenProps {
  state: GameState;
  isInlinePreview: boolean;
  onBackToControl?: () => void;
  onToggleMap: () => void;
  onSelectScene: (sceneId: SceneId) => void;
}

export function StageScreen({
  state,
  isInlinePreview,
  onBackToControl,
  onToggleMap,
  onSelectScene,
}: StageScreenProps) {
  const [sceneImgError, setSceneImgError] = useState(false);
  const [mapImgError, setMapImgError] = useState(false);

  const scene = SCENES[state.sceneId];
  const subtitle = getLatestSubtitle(state);

  // Build the roster shown on Stage: active speaker + characters present in scene.
  const stageCharacterIds: CharacterId[] = Array.from(
    new Set<CharacterId>([
      state.activeSpeakerId,
      ...(Object.keys(CHARACTERS) as CharacterId[]).filter((id) =>
        CHARACTERS[id].presentIn.includes(state.sceneId),
      ),
    ]),
  );

  // Highlight a dice roll card when the latest line was a dice roll.
  const activeRoll = subtitle.roll ?? null;

  return (
    <div
      data-testid="stage-screen"
      className="relative flex h-screen w-screen flex-col justify-between overflow-hidden bg-[#120F0D] text-[#F5EFE6]"
    >
      {/* Full-bleed atmospheric scene artwork */}
      <div className="absolute inset-0">
        {!sceneImgError ? (
          <img
            key={scene.imageUrl}
            src={scene.imageUrl}
            alt={`${scene.name} scene`}
            referrerPolicy="no-referrer"
            onError={() => setSceneImgError(true)}
            className="h-full w-full object-cover transition-opacity duration-500"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-[#2B2118] via-[#1A1410] to-[#120F0D]" />
        )}

        {/* Measured top & bottom contrast scrims for guaranteed legibility */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#120F0D]/85 via-[#120F0D]/40 to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-[#120F0D] via-[#120F0D]/75 to-transparent"
        />
      </div>

      {/* Top unobtrusive Stage header */}
      <header className="relative z-10 flex items-start justify-between gap-6 px-6 py-5 sm:px-10 sm:py-7">
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#F5EFE6] sm:text-4xl drop-shadow">
            {scene.name}
          </h1>
          <p className="text-sm font-medium text-[#D6C9BC] sm:text-base">
            {scene.region}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleMap}
            aria-pressed={state.showMapOnStage}
            className={[
              'inline-flex min-h-[46px] items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold backdrop-blur-md transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#E2A336]',
              state.showMapOnStage
                ? 'border-[#E2A336] bg-[#1E1711]/90 text-[#E2A336]'
                : 'border-[#4D3F34] bg-[#14110F]/80 text-[#F5EFE6] hover:bg-[#1E1915]/90',
            ].join(' ')}
          >
            {state.showMapOnStage ? (
              <>
                <X className="h-4 w-4" aria-hidden="true" />
                <span>Hide Map</span>
              </>
            ) : (
              <>
                <Map className="h-4 w-4 text-[#E2A336]" aria-hidden="true" />
                <span>Region Map</span>
              </>
            )}
          </button>

          {isInlinePreview && onBackToControl && (
            <button
              type="button"
              onClick={onBackToControl}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[#4D3F34] bg-[#14110F]/80 px-4 py-2.5 text-sm font-semibold text-[#F5EFE6] backdrop-blur-md transition-colors hover:bg-[#1E1915]/90 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#E2A336]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Control</span>
            </button>
          )}
        </div>
      </header>

      {/* Center Stage Area: Interactive Parchment Map OR Recent Dice Callout */}
      <div className="relative z-10 flex min-h-0 flex-1 items-center justify-center px-6 py-2 sm:px-10">
        {state.showMapOnStage ? (
          <section
            aria-label="Oakenvale regional map"
            data-testid="stage-map-panel"
            className="flex max-h-full w-full max-w-[540px] flex-col rounded-2xl border border-[#5A4837] bg-[#171310]/95 p-3.5 shadow-2xl backdrop-blur-md"
          >
            <div className="mb-2.5 flex shrink-0 items-center justify-between gap-4 px-1">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#F5EFE6]">
                  Region of Oakenvale
                </h2>
                <p className="text-xs text-[#B8A99A]">
                  Current location: {scene.name} · Click a lit landmark to travel
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleMap}
                aria-label="Close region map"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#3A3028] text-[#D6C9BC] hover:bg-[#2A231D] hover:text-[#F5EFE6]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative aspect-[4/3] max-h-[38vh] w-full overflow-hidden rounded-xl border border-[#3A3028] bg-[#241B14]">
              {!mapImgError ? (
                <img
                  src={REGION_MAP_URL}
                  alt="Illustrated map of Oakenvale showing The Rusty Flagon, Old Wyverne Bridge, and Kharon's Keep"
                  referrerPolicy="no-referrer"
                  onError={() => setMapImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-sm text-[#B8A99A]">
                  Oakenvale Parchment Map
                </div>
              )}

              {/* Location Pins */}
              {MAP_LANDMARKS.map((landmark) => {
                const isHere = landmark.sceneId === state.sceneId;
                const isClickable = Boolean(landmark.sceneId);

                return (
                  <button
                    key={landmark.id}
                    type="button"
                    disabled={!isClickable}
                    onClick={() => landmark.sceneId && onSelectScene(landmark.sceneId)}
                    title={`${landmark.name}: ${landmark.note}`}
                    style={{
                      left: `${landmark.xPercent}%`,
                      top: `${landmark.yPercent}%`,
                    }}
                    className={[
                      'absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold shadow-lg transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-[#E2A336]',
                      isHere
                        ? 'scale-105 border-[#E2A336] bg-[#14110F]/95 text-[#E2A336]'
                        : isClickable
                          ? 'border-[#4D3F34] bg-[#14110F]/85 text-[#F5EFE6] hover:scale-105 hover:border-[#E2A336]'
                          : 'border-[#3A3028] bg-[#14110F]/75 text-[#B8A99A] cursor-default',
                    ].join(' ')}
                  >
                    <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="whitespace-nowrap">
                      {landmark.name}
                      {isHere ? ' (Here)' : ''}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        ) : activeRoll ? (
          <div
            data-testid="stage-roll-banner"
            className="flex items-center gap-5 rounded-2xl border border-[#E2A336]/70 bg-[#171310]/92 px-7 py-5 shadow-2xl backdrop-blur-md"
          >
            <Dices className="h-8 w-8 text-[#E2A336] shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-medium text-[#D6C9BC]">
                {activeRoll.label
                  ? `${activeRoll.label} Check · d${activeRoll.die}`
                  : `Table Roll · d${activeRoll.die}`}
              </p>
              <p className="font-mono text-4xl font-semibold tabular-nums text-[#E2A336]">
                {activeRoll.total}
              </p>
            </div>
          </div>
        ) : null}
      </div>

      {/* Bottom Stagecraft Area: Speaking Portraits + Large Readable Subtitle Bar */}
      <footer className="relative z-10 mx-auto w-full max-w-5xl space-y-5 px-6 pb-7 sm:px-10 sm:pb-9">
        {/* Portraits of characters present (speaking character spotlighted) */}
        <div
          aria-label="Characters in scene"
          className="flex items-end gap-4 sm:gap-5"
        >
          {stageCharacterIds.map((id) => {
            const person = CHARACTERS[id];
            const isSpeaking = state.activeSpeakerId === id;

            return (
              <div
                key={id}
                className="flex flex-col items-center gap-2 transition-transform duration-200"
              >
                <PortraitAvatar
                  character={person}
                  size={isSpeaking ? 'xl' : 'lg'}
                  highlighted={isSpeaking}
                  dimmed={!isSpeaking}
                />
                <span
                  className={[
                    'text-xs font-semibold whitespace-nowrap drop-shadow',
                    isSpeaking ? 'text-[#E2A336]' : 'text-[#B8A99A]',
                  ].join(' ')}
                >
                  {person.name}
                </span>
              </div>
            );
          })}
        </div>

        {/* High-contrast Subtitle Bar */}
        <div
          data-testid="stage-subtitle"
          className="rounded-2xl border border-[#3C3128] bg-[#14110F]/92 px-6 py-5 shadow-2xl backdrop-blur-md sm:px-8 sm:py-6"
        >
          <div className="flex flex-wrap items-baseline gap-x-2.5 text-sm">
            <span className="font-display text-lg font-semibold text-[#E2A336]">
              {subtitle.speakerName}
            </span>
            <span className="text-[#8F8072]" aria-hidden="true">
              ·
            </span>
            <span className="text-sm text-[#B8A99A]">{subtitle.speakerRole}</span>
          </div>
          <p className="mt-2 max-w-[75ch] text-lg leading-relaxed text-[#F5EFE6] sm:text-xl">
            {subtitle.text}
          </p>
        </div>
      </footer>
    </div>
  );
}
