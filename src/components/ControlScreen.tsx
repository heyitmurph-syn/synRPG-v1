import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  Dices,
  ExternalLink,
  Map,
  Send,
  RotateCcw,
  Monitor,
} from 'lucide-react';
import {
  CHARACTERS,
  CharacterId,
  DICE_TYPES,
  DieType,
  SCENES,
  SceneId,
} from '../game/gameData';
import type { GameState } from '../game/gameState';
import { PortraitAvatar } from './PortraitAvatar';
import { SidePanel } from './SidePanel';

interface ControlScreenProps {
  state: GameState;
  popupBlockedNotice: boolean;
  onSendMessage: (text: string) => void;
  onRollDie: (die: DieType, modifier?: number, label?: string) => void;
  onSelectScene: (sceneId: SceneId) => void;
  onToggleMap: () => void;
  onSpotlightSpeaker: (id: CharacterId) => void;
  onAdjustHp: (delta: number) => void;
  onPopOutStage: () => void;
  onPreviewStageInline: () => void;
  onResetDemo: () => void;
}

export function ControlScreen({
  state,
  popupBlockedNotice,
  onSendMessage,
  onRollDie,
  onSelectScene,
  onToggleMap,
  onSpotlightSpeaker,
  onAdjustHp,
  onPopOutStage,
  onPreviewStageInline,
  onResetDemo,
}: ControlScreenProps) {
  const [draft, setDraft] = useState('');
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Smoothly keep the latest story line visible when new messages arrive.
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [state.messages.length]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!draft.trim()) return;
    onSendMessage(draft);
    setDraft('');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#120F0D] text-[#F5EFE6] lg:h-screen lg:overflow-hidden">
      {/* Strict 3-zone top bar: Brand — Quiet links — Single primary CTA */}
      <header className="shrink-0 border-b border-[#2C241E] bg-[#161210]">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-6 px-4 py-3.5 sm:px-6">
          <a
            href="#top"
            onClick={(e) => e.preventDefault()}
            className="font-display text-2xl font-semibold tracking-tight text-[#F5EFE6] whitespace-nowrap shrink-0"
          >
            GameTable
          </a>

          <nav aria-label="Workspace actions" className="hidden sm:flex items-center gap-7 text-sm font-medium text-[#B8A99A]">
            <button
              type="button"
              onClick={onPreviewStageInline}
              className="inline-flex items-center gap-1.5 py-1.5 text-[#D6C9BC] hover:text-[#F5EFE6] hover:underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#E2A336]"
            >
              <Monitor className="h-4 w-4 text-[#E2A336]" aria-hidden="true" />
              <span>Preview Stage</span>
            </button>
            <button
              type="button"
              onClick={onResetDemo}
              className="inline-flex items-center gap-1.5 py-1.5 text-[#B8A99A] hover:text-[#F5EFE6] hover:underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#E2A336]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset Demo</span>
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onPopOutStage}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#E2A336] px-5 py-2.5 text-sm font-bold text-[#14110F] transition-colors hover:bg-[#ECA93E] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5EFE6]"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              <span>Pop out Stage</span>
            </button>
          </div>
        </div>
      </header>

      {/* Friendly fallback notice only if browser blocks window.open */}
      {popupBlockedNotice && (
        <div
          role="status"
          className="shrink-0 border-b border-[#4D3A1F] bg-[#241B11] px-4 py-3 text-sm text-[#F5EFE6]"
        >
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
            <span>
              Your browser blocked the Stage popup window. Allow popups for two-monitor play, or preview the Stage right here.
            </span>
            <button
              type="button"
              onClick={onPreviewStageInline}
              className="min-h-[40px] rounded-lg border border-[#E2A336] px-3.5 py-1.5 text-sm font-semibold text-[#E2A336] hover:bg-[#E2A336]/10 whitespace-nowrap"
            >
              Open Stage Here
            </button>
          </div>
        </div>
      )}

      {/* Main uncluttered two-column tabletop workspace */}
      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-5 p-4 sm:p-5 lg:min-h-0 lg:flex-row lg:overflow-hidden">
        {/* LEFT / PRIMARY COLUMN: Scene bar, Chat Log, Quick Dice, Message Input */}
        <section
          aria-label="Game Master chat and dice"
          className="flex flex-1 flex-col rounded-2xl border border-[#302822] bg-[#1B1613] overflow-hidden lg:min-h-0 lg:h-full"
        >
          {/* Quiet Stage Scene & Map toolbar */}
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#302822] px-4 py-3 sm:px-5">
            <div className="flex items-center gap-1.5 rounded-xl bg-[#120F0D] p-1">
              {(Object.keys(SCENES) as SceneId[]).map((sceneId) => {
                const scene = SCENES[sceneId];
                const isActive = state.sceneId === sceneId;
                return (
                  <button
                    key={sceneId}
                    type="button"
                    onClick={() => onSelectScene(sceneId)}
                    aria-pressed={isActive}
                    className={[
                      'min-h-[42px] rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-[#E2A336]',
                      isActive
                        ? 'bg-[#2A231D] text-[#F5EFE6]'
                        : 'text-[#B8A99A] hover:text-[#F5EFE6]',
                    ].join(' ')}
                  >
                    {scene.name}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleMap}
                aria-pressed={state.showMapOnStage}
                className={[
                  'inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-[#E2A336]',
                  state.showMapOnStage
                    ? 'border-[#E2A336] bg-[#2B2217] text-[#E2A336]'
                    : 'border-[#3A3028] bg-[#241E19] text-[#F5EFE6] hover:bg-[#302822]',
                ].join(' ')}
              >
                <Map className="h-4 w-4" aria-hidden="true" />
                <span>{state.showMapOnStage ? 'Hide Stage Map' : 'Show Stage Map'}</span>
              </button>

              <button
                type="button"
                onClick={onPreviewStageInline}
                className="inline-flex sm:hidden min-h-[42px] items-center gap-1.5 rounded-xl border border-[#3A3028] bg-[#241E19] px-3.5 py-2 text-sm font-semibold text-[#F5EFE6] whitespace-nowrap"
              >
                <Monitor className="h-4 w-4 text-[#E2A336]" aria-hidden="true" />
                <span>Stage</span>
              </button>
            </div>
          </div>

          {/* Spacious, easy-to-read Chat Feed */}
          <div
            data-testid="chat-log"
            className="max-h-[48vh] flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-6 lg:max-h-none lg:min-h-0"
          >
            {state.messages.map((msg) => {
              const speaker = CHARACTERS[msg.speakerId];
              const isPlayer = msg.speakerId === 'player-lyra';
              const isRoll = Boolean(msg.roll);

              return (
                <article
                  key={msg.id}
                  className={[
                    'flex items-start gap-4 rounded-2xl p-4 transition-colors',
                    isRoll
                      ? 'border border-[#533F24] bg-[#231B12]'
                      : isPlayer
                        ? 'border border-[#362D26] bg-[#241E19]'
                        : 'bg-[#171310]',
                  ].join(' ')}
                >
                  <PortraitAvatar
                    character={speaker}
                    size="md"
                    highlighted={state.activeSpeakerId === msg.speakerId}
                  />

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-baseline gap-x-2 text-sm">
                      <span className="font-semibold text-[#F5EFE6]">
                        {speaker.name}
                      </span>
                      <span className="text-xs text-[#9B8C7E]" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-xs text-[#B8A99A]">{speaker.role}</span>
                      <span className="text-xs text-[#9B8C7E]" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono text-xs tabular-nums text-[#9B8C7E]">
                        {msg.timestamp}
                      </span>
                    </div>

                    {msg.roll ? (
                      <div className="space-y-1.5">
                        <div className="flex items-baseline gap-3">
                          <span className="font-mono text-2xl font-semibold tabular-nums text-[#E2A336]">
                            {msg.roll.total}
                          </span>
                          <span className="text-sm font-medium text-[#D6C9BC]">
                            {msg.roll.label
                              ? `${msg.roll.label} · d${msg.roll.die}`
                              : `d${msg.roll.die} Roll`}
                          </span>
                        </div>
                        <p className="max-w-[65ch] text-base leading-relaxed text-[#E7DDD1]">
                          {msg.text}
                        </p>
                      </div>
                    ) : (
                      <p className="max-w-[65ch] text-base leading-relaxed text-[#EFE7DC]">
                        {msg.text}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
            <div ref={chatEndRef} />
          </div>

          {/* Big, uncluttered Quick Dice Row */}
          <div className="shrink-0 border-t border-[#302822] bg-[#171310] px-4 py-3 sm:px-6">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#D6C9BC]">
                <Dices className="h-4 w-4 text-[#E2A336]" aria-hidden="true" />
                <span>Quick Dice</span>
              </div>

              <div className="grid grid-cols-6 gap-2 sm:flex sm:items-center sm:gap-2.5">
                {DICE_TYPES.map((die) => {
                  const isD20 = die === 20;
                  return (
                    <button
                      key={die}
                      type="button"
                      onClick={() => onRollDie(die)}
                      aria-label={`Roll d${die}`}
                      className={[
                        'min-h-[46px] min-w-[48px] sm:min-w-[60px] rounded-xl border px-2.5 py-2 font-mono text-base font-semibold tabular-nums transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-[#E2A336]',
                        isD20
                          ? 'border-[#E2A336] bg-[#2C2215] text-[#E2A336] hover:bg-[#382B1A]'
                          : 'border-[#3A3028] bg-[#241E19] text-[#F5EFE6] hover:border-[#635143] hover:bg-[#302822]',
                      ].join(' ')}
                    >
                      d{die}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Message Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="shrink-0 border-t border-[#302822] bg-[#1B1613] p-3.5 sm:px-6 sm:py-4"
          >
            <label htmlFor="gm-chat-input" className="sr-only">
              Write your action or message to the AI Game Master
            </label>
            <div className="flex items-center gap-3">
              <input
                id="gm-chat-input"
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Tell Bram what Lyra says or does..."
                className="min-h-[48px] flex-1 rounded-xl border border-[#3D332B] bg-[#120F0D] px-4 py-2.5 text-base text-[#F5EFE6] placeholder:text-[#8F8072] focus:border-[#E2A336] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!draft.trim()}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#E2A336] px-6 py-2.5 text-base font-bold text-[#14110F] transition-colors hover:bg-[#ECA93E] disabled:opacity-40 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5EFE6]"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Send</span>
              </button>
            </div>
          </form>
        </section>

        {/* RIGHT COLUMN: Character Sheet & Party/NPCs */}
        <div className="w-full shrink-0 lg:w-[390px] xl:w-[410px] lg:min-h-0 lg:h-full">
          <SidePanel
            heroHp={state.heroHp}
            heroMaxHp={state.heroMaxHp}
            activeSpeakerId={state.activeSpeakerId}
            onAdjustHp={onAdjustHp}
            onRollAbilityCheck={(label, mod) => onRollDie(20, mod, label)}
            onSpotlightSpeaker={onSpotlightSpeaker}
          />
        </div>
      </main>
    </div>
  );
}
