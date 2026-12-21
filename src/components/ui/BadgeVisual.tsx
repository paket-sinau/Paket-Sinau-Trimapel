import React, { useId } from 'react';
import type { SubjectKey } from '../../types/domain';

interface PaletteColors {
  rimLight: string;
  rimDark: string;
  faceTop: string;
  faceBottom: string;
  accent: string;
  accentSoft: string;
  ink: string;
  glow: string;
}

const THEME_PALETTES: Record<string, PaletteColors> = {
  blue: {
    rimLight: '#60A5FA',
    rimDark: '#1D4ED8',
    faceTop: '#EFF6FF',
    faceBottom: '#DBEAFE',
    accent: '#2563EB',
    accentSoft: '#93C5FD',
    ink: '#1E3A8A',
    glow: 'drop-shadow(0 6px 12px rgba(37,99,235,0.28))',
  },
  sky: {
    rimLight: '#38BDF8',
    rimDark: '#0284C7',
    faceTop: '#F0F9FF',
    faceBottom: '#E0F2FE',
    accent: '#0284C7',
    accentSoft: '#7DD3FC',
    ink: '#0C4A6E',
    glow: 'drop-shadow(0 6px 12px rgba(2,132,199,0.28))',
  },
  cyan: {
    rimLight: '#22D3EE',
    rimDark: '#0891B2',
    faceTop: '#ECFEFF',
    faceBottom: '#CFFAFE',
    accent: '#0891B2',
    accentSoft: '#67E8F9',
    ink: '#164E63',
    glow: 'drop-shadow(0 6px 12px rgba(8,145,178,0.28))',
  },
  indigo: {
    rimLight: '#818CF8',
    rimDark: '#4338CA',
    faceTop: '#EEF2FF',
    faceBottom: '#E0E7FF',
    accent: '#4F46E5',
    accentSoft: '#A5B4FC',
    ink: '#312E81',
    glow: 'drop-shadow(0 6px 12px rgba(79,70,229,0.28))',
  },
  amber: {
    rimLight: '#FBBF24',
    rimDark: '#D97706',
    faceTop: '#FFFBEB',
    faceBottom: '#FEF3C7',
    accent: '#D97706',
    accentSoft: '#FCD34D',
    ink: '#78350F',
    glow: 'drop-shadow(0 6px 12px rgba(217,119,6,0.30))',
  },
  yellow: {
    rimLight: '#FACC15',
    rimDark: '#CA8A04',
    faceTop: '#FEFCE8',
    faceBottom: '#FEF08A',
    accent: '#CA8A04',
    accentSoft: '#FDE047',
    ink: '#713F12',
    glow: 'drop-shadow(0 6px 12px rgba(202,138,4,0.32))',
  },
  emerald: {
    rimLight: '#34D399',
    rimDark: '#059669',
    faceTop: '#ECFDF5',
    faceBottom: '#D1FAE5',
    accent: '#059669',
    accentSoft: '#6EE7B7',
    ink: '#064E3B',
    glow: 'drop-shadow(0 6px 12px rgba(5,150,105,0.28))',
  },
  teal: {
    rimLight: '#2DD4BF',
    rimDark: '#0D9488',
    faceTop: '#F0FDFA',
    faceBottom: '#CCFBF1',
    accent: '#0D9488',
    accentSoft: '#5EEAD4',
    ink: '#134E4A',
    glow: 'drop-shadow(0 6px 12px rgba(13,148,136,0.28))',
  },
  orange: {
    rimLight: '#FB923C',
    rimDark: '#EA580C',
    faceTop: '#FFF7ED',
    faceBottom: '#FFEDD5',
    accent: '#EA580C',
    accentSoft: '#FDBA74',
    ink: '#7C2D12',
    glow: 'drop-shadow(0 6px 12px rgba(234,88,12,0.28))',
  },
  violet: {
    rimLight: '#A78BFA',
    rimDark: '#6D28D9',
    faceTop: '#F5F3FF',
    faceBottom: '#EDE9FE',
    accent: '#7C3AED',
    accentSoft: '#C4B5FD',
    ink: '#4C1D95',
    glow: 'drop-shadow(0 6px 12px rgba(124,58,237,0.28))',
  },
  purple: {
    rimLight: '#C084FC',
    rimDark: '#7E22CE',
    faceTop: '#FAF5FF',
    faceBottom: '#F3E8FF',
    accent: '#9333EA',
    accentSoft: '#D8B4FE',
    ink: '#581C87',
    glow: 'drop-shadow(0 6px 12px rgba(147,51,234,0.28))',
  },
  rose: {
    rimLight: '#FB7185',
    rimDark: '#E11D48',
    faceTop: '#FFF1F2',
    faceBottom: '#FFE4E6',
    accent: '#E11D48',
    accentSoft: '#FDA4AF',
    ink: '#881337',
    glow: 'drop-shadow(0 6px 12px rgba(225,29,72,0.28))',
  },
};

const LOCKED_PALETTE: PaletteColors = {
  rimLight: '#CBD5E1',
  rimDark: '#94A3B8',
  faceTop: '#F8FAFC',
  faceBottom: '#E2E8F0',
  accent: '#94A3B8',
  accentSoft: '#CBD5E1',
  ink: '#64748B',
  glow: 'drop-shadow(0 3px 6px rgba(100,116,139,0.16))',
};

function resolveSubjectFromIcon(iconName: string, subject?: SubjectKey): SubjectKey {
  if (subject) return subject;
  if (iconName.startsWith('Math')) return 'matematika';
  if (iconName.startsWith('Ipas')) return 'ipas';
  return 'bahasa_indonesia';
}

function renderEmblemArt(iconName: string, p: PaletteColors, unlocked: boolean) {
  const gold = unlocked ? '#F59E0B' : '#94A3B8';
  const goldLight = unlocked ? '#FDE68A' : '#CBD5E1';
  const emerald = unlocked ? '#10B981' : '#94A3B8';
  const sky = unlocked ? '#0EA5E9' : '#94A3B8';
  const rose = unlocked ? '#F43F5E' : '#94A3B8';
  const violet = unlocked ? '#8B5CF6' : '#94A3B8';
  const orange = unlocked ? '#F97316' : '#94A3B8';

  switch (iconName) {
    // === BAHASA INDONESIA ARTWORK ===
    case 'BookOpen':
      return (
        <g>
          <path d="M27 37c6-3 14-3 21 1v25c-7-3-15-3-21 0V37z" fill="#fff" stroke={p.ink} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M69 37c-6-3-14-3-21 1v25c7-3 15-3 21 0V37z" fill={p.faceTop} stroke={p.ink} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M32 43h10M32 49h10M32 55h8" stroke={p.accent} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M54 43h10M54 49h10M54 55h7" stroke={p.accentSoft} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="48" cy="31" r="4" fill={gold} />
        </g>
      );
    case 'Compass':
      return (
        <g>
          <circle cx="48" cy="48" r="18" fill="#fff" stroke={p.ink} strokeWidth="2.5" />
          <circle cx="48" cy="48" r="13" fill={p.faceBottom} stroke={p.accentSoft} strokeWidth="1.5" strokeDasharray="2 3" />
          <polygon points="48,33 53,48 48,45 43,48" fill={rose} />
          <polygon points="48,63 53,48 48,51 43,48" fill={p.accent} />
          <circle cx="48" cy="48" r="2.8" fill={gold} stroke="#fff" strokeWidth="1.2" />
        </g>
      );
    case 'Library':
      return (
        <g>
          <rect x="27" y="34" width="10" height="28" rx="2" fill={sky} stroke={p.ink} strokeWidth="2" />
          <rect x="39" y="30" width="11" height="32" rx="2" fill={gold} stroke={p.ink} strokeWidth="2" />
          <rect x="52" y="36" width="10" height="26" rx="2" transform="rotate(-10 57 49)" fill={violet} stroke={p.ink} strokeWidth="2" />
          <path d="M24 64h48" stroke={p.ink} strokeWidth="3" strokeLinecap="round" />
          <path d="M30 40h4M42 37h5" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case 'Crown':
      return (
        <g>
          <path d="M26 58l4-22 12 10 6-16 6 16 12-10 4 22H26z" fill={gold} stroke={p.ink} strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="26" y="58" width="44" height="6" rx="2" fill={p.accent} stroke={p.ink} strokeWidth="2" />
          <circle cx="48" cy="27" r="3.2" fill={rose} />
          <circle cx="30" cy="34" r="2.6" fill={sky} />
          <circle cx="66" cy="34" r="2.6" fill={emerald} />
          <circle cx="48" cy="48" r="3.5" fill={goldLight} />
        </g>
      );
    case 'Search':
      return (
        <g>
          <rect x="28" y="31" width="28" height="34" rx="4" fill="#fff" stroke={p.ink} strokeWidth="2.2" />
          <path d="M34 39h16M34 45h12M34 51h9" stroke={p.accentSoft} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="53" cy="50" r="11" fill={p.faceTop} fillOpacity="0.88" stroke={p.accent} strokeWidth="3" />
          <path d="M61 58l8 8" stroke={p.ink} strokeWidth="4.2" strokeLinecap="round" />
          <path d="M49 46a5 5 0 0 1 6-2" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case 'Sparkles':
      return (
        <g>
          <path d="M48 26l4.5 13.5L66 44l-13.5 4.5L48 62l-4.5-13.5L30 44l13.5-4.5L48 26z" fill={gold} stroke={p.ink} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M64 26l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5z" fill={orange} />
          <path d="M32 54l1.8 4.2 4.2 1.8-4.2 1.8L32 66l-1.8-4.2L26 60l4.2-1.8L32 54z" fill={sky} />
        </g>
      );
    case 'Languages':
      return (
        <g>
          <rect x="26" y="31" width="26" height="20" rx="5" fill={p.accent} stroke={p.ink} strokeWidth="2" />
          <text x="39" y="45" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="800" fontFamily="sans-serif">Aa</text>
          <rect x="44" y="45" width="26" height="20" rx="5" fill={goldLight} stroke={p.ink} strokeWidth="2" />
          <text x="57" y="59" textAnchor="middle" fill={p.ink} fontSize="11" fontWeight="800" fontFamily="sans-serif">KBBI</text>
        </g>
      );
    case 'FileText':
      return (
        <g>
          <path d="M32 28h22l12 12v27a3 3 0 0 1-3 3H32a3 3 0 0 1-3-3V31a3 3 0 0 1 3-3z" fill="#fff" stroke={p.ink} strokeWidth="2.4" />
          <path d="M54 28v12h12" fill={p.accentSoft} stroke={p.ink} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M36 45h22M36 52h22M36 59h14" stroke={p.accent} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    case 'Lightbulb':
      return (
        <g>
          <path d="M48 27a14 14 0 0 0-9 24.7c1.8 1.5 3 3.7 3 6h12c0-2.3 1.2-4.5 3-6A14 14 0 0 0 48 27z" fill={goldLight} stroke={p.ink} strokeWidth="2.4" />
          <rect x="42" y="59" width="12" height="5" rx="2" fill={p.accent} stroke={p.ink} strokeWidth="1.8" />
          <path d="M44 43l4 4 4-4" stroke={orange} strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <path d="M48 21v3M28 41h3M65 41h3M34 27l2 2M62 27l-2 2" stroke={gold} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );
    case 'PenTool':
      return (
        <g>
          <path d="M58 27l11 11-23 23-14 3 3-14 23-23z" fill={violet} stroke={p.ink} strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M53 32l11 11" stroke={goldLight} strokeWidth="2.5" />
          <path d="M32 64l6-6" stroke={p.ink} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M27 67h42" stroke={p.accentSoft} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    case 'CheckCircle2':
      return (
        <g>
          <circle cx="48" cy="48" r="19" fill={emerald} stroke={p.ink} strokeWidth="2.4" />
          <path d="M38 48l7 7 14-14" fill="none" stroke="#fff" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="65" cy="31" r="4" fill={gold} />
        </g>
      );
    case 'AlignLeft':
      return (
        <g>
          <rect x="27" y="30" width="42" height="36" rx="6" fill="#fff" stroke={p.ink} strokeWidth="2.3" />
          <rect x="33" y="37" width="30" height="4" rx="2" fill={p.accent} />
          <rect x="33" y="45" width="22" height="4" rx="2" fill={p.accentSoft} />
          <rect x="33" y="53" width="26" height="4" rx="2" fill={gold} />
        </g>
      );
    case 'Brain':
      return (
        <g>
          <path d="M47 32c-8 0-14 6-14 14 0 7 5 13 12 14h2V32z" fill={rose} stroke={p.ink} strokeWidth="2.2" />
          <path d="M49 32c8 0 14 6 14 14 0 7-5 13-12 14h-2V32z" fill={p.accent} stroke={p.ink} strokeWidth="2.2" />
          <path d="M39 42c2 0 4 2 4 4M57 42c-2 0-4 2-4 4M39 51c3 0 4-1 5-2M57 51c-3 0-4-1-5-2" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M48 24v4M36 27l2 3M60 27l-2 3" stroke={gold} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );
    case 'Star':
      return (
        <g>
          <polygon points="48,26 54.5,39.5 69.5,41.5 58.5,52 61.2,67 48,59.8 34.8,67 37.5,52 26.5,41.5 41.5,39.5" fill={gold} stroke={p.ink} strokeWidth="2.3" strokeLinejoin="round" />
          <polygon points="48,33 52,41.5 61,42.8 54.5,49 56,58 48,53.6 40,58 41.5,49 35,42.8 44,41.5" fill={goldLight} />
        </g>
      );
    case 'Flame':
      return (
        <g>
          <path d="M49 25c4 8-3 13 4 19 3-4 4-8 3-11 7 5 10 12 10 19a18 18 0 0 1-36 0c0-10 7-18 19-27z" fill={orange} stroke={p.ink} strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M48 43c4 5 7 9 7 14a8 8 0 0 1-16 0c0-5 4-9 9-14z" fill={goldLight} />
        </g>
      );
    case 'Trophy':
      return (
        <g>
          <path d="M32 32h32v10c0 9-7 16-16 16s-16-7-16-16V32z" fill={gold} stroke={p.ink} strokeWidth="2.3" />
          <path d="M32 35h-6c0 8 4 12 7 12M64 35h6c0 8-4 12-7 12" fill="none" stroke={p.ink} strokeWidth="2.3" strokeLinecap="round" />
          <rect x="44" y="57" width="8" height="7" fill={gold} stroke={p.ink} strokeWidth="2" />
          <rect x="37" y="63" width="22" height="5" rx="2" fill={p.accent} stroke={p.ink} strokeWidth="2" />
          <polygon points="48,37 50,41 54.5,41.5 51,44.5 52,49 48,46.8 44,49 45,44.5 41.5,41.5 46,41" fill="#fff" />
        </g>
      );
    case 'CalendarCheck':
      return (
        <g>
          <rect x="28" y="32" width="40" height="34" rx="5" fill="#fff" stroke={p.ink} strokeWidth="2.3" />
          <path d="M28 41h40" stroke={p.ink} strokeWidth="2.2" />
          <rect x="28" y="32" width="40" height="9" rx="4" fill={p.accent} />
          <path d="M38 28v7M58 28v7" stroke={p.ink} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M40 53l6 6 12-12" fill="none" stroke={emerald} strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case 'Award':
      return (
        <g>
          <path d="M39 54l-4 14 13-5 13 5-4-14" fill={rose} stroke={p.ink} strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="48" cy="42" r="14" fill={gold} stroke={p.ink} strokeWidth="2.4" />
          <circle cx="48" cy="42" r="9" fill={goldLight} />
          <polygon points="48,35 50.2,39.8 55.4,40.5 51.6,44 52.5,49 48,46.6 43.5,49 44.4,44 40.6,40.5 45.8,39.8" fill={p.accent} />
        </g>
      );
    case 'GraduationCap':
      return (
        <g>
          <polygon points="48,29 72,41 48,53 24,41" fill={p.accent} stroke={p.ink} strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M34 47v11c0 4 6 7 14 7s14-3 14-7V47" fill={p.ink} />
          <path d="M68 43v14" stroke={gold} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="68" cy="59" r="3" fill={gold} />
        </g>
      );
    case 'Medal':
      return (
        <g>
          <polygon points="36,27 48,42 41,42 30,27" fill={sky} stroke={p.ink} strokeWidth="2" />
          <polygon points="60,27 48,42 55,42 66,27" fill={rose} stroke={p.ink} strokeWidth="2" />
          <circle cx="48" cy="53" r="15" fill={gold} stroke={p.ink} strokeWidth="2.4" />
          <circle cx="48" cy="53" r="10.5" fill={goldLight} />
          <polygon points="48,45 50.4,50 56,50.8 52,54.6 53,60 48,57.4 43,60 44,54.6 40,50.8 45.6,50" fill={orange} />
        </g>
      );

    // === MATEMATIKA ARTWORK ===
    case 'MathAbacus':
      return (
        <g>
          <rect x="27" y="30" width="42" height="36" rx="4" fill="#fff" stroke={p.ink} strokeWidth="2.6" />
          <path d="M31 40h34M31 49h34M31 58h34" stroke={p.ink} strokeWidth="2" />
          <circle cx="37" cy="40" r="3.5" fill={rose} />
          <circle cx="45" cy="40" r="3.5" fill={rose} />
          <circle cx="58" cy="40" r="3.5" fill={gold} />
          <circle cx="36" cy="49" r="3.5" fill={sky} />
          <circle cx="51" cy="49" r="3.5" fill={emerald} />
          <circle cx="59" cy="49" r="3.5" fill={emerald} />
          <circle cx="38" cy="58" r="3.5" fill={violet} />
          <circle cx="46" cy="58" r="3.5" fill={violet} />
          <circle cx="54" cy="58" r="3.5" fill={gold} />
        </g>
      );
    case 'MathCompass':
      return (
        <g>
          <path d="M48 27v6M48 33L33 65M48 33l15 32" stroke={p.ink} strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="48" cy="34" r="5" fill={gold} stroke={p.ink} strokeWidth="2" />
          <path d="M37 52a16 16 0 0 0 22 0" fill="none" stroke={p.accent} strokeWidth="2.4" strokeDasharray="3 2" />
          <circle cx="33" cy="65" r="2.2" fill={rose} />
          <circle cx="63" cy="65" r="2.2" fill={sky} />
        </g>
      );
    case 'MathFraction':
      return (
        <g>
          <circle cx="47" cy="49" r="18" fill="#fff" stroke={p.ink} strokeWidth="2.4" />
          <path d="M47 49V31a18 18 0 0 1 18 18H47z" fill={p.accent} stroke={p.ink} strokeWidth="2" />
          <path d="M47 49H29a18 18 0 0 0 18 18V49z" fill={gold} stroke={p.ink} strokeWidth="2" />
          <path d="M52 29l12-4 3 13-15-9z" fill={emerald} stroke={p.ink} strokeWidth="2" />
        </g>
      );
    case 'MathOperators':
      return (
        <g>
          <rect x="28" y="29" width="18" height="18" rx="4" fill={sky} stroke={p.ink} strokeWidth="2" />
          <rect x="50" y="29" width="18" height="18" rx="4" fill={rose} stroke={p.ink} strokeWidth="2" />
          <rect x="28" y="51" width="18" height="18" rx="4" fill={emerald} stroke={p.ink} strokeWidth="2" />
          <rect x="50" y="51" width="18" height="18" rx="4" fill={gold} stroke={p.ink} strokeWidth="2" />
          <path d="M37 33v10M32 38h10" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M54 38h10" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M33 56l8 8M41 56l-8 8" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M54 60h10" stroke={p.ink} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="59" cy="55.5" r="1.6" fill={p.ink} />
          <circle cx="59" cy="64.5" r="1.6" fill={p.ink} />
        </g>
      );
    case 'MathKeyGrid':
      return (
        <g>
          <rect x="27" y="29" width="42" height="38" rx="6" fill="#fff" stroke={p.ink} strokeWidth="2.3" />
          <rect x="32" y="34" width="14" height="12" rx="2.5" fill={p.accent} />
          <rect x="50" y="34" width="14" height="12" rx="2.5" fill={gold} />
          <rect x="32" y="50" width="14" height="12" rx="2.5" fill={emerald} />
          <rect x="50" y="50" width="14" height="12" rx="2.5" fill={p.accentSoft} />
          <text x="39" y="43" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="800">2</text>
          <text x="57" y="43" textAnchor="middle" fill={p.ink} fontSize="9" fontWeight="800">3</text>
          <text x="39" y="59" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="800">5</text>
          <text x="57" y="59" textAnchor="middle" fill={p.ink} fontSize="9" fontWeight="800">7</text>
        </g>
      );
    case 'MathPolygon':
      return (
        <g>
          <polygon points="48,26 67,40 59,63 37,63 29,40" fill={p.faceTop} stroke={p.ink} strokeWidth="2.4" strokeLinejoin="round" />
          <polygon points="48,26 67,40 48,47" fill={p.accent} opacity="0.9" />
          <polygon points="48,26 29,40 48,47" fill={gold} opacity="0.9" />
          <polygon points="48,47 59,63 37,63" fill={emerald} opacity="0.85" />
          <circle cx="48" cy="47" r="3" fill="#fff" stroke={p.ink} strokeWidth="1.8" />
        </g>
      );
    case 'MathCube':
      return (
        <g>
          <polygon points="48,26 67,37 48,48 29,37" fill={goldLight} stroke={p.ink} strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="29,37 48,48 48,69 29,58" fill={p.accent} stroke={p.ink} strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="67,37 48,48 48,69 67,58" fill={p.accentSoft} stroke={p.ink} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M38.5 31.5l19 11M57.5 31.5l-19 11" stroke={p.ink} strokeWidth="1.2" opacity="0.35" />
        </g>
      );
    case 'MathScale':
      return (
        <g>
          <path d="M48 28v35M36 63h24" stroke={p.ink} strokeWidth="3" strokeLinecap="round" />
          <path d="M29 36h38" stroke={p.accent} strokeWidth="3" strokeLinecap="round" />
          <path d="M31 36l-5 15h10l-5-15zM65 36l-5 15h10l-5-15z" fill={goldLight} stroke={p.ink} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="48" cy="36" r="3.5" fill={gold} stroke={p.ink} strokeWidth="1.8" />
        </g>
      );
    case 'MathSpeed':
      return (
        <g>
          <path d="M27 56a21 21 0 1 1 42 0" fill="#fff" stroke={p.ink} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M32 54a16 16 0 0 1 16-16" fill="none" stroke={emerald} strokeWidth="4" strokeLinecap="round" />
          <path d="M48 38a16 16 0 0 1 16 16" fill="none" stroke={orange} strokeWidth="4" strokeLinecap="round" />
          <path d="M48 56l11-12" stroke={rose} strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="48" cy="56" r="4" fill={p.ink} />
        </g>
      );
    case 'MathProtractor':
      return (
        <g>
          <path d="M26 57a22 22 0 0 1 44 0H26z" fill={goldLight} stroke={p.ink} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M35 57a13 13 0 0 1 26 0" fill={p.faceTop} stroke={p.accent} strokeWidth="2" />
          <path d="M48 57V35M48 57l15-15" stroke={rose} strokeWidth="2.3" strokeLinecap="round" />
          <path d="M48 45a12 12 0 0 1 8.5 3.5" fill="none" stroke={p.accent} strokeWidth="2.2" />
        </g>
      );
    case 'MathChart':
      return (
        <g>
          <rect x="27" y="29" width="42" height="38" rx="5" fill="#fff" stroke={p.ink} strokeWidth="2.3" />
          <rect x="33" y="47" width="7" height="14" rx="1.5" fill={sky} stroke={p.ink} strokeWidth="1.6" />
          <rect x="44.5" y="38" width="7" height="23" rx="1.5" fill={gold} stroke={p.ink} strokeWidth="1.6" />
          <rect x="56" y="33" width="7" height="28" rx="1.5" fill={emerald} stroke={p.ink} strokeWidth="1.6" />
          <path d="M31 61h34" stroke={p.ink} strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case 'MathBrain':
      return (
        <g>
          <circle cx="48" cy="48" r="19" fill={p.accent} stroke={p.ink} strokeWidth="2.4" />
          <text x="48" y="45" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="800" fontFamily="serif">π · ∑</text>
          <path d="M35 54h26" stroke={goldLight} strokeWidth="2.4" strokeLinecap="round" />
          <text x="48" y="61" textAnchor="middle" fill={goldLight} fontSize="9" fontWeight="800">HOTS</text>
        </g>
      );
    case 'MathTarget':
      return (
        <g>
          <circle cx="48" cy="49" r="18" fill={rose} stroke={p.ink} strokeWidth="2.3" />
          <circle cx="48" cy="49" r="12" fill="#fff" />
          <circle cx="48" cy="49" r="6" fill={gold} />
          <path d="M51 46l16-16M61 30h6v6" stroke={p.ink} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case 'MathRocket':
      return (
        <g>
          <path d="M48 24c8 8 11 19 9 30H39c-2-11 1-22 9-30z" fill="#fff" stroke={p.ink} strokeWidth="2.3" />
          <path d="M39 46l-7 10 8-2M57 46l7 10-8-2" fill={orange} stroke={p.ink} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="48" cy="40" r="4.5" fill={sky} stroke={p.ink} strokeWidth="2" />
          <path d="M43 56l5 12 5-12" fill={gold} stroke={orange} strokeWidth="1.5" />
        </g>
      );
    case 'MathTrophy':
      return (
        <g>
          <path d="M32 31h32v11c0 9-7 16-16 16s-16-7-16-16V31z" fill={gold} stroke={p.ink} strokeWidth="2.3" />
          <path d="M32 35h-6c0 7 4 11 7 11M64 35h6c0 7-4 11-7 11" fill="none" stroke={p.ink} strokeWidth="2.3" strokeLinecap="round" />
          <rect x="44" y="57" width="8" height="6" fill={gold} stroke={p.ink} strokeWidth="2" />
          <rect x="37" y="63" width="22" height="5" rx="2" fill={emerald} stroke={p.ink} strokeWidth="2" />
          <text x="48" y="45" textAnchor="middle" fill={p.ink} fontSize="11" fontWeight="900">90+</text>
        </g>
      );
    case 'MathCrown':
      return (
        <g>
          <path d="M27 57l4-21 11 9 6-15 6 15 11-9 4 21H27z" fill={gold} stroke={p.ink} strokeWidth="2.3" strokeLinejoin="round" />
          <rect x="27" y="57" width="42" height="6" rx="2" fill={violet} stroke={p.ink} strokeWidth="2" />
          <text x="48" y="52" textAnchor="middle" fill={p.ink} fontSize="11" fontWeight="900">TKA</text>
        </g>
      );
    case 'MathDiamond':
      return (
        <g>
          <polygon points="36,31 60,31 70,44 48,67 26,44" fill={sky} stroke={p.ink} strokeWidth="2.3" strokeLinejoin="round" />
          <polygon points="36,31 60,31 54,44 42,44" fill={goldLight} opacity="0.85" />
          <path d="M26 44h44M42 44l6 23 6-23" stroke={p.ink} strokeWidth="1.8" fill="none" />
        </g>
      );
    case 'MathShield':
      return (
        <g>
          <path d="M48 26l19 7v14c0 12-8 19-19 23-11-4-19-11-19-23V33l19-7z" fill={p.accent} stroke={p.ink} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M48 31l13 5v11c0 9-5 14-13 17-8-3-13-8-13-17V36l13-5z" fill={goldLight} />
          <text x="48" y="51" textAnchor="middle" fill={p.ink} fontSize="15" fontWeight="900">10</text>
        </g>
      );
    case 'MathGradCap':
      return (
        <g>
          <polygon points="48,29 72,41 48,53 24,41" fill={p.accent} stroke={p.ink} strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M34 47v11c0 4 6 7 14 7s14-3 14-7V47" fill={p.ink} />
          <text x="48" y="44" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="800">MTK</text>
          <path d="M68 43v14" stroke={gold} strokeWidth="2.8" strokeLinecap="round" />
        </g>
      );
    case 'MathStarMedal':
      return (
        <g>
          <polygon points="36,27 48,42 41,42 30,27" fill={violet} stroke={p.ink} strokeWidth="2" />
          <polygon points="60,27 48,42 55,42 66,27" fill={sky} stroke={p.ink} strokeWidth="2" />
          <circle cx="48" cy="53" r="15" fill={gold} stroke={p.ink} strokeWidth="2.4" />
          <polygon points="48,42 51,49 58.5,50 53,55 54.5,62 48,58.5 41.5,62 43,55 37.5,50 45,49" fill="#fff" stroke={p.ink} strokeWidth="1.5" />
        </g>
      );

    // === IPAS ARTWORK ===
    case 'IpasFlask':
      return (
        <g>
          <path d="M42 27h12v11l13 21a5 5 0 0 1-4.3 7.6H33.3A5 5 0 0 1 29 59l13-21V27z" fill="#fff" stroke={p.ink} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M33 52h30l5 8a3 3 0 0 1-2.6 4.6H30.6A3 3 0 0 1 28 60l5-8z" fill={emerald} />
          <circle cx="44" cy="58" r="2.2" fill="#fff" />
          <circle cx="53" cy="55" r="1.8" fill="#fff" />
          <circle cx="49" cy="22" r="2.5" fill={sky} />
          <path d="M39 27h18" stroke={p.ink} strokeWidth="2.8" strokeLinecap="round" />
        </g>
      );
    case 'IpasBinoculars':
      return (
        <g>
          <rect x="27" y="37" width="16" height="25" rx="7" fill={p.accent} stroke={p.ink} strokeWidth="2.3" />
          <rect x="53" y="37" width="16" height="25" rx="7" fill={p.accent} stroke={p.ink} strokeWidth="2.3" />
          <rect x="41" y="42" width="14" height="7" rx="2" fill={gold} stroke={p.ink} strokeWidth="2" />
          <circle cx="35" cy="54" r="5" fill={sky} stroke="#fff" strokeWidth="1.5" />
          <circle cx="61" cy="54" r="5" fill={sky} stroke="#fff" strokeWidth="1.5" />
          <path d="M33 37l3-8h6M63 37l-3-8h-6" stroke={p.ink} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );
    case 'IpasLeaf':
      return (
        <g>
          <circle cx="61" cy="33" r="6" fill={gold} />
          <path d="M30 61c0-19 13-30 34-30-1 21-12 33-34 30z" fill={emerald} stroke={p.ink} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M27 65c8-10 17-18 29-25M42 48l1-7M48 53l7-1" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'IpasButterfly':
      return (
        <g>
          <path d="M47 44c-6-13-22-14-21-2 1 8 10 10 18 7-7 4-11 11-5 16 5 4 9-3 9-9" fill={orange} stroke={p.ink} strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M49 44c6-13 22-14 21-2-1 8-10 10-18 7 7 4 11 11 5 16-5 4-9-3-9-9" fill={gold} stroke={p.ink} strokeWidth="2.1" strokeLinejoin="round" />
          <line x1="48" y1="36" x2="48" y2="62" stroke={p.ink} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M48 36l-4-6M48 36l4-6" stroke={p.ink} strokeWidth="1.8" strokeLinecap="round" />
        </g>
      );
    case 'IpasHeart':
      return (
        <g>
          <path d="M48 64S27 51 27 38a11 11 0 0 1 21-4 11 11 0 0 1 21 4c0 13-21 26-21 26z" fill={rose} stroke={p.ink} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M32 46h8l4-7 6 13 4-6h10" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case 'IpasAtom':
      return (
        <g>
          <ellipse cx="48" cy="48" rx="22" ry="9" transform="rotate(30 48 48)" fill="none" stroke={sky} strokeWidth="2.5" />
          <ellipse cx="48" cy="48" rx="22" ry="9" transform="rotate(-30 48 48)" fill="none" stroke={violet} strokeWidth="2.5" />
          <ellipse cx="48" cy="48" rx="22" ry="9" transform="rotate(90 48 48)" fill="none" stroke={emerald} strokeWidth="2.5" />
          <circle cx="48" cy="48" r="5" fill={gold} stroke={p.ink} strokeWidth="2" />
          <circle cx="66" cy="38" r="2.6" fill={rose} />
          <circle cx="30" cy="58" r="2.6" fill={sky} />
        </g>
      );
    case 'IpasFlameTherm':
      return (
        <g>
          <rect x="43" y="26" width="10" height="29" rx="5" fill="#fff" stroke={p.ink} strokeWidth="2.3" />
          <circle cx="48" cy="59" r="8" fill={rose} stroke={p.ink} strokeWidth="2.3" />
          <rect x="46" y="36" width="4" height="19" fill={rose} />
          <path d="M62 34c3 5-1 8 2 11 4-2 6-7 2-12-1-2-3-3-4-4v5z" fill={orange} />
          <path d="M34 40h5M34 46h5" stroke={p.ink} strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case 'IpasMagnet':
      return (
        <g>
          <path d="M32 33v16a16 16 0 0 0 32 0V33" fill="none" stroke={rose} strokeWidth="9" strokeLinecap="butt" />
          <path d="M32 33v16a16 16 0 0 0 32 0V33" fill="none" stroke={p.ink} strokeWidth="2" />
          <rect x="27.5" y="29" width="9" height="8" rx="1.5" fill="#E2E8F0" stroke={p.ink} strokeWidth="2" />
          <rect x="59.5" y="29" width="9" height="8" rx="1.5" fill={sky} stroke={p.ink} strokeWidth="2" />
          <path d="M44 26l4 4-4 4M52 26l-4 4 4 4" stroke={gold} strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'IpasBolt':
      return (
        <g>
          <circle cx="48" cy="48" r="19" fill={p.faceTop} stroke={p.ink} strokeWidth="2.2" />
          <polygon points="51,26 34,50 47,50 43,70 62,45 49,45" fill={gold} stroke={p.ink} strokeWidth="2.2" strokeLinejoin="round" />
        </g>
      );
    case 'IpasPrism':
      return (
        <g>
          <path d="M24 51l18-5" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M54 44l18-7M55 48l17 0M54 52l18 7" stroke={rose} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M55 48l17 0" stroke={gold} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M54 52l18 7" stroke={sky} strokeWidth="2.4" strokeLinecap="round" />
          <polygon points="48,29 63,60 33,60" fill={sky} fillOpacity="0.45" stroke={p.ink} strokeWidth="2.5" strokeLinejoin="round" />
        </g>
      );
    case 'IpasWater':
      return (
        <g>
          <path d="M48 25c9 13 17 21 17 30a17 17 0 0 1-34 0c0-9 8-17 17-30z" fill={sky} stroke={p.ink} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M41 53a7 7 0 0 0 7 7" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M26 37a23 23 0 0 1 12-10" fill="none" stroke={emerald} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M70 37a23 23 0 0 0-12-10" fill="none" stroke={emerald} strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );
    case 'IpasPlanet':
      return (
        <g>
          <circle cx="48" cy="48" r="14" fill={violet} stroke={p.ink} strokeWidth="2.3" />
          <ellipse cx="48" cy="48" rx="25" ry="7" transform="rotate(-22 48 48)" fill="none" stroke={gold} strokeWidth="3.5" />
          <circle cx="66" cy="30" r="2.8" fill={goldLight} />
          <circle cx="29" cy="61" r="2.2" fill={sky} />
        </g>
      );
    case 'IpasMicroscope':
      return (
        <g>
          <path d="M35 63h26M42 63v-6" stroke={p.ink} strokeWidth="3" strokeLinecap="round" />
          <path d="M48 56c9 0 14-6 14-14 0-6-4-11-9-12" fill="none" stroke={p.ink} strokeWidth="3.5" strokeLinecap="round" />
          <rect x="41" y="28" width="9" height="19" rx="2" transform="rotate(24 45 37)" fill={p.accent} stroke={p.ink} strokeWidth="2.2" />
          <path d="M33 52h16" stroke={emerald} strokeWidth="3.2" strokeLinecap="round" />
        </g>
      );
    case 'IpasRocket':
      return (
        <g>
          <path d="M48 24c8 8 11 19 9 30H39c-2-11 1-22 9-30z" fill={emerald} stroke={p.ink} strokeWidth="2.3" />
          <path d="M39 46l-7 10 8-2M57 46l7 10-8-2" fill={gold} stroke={p.ink} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="48" cy="40" r="4.5" fill="#fff" stroke={p.ink} strokeWidth="2" />
          <path d="M43 56l5 12 5-12" fill={orange} />
        </g>
      );
    case 'IpasTrophy':
      return (
        <g>
          <path d="M32 31h32v11c0 9-7 16-16 16s-16-7-16-16V31z" fill={emerald} stroke={p.ink} strokeWidth="2.3" />
          <path d="M32 35h-6c0 7 4 11 7 11M64 35h6c0 7-4 11-7 11" fill="none" stroke={p.ink} strokeWidth="2.3" strokeLinecap="round" />
          <rect x="44" y="57" width="8" height="6" fill={gold} stroke={p.ink} strokeWidth="2" />
          <rect x="37" y="63" width="22" height="5" rx="2" fill={gold} stroke={p.ink} strokeWidth="2" />
          <text x="48" y="45" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="900">90+</text>
        </g>
      );
    case 'IpasCompass':
      return (
        <g>
          <circle cx="48" cy="48" r="18" fill={p.faceTop} stroke={p.ink} strokeWidth="2.4" />
          <polygon points="48,32 52,44 64,48 52,52 48,64 44,52 32,48 44,44" fill={gold} stroke={p.ink} strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="48" cy="48" r="3.5" fill={emerald} stroke="#fff" strokeWidth="1.2" />
        </g>
      );
    case 'IpasDna':
      return (
        <g>
          <path d="M37 28c0 12 22 10 22 20s-22 10-22 20" fill="none" stroke={violet} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M59 28c0 12-22 10-22 20s22 10 22 20" fill="none" stroke={emerald} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M40 34h16M41 48h14M40 62h16" stroke={gold} strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );
    case 'IpasShield':
      return (
        <g>
          <path d="M48 26l19 7v14c0 12-8 19-19 23-11-4-19-11-19-23V33l19-7z" fill={emerald} stroke={p.ink} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M48 31l13 5v11c0 9-5 14-13 17-8-3-13-8-13-17V36l13-5z" fill={goldLight} />
          <text x="48" y="51" textAnchor="middle" fill={p.ink} fontSize="14" fontWeight="900">10</text>
        </g>
      );
    case 'IpasGradCap':
      return (
        <g>
          <polygon points="48,29 72,41 48,53 24,41" fill={emerald} stroke={p.ink} strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M34 47v11c0 4 6 7 14 7s14-3 14-7V47" fill={p.ink} />
          <text x="48" y="44" textAnchor="middle" fill="#fff" fontSize="9.5" fontWeight="800">IPAS</text>
          <path d="M68 43v14" stroke={gold} strokeWidth="2.8" strokeLinecap="round" />
        </g>
      );
    case 'IpasStarMedal':
      return (
        <g>
          <polygon points="36,27 48,42 41,42 30,27" fill={emerald} stroke={p.ink} strokeWidth="2" />
          <polygon points="60,27 48,42 55,42 66,27" fill={sky} stroke={p.ink} strokeWidth="2" />
          <circle cx="48" cy="53" r="15" fill={gold} stroke={p.ink} strokeWidth="2.4" />
          <polygon points="48,42 51,49 58.5,50 53,55 54.5,62 48,58.5 41.5,62 43,55 37.5,50 45,49" fill="#fff" stroke={p.ink} strokeWidth="1.5" />
        </g>
      );

    default:
      return (
        <g>
          <circle cx="48" cy="48" r="16" fill={gold} stroke={p.ink} strokeWidth="2.4" />
          <polygon points="48,37 51,44 58.5,45 53,50 54.5,57 48,53.5 41.5,57 43,50 37.5,45 45,44" fill="#fff" />
        </g>
      );
  }
}

function renderMedallionFrame(
  subj: SubjectKey,
  uid: string,
  p: PaletteColors,
  unlocked: boolean
) {
  const rimGrad = `rim-${uid}`;
  const faceGrad = `face-${uid}`;

  if (subj === 'matematika') {
    // Crisp octagonal geometric medallion with corner diamond accents
    return (
      <>
        <defs>
          <linearGradient id={rimGrad} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={p.rimLight} />
            <stop offset="100%" stopColor={p.rimDark} />
          </linearGradient>
          <linearGradient id={faceGrad} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={p.faceTop} />
            <stop offset="100%" stopColor={p.faceBottom} />
          </linearGradient>
        </defs>
        {/* Ribbon bottom banner */}
        <path
          d="M30 74l-4 15 12-5 10 5 10-5 12 5-4-15"
          fill={unlocked ? p.rimDark : '#94A3B8'}
          opacity={unlocked ? 0.9 : 0.6}
        />
        {/* Outer Octagon Crest */}
        <polygon
          points="32,8 64,8 88,32 88,64 64,88 32,88 8,64 8,32"
          fill={`url(#${rimGrad})`}
          stroke="#FFFFFF"
          strokeWidth="2.5"
        />
        {/* Inner Octagon Face */}
        <polygon
          points="35,15 61,15 81,35 81,61 61,81 35,81 15,61 15,35"
          fill={`url(#${faceGrad})`}
          stroke="#FFFFFF"
          strokeWidth="2"
        />
        {unlocked && (
          <path d="M22 28c14-12 38-12 52 0" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        )}
      </>
    );
  }

  if (subj === 'ipas') {
    // Radiant 12-point science crest / rosette
    return (
      <>
        <defs>
          <linearGradient id={rimGrad} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={p.rimLight} />
            <stop offset="100%" stopColor={p.rimDark} />
          </linearGradient>
          <linearGradient id={faceGrad} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={p.faceTop} />
            <stop offset="100%" stopColor={p.faceBottom} />
          </linearGradient>
        </defs>
        {/* Science Laurel / Ribbon Tails */}
        <path
          d="M28 73l-5 16 13-5 12 6 12-6 13 5-5-16"
          fill={unlocked ? p.rimDark : '#94A3B8'}
          opacity={unlocked ? 0.88 : 0.6}
        />
        {/* 12-point Starburst Crest */}
        <polygon
          points="48,5 58,13 71,12 76,24 88,29 87,42 93,52 84,62 84,75 72,79 64,89 51,86 41,91 31,82 19,82 15,70 6,61 11,48 7,35 17,27 19,14 32,14"
          fill={`url(#${rimGrad})`}
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <circle cx="48" cy="48" r="33" fill={`url(#${faceGrad})`} stroke="#FFFFFF" strokeWidth="2.4" />
        {unlocked && (
          <path d="M24 34a26 26 0 0 1 46-4" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        )}
      </>
    );
  }

  // Bahasa Indonesia: Classic Royal Seal Medallion
  return (
    <>
      <defs>
        <linearGradient id={rimGrad} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={p.rimLight} />
          <stop offset="100%" stopColor={p.rimDark} />
        </linearGradient>
        <linearGradient id={faceGrad} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.faceTop} />
          <stop offset="100%" stopColor={p.faceBottom} />
        </linearGradient>
      </defs>
      <path
        d="M29 73l-4 16 13-6 10 5 10-5 13 6-4-16"
        fill={unlocked ? p.rimDark : '#94A3B8'}
        opacity={unlocked ? 0.9 : 0.6}
      />
      <circle cx="48" cy="48" r="40" fill={`url(#${rimGrad})`} stroke="#FFFFFF" strokeWidth="2.5" />
      <circle cx="48" cy="48" r="35" fill="none" stroke="#FFFFFF" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.85" />
      <circle cx="48" cy="48" r="32" fill={`url(#${faceGrad})`} stroke="#FFFFFF" strokeWidth="2" />
      {unlocked && (
        <path d="M25 32a27 27 0 0 1 46 0" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
      )}
    </>
  );
}

export function BadgeVisual({
  iconName,
  colorTheme,
  subject,
  unlocked,
  size = 'md',
}: {
  iconName: string;
  colorTheme: string;
  subject?: SubjectKey;
  unlocked: boolean;
  size?: 'sm' | 'md' | 'lg';
}) {
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, '');
  const resolvedSubject = resolveSubjectFromIcon(iconName, subject);
  const palette = unlocked ? THEME_PALETTES[colorTheme] || THEME_PALETTES.blue : LOCKED_PALETTE;

  const sizeClass =
    size === 'lg' ? 'w-24 h-24' : size === 'sm' ? 'w-12 h-12' : 'w-[76px] h-[76px]';

  return (
    <div
      className={`relative ${sizeClass} select-none shrink-0 flex items-center justify-center`}
      style={{ filter: palette.glow }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 96 96" className="w-full h-full overflow-visible">
        {renderMedallionFrame(resolvedSubject, uid, palette, unlocked)}
        <g opacity={unlocked ? 1 : 0.55}>{renderEmblemArt(iconName, palette, unlocked)}</g>
        {!unlocked && (
          <g transform="translate(64, 64)">
            <circle cx="12" cy="12" r="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
            <rect x="6.5" y="10.5" width="11" height="8" rx="2" fill="#64748B" />
            <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" fill="none" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}
      </svg>
    </div>
  );
}
