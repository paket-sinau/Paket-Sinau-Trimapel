import React, { useState } from 'react';
import { ArrowRight, BarChart3, Minus, TrendingDown, TrendingUp } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { SUBJECT_KEYS, SUBJECT_META, normalizeSubjectKey, type SubjectKey } from '../../types/domain';
import {
  buildStudentOwnExamTimeline,
  buildSubjectExamBreakdown,
  type StudentDashboardExamItem,
} from '../../utils/studentAnalytics';
import { formatIndonesianShortDate } from '../../utils/date';
import { formatTrendLabel } from '../../utils/teacherAnalytics';
import { useAppTheme } from '../../contexts/ThemeContext';

const SUBJECT_CHART_COLORS: Record<SubjectKey, { fill: string; label: string }> = {
  bahasa_indonesia: { fill: '#0284c7', label: 'B. Indonesia' },
  matematika: { fill: '#7c3aed', label: 'Matematika' },
  ipas: { fill: '#059669', label: 'IPAS' },
};

export function StudentTkaProgressChart({
  examResults,
  totalActivePackages,
  onStartExamClick,
  onOpenReportClick,
}: {
  examResults: StudentDashboardExamItem[];
  totalActivePackages: number;
  onStartExamClick: () => void;
  onOpenReportClick: () => void;
}) {
  const { theme } = useAppTheme();
  const [subjectFilter, setSubjectFilter] = useState<'all' | SubjectKey>('all');
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const timeline = buildStudentOwnExamTimeline(examResults, subjectFilter);
  const allTimeline = buildStudentOwnExamTimeline(examResults, 'all');
  const subjectBreakdown = buildSubjectExamBreakdown(examResults);

  const packageCompletionPercent =
    totalActivePackages > 0
      ? Math.min(100, Math.round((allTimeline.distinctPackagesCount / totalActivePackages) * 100))
      : 0;

  // SVG coordinate layout
  const padLeft = 38;
  const padRight = 28;
  const padTop = 30;
  const padBottom = 40;
  const chartHeight = 165;
  const pointGap = timeline.attempts.length <= 4 ? 128 : 90;
  const svgWidth = Math.max(
    520,
    padLeft + padRight + Math.max(1, timeline.attempts.length - 1) * pointGap + 56
  );
  const svgHeight = padTop + chartHeight + padBottom;
  const usableWidth = svgWidth - padLeft - padRight;

  const points = timeline.attempts.map((attempt, idx) => {
    const x =
      timeline.attempts.length === 1
        ? padLeft + usableWidth / 2
        : padLeft + (idx / (timeline.attempts.length - 1)) * usableWidth;
    const clampedScore = Math.max(0, Math.min(100, Number(attempt.score) || 0));
    const y = padTop + chartHeight - (clampedScore / 100) * chartHeight;
    return { attempt, idx, x, y, clampedScore };
  });

  const linePath =
    points.length >= 2
      ? points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
      : '';
  const areaPoints =
    points.length >= 2
      ? `${points[0].x},${padTop + chartHeight} ${points.map((p) => `${p.x},${p.y}`).join(' ')} ${points[points.length - 1].x},${padTop + chartHeight}`
      : '';

  const activePoint =
    selectedIdx !== null && points[selectedIdx]
      ? points[selectedIdx]
      : points[points.length - 1] ?? null;

  const lineStrokeColor =
    subjectFilter === 'all' ? theme.gradientFrom : SUBJECT_CHART_COLORS[subjectFilter].fill;

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      aria-label="Diagram Perkembangan Nilai TKA"
      className="glass-surface rounded-3xl p-5 sm:p-6 space-y-5"
    >
      {/* Header + Action */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 theme-accent-text" />
            <h3 className="font-display text-lg font-bold text-slate-900">
              Perkembangan Nilai TKA Kamu
            </h3>
          </div>
          <p className="text-xs text-slate-600 mt-1">
            Lihat grafik progres nilai setiap paket ujian TKA yang sudah kamu kerjakan.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenReportClick}
          className="inline-flex items-center gap-1.5 text-xs font-semibold theme-accent-text hover:underline whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>Buka Rapor Lengkap</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Interactive Subject Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter mata pelajaran diagram nilai TKA"
        className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-slate-100/80 border border-white/80 w-fit max-w-full"
      >
        {(
          [
            { id: 'all', label: `Semua Mapel (${allTimeline.totalAttempts})` },
            ...SUBJECT_KEYS.map((sk) => {
              const count = examResults.filter((r) => normalizeSubjectKey(r.subject) === sk).length;
              return { id: sk, label: `${SUBJECT_META[sk].shortLabel} (${count})` };
            }),
          ] as Array<{ id: 'all' | SubjectKey; label: string }>
        ).map((tab) => {
          const isActive = subjectFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                setSubjectFilter(tab.id);
                setSelectedIdx(null);
              }}
              className={`relative px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive ? 'text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="student-tka-filter-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-xl theme-accent-gradient shadow-xs"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 4-Column Metric Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="glass-card-soft rounded-2xl p-3.5">
          <p className="text-[11px] font-medium text-slate-500">Rata-rata Nilai</p>
          <p className="font-display text-xl font-bold text-slate-900 mt-0.5 tabular-nums">
            {timeline.totalAttempts > 0 ? timeline.avgScore : '-'}
          </p>
        </div>

        <div className="glass-card-soft rounded-2xl p-3.5">
          <p className="text-[11px] font-medium text-slate-500">Nilai Tertinggi</p>
          <p className="font-display text-xl font-bold text-emerald-700 mt-0.5 tabular-nums">
            {timeline.totalAttempts > 0 ? timeline.highestScore : '-'}
          </p>
        </div>

        <div className="glass-card-soft rounded-2xl p-3.5">
          <p className="text-[11px] font-medium text-slate-500">Paket TKA Selesai</p>
          <p className="font-display text-xl font-bold theme-accent-text mt-0.5 tabular-nums">
            {allTimeline.distinctPackagesCount}
            {totalActivePackages > 0 ? `/${totalActivePackages}` : ''}
          </p>
          {totalActivePackages > 0 && (
            <div className="w-full h-1.5 rounded-full bg-slate-200/80 overflow-hidden mt-1.5">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: packageCompletionPercent / 100 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: 'left' }}
                className="h-full w-full rounded-full theme-accent-gradient"
              />
            </div>
          )}
        </div>

        <div className="glass-card-soft rounded-2xl p-3.5">
          <p className="text-[11px] font-medium text-slate-500">Tren Terakhir</p>
          <div className="flex items-center gap-1.5 mt-1">
            {timeline.trend === 'up' && <TrendingUp className="w-4 h-4 text-emerald-600 shrink-0" />}
            {timeline.trend === 'down' && <TrendingDown className="w-4 h-4 text-rose-600 shrink-0" />}
            {(timeline.trend === 'stable' || timeline.trend === 'initial') && (
              <Minus className="w-4 h-4 text-slate-500 shrink-0" />
            )}
            <span
              className={`font-display text-sm font-bold tabular-nums ${
                timeline.trend === 'up'
                  ? 'text-emerald-700'
                  : timeline.trend === 'down'
                    ? 'text-rose-700'
                    : 'text-slate-700'
              }`}
            >
              {formatTrendLabel(timeline.trend, timeline.delta)}
            </span>
          </div>
        </div>
      </div>

      {/* Main Chart or Empty State */}
      {timeline.attempts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white/60 p-6 sm:p-8 text-center space-y-3">
          <p className="font-display text-base font-bold text-slate-900">
            Belum ada hasil ujian TKA di {subjectFilter === 'all' ? 'akun kamu' : SUBJECT_META[subjectFilter].label}
          </p>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
            Yuk kerjakan satu paket ujian TKA dulu supaya grafik perkembangan nilai kamu langsung muncul di sini!
          </p>
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={onStartExamClick}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl theme-accent-gradient text-white text-xs sm:text-sm font-semibold shadow-sm cursor-pointer"
          >
            <span>Kerjakan Ujian TKA</span>
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-3.5 sm:p-4 space-y-3">
          {/* Active Point Detail Bar */}
          <AnimatePresence mode="wait">
            {activePoint && (
              <motion.div
                key={activePoint.attempt.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="flex flex-wrap items-center justify-between gap-2 text-xs pb-2 border-b border-slate-100"
              >
                <div className="flex flex-wrap items-center gap-2 text-slate-600 min-w-0">
                  <span className="font-mono font-bold text-slate-800">#{activePoint.idx + 1}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-slate-900 truncate max-w-[260px] sm:max-w-none">
                    {activePoint.attempt.package_title}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium">
                    {SUBJECT_META[normalizeSubjectKey(activePoint.attempt.subject)].shortLabel}
                  </span>
                </div>
                <div className="flex items-center gap-3 tabular-nums shrink-0">
                  <span className="text-slate-500">
                    Benar {activePoint.attempt.correct_count}/{activePoint.attempt.total_questions}
                  </span>
                  <span className="font-mono font-bold text-sm theme-accent-text">
                    Nilai {activePoint.attempt.score}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Animated SVG Line Chart */}
          <div className="w-full overflow-x-auto">
            <svg
              role="img"
              aria-label="Diagram garis perkembangan nilai TKA siswa"
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full min-w-[460px] h-auto"
            >
              <defs>
                <linearGradient id="studentHomeTkaAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={lineStrokeColor} stopOpacity="0.22" />
                  <stop offset="100%" stopColor={lineStrokeColor} stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {[0, 25, 50, 75, 100].map((tick) => {
                const y = padTop + chartHeight - (tick / 100) * chartHeight;
                return (
                  <g key={tick}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={svgWidth - padRight}
                      y2={y}
                      stroke={tick === 0 ? '#cbd5e1' : '#e2e8f0'}
                      strokeDasharray={tick === 0 ? undefined : '4 4'}
                      strokeWidth={1}
                    />
                    <text
                      x={padLeft - 8}
                      y={y + 4}
                      textAnchor="end"
                      fontSize="11"
                      fill="#64748b"
                      fontFamily="ui-monospace, monospace"
                    >
                      {tick}
                    </text>
                  </g>
                );
              })}

              {areaPoints && (
                <motion.polygon
                  key={`area-${subjectFilter}-${points.length}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.45 }}
                  points={areaPoints}
                  fill="url(#studentHomeTkaAreaGrad)"
                />
              )}

              {linePath && (
                <motion.path
                  key={`line-${subjectFilter}-${points.length}`}
                  d={linePath}
                  fill="none"
                  stroke={lineStrokeColor}
                  strokeWidth={3}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0, opacity: 0.4 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                />
              )}

              {points.map((pt, i) => {
                const subKey = normalizeSubjectKey(pt.attempt.subject);
                const dotColor = SUBJECT_CHART_COLORS[subKey].fill;
                const isSelected = activePoint?.idx === pt.idx;
                const shortDate = formatIndonesianShortDate(pt.attempt.created_at);

                return (
                  <motion.g
                    key={pt.attempt.id}
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.25, delay: Math.min(0.4, i * 0.05) }}
                    className="cursor-pointer"
                    onClick={() => setSelectedIdx(pt.idx)}
                  >
                    {isSelected && (
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={12}
                        fill={dotColor}
                        opacity={0.18}
                      />
                    )}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isSelected ? 7.5 : 5.5}
                      fill={dotColor}
                      stroke="#ffffff"
                      strokeWidth={2.5}
                    />
                    <text
                      x={pt.x}
                      y={pt.y - 12}
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="700"
                      fill="#0f172a"
                      fontFamily="ui-monospace, monospace"
                    >
                      {pt.attempt.score}
                    </text>
                    <text
                      x={pt.x}
                      y={padTop + chartHeight + 18}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="600"
                      fill="#475569"
                    >
                      #{pt.idx + 1} · {shortDate}
                    </text>
                  </motion.g>
                );
              })}
            </svg>
          </div>

          {timeline.attempts.length === 1 && (
            <p className="text-[11px] text-slate-500 text-center">
              Baru 1 kali ujian TKA. Kerjakan paket berikutnya untuk melihat garis tren naik atau turunnya!
            </p>
          )}
        </div>
      )}

      {/* Per-Subject Mini Breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {subjectBreakdown.map((item) => {
          const meta = SUBJECT_META[item.subject];
          const isCurrent = subjectFilter === item.subject;
          return (
            <button
              key={item.subject}
              type="button"
              onClick={() => {
                setSubjectFilter(isCurrent ? 'all' : item.subject);
                setSelectedIdx(null);
              }}
              className={`rounded-2xl border p-3 text-left transition-all cursor-pointer ${
                isCurrent
                  ? 'bg-white border-slate-300 shadow-xs'
                  : 'bg-white/65 border-white/90 hover:bg-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`text-xs font-bold ${meta.accentTextClass}`}>{meta.label}</span>
                <span className="font-mono text-xs font-bold text-slate-900 tabular-nums">
                  {item.attemptsCount > 0 ? item.avgScore : '-'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
                {item.attemptsCount > 0
                  ? `${item.attemptsCount}x ujian · ${formatTrendLabel(item.trend, item.delta)}`
                  : 'Belum ada nilai TKA'}
              </p>
            </button>
          );
        })}
      </div>
    </motion.section>
  );
}
