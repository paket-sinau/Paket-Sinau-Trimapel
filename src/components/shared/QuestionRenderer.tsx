import React from 'react';
import { Check } from 'lucide-react';
import { SUBJECT_META, type AnswerPayload, type Question } from '../../types/domain';
import { resolveAssetUrl } from '../../lib/assetUrl';
import { computeSupportingChartScale } from '../../utils/chartScale';
import { RichTextBlock } from './RichTextBlock';

export function QuestionRenderer({
  question,
  indexNumber,
  answer,
  onChange,
  disabled = false,
}: {
  question: Question;
  indexNumber: number;
  answer?: AnswerPayload;
  onChange: (payload: AnswerPayload) => void;
  disabled?: boolean;
}) {
  const typeLabel =
    question.questionType === 'pg'
      ? 'Pilihan Ganda (1 jawaban benar)'
      : question.questionType === 'mcma'
        ? 'Pilihan Ganda Kompleks / MCMA (pilih lebih dari satu)'
        : 'Kategorisasi (kelompokkan setiap pernyataan)';

  const handleMcmaToggle = (key: string) => {
    const current = new Set(answer?.selectedOptionKeys ?? []);
    if (current.has(key)) current.delete(key);
    else current.add(key);
    onChange({ selectedOptionKeys: Array.from(current) });
  };

  const handleCategorySelect = (itemId: string, category: string) => {
    onChange({
      mappings: {
        ...(answer?.mappings ?? {}),
        [itemId]: category,
      },
    });
  };

  const subjectMeta = question.subject ? SUBJECT_META[question.subject] : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <span className="font-semibold text-blue-700">Soal {indexNumber}</span>
        {subjectMeta && (
          <span className={`inline-flex items-center px-2 py-0.5 rounded-lg border text-[11px] font-semibold ${subjectMeta.badgeClass}`}>
            {subjectMeta.shortLabel}
          </span>
        )}
        <span aria-hidden="true">·</span>
        <span>{typeLabel}</span>
        {question.subchapter && (
          <>
            <span aria-hidden="true">·</span>
            <span>{question.subchapter}</span>
          </>
        )}
      </div>

      {question.readingPassage && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
          <p className="text-xs font-semibold text-slate-500 mb-2">Teks Bacaan / Stimulus</p>
          <RichTextBlock
            content={question.readingPassage}
            className="text-sm sm:text-base text-slate-800 leading-relaxed"
          />
        </div>
      )}

      {question.imageUrl && (
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <img
            src={resolveAssetUrl(question.imageUrl)}
            alt={`Ilustrasi soal ${indexNumber}`}
            referrerPolicy="no-referrer"
            className="max-h-72 mx-auto rounded-lg object-contain"
          />
        </div>
      )}

      {question.supportingTable && question.supportingTable.headers?.length > 0 && (() => {
        const isChart = question.supportingTable.headers[0].toLowerCase().includes('grafik');
        const numericValues = isChart
          ? question.supportingTable.rows.map((r) => Number.parseFloat(String(r[1] ?? '0')) || 0)
          : [];
        const { maxVal, ticks } = isChart
          ? computeSupportingChartScale(numericValues)
          : { maxVal: 1, ticks: [0] };

        return (
          <div className="space-y-3">
            {isChart && (
              <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                <p className="text-xs font-semibold text-slate-500 mb-3">
                  {question.supportingTable.headers[0]}
                </p>
                <div className="max-w-lg mx-auto">
                  <svg
                    viewBox={`0 0 ${Math.max(360, question.supportingTable.rows.length * 95)} 180`}
                    className="w-full h-48 overflow-visible"
                    role="img"
                    aria-label={question.supportingTable.headers[0]}
                  >
                    {ticks.map((tick) => {
                      const y = 140 - (tick / maxVal) * 115;
                      return (
                        <g key={tick}>
                          <line x1="36" y1={y} x2={Math.max(350, question.supportingTable!.rows.length * 95 - 10)} y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
                          <text x="28" y={y + 4} textAnchor="end" fontSize="11" fill="#64748B">
                            {tick}
                          </text>
                        </g>
                      );
                    })}
                    <line x1="36" y1="140" x2={Math.max(350, question.supportingTable.rows.length * 95 - 10)} y2="140" stroke="#CBD5E1" strokeWidth="1.5" />
                    {question.supportingTable.rows.map((row, rIdx) => {
                      const label = row[0] ?? '';
                      const val = Math.max(0, numericValues[rIdx] ?? 0);
                      const barHeight = val > 0 ? Math.max(4, (val / maxVal) * 115) : 0;
                      const colWidth = 84;
                      const x = 52 + rIdx * colWidth;
                      const y = 140 - barHeight;
                      return (
                        <g key={rIdx}>
                          <rect x={x} y={y} width="44" height={barHeight} rx="6" fill="#2563EB" />
                          <text x={x + 22} y={y - 6} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1D4ED8">
                            {val}
                          </text>
                          <text x={x + 22} y="160" textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">
                            {label}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>
            )}
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-100 text-slate-700">
                  <tr>
                    {question.supportingTable.headers.map((h, i) => (
                      <th key={i} className="px-4 py-2.5 font-semibold border-b border-slate-200">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {question.supportingTable.rows.map((row, rIdx) => (
                    <tr key={rIdx}>
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="px-4 py-2 text-slate-700 tabular-nums">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })()}

      <RichTextBlock
        content={question.promptText}
        className="text-base sm:text-lg font-semibold text-slate-900 leading-snug"
      />

      {/* PG: Single Choice */}
      {question.questionType === 'pg' && (() => {
        const hasOptionImages = question.options.some((o) => Boolean(o.imageUrl));
        return (
          <div className={hasOptionImages ? 'grid grid-cols-1 sm:grid-cols-2 gap-3' : 'space-y-2.5'}>
            {question.options.map((opt) => {
              const selected = answer?.selectedOptionKey === opt.optionKey;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => onChange({ selectedOptionKey: opt.optionKey })}
                  className={`w-full flex items-start gap-3.5 rounded-xl border p-4 text-left transition-colors ${
                    selected
                      ? 'border-blue-600 bg-blue-50 text-slate-900'
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                      selected ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {opt.optionKey}
                  </span>
                  <div className="flex-1 min-w-0 space-y-2">
                    {opt.optionText && (
                      <span className="block text-sm sm:text-base pt-0.5 break-words">{opt.optionText}</span>
                    )}
                    {opt.imageUrl && (
                      <div className="rounded-lg border border-slate-200/80 bg-white p-1.5 inline-block max-w-full">
                        <img
                          src={resolveAssetUrl(opt.imageUrl)}
                          alt={`Pilihan ${opt.optionKey}${opt.optionText ? `: ${opt.optionText}` : ''}`}
                          referrerPolicy="no-referrer"
                          className="max-h-40 w-auto max-w-full rounded object-contain"
                        />
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        );
      })()}

      {/* MCMA: Multiple Answers */}
      {question.questionType === 'mcma' && (() => {
        const hasOptionImages = question.options.some((o) => Boolean(o.imageUrl));
        return (
          <div className={hasOptionImages ? 'grid grid-cols-1 sm:grid-cols-2 gap-3' : 'space-y-2.5'}>
            {question.options.map((opt) => {
              const selected = (answer?.selectedOptionKeys ?? []).includes(opt.optionKey);
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleMcmaToggle(opt.optionKey)}
                  className={`w-full flex items-start gap-3.5 rounded-xl border p-4 text-left transition-colors ${
                    selected
                      ? 'border-blue-600 bg-blue-50 text-slate-900'
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-md border flex items-center justify-center shrink-0 mt-0.5 ${
                      selected ? 'bg-blue-700 border-blue-700 text-white' : 'border-slate-300 bg-white'
                    }`}
                  >
                    {selected && <Check className="w-4 h-4" />}
                  </span>
                  <div className="flex-1 min-w-0 space-y-2 text-sm sm:text-base">
                    <div className="flex items-start gap-1.5">
                      <span className="font-semibold shrink-0">{opt.optionKey}.</span>
                      {opt.optionText && <span className="break-words">{opt.optionText}</span>}
                    </div>
                    {opt.imageUrl && (
                      <div className="rounded-lg border border-slate-200/80 bg-white p-1.5 inline-block max-w-full">
                        <img
                          src={resolveAssetUrl(opt.imageUrl)}
                          alt={`Pilihan ${opt.optionKey}${opt.optionText ? `: ${opt.optionText}` : ''}`}
                          referrerPolicy="no-referrer"
                          className="max-h-40 w-auto max-w-full rounded object-contain"
                        />
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        );
      })()}

      {/* Kategorisasi: Interactive Category Matching */}
      {question.questionType === 'kategorisasi' && (
        <div className="space-y-3">
          {question.categoryItems.map((item, idx) => {
            const chosen = answer?.mappings?.[item.id] || '';
            return (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex-1 min-w-0 space-y-2">
                  <p className="text-sm sm:text-base text-slate-800 font-medium">
                    {idx + 1}. {item.itemText}
                  </p>
                  {item.imageUrl && (
                    <div className="rounded-lg border border-slate-200/80 bg-white p-1.5 inline-block max-w-full">
                      <img
                        src={resolveAssetUrl(item.imageUrl)}
                        alt={`Ilustrasi pernyataan ${idx + 1}: ${item.itemText}`}
                        referrerPolicy="no-referrer"
                        className="max-h-36 w-auto max-w-full rounded object-contain"
                      />
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {item.availableCategories.map((cat) => {
                    const active = chosen === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        disabled={disabled}
                        onClick={() => handleCategorySelect(item.id, cat)}
                        className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                          active
                            ? 'bg-blue-700 border-blue-700 text-white'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
