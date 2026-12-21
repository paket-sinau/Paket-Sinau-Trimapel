import React, { useEffect, useRef, useState } from 'react';
import { Check, Palette } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAppTheme } from '../../contexts/ThemeContext';

export function ThemeMenu({
  align = 'right',
  compact = false,
}: {
  align?: 'left' | 'right';
  compact?: boolean;
}) {
  const { themeId, theme, setThemeId, themes } = useAppTheme();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <motion.button
        type="button"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Pilih tema tampilan"
        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/90 border border-slate-200/80 text-xs font-semibold text-slate-700 hover:bg-white shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <span
          className="w-3.5 h-3.5 rounded-full shrink-0 border border-white shadow-xs"
          style={{
            background: `linear-gradient(135deg, ${theme.gradientFrom}, ${theme.gradientTo})`,
          }}
          aria-hidden="true"
        />
        <Palette className="w-3.5 h-3.5 text-slate-600 shrink-0" />
        <span className={compact ? 'hidden sm:inline' : ''}>Tema</span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label="Pilihan tema aplikasi"
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className={`absolute ${
              align === 'left' ? 'left-0' : 'right-0'
            } mt-2 w-72 rounded-2xl bg-white/95 backdrop-blur-xl border border-slate-200/90 shadow-xl p-3 z-50`}
          >
            <div className="px-1.5 pb-2 mb-2 border-b border-slate-100">
              <p className="font-display text-sm font-bold text-slate-900">Tema Tampilan</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Pilih warna ruang belajar yang paling nyaman buat kamu.
              </p>
            </div>

            <div className="space-y-1">
              {themes.map((item) => {
                const isActive = item.id === themeId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={isActive}
                    onClick={() => {
                      setThemeId(item.id);
                      setOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-slate-900/5 border border-slate-200 text-slate-900'
                        : 'hover:bg-slate-50 border border-transparent text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-7 h-7 rounded-xl shrink-0 border border-white shadow-xs flex items-center justify-center"
                        style={{
                          background: `linear-gradient(135deg, ${item.gradientFrom}, ${item.gradientTo})`,
                        }}
                      >
                        {isActive && <Check className="w-3.5 h-3.5 text-white" />}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">{item.name}</p>
                        <p className="text-[11px] text-slate-500 truncate">{item.tagline}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
                      {item.swatches.map((hex, idx) => (
                        <span
                          key={idx}
                          className="w-2.5 h-2.5 rounded-full border border-slate-200/80"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
