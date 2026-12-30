import { useEffect, useState, type ReactNode } from 'react';
import type { LabChoiceOption } from '../../types/virtualLab';
import { formatIdNumber, parseIdNumber } from '../../utils/virtualLabWave1';

interface MeasurementReadoutCardProps {
  title: string;
  valueText: string;
  unit?: string;
  subtitle?: string;
  statusBadge?: { label: string; tone: 'neutral' | 'good' | 'warn' };
  actions?: ReactNode;
}

/**
 * Shared live readout panel for Family C measuring tools (screen-reader announced via aria-live).
 */
export function MeasurementReadoutCard({
  title,
  valueText,
  unit,
  subtitle,
  statusBadge,
  actions,
}: MeasurementReadoutCardProps) {
  const badgeClasses =
    statusBadge?.tone === 'good'
      ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
      : statusBadge?.tone === 'warn'
        ? 'bg-amber-100 text-amber-800 border-amber-200'
        : 'bg-violet-100 text-violet-800 border-violet-200';

  return (
    <div className="rounded-2xl border border-violet-200 bg-violet-50/70 p-4 flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-xs font-semibold text-violet-700">{title}</p>
          {statusBadge && (
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-lg border ${badgeClasses}`}>
              {statusBadge.label}
            </span>
          )}
        </div>
        <p
          className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums mt-0.5"
          aria-live="polite"
        >
          {valueText} {unit && <span className="text-violet-700 text-xl sm:text-2xl">{unit}</span>}
        </p>
        {subtitle && <p className="text-xs font-medium text-slate-600 mt-1">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

interface ChoiceCardGridProps {
  label: string;
  options: ReadonlyArray<LabChoiceOption>;
  selectedKey: string | null;
  onSelect: (key: string) => void;
  disabled?: boolean;
  reduceMotion?: boolean;
  columnsClass?: string;
}

/**
 * Shared accessible card selector for tool choice, container pick, angle types, and explanations (>= 48px touch target).
 */
export function ChoiceCardGrid({
  label,
  options,
  selectedKey,
  onSelect,
  disabled = false,
  reduceMotion = false,
  columnsClass = 'grid-cols-1 sm:grid-cols-2',
}: ChoiceCardGridProps) {
  const motionClass = reduceMotion ? '' : 'transition-colors duration-150';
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
              className={`min-h-[48px] px-4 py-2.5 rounded-xl border-2 text-left text-sm font-bold cursor-pointer disabled:opacity-50 ${motionClass} ${
                active
                  ? 'bg-violet-600 border-violet-700 text-white shadow-sm'
                  : 'bg-white border-slate-200 text-slate-800 hover:border-violet-300 hover:bg-violet-50'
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

interface IdNumberUnitInputProps {
  id: string;
  label: string;
  value: number | null;
  unit: string;
  placeholder?: string;
  maxDecimals?: number;
  disabled?: boolean;
  helperText?: string;
  onValueChange: (nextVal: number | null) => void;
}

/**
 * Shared Indonesian decimal input (comma display "7,5", JSON number callback 7.5) paired with an explicit unit label.
 */
export function IdNumberUnitInput({
  id,
  label,
  value,
  unit,
  placeholder = 'Contoh: 12 atau 7,5',
  maxDecimals = 2,
  disabled = false,
  helperText,
  onValueChange,
}: IdNumberUnitInputProps) {
  const [text, setText] = useState(value !== null ? formatIdNumber(value, maxDecimals) : '');

  useEffect(() => {
    const parsedLocal = parseIdNumber(text);
    if (value === null && text !== '') {
      if (parsedLocal !== null) setText('');
      return;
    }
    if (value !== null && parsedLocal !== value) {
      setText(formatIdNumber(value, maxDecimals));
    }
  }, [value, maxDecimals]);

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
      <label htmlFor={id} className="block text-xs font-semibold text-slate-700">
        {label}
      </label>
      <div className="flex items-center gap-2.5 max-w-[280px]">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          placeholder={placeholder}
          disabled={disabled}
          value={text}
          onChange={(e) => {
            const raw = e.target.value;
            setText(raw);
            onValueChange(parseIdNumber(raw));
          }}
          className="flex-1 min-h-[48px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-base font-bold text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-violet-500"
        />
        <span className="text-sm font-bold text-violet-800 shrink-0 min-w-[36px]">{unit}</span>
      </div>
      {helperText && <p className="text-[11px] text-slate-500">{helperText}</p>}
    </div>
  );
}

interface DragSliderBarProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  valueLabel: string;
  disabled?: boolean;
  onChange: (nextVal: number) => void;
}

/**
 * Shared accessible drag slider (touch + mouse + keyboard arrows, >= 48px container touch height).
 */
export function DragSliderBar({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  valueLabel,
  disabled = false,
  onChange,
}: DragSliderBarProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-semibold text-slate-700">
          {label}
        </label>
        <span className="text-xs font-bold text-violet-700 tabular-nums">{valueLabel}</span>
      </div>
      <div className="min-h-[48px] px-3 rounded-xl border border-slate-200 bg-white flex items-center">
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          aria-label={label}
          aria-valuetext={valueLabel}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full h-3 accent-violet-600 cursor-pointer disabled:opacity-50"
        />
      </div>
    </div>
  );
}

/**
 * Shared pointer-capture helper to convert client coordinates to a normalized ratio or SVG coordinates cleanly on both touch and mouse.
 */
export function getSvgPointerPoint(
  svg: SVGSVGElement | null,
  clientX: number,
  clientY: number
): { x: number; y: number } | null {
  if (!svg) return null;
  const rect = svg.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;
  const vb = svg.viewBox.baseVal;
  const width = vb && vb.width > 0 ? vb.width : rect.width;
  const height = vb && vb.height > 0 ? vb.height : rect.height;
  return {
    x: ((clientX - rect.left) / rect.width) * width,
    y: ((clientY - rect.top) / rect.height) * height,
  };
}
