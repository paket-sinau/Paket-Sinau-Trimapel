import { useState, type ReactNode } from 'react';
import { Check, Play, RotateCcw, X } from 'lucide-react';
import type { LabChoiceOption, SortBucketItem, SortableCardItem } from '../../types/virtualLab';

interface IpasReadoutBannerProps {
  title: string;
  valueText: string;
  subtitle?: string;
  statusBadge?: { label: string; tone: 'teal' | 'good' | 'warn' };
  actions?: ReactNode;
}

/** Teal IPAS readout card announced to screen readers via aria-live. */
export function IpasReadoutBanner({
  title,
  valueText,
  subtitle,
  statusBadge,
  actions,
}: IpasReadoutBannerProps) {
  const badgeCls =
    statusBadge?.tone === 'good'
      ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
      : statusBadge?.tone === 'warn'
        ? 'bg-amber-100 text-amber-800 border-amber-200'
        : 'bg-teal-100 text-teal-900 border-teal-200';
  return (
    <div className="rounded-2xl border border-teal-200 bg-teal-50/80 p-4 flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-xs font-semibold text-teal-800">{title}</p>
          {statusBadge && (
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-lg border ${badgeCls}`}>
              {statusBadge.label}
            </span>
          )}
        </div>
        <p className="font-display text-xl sm:text-2xl font-bold text-slate-900 mt-0.5" aria-live="polite">
          {valueText}
        </p>
        {subtitle && <p className="text-xs font-medium text-slate-700 mt-1">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

interface IpasChoiceCardsProps {
  label: string;
  options: ReadonlyArray<LabChoiceOption>;
  selectedKey: string | null;
  onSelect: (key: string) => void;
  disabled?: boolean;
  columnsClass?: string;
}

/** Teal accessible choice cards (>= 48px touch target). */
export function IpasChoiceCards({
  label,
  options,
  selectedKey,
  onSelect,
  disabled = false,
  columnsClass = 'grid-cols-1',
}: IpasChoiceCardsProps) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-slate-700">{label}</p>
      <div className={`grid gap-2.5 ${columnsClass}`} role="group" aria-label={label}>
        {options.map((opt) => {
          const active = selectedKey === opt.key;
          return (
            <button
              key={opt.key}
              type="button"
              disabled={disabled}
              aria-pressed={active}
              onClick={() => onSelect(opt.key)}
              className={`min-h-[48px] px-4 py-2.5 rounded-xl border-2 text-left text-sm font-bold cursor-pointer disabled:opacity-50 ${
                active
                  ? 'bg-teal-600 border-teal-700 text-white shadow-sm'
                  : 'bg-white border-slate-200 text-slate-800 hover:border-teal-300 hover:bg-teal-50'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface CauseEffectStageProps {
  stageLabel: string;
  observationText: string;
  runLabel?: string;
  runDisabled?: boolean;
  onRun?: () => void;
  onReset: () => void;
  disabled?: boolean;
  children: ReactNode;
}

/** Shared IPAS cause-and-effect simulation stage with Run/Reset buttons and screen-reader observation text. */
export function CauseEffectStage({
  stageLabel,
  observationText,
  runLabel = 'Jalankan',
  runDisabled = false,
  onRun,
  onReset,
  disabled = false,
  children,
}: CauseEffectStageProps) {
  return (
    <div className="rounded-2xl border border-teal-200 bg-white p-3 sm:p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold text-teal-800">{stageLabel}</p>
        <div className="flex flex-wrap items-center gap-2">
          {onRun && (
            <button
              type="button"
              disabled={disabled || runDisabled}
              onClick={onRun}
              className="min-h-[48px] px-4 py-2 rounded-xl bg-teal-600 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 hover:bg-teal-700 cursor-pointer disabled:opacity-50"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              <span>{runLabel}</span>
            </button>
          )}
          <button
            type="button"
            disabled={disabled}
            onClick={onReset}
            className="min-h-[48px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-slate-50 cursor-pointer disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Ulangi</span>
          </button>
        </div>
      </div>

      <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">{children}</div>

      <p className="text-xs sm:text-sm font-medium text-teal-950 bg-teal-50 border border-teal-200 rounded-xl px-3 py-2" aria-live="polite">
        {observationText}
      </p>
    </div>
  );
}

interface TapOrSortCardBoardProps {
  cards: ReadonlyArray<SortableCardItem>;
  buckets: ReadonlyArray<SortBucketItem>;
  assignments: Record<string, string>;
  onAssign: (cardKey: string, bucketKey: string | null) => void;
  onReset: () => void;
  disabled?: boolean;
  boardLabel?: string;
}

/**
 * Shared tap-or-drag sorting / matching board reused across IPAS Bab 1, 3, 8, and 10.
 * Deterministic card order; >= 48px touch targets; works identically with finger tap or mouse drag.
 */
export function TapOrSortCardBoard({
  cards,
  buckets,
  assignments,
  onAssign,
  onReset,
  disabled = false,
  boardLabel = 'Ketuk kartu lalu ketuk wadah tujuan (atau seret kartu).',
}: TapOrSortCardBoardProps) {
  const [pickedCard, setPickedCard] = useState<string | null>(null);
  const unassigned = cards.filter((c) => !assignments[c.key]);
  const assignedCount = cards.length - unassigned.length;

  const handlePlace = (bucketKey: string, cardKeyFromDrag?: string) => {
    const key = cardKeyFromDrag ?? pickedCard;
    if (!key || disabled) return;
    onAssign(key, bucketKey);
    setPickedCard(null);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-slate-700">
          {boardLabel} ({assignedCount}/{cards.length} terpasang)
        </p>
        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            setPickedCard(null);
            onReset();
          }}
          className="min-h-[44px] px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-bold inline-flex items-center gap-1 hover:bg-slate-50 cursor-pointer disabled:opacity-50"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Ulangi Kartu</span>
        </button>
      </div>

      {/* Card pool */}
      <div className="rounded-2xl border border-dashed border-teal-300 bg-teal-50/40 p-3 min-h-[68px]">
        {unassigned.length === 0 ? (
          <p className="text-xs font-semibold text-teal-800">Semua kartu sudah ditempatkan di wadah. Ketuk kartu di dalam wadah bila ingin memindahkannya.</p>
        ) : (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Kartu yang belum ditempatkan">
            {unassigned.map((card) => {
              const selected = pickedCard === card.key;
              return (
                <button
                  key={card.key}
                  type="button"
                  draggable={!disabled}
                  disabled={disabled}
                  aria-pressed={selected}
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', card.key);
                    setPickedCard(card.key);
                  }}
                  onClick={() => setPickedCard(selected ? null : card.key)}
                  className={`min-h-[48px] px-3.5 py-2 rounded-xl border-2 text-xs sm:text-sm font-bold text-left cursor-pointer disabled:opacity-50 ${
                    selected
                      ? 'bg-teal-600 border-teal-800 text-white shadow-sm'
                      : 'bg-white border-teal-200 text-slate-800 hover:bg-teal-50'
                  }`}
                >
                  {card.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Target buckets */}
      <div className={`grid gap-2.5 ${buckets.length >= 4 ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : buckets.length === 3 ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2'}`}>
        {buckets.map((bucket) => {
          const placed = cards.filter((c) => assignments[c.key] === bucket.key);
          return (
            <div
              key={bucket.key}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const draggedKey = e.dataTransfer.getData('text/plain');
                handlePlace(bucket.key, draggedKey || undefined);
              }}
              className={`rounded-2xl border-2 p-3 flex flex-col gap-2 min-h-[104px] ${
                pickedCard ? 'border-teal-500 bg-teal-50/70' : 'border-slate-200 bg-white'
              }`}
            >
              <button
                type="button"
                disabled={disabled || !pickedCard}
                aria-label={`Masukkan kartu terpilih ke wadah ${bucket.label}`}
                onClick={() => handlePlace(bucket.key)}
                className="min-h-[48px] w-full px-3 py-2 rounded-xl bg-teal-600 text-white text-xs sm:text-sm font-bold text-left flex items-center justify-between gap-2 disabled:bg-teal-100 disabled:text-teal-900 cursor-pointer disabled:cursor-default"
              >
                <span>{bucket.label}</span>
                <span className="text-[11px] tabular-nums opacity-90">{placed.length}</span>
              </button>

              <div className="flex flex-col gap-1.5">
                {placed.map((card) => (
                  <button
                    key={card.key}
                    type="button"
                    disabled={disabled}
                    aria-label={`Keluarkan ${card.label} dari ${bucket.label}`}
                    onClick={() => onAssign(card.key, null)}
                    className="min-h-[44px] px-3 py-1.5 rounded-lg border border-teal-200 bg-teal-50 text-teal-950 text-xs font-semibold flex items-center justify-between gap-2 text-left hover:bg-rose-50 hover:border-rose-200 cursor-pointer"
                  >
                    <span>{card.label}</span>
                    <X className="w-3.5 h-3.5 shrink-0 text-slate-500" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface OrderedSequenceBuilderProps {
  label: string;
  cards: ReadonlyArray<SortableCardItem>;
  orderedKeys: string[];
  onToggleCard: (key: string) => void;
  onReset: () => void;
  disabled?: boolean;
  connector?: string;
}

/** Shared deterministic sequence builder reused by Bab 8 food chain, Bab 9 bottle pitch order, Bab 1 seeing path. */
export function OrderedSequenceBuilder({
  label,
  cards,
  orderedKeys,
  onToggleCard,
  onReset,
  disabled = false,
  connector = '→',
}: OrderedSequenceBuilderProps) {
  const byKey = new Map(cards.map((c) => [c.key, c]));
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-slate-700">
          {label} ({orderedKeys.length}/{cards.length})
        </p>
        <button
          type="button"
          disabled={disabled}
          onClick={onReset}
          className="min-h-[44px] px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-bold inline-flex items-center gap-1 hover:bg-slate-50 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Ulangi Urutan</span>
        </button>
      </div>

      {/* Sequence slots */}
      <div className="rounded-2xl border-2 border-teal-200 bg-teal-50/60 p-3 flex flex-wrap items-center gap-2 min-h-[68px]" aria-live="polite">
        {orderedKeys.length === 0 ? (
          <span className="text-xs text-slate-500">Ketuk kartu di bawah satu per satu sesuai urutan yang benar.</span>
        ) : (
          orderedKeys.map((k, idx) => (
            <div key={k} className="inline-flex items-center gap-1.5">
              {idx > 0 && <span className="text-teal-700 font-bold text-sm">{connector}</span>}
              <button
                type="button"
                disabled={disabled}
                onClick={() => onToggleCard(k)}
                className="min-h-[48px] px-3 py-1.5 rounded-xl bg-teal-600 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer hover:bg-teal-700"
              >
                <span className="text-[11px] bg-white/25 rounded-md px-1.5 py-0.5 tabular-nums">{idx + 1}</span>
                <span>{byKey.get(k)?.label ?? k}</span>
              </button>
            </div>
          ))
        )}
      </div>

      {/* Remaining cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {cards.map((card) => {
          const pickedIdx = orderedKeys.indexOf(card.key);
          const picked = pickedIdx >= 0;
          return (
            <button
              key={card.key}
              type="button"
              disabled={disabled}
              aria-pressed={picked}
              onClick={() => onToggleCard(card.key)}
              className={`min-h-[48px] px-3.5 py-2 rounded-xl border-2 text-left text-xs sm:text-sm font-bold cursor-pointer flex items-center justify-between gap-2 ${
                picked
                  ? 'bg-teal-100 border-teal-400 text-teal-900'
                  : 'bg-white border-slate-200 text-slate-800 hover:border-teal-300 hover:bg-teal-50'
              }`}
            >
              <span>{card.label}</span>
              {picked && (
                <span className="text-[11px] font-bold bg-teal-600 text-white px-2 py-0.5 rounded-md tabular-nums">
                  #{pickedIdx + 1}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface MultiSelectCardGridProps {
  label: string;
  cards: ReadonlyArray<SortableCardItem>;
  selectedKeys: string[];
  maxPick: number;
  onToggle: (key: string) => void;
  disabled?: boolean;
}

/** Shared exact-count multi-select grid (used for Bab 10 picking 3 of 6 energy-saving cards). */
export function MultiSelectCardGrid({
  label,
  cards,
  selectedKeys,
  maxPick,
  onToggle,
  disabled = false,
}: MultiSelectCardGridProps) {
  return (
    <div className="space-y-2.5">
      <p className="text-xs font-semibold text-slate-700">
        {label} ({selectedKeys.length}/{maxPick} dipilih)
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" role="group" aria-label={label}>
        {cards.map((card) => {
          const active = selectedKeys.includes(card.key);
          const lockedOut = !active && selectedKeys.length >= maxPick;
          return (
            <button
              key={card.key}
              type="button"
              disabled={disabled || lockedOut}
              aria-pressed={active}
              onClick={() => onToggle(card.key)}
              className={`min-h-[52px] px-3.5 py-2.5 rounded-xl border-2 text-left text-xs sm:text-sm font-bold flex items-center justify-between gap-2 cursor-pointer disabled:opacity-45 ${
                active
                  ? 'bg-teal-600 border-teal-700 text-white shadow-sm'
                  : 'bg-white border-slate-200 text-slate-800 hover:border-teal-300 hover:bg-teal-50'
              }`}
            >
              <span>{card.label}</span>
              {active && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
