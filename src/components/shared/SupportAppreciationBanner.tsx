import React from 'react';
import { ExternalLink, Heart } from 'lucide-react';

export interface SupportBannerConfig {
  title: string;
  description: string;
  buttonText: string;
  url: string;
  isVisible: boolean;
}

export function getSafeSupportUrl(rawUrl: string | undefined | null): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function SupportAppreciationBanner({
  config,
  rightSlot,
  compact = false,
}: {
  config: SupportBannerConfig | null;
  rightSlot?: React.ReactNode;
  compact?: boolean;
}) {
  if (!config || !config.isVisible) {
    if (rightSlot) {
      return <div className="max-w-lg">{rightSlot}</div>;
    }
    return null;
  }

  const safeUrl = getSafeSupportUrl(config.url);

  return (
    <section
      aria-label="Dukungan dan apresiasi pengembang Paket Sinau"
      className={`glass-surface rounded-3xl ${compact ? 'p-5' : 'p-5 sm:p-7'} border border-sky-200/80 bg-gradient-to-br from-sky-50/90 via-white/95 to-amber-50/75 shadow-[0_14px_34px_-18px_rgba(2,132,199,0.28)]`}
    >
      <div className={rightSlot ? 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-center' : 'flex flex-col md:flex-row md:items-center md:justify-between gap-5'}>
        <div className={rightSlot ? 'lg:col-span-7 space-y-3' : 'space-y-2.5 max-w-3xl'}>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100/90 border border-amber-200/90 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-amber-900">
            <Heart className="w-3.5 h-3.5 fill-amber-400 text-amber-600 shrink-0" aria-hidden="true" />
            <span>DUKUNG KREATIVITAS PENDIDIKAN</span>
          </div>

          <h3 className={`font-display ${compact ? 'text-lg sm:text-xl' : 'text-xl sm:text-2xl'} font-extrabold text-slate-900 leading-snug`}>
            {config.title}
          </h3>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {config.description}
          </p>

          <div className="pt-1.5 space-y-2">
            {safeUrl ? (
              <a
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-400 border border-amber-300 px-5 py-2.5 text-sm font-extrabold text-amber-950 shadow-[0_8px_20px_-8px_rgba(217,119,6,0.5)] hover:from-amber-300 hover:to-yellow-300 hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-8px_rgba(217,119,6,0.55)] active:translate-y-0 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 transition-all"
              >
                <Heart className="w-4 h-4 fill-amber-700 text-amber-800 shrink-0" aria-hidden="true" />
                <span>{config.buttonText}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-85" aria-hidden="true" />
              </a>
            ) : null}

            <p className="text-[11px] sm:text-xs font-medium text-slate-500">
              Dukungan bersifat sukarela. Terima kasih telah menjadi bagian dari perjalanan Paket Sinau.
            </p>
          </div>
        </div>

        {rightSlot ? <div className="lg:col-span-5">{rightSlot}</div> : null}
      </div>
    </section>
  );
}
