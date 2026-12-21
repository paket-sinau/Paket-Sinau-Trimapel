import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, CheckCircle2, Trophy, X } from 'lucide-react';
import { SUBJECT_META, normalizeSubjectKey, type BadgeItem } from '../../types/domain';
import { BadgeVisual } from './BadgeVisual';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error';
  message: string;
}

export function ToastContainer({
  toasts,
  onDismiss,
}: {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}) {
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.18 }}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-lg backdrop-blur-xl bg-white/90 ${
              t.type === 'success' ? 'border-emerald-200 text-slate-900' : 'border-rose-200 text-slate-900'
            }`}
          >
            {t.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            )}
            <p className="text-sm font-medium flex-1">{t.message}</p>
            <button
              type="button"
              onClick={() => onDismiss(t.id)}
              aria-label="Tutup notifikasi"
              className="text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export function BadgeCelebrationModal({
  badges,
  onClose,
}: {
  badges: BadgeItem[];
  onClose: () => void;
}) {
  if (badges.length === 0) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4" role="dialog" aria-modal="true" aria-labelledby="badge-celebration-title">
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-lg rounded-3xl border border-white bg-white/95 backdrop-blur-xl p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-amber-600 font-semibold text-sm">
            <Trophy className="w-5 h-5" />
            <span>Selamat! Lencana Baru Terbuka</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela lencana"
            className="text-slate-400 hover:text-slate-700 p-1 rounded-xl cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <h2 id="badge-celebration-title" className="text-xl font-bold text-slate-900 mb-4">
          Hebat! Kamu meraih {badges.length} lencana prestasi baru
        </h2>

        <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
          {badges.map((badge) => {
            const subj = normalizeSubjectKey(badge.subject);
            const subjMeta = SUBJECT_META[subj];
            return (
              <div key={badge.id} className="flex items-center gap-4 rounded-2xl border border-amber-200/80 bg-gradient-to-r from-amber-50/80 to-white p-3.5">
                <BadgeVisual
                  iconName={badge.iconName}
                  colorTheme={badge.colorTheme}
                  subject={subj}
                  unlocked
                  size="md"
                />
                <div>
                  <p className={`text-[11px] font-semibold ${subjMeta.accentTextClass}`}>{subjMeta.label}</p>
                  <h3 className="font-bold text-slate-900 text-base">{badge.name}</h3>
                  <p className="text-sm text-slate-600">{badge.description}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-sky-500 to-violet-500 text-white font-semibold text-sm hover:opacity-95 transition-opacity cursor-pointer"
          >
            Lanjutkan Belajar
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Ya, Lanjutkan',
  destructive = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <h3 className="text-lg font-bold text-slate-900 mb-2">{title}</h3>
        <p className="text-sm text-slate-600 mb-6">{message}</p>
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-medium text-sm hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2 rounded-xl text-white font-semibold text-sm ${
              destructive ? 'bg-rose-600 hover:bg-rose-700' : 'bg-blue-700 hover:bg-blue-800'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
