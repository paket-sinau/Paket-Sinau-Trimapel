import React, { useEffect, useState } from 'react';
import { Award, BarChart3, CheckCircle2, Minus, TrendingDown, TrendingUp, Users, X } from 'lucide-react';
import { motion } from 'motion/react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { SUBJECT_KEYS, SUBJECT_META, normalizeSubjectKey, type SchoolClass, type SubjectKey } from '../../types/domain';
import { formatIndonesianShortDate } from '../../utils/date';
import {
  buildClassSubjectAnalytics,
  buildStudentExamTimeline,
  buildTkaPackageStats,
  buildTkaScoreDistribution,
  buildTkaStudentSummaryStats,
  formatTrendLabel,
  summarizeTkaOverview,
  type ClassScoreRecord,
  type DashboardMetricMode,
  type ExamResultRow,
  type TkaPackageStatItem,
  type TkaScoreBucketItem,
  type TkaStudentSummaryItem,
  type TrendDirection,
} from '../../utils/teacherAnalytics';

const SUBJECT_BAR_COLORS: Record<SubjectKey, { fill: string; stroke: string; text: string; bgLight: string }> = {
  bahasa_indonesia: {
    fill: '#2563eb',
    stroke: '#1d4ed8',
    text: 'text-blue-700',
    bgLight: 'bg-blue-50',
  },
  matematika: {
    fill: '#7c3aed',
    stroke: '#6d28d9',
    text: 'text-violet-700',
    bgLight: 'bg-violet-50',
  },
  ipas: {
    fill: '#059669',
    stroke: '#047857',
    text: 'text-emerald-700',
    bgLight: 'bg-emerald-50',
  },
};

function TrendBadge({ trend, delta }: { trend: TrendDirection; delta: number }) {
  if (trend === 'up') {
    return (
      <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-md tabular-nums">
        <TrendingUp className="w-3 h-3" />
        <span>+{delta}</span>
      </span>
    );
  }
  if (trend === 'down') {
    return (
      <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded-md tabular-nums">
        <TrendingDown className="w-3 h-3" />
        <span>{delta}</span>
      </span>
    );
  }
  if (trend === 'stable') {
    return (
      <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-slate-600 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded-md">
        <Minus className="w-3 h-3" />
        <span>Stabil</span>
      </span>
    );
  }
  if (trend === 'initial') {
    return (
      <span className="inline-flex items-center text-[11px] font-semibold text-sky-700 bg-sky-50 border border-sky-200 px-1.5 py-0.5 rounded-md">
        Awal
      </span>
    );
  }
  return <span className="text-[11px] text-slate-400">Belum ada</span>;
}

export function ClassSubjectTrendChart({
  classes,
  records,
}: {
  classes: SchoolClass[];
  records: ClassScoreRecord[];
}) {
  const [metricMode, setMetricMode] = useState<DashboardMetricMode>('all');
  const [selectedClassId, setSelectedClassId] = useState<string>('all');

  const allClassRows = buildClassSubjectAnalytics(
    classes.map((c) => ({ id: c.id, name: c.name })),
    records,
    metricMode
  );

  const displayedRows =
    selectedClassId === 'all'
      ? allClassRows
      : allClassRows.filter((r) => r.classId === selectedClassId);

  const hasAnyScore = displayedRows.some((r) => r.totalRecords > 0);

  const chartData = displayedRows.map((row) => ({
    classLabel: row.className === 'Tanpa Kelas' ? 'Tanpa Kelas' : `Kelas ${row.className}`,
    bahasa_indonesia: row.subjects.bahasa_indonesia.avgScore,
    matematika: row.subjects.matematika.avgScore,
    ipas: row.subjects.ipas.avgScore,
    overallAvg: row.overallAvg,
  }));

  return (
    <section
      aria-label="Diagram Rata-rata 3 Mata Pelajaran per Kelas"
      className="glass-surface rounded-3xl p-6 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900">
            Diagram Rata-Rata &amp; Tren 3 Mata Pelajaran per Kelas
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            Membandingkan nilai rata-rata Bahasa Indonesia, Matematika, dan IPAS beserta indikator naik (▲) atau turun (▼) tiap kelas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Sumber nilai diagram" className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5">
            {(
              [
                { id: 'all', label: 'Gabungan' },
                { id: 'practice', label: 'Latihan Bab' },
                { id: 'exam', label: 'Ujian TKA' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMetricMode(opt.id)}
                aria-pressed={metricMode === opt.id}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  metricMode === opt.id
                    ? 'bg-blue-700 text-white'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter kelas pada diagram"
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
          >
            <option value="all">Semua Kelas ({allClassRows.length})</option>
            {allClassRows.map((c) => (
              <option key={c.classId} value={c.classId}>
                Kelas {c.className}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          {SUBJECT_KEYS.map((sk) => (
            <div key={sk} className="inline-flex items-center gap-1.5">
              <span
                className="w-3 h-3 rounded-sm inline-block"
                style={{ backgroundColor: SUBJECT_BAR_COLORS[sk].fill }}
              />
              <span className="font-semibold text-slate-700">{SUBJECT_META[sk].label}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
          <span className="text-emerald-700 font-semibold">▲ Naik</span>
          <span className="text-rose-700 font-semibold">▼ Turun</span>
          <span className="text-slate-600 font-semibold">• Stabil</span>
        </div>
      </div>

      {displayedRows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 p-8 text-center text-sm text-slate-500">
          Belum ada kelas terdaftar di sekolah ini. Tambahkan kelas melalui menu Daftar Kelas untuk melihat perbandingan nilai.
        </div>
      ) : (
        <>
          <div
            data-testid="teacher-class-subject-rechart"
            className="w-full rounded-2xl border border-slate-200/80 bg-white/85 p-3 sm:p-4"
          >
            <div className="w-full h-[260px] min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 14, right: 16, left: -12, bottom: 4 }} barGap={6}>
                  <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="classLabel"
                    tick={{ fill: '#334155', fontSize: 12, fontWeight: 600 }}
                    axisLine={{ stroke: '#cbd5e1' }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    ticks={[0, 25, 50, 75, 100]}
                    tick={{ fill: '#64748b', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <ReferenceLine y={75} stroke="#94a3b8" strokeDasharray="4 4" />
                  <Tooltip
                    cursor={{ fill: 'rgba(241, 245, 249, 0.7)' }}
                    content={({ active, payload, label }) => {
                      if (!active || !payload || payload.length === 0) return null;
                      return (
                        <div className="rounded-2xl border border-slate-200 bg-white/95 backdrop-blur-md px-3.5 py-2.5 shadow-lg text-xs space-y-1">
                          <p className="font-display font-bold text-slate-900">{String(label)}</p>
                          {payload.map((entry) => (
                            <div key={String(entry.dataKey)} className="flex items-center justify-between gap-4">
                              <span className="flex items-center gap-1.5 text-slate-600">
                                <span
                                  className="w-2.5 h-2.5 rounded-xs inline-block"
                                  style={{ backgroundColor: entry.color }}
                                />
                                <span>{entry.name}</span>
                              </span>
                              <span className="font-mono font-bold text-slate-900 tabular-nums">
                                {entry.value}
                              </span>
                            </div>
                          ))}
                        </div>
                      );
                    }}
                  />
                  <Bar
                    dataKey="bahasa_indonesia"
                    name={SUBJECT_META.bahasa_indonesia.label}
                    fill={SUBJECT_BAR_COLORS.bahasa_indonesia.fill}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                    isAnimationActive={false}
                  />
                  <Bar
                    dataKey="matematika"
                    name={SUBJECT_META.matematika.label}
                    fill={SUBJECT_BAR_COLORS.matematika.fill}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                    isAnimationActive={false}
                  />
                  <Bar
                    dataKey="ipas"
                    name={SUBJECT_META.ipas.label}
                    fill={SUBJECT_BAR_COLORS.ipas.fill}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {!hasAnyScore && (
            <p className="text-xs text-slate-500 text-center">
              Belum ada nilai latihan maupun ujian TKA untuk mode filter ini. Grafik akan terisi otomatis saat peserta didik mengerjakan soal.
            </p>
          )}

          {/* Per-class 3-subject breakdown cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {displayedRows.map((row) => (
              <div
                key={row.classId}
                className="rounded-2xl border border-slate-200/90 bg-white/80 p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                  <h4 className="font-display text-sm font-bold text-slate-900">
                    Kelas {row.className}
                  </h4>
                  <span className="text-xs font-semibold text-slate-600 tabular-nums">
                    Rata-rata: <strong className="text-blue-700 font-mono">{row.overallAvg}</strong>
                  </span>
                </div>

                <div className="space-y-2">
                  {SUBJECT_KEYS.map((sk) => {
                    const st = row.subjects[sk];
                    const sm = SUBJECT_META[sk];
                    return (
                      <div key={sk} className="flex items-center justify-between gap-2 text-xs">
                        <div className="min-w-0">
                          <span className="font-semibold text-slate-800">{sm.shortLabel}</span>
                          {st.previousAvg !== null && st.recentAvg !== null && (
                            <span className="text-[11px] text-slate-500 ml-1.5 tabular-nums">
                              ({st.previousAvg} → {st.recentAvg})
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono font-bold text-slate-900 tabular-nums">
                            {st.count > 0 ? st.avgScore : '-'}
                          </span>
                          <TrendBadge trend={st.trend} delta={st.delta} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

export function TeacherTkaStatsCharts({
  examResults,
  onSelectStudent,
}: {
  examResults: ExamResultRow[];
  onSelectStudent: (student: { studentId: string; studentName: string; className: string | null }) => void;
}) {
  const overview = summarizeTkaOverview(examResults, 75);
  const packageStats = buildTkaPackageStats(examResults, 75);
  const distribution = buildTkaScoreDistribution(examResults);
  const studentSummary = buildTkaStudentSummaryStats(examResults);
  const displayedStudents = studentSummary.slice(0, 16);

  return (
    <section
      aria-label="Statistik Nilai Latihan & Ujian TKA Peserta Didik"
      data-testid="teacher-tka-recharts-section"
      className="space-y-4"
    >
      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="glass-surface rounded-2xl p-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500">Total Pengerjaan TKA</p>
            <p className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums">
              {overview.totalAttempts}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
              {overview.uniqueStudents} peserta didik
            </p>
          </div>
          <span className="p-2 rounded-xl bg-blue-50 text-blue-700 border border-blue-100">
            <Users className="w-4 h-4" />
          </span>
        </div>

        <div className="glass-surface rounded-2xl p-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500">Rata-Rata Nilai TKA</p>
            <p className="font-display text-2xl font-bold text-blue-700 mt-1 tabular-nums">
              {overview.avgScore}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
              Terendah: {overview.lowestScore}
            </p>
          </div>
          <span className="p-2 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-100">
            <BarChart3 className="w-4 h-4" />
          </span>
        </div>

        <div className="glass-surface rounded-2xl p-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500">Nilai Tertinggi</p>
            <p className="font-display text-2xl font-bold text-emerald-700 mt-1 tabular-nums">
              {overview.highestScore}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">Skala maksimal 100</p>
          </div>
          <span className="p-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100">
            <Award className="w-4 h-4" />
          </span>
        </div>

        <div className="glass-surface rounded-2xl p-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500">Ketuntasan (≥ 75)</p>
            <p className="font-display text-2xl font-bold text-violet-700 mt-1 tabular-nums">
              {overview.passRate}%
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">Ambang batas KKM 75</p>
          </div>
          <span className="p-2 rounded-xl bg-violet-50 text-violet-700 border border-violet-100">
            <CheckCircle2 className="w-4 h-4" />
          </span>
        </div>
      </div>

      {examResults.length === 0 ? (
        <div className="glass-surface rounded-3xl p-8 text-center space-y-2 border border-dashed border-slate-200">
          <p className="font-display text-base font-bold text-slate-800">
            Belum Ada Data Statistik Nilai Latihan TKA
          </p>
          <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto">
            Grafik Recharts statistik nilai per paket TKA, distribusi rentang nilai, dan perbandingan capaian peserta didik akan tampil otomatis setelah ada peserta didik yang menyelesaikan simulasi atau latihan TKA pada filter ini.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          {/* Chart 1: Statistik Nilai per Paket TKA */}
          <div className="xl:col-span-7 glass-surface rounded-3xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Statistik Nilai per Paket Latihan TKA
                </h3>
                <p className="text-xs text-slate-500">
                  Perbandingan rata-rata, nilai tertinggi, dan nilai terendah tiap paket soal TKA.
                </p>
              </div>
              <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
                KKM: 75
              </span>
            </div>

            <div className="w-full h-[270px] min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={packageStats} margin={{ top: 12, right: 12, left: -14, bottom: 8 }} barGap={4}>
                  <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="shortTitle"
                    tick={{ fill: '#334155', fontSize: 11, fontWeight: 600 }}
                    axisLine={{ stroke: '#cbd5e1' }}
                    tickLine={false}
                    interval={0}
                  />
                  <YAxis
                    domain={[0, 100]}
                    ticks={[0, 25, 50, 75, 100]}
                    tick={{ fill: '#64748b', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <ReferenceLine
                    y={75}
                    stroke="#64748b"
                    strokeDasharray="4 4"
                    label={{ value: 'KKM 75', position: 'insideTopRight', fill: '#475569', fontSize: 10 }}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(241, 245, 249, 0.7)' }}
                    content={({ active, payload }) => {
                      if (!active || !payload || payload.length === 0) return null;
                      const item = payload[0]?.payload as TkaPackageStatItem | undefined;
                      if (!item) return null;
                      const sm = SUBJECT_META[item.subject];
                      return (
                        <div className="rounded-2xl border border-slate-200 bg-white/95 backdrop-blur-md p-3 shadow-lg text-xs space-y-1.5 max-w-xs">
                          <span className={`inline-flex px-2 py-0.5 rounded border text-[10px] font-bold ${sm.badgeClass}`}>
                            {sm.label}
                          </span>
                          <p className="font-display font-bold text-slate-900 leading-snug">{item.packageTitle}</p>
                          <div className="grid grid-cols-2 gap-x-4 gap-y-1 pt-1 border-t border-slate-100">
                            <span className="text-slate-500">Rata-rata:</span>
                            <span className="font-mono font-bold text-blue-700 text-right">{item.avgScore}</span>
                            <span className="text-slate-500">Tertinggi:</span>
                            <span className="font-mono font-bold text-emerald-700 text-right">{item.highestScore}</span>
                            <span className="text-slate-500">Terendah:</span>
                            <span className="font-mono font-bold text-amber-700 text-right">{item.lowestScore}</span>
                            <span className="text-slate-500">Pengerjaan:</span>
                            <span className="font-mono font-semibold text-slate-800 text-right">
                              {item.attemptsCount}x ({item.uniqueStudentsCount} siswa)
                            </span>
                            <span className="text-slate-500">Ketuntasan ≥ 75:</span>
                            <span className="font-mono font-bold text-violet-700 text-right">{item.passRate}%</span>
                          </div>
                        </div>
                      );
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="avgScore" name="Rata-rata" fill="#2563eb" radius={[6, 6, 0, 0]} maxBarSize={28} isAnimationActive={false} />
                  <Bar dataKey="highestScore" name="Tertinggi" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={28} isAnimationActive={false} />
                  <Bar dataKey="lowestScore" name="Terendah" fill="#f59e0b" radius={[6, 6, 0, 0]} maxBarSize={28} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Distribusi Rentang Nilai TKA */}
          <div className="xl:col-span-5 glass-surface rounded-3xl p-5 space-y-3">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Distribusi Rentang Nilai TKA
              </h3>
              <p className="text-xs text-slate-500">
                Sebaran jumlah pengerjaan berdasarkan kategori predikat nilai.
              </p>
            </div>

            <div className="w-full h-[210px] min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={distribution} margin={{ top: 10, right: 12, left: -18, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="shortLabel"
                    tick={{ fill: '#334155', fontSize: 12, fontWeight: 600 }}
                    axisLine={{ stroke: '#cbd5e1' }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#64748b', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(241, 245, 249, 0.7)' }}
                    content={({ active, payload }) => {
                      if (!active || !payload || payload.length === 0) return null;
                      const bucket = payload[0]?.payload as TkaScoreBucketItem | undefined;
                      if (!bucket) return null;
                      return (
                        <div className="rounded-2xl border border-slate-200 bg-white/95 backdrop-blur-md px-3.5 py-2.5 shadow-lg text-xs space-y-1">
                          <p className="font-display font-bold text-slate-900">{bucket.label}</p>
                          <p className="text-slate-600 tabular-nums">
                            Jumlah: <strong className="font-mono text-slate-900">{bucket.count}</strong> ({bucket.percentage}%)
                          </p>
                        </div>
                      );
                    }}
                  />
                  <Bar dataKey="count" name="Jumlah Pengerjaan" radius={[8, 8, 0, 0]} maxBarSize={48} isAnimationActive={false}>
                    {distribution.map((entry) => (
                      <Cell key={entry.key} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {distribution.map((b) => (
                <div
                  key={b.key}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white/80 px-2.5 py-2 text-[11px]"
                >
                  <span className="flex items-center gap-1.5 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: b.color }} />
                    <span className="text-slate-700 font-medium leading-tight">{b.label}</span>
                  </span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums shrink-0">
                    {b.count} ({b.percentage}%)
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Chart 3: Perbandingan Nilai TKA per Peserta Didik */}
          <div className="xl:col-span-12 glass-surface rounded-3xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Grafik Nilai TKA per Peserta Didik
                </h3>
                <p className="text-xs text-slate-500">
                  Menampilkan rata-rata nilai dan nilai tertinggi per peserta didik{studentSummary.length > 16 ? ' (16 teratas)' : ''}. Klik batang grafik untuk melihat detail progres siswa.
                </p>
              </div>
              <span className="text-[11px] text-slate-500">
                Total {studentSummary.length} siswa mengerjakan TKA
              </span>
            </div>

            <div className="w-full h-[260px] min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={displayedStudents} margin={{ top: 12, right: 16, left: -14, bottom: 8 }} barGap={4}>
                  <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="shortName"
                    tick={{ fill: '#334155', fontSize: 11, fontWeight: 600 }}
                    axisLine={{ stroke: '#cbd5e1' }}
                    tickLine={false}
                    interval={0}
                  />
                  <YAxis
                    domain={[0, 100]}
                    ticks={[0, 25, 50, 75, 100]}
                    tick={{ fill: '#64748b', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <ReferenceLine y={75} stroke="#94a3b8" strokeDasharray="4 4" />
                  <Tooltip
                    cursor={{ fill: 'rgba(241, 245, 249, 0.7)' }}
                    content={({ active, payload }) => {
                      if (!active || !payload || payload.length === 0) return null;
                      const stu = payload[0]?.payload as TkaStudentSummaryItem | undefined;
                      if (!stu) return null;
                      return (
                        <div className="rounded-2xl border border-slate-200 bg-white/95 backdrop-blur-md p-3 shadow-lg text-xs space-y-1">
                          <p className="font-display font-bold text-slate-900">{stu.studentName}</p>
                          <p className="text-[11px] text-slate-500">
                            Kelas {stu.className || '-'} · {stu.attemptsCount}x pengerjaan
                          </p>
                          <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 pt-1 border-t border-slate-100">
                            <span className="text-slate-500">Rata-rata:</span>
                            <span className="font-mono font-bold text-blue-700 text-right">{stu.avgScore}</span>
                            <span className="text-slate-500">Tertinggi:</span>
                            <span className="font-mono font-bold text-violet-700 text-right">{stu.highestScore}</span>
                            <span className="text-slate-500">Terakhir:</span>
                            <span className="font-mono font-semibold text-slate-800 text-right">{stu.latestScore}</span>
                          </div>
                        </div>
                      );
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar
                    dataKey="avgScore"
                    name="Rata-rata Nilai"
                    fill="#2563eb"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={28}
                    isAnimationActive={false}
                    className="cursor-pointer"
                    onClick={(barData) => {
                      const stu = barData as unknown as TkaStudentSummaryItem | undefined;
                      if (stu?.studentId) {
                        onSelectStudent({
                          studentId: stu.studentId,
                          studentName: stu.studentName,
                          className: stu.className,
                        });
                      }
                    }}
                  />
                  <Bar
                    dataKey="highestScore"
                    name="Nilai Tertinggi"
                    fill="#7c3aed"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={28}
                    isAnimationActive={false}
                    className="cursor-pointer"
                    onClick={(barData) => {
                      const stu = barData as unknown as TkaStudentSummaryItem | undefined;
                      if (stu?.studentId) {
                        onSelectStudent({
                          studentId: stu.studentId,
                          studentName: stu.studentName,
                          className: stu.className,
                        });
                      }
                    }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export function StudentExamProgressModal({
  studentId,
  studentName,
  className,
  examResults,
  totalActivePackages,
  onClose,
}: {
  studentId: string;
  studentName: string;
  className: string | null;
  examResults: ExamResultRow[];
  totalActivePackages: number;
  onClose: () => void;
}) {
  const [subjectFilter, setSubjectFilter] = useState<'all' | SubjectKey>('all');
  const [selectedAttemptIdx, setSelectedAttemptIdx] = useState<number | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const timeline = buildStudentExamTimeline(examResults, studentId, subjectFilter);
  const allPackagesTimeline = buildStudentExamTimeline(examResults, studentId, 'all');
  const packageCompletionPercent =
    totalActivePackages > 0
      ? Math.min(100, Math.round((allPackagesTimeline.distinctPackagesCount / totalActivePackages) * 100))
      : 0;

  const chartPoints = timeline.attempts.map((attempt, idx) => ({
    idx,
    label: `#${idx + 1} · ${formatIndonesianShortDate(attempt.created_at)}`,
    score: Math.max(0, Math.min(100, Number(attempt.score) || 0)),
    packageTitle: attempt.package_title,
    subject: normalizeSubjectKey(attempt.subject),
    correctCount: attempt.correct_count,
    totalQuestions: attempt.total_questions,
  }));

  const activeIdx =
    selectedAttemptIdx !== null && timeline.attempts[selectedAttemptIdx]
      ? selectedAttemptIdx
      : timeline.attempts.length - 1;
  const activeAttempt = activeIdx >= 0 ? timeline.attempts[activeIdx] : null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.16 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-3 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="student-exam-modal-title"
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white shadow-2xl border border-slate-200 p-5 sm:p-6 space-y-5"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <p className="text-xs font-semibold text-blue-700">
              Perkembangan Progres &amp; Diagram Nilai Ujian TKA
            </p>
            <h3 id="student-exam-modal-title" className="font-display text-xl font-bold text-slate-900 mt-0.5">
              {studentName}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Kelas: {className || 'Tanpa Kelas'} · Paket TKA Selesai:{' '}
              <strong className="text-slate-800 tabular-nums">
                {allPackagesTimeline.distinctPackagesCount}
                {totalActivePackages > 0 ? ` / ${totalActivePackages} paket` : ' paket'}
              </strong>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup diagram perkembangan nilai"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>Tutup</span>
          </button>
        </div>

        {/* Overall TKA Package Completion Bar */}
        {totalActivePackages > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">Progres Pengerjaan Paket Soal TKA</span>
              <span className="font-mono font-bold text-blue-700 tabular-nums">
                {allPackagesTimeline.distinctPackagesCount}/{totalActivePackages} Paket ({packageCompletionPercent}%)
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-blue-700 transition-all"
                style={{ width: `${packageCompletionPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Subject filter inside modal */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSubjectFilter('all');
              setSelectedAttemptIdx(null);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
              subjectFilter === 'all' ? 'bg-blue-700 text-white' : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            Semua Mapel ({allPackagesTimeline.totalAttempts})
          </button>
          {SUBJECT_KEYS.map((sk) => {
            const count = examResults.filter(
              (r) => r.student_id === studentId && normalizeSubjectKey(r.subject) === sk
            ).length;
            return (
              <button
                key={sk}
                type="button"
                onClick={() => {
                  setSubjectFilter(sk);
                  setSelectedAttemptIdx(null);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  subjectFilter === sk ? 'bg-blue-700 text-white' : 'bg-white border border-slate-200 text-slate-600'
                }`}
              >
                {SUBJECT_META[sk].label} ({count})
              </button>
            );
          })}
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
            <p className="text-[11px] text-slate-500">Total Pengerjaan</p>
            <p className="font-display text-lg font-bold text-slate-900 mt-0.5 tabular-nums">
              {timeline.totalAttempts}x
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
            <p className="text-[11px] text-slate-500">Rata-rata Nilai</p>
            <p className="font-display text-lg font-bold text-blue-700 mt-0.5 tabular-nums">
              {timeline.avgScore}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
            <p className="text-[11px] text-slate-500">Nilai Tertinggi</p>
            <p className="font-display text-lg font-bold text-emerald-700 mt-0.5 tabular-nums">
              {timeline.highestScore}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
            <p className="text-[11px] text-slate-500">Tren Terakhir</p>
            <p
              className={`font-display text-sm font-bold mt-1 tabular-nums ${
                timeline.trend === 'up'
                  ? 'text-emerald-700'
                  : timeline.trend === 'down'
                    ? 'text-rose-700'
                    : 'text-slate-700'
              }`}
            >
              {formatTrendLabel(timeline.trend, timeline.delta)}
            </p>
          </div>
        </div>

        {/* Recharts AreaChart */}
        {timeline.attempts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 p-8 text-center text-sm text-slate-500">
            Siswa ini belum memiliki hasil ujian TKA pada mata pelajaran yang dipilih.
          </div>
        ) : (
          <>
            <div className="rounded-2xl border border-slate-200 bg-slate-50/40 p-3.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-700">
                  Diagram Nilai Ujian TKA (Kronologis Pengerjaan)
                </span>
                {activeAttempt && (
                  <span className="text-slate-600">
                    Titik #{activeIdx + 1}:{' '}
                    <strong className="text-slate-900">{activeAttempt.package_title}</strong> · Nilai{' '}
                    <strong className="text-blue-700 font-mono">{activeAttempt.score}</strong>
                  </span>
                )}
              </div>

              <div className="w-full h-[240px] min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartPoints} margin={{ top: 14, right: 16, left: -14, bottom: 4 }}>
                    <defs>
                      <linearGradient id="studentExamRechartsAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563eb" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#2563eb" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: '#334155', fontSize: 11, fontWeight: 600 }}
                      axisLine={{ stroke: '#cbd5e1' }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      ticks={[0, 25, 50, 75, 100]}
                      tick={{ fill: '#64748b', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <ReferenceLine y={75} stroke="#94a3b8" strokeDasharray="4 4" />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload || payload.length === 0) return null;
                        const pt = payload[0]?.payload as (typeof chartPoints)[number] | undefined;
                        if (!pt) return null;
                        const sm = SUBJECT_META[pt.subject];
                        return (
                          <div className="rounded-2xl border border-slate-200 bg-white/95 backdrop-blur-md p-3 shadow-lg text-xs space-y-1">
                            <span className={`inline-flex px-2 py-0.5 rounded border text-[10px] font-bold ${sm.badgeClass}`}>
                              {sm.label}
                            </span>
                            <p className="font-display font-bold text-slate-900">{pt.packageTitle}</p>
                            <p className="text-slate-600 tabular-nums">
                              Nilai: <strong className="font-mono text-blue-700">{pt.score}</strong> · Benar:{' '}
                              <strong className="font-mono text-slate-900">
                                {pt.correctCount}/{pt.totalQuestions}
                              </strong>
                            </p>
                          </div>
                        );
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="score"
                      name="Nilai TKA"
                      stroke="#2563eb"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#studentExamRechartsAreaGrad)"
                      isAnimationActive={false}
                      dot={{ r: 5, fill: '#2563eb', stroke: '#ffffff', strokeWidth: 2 }}
                      activeDot={{ r: 7, fill: '#1d4ed8', stroke: '#ffffff', strokeWidth: 2.5 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {timeline.attempts.length === 1 && (
                <p className="text-[11px] text-slate-500 text-center">
                  Baru terdapat 1 hasil pengerjaan TKA. Garis tren akan terhubung setelah siswa mengerjakan paket berikutnya.
                </p>
              )}
            </div>

            {/* Chronological history list */}
            <div className="rounded-2xl border border-slate-200 overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-3.5 py-2.5 font-semibold">Urutan</th>
                    <th className="px-3.5 py-2.5 font-semibold">Mapel</th>
                    <th className="px-3.5 py-2.5 font-semibold">Paket Soal TKA</th>
                    <th className="px-3.5 py-2.5 font-semibold text-right">Benar</th>
                    <th className="px-3.5 py-2.5 font-semibold text-right">Nilai</th>
                    <th className="px-3.5 py-2.5 font-semibold">Tanggal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {timeline.attempts.map((att, idx) => {
                    const sm = SUBJECT_META[normalizeSubjectKey(att.subject)];
                    return (
                      <tr
                        key={att.id}
                        onClick={() => setSelectedAttemptIdx(idx)}
                        className={`cursor-pointer transition-colors ${
                          activeIdx === idx ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="px-3.5 py-2.5 font-mono font-bold text-slate-600">#{idx + 1}</td>
                        <td className="px-3.5 py-2.5">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[10px] font-bold ${sm.badgeClass}`}>
                            {sm.shortLabel}
                          </span>
                        </td>
                        <td className="px-3.5 py-2.5 font-semibold text-slate-800">{att.package_title}</td>
                        <td className="px-3.5 py-2.5 text-right font-mono tabular-nums">
                          {att.correct_count}/{att.total_questions}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono font-bold text-blue-700 tabular-nums">
                          {att.score}
                        </td>
                        <td className="px-3.5 py-2.5 text-slate-500">
                          {formatIndonesianShortDate(att.created_at, true)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}
