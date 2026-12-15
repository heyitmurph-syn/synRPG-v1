import { useState } from 'react';
import { Minus, Plus, Shield, Coins, Footprints, Dices } from 'lucide-react';
import {
  CHARACTER_LIST,
  CharacterId,
  HERO_SHEET,
  CHARACTERS,
} from '../game/gameData';
import { formatModifier } from '../game/gameState';
import { PortraitAvatar } from './PortraitAvatar';

interface SidePanelProps {
  heroHp: number;
  heroMaxHp: number;
  activeSpeakerId: CharacterId;
  onAdjustHp: (delta: number) => void;
  onRollAbilityCheck: (label: string, modifier: number) => void;
  onSpotlightSpeaker: (id: CharacterId) => void;
}

export function SidePanel({
  heroHp,
  heroMaxHp,
  activeSpeakerId,
  onAdjustHp,
  onRollAbilityCheck,
  onSpotlightSpeaker,
}: SidePanelProps) {
  const [activeTab, setActiveTab] = useState<'sheet' | 'party'>('sheet');
  const hpPercent = Math.round((heroHp / Math.max(heroMaxHp, 1)) * 100);
  const heroProfile = CHARACTERS['player-lyra'];

  return (
    <aside
      aria-label="Character and party panel"
      className="flex h-full flex-col rounded-2xl border border-[#302822] bg-[#1B1613] overflow-hidden"
    >
      {/* Clean 2-tab switcher keeps one calm focus at a time */}
      <div className="border-b border-[#302822] p-3">
        <div
          role="tablist"
          aria-label="Side panel sections"
          className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#120F0D] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'sheet'}
            onClick={() => setActiveTab('sheet')}
            className={[
              'min-h-[44px] rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#E2A336]',
              activeTab === 'sheet'
                ? 'bg-[#2A231D] text-[#F5EFE6]'
                : 'text-[#B8A99A] hover:text-[#F5EFE6]',
            ].join(' ')}
          >
            Character Sheet
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'party'}
            onClick={() => setActiveTab('party')}
            className={[
              'min-h-[44px] rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#E2A336]',
              activeTab === 'party'
                ? 'bg-[#2A231D] text-[#F5EFE6]'
                : 'text-[#B8A99A] hover:text-[#F5EFE6]',
            ].join(' ')}
          >
            Party &amp; NPCs
          </button>
        </div>
      </div>

      {/* Panel body */}
      <div className="flex-1 overflow-y-auto p-5">
        {activeTab === 'sheet' ? (
          <div className="space-y-6">
            {/* Hero Identity */}
            <div className="flex items-center gap-4">
              <PortraitAvatar
                character={heroProfile}
                size="lg"
                highlighted={activeSpeakerId === 'player-lyra'}
              />
              <div className="min-w-0">
                <h2 className="font-display text-2xl font-semibold text-[#F5EFE6] leading-tight">
                  {HERO_SHEET.name}
                </h2>
                <p className="mt-1 text-sm text-[#B8A99A]">{HERO_SHEET.title}</p>
              </div>
            </div>

            {/* Health Meter with big accessible +/- buttons */}
            <section aria-label="Hit Points" className="space-y-3 border-t border-[#302822] pt-5">
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-semibold text-[#F5EFE6]">Hit Points</span>
                <span
                  data-testid="hero-hp-value"
                  className="font-mono text-lg font-semibold tabular-nums text-[#F5EFE6]"
                >
                  {heroHp} / {heroMaxHp}
                </span>
              </div>

              <div
                className="h-3 w-full overflow-hidden rounded-full bg-[#120F0D]"
                role="progressbar"
                aria-valuenow={heroHp}
                aria-valuemin={0}
                aria-valuemax={heroMaxHp}
                aria-label="Hit points remaining"
              >
                <div
                  className={[
                    'h-full rounded-full transition-all duration-200',
                    hpPercent <= 30 ? 'bg-[#C95146]' : 'bg-[#5E9A68]',
                  ].join(' ')}
                  style={{ width: `${hpPercent}%` }}
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onAdjustHp(-1)}
                  disabled={heroHp <= 0}
                  aria-label="Decrease hit points by 1"
                  className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#3A3028] bg-[#241E19] px-4 py-2 text-sm font-semibold text-[#F5EFE6] transition-colors hover:bg-[#302822] disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-[#E2A336]"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                  <span>Take 1</span>
                </button>
                <button
                  type="button"
                  onClick={() => onAdjustHp(1)}
                  disabled={heroHp >= heroMaxHp}
                  aria-label="Increase hit points by 1"
                  className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#3A3028] bg-[#241E19] px-4 py-2 text-sm font-semibold text-[#F5EFE6] transition-colors hover:bg-[#302822] disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-[#E2A336]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Heal 1</span>
                </button>
              </div>
            </section>

            {/* Key Vitals (uncluttered 3-column metric strip) */}
            <section
              aria-label="Combat stats"
              className="grid grid-cols-3 divide-x divide-[#302822] border-y border-[#302822] py-4 text-center"
            >
              <div className="px-2">
                <div className="flex items-center justify-center gap-1.5 text-xs text-[#B8A99A]">
                  <Shield className="h-3.5 w-3.5 text-[#E2A336]" aria-hidden="true" />
                  <span>Armor</span>
                </div>
                <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#F5EFE6]">
                  {HERO_SHEET.armorClass}
                </p>
              </div>
              <div className="px-2">
                <div className="flex items-center justify-center gap-1.5 text-xs text-[#B8A99A]">
                  <Footprints className="h-3.5 w-3.5 text-[#E2A336]" aria-hidden="true" />
                  <span>Speed</span>
                </div>
                <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#F5EFE6]">
                  {HERO_SHEET.speedFt}ft
                </p>
              </div>
              <div className="px-2">
                <div className="flex items-center justify-center gap-1.5 text-xs text-[#B8A99A]">
                  <Coins className="h-3.5 w-3.5 text-[#E2A336]" aria-hidden="true" />
                  <span>Gold</span>
                </div>
                <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#F5EFE6]">
                  {HERO_SHEET.gold}
                </p>
              </div>
            </section>

            {/* Clickable Ability Checks */}
            <section aria-label="Abilities" className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#F5EFE6]">Abilities</h3>
                <span className="text-xs text-[#B8A99A]">Click to roll d20 check</span>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {HERO_SHEET.abilities.map((ability) => (
                  <button
                    key={ability.key}
                    type="button"
                    onClick={() => onRollAbilityCheck(ability.label, ability.modifier)}
                    aria-label={`Roll ${ability.label} check (${formatModifier(ability.modifier)})`}
                    className="group flex min-h-[76px] flex-col items-center justify-center rounded-xl border border-[#352C25] bg-[#241E19] px-2 py-2.5 text-center transition-colors hover:border-[#E2A336]/70 hover:bg-[#2E261F] focus-visible:outline-2 focus-visible:outline-[#E2A336]"
                  >
                    <span className="text-xs font-medium text-[#B8A99A] group-hover:text-[#F5EFE6]">
                      {ability.key}
                    </span>
                    <span className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-[#E2A336]">
                      {formatModifier(ability.modifier)}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-[#9B8C7E]">
                      {ability.score}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {/* Gear list */}
            <section aria-label="Carried gear" className="space-y-2.5 border-t border-[#302822] pt-5">
              <h3 className="text-sm font-semibold text-[#F5EFE6]">Carried Gear</h3>
              <ul className="space-y-2 text-sm text-[#D6C9BC]">
                {HERO_SHEET.gear.map((item) => (
                  <li
                    key={item}
                    className="flex items-center justify-between border-b border-[#27201B] pb-2 last:border-none last:pb-0"
                  >
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-1">
              <h2 className="font-display text-xl font-semibold text-[#F5EFE6]">
                Cast at the Table
              </h2>
              <p className="text-sm text-[#B8A99A]">
                Click anyone to put their portrait in the spotlight on the Stage screen.
              </p>
            </div>

            <div className="space-y-3 pt-1">
              {CHARACTER_LIST.map((person) => {
                const isSpotlight = activeSpeakerId === person.id;
                return (
                  <button
                    key={person.id}
                    type="button"
                    onClick={() => onSpotlightSpeaker(person.id)}
                    aria-pressed={isSpotlight}
                    className={[
                      'flex w-full items-start gap-3.5 rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-[#E2A336]',
                      isSpotlight
                        ? 'border-[#E2A336] bg-[#29221B]'
                        : 'border-[#302822] bg-[#221C17] hover:border-[#4A3D33] hover:bg-[#28211B]',
                    ].join(' ')}
                  >
                    <PortraitAvatar
                      character={person}
                      size="md"
                      highlighted={isSpotlight}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-semibold text-[#F5EFE6] truncate">
                          {person.name}
                        </span>
                        <span className="shrink-0 text-xs font-medium text-[#E2A336]">
                          {isSpotlight ? 'On Stage' : person.group}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#B8A99A]">{person.role}</p>
                      <p className="mt-1.5 text-sm leading-snug text-[#D6C9BC]">
                        {person.summary}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2.5 border-t border-[#302822] pt-4 text-xs text-[#B8A99A]">
              <Dices className="h-4 w-4 shrink-0 text-[#E2A336]" aria-hidden="true" />
              <span>
                Tip: Mention Torin, Mira, or the bridge in chat to hear them respond.
              </span>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
