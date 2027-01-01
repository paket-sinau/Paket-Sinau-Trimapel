import type { ComicBackgroundKey } from '../../types/comic';

interface ComicBackgroundProps {
  background: ComicBackgroundKey;
  className?: string;
}

/**
 * Lightweight pure-SVG backgrounds reusable across comic chapters.
 * Zero downloads, zero WebGL, crisp on low-end mobile screens.
 */
export function ComicBackground({ background, className = 'w-full h-full' }: ComicBackgroundProps) {
  switch (background) {
    case 'pasar_pagi':
      return (
        <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
          <rect width="640" height="230" fill="#bae6fd" />
          <circle cx="545" cy="68" r="34" fill="#fde047" />
          <g fill="#ffffff" opacity="0.88">
            <ellipse cx="110" cy="64" rx="44" ry="18" />
            <ellipse cx="145" cy="58" rx="32" ry="15" />
            <ellipse cx="360" cy="82" rx="48" ry="16" />
          </g>
          {/* Left market stall */}
          <rect x="30" y="138" width="180" height="106" fill="#fef3c7" stroke="#b45309" strokeWidth="3" />
          <polygon points="18,140 222,140 206,108 34,108" fill="#3b82f6" />
          <path d="M 52 108 L 52 140 M 86 108 L 86 140 M 120 108 L 120 140 M 154 108 L 154 140 M 188 108 L 188 140" stroke="#ffffff" strokeWidth="10" opacity="0.55" />
          <rect x="44" y="196" width="152" height="16" rx="4" fill="#d97706" />
          {/* Produce dots */}
          <circle cx="66" cy="189" r="8" fill="#ef4444" />
          <circle cx="84" cy="189" r="8" fill="#f97316" />
          <circle cx="102" cy="189" r="8" fill="#22c55e" />
          <circle cx="136" cy="189" r="8" fill="#eab308" />
          <circle cx="154" cy="189" r="8" fill="#ef4444" />
          <circle cx="172" cy="189" r="8" fill="#22c55e" />
          {/* Right market stall */}
          <rect x="418" y="138" width="190" height="106" fill="#e0f2fe" stroke="#0369a1" strokeWidth="3" />
          <polygon points="404,140 622,140 606,108 420,108" fill="#f97316" />
          <path d="M 442 108 L 442 140 M 478 108 L 478 140 M 514 108 L 514 140 M 550 108 L 550 140 M 586 108 L 586 140" stroke="#ffedd5" strokeWidth="10" opacity="0.65" />
          {/* Sign */}
          <rect x="242" y="114" width="150" height="36" rx="8" fill="#1d4ed8" />
          <text x="317" y="138" textAnchor="middle" fill="#ffffff" fontSize="16" fontWeight="700">
            PASAR PAGI
          </text>
          {/* Ground */}
          <rect y="236" width="640" height="124" fill="#fde68a" />
          <rect y="236" width="640" height="10" fill="#f59e0b" opacity="0.45" />
          {/* Bicycle parked left-center */}
          <circle cx="282" cy="248" r="18" fill="none" stroke="#1e293b" strokeWidth="4" />
          <circle cx="338" cy="248" r="18" fill="none" stroke="#1e293b" strokeWidth="4" />
          <path d="M 282 248 L 308 228 L 338 248 M 308 228 L 302 248 M 332 222 L 338 248" stroke="#0284c7" strokeWidth="4" fill="none" strokeLinecap="round" />
          {/* Front basket */}
          <rect x="330" y="210" width="22" height="15" rx="3" fill="#d97706" stroke="#78350f" strokeWidth="2" />
        </svg>
      );

    case 'kios_hewan':
      return (
        <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
          <rect width="640" height="236" fill="#e0f2fe" />
          <rect x="58" y="42" width="524" height="202" rx="14" fill="#fef9c3" stroke="#ca8a04" strokeWidth="4" />
          <polygon points="36,52 604,52 574,18 66,18" fill="#0284c7" />
          <rect x="210" y="24" width="220" height="32" rx="8" fill="#1e3a8a" />
          <text x="320" y="46" textAnchor="middle" fill="#ffffff" fontSize="15" fontWeight="700">
            KIOS MAINAN HEWAN
          </text>
          {/* Wooden shelf */}
          <rect x="110" y="138" width="420" height="14" rx="5" fill="#92400e" />
          <rect x="110" y="206" width="420" height="18" rx="5" fill="#b45309" />
          {/* Toy cat on shelf */}
          <g transform="translate(155,96)">
            <circle cx="24" cy="22" r="14" fill="#fb923c" stroke="#c2410c" strokeWidth="2" />
            <polygon points="14,14 15,3 22,10" fill="#fb923c" stroke="#c2410c" strokeWidth="1.8" />
            <polygon points="26,10 33,3 34,14" fill="#fb923c" stroke="#c2410c" strokeWidth="1.8" />
            <circle cx="19" cy="21" r="2" fill="#1e293b" />
            <circle cx="29" cy="21" r="2" fill="#1e293b" />
            <text x="24" y="57" textAnchor="middle" fill="#78350f" fontSize="11" fontWeight="700">Kucing</text>
          </g>
          {/* Toy chicken on shelf */}
          <g transform="translate(296,96)">
            <ellipse cx="24" cy="28" rx="16" ry="12" fill="#fef08a" stroke="#ca8a04" strokeWidth="2" />
            <circle cx="34" cy="18" r="10" fill="#fef08a" stroke="#ca8a04" strokeWidth="2" />
            <polygon points="43,17 50,20 43,23" fill="#f97316" />
            <circle cx="36" cy="16" r="2" fill="#1e293b" />
            <path d="M 31 8 Q 34 2 38 9" stroke="#dc2626" strokeWidth="4" fill="none" strokeLinecap="round" />
            <text x="24" y="57" textAnchor="middle" fill="#78350f" fontSize="11" fontWeight="700">Ayam</text>
          </g>
          {/* Toy cow on shelf */}
          <g transform="translate(432,96)">
            <rect x="6" y="16" width="38" height="22" rx="8" fill="#ffffff" stroke="#334155" strokeWidth="2" />
            <circle cx="18" cy="26" r="5" fill="#1e293b" />
            <circle cx="34" cy="22" r="4" fill="#1e293b" />
            <circle cx="44" cy="18" r="9" fill="#ffffff" stroke="#334155" strokeWidth="2" />
            <ellipse cx="48" cy="21" rx="5" ry="3.5" fill="#fda4af" />
            <circle cx="43" cy="15" r="1.8" fill="#1e293b" />
            <text x="26" y="57" textAnchor="middle" fill="#78350f" fontSize="11" fontWeight="700">Sapi</text>
          </g>
          {/* Ground */}
          <rect y="236" width="640" height="124" fill="#fed7aa" />
        </svg>
      );

    case 'kebun_binatang_mini':
      return (
        <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
          <rect width="640" height="232" fill="#bae6fd" />
          {/* Trees */}
          <rect x="66" y="138" width="22" height="106" fill="#92400e" />
          <circle cx="77" cy="112" r="52" fill="#22c55e" />
          <rect x="548" y="130" width="22" height="114" fill="#92400e" />
          <circle cx="559" cy="108" r="56" fill="#16a34a" />
          {/* Mini enclosure fence */}
          <rect x="170" y="164" width="300" height="72" rx="10" fill="#dcfce7" stroke="#15803d" strokeWidth="3" />
          <path d="M 190 164 L 190 236 M 230 164 L 230 236 M 270 164 L 270 236 M 310 164 L 310 236 M 350 164 L 350 236 M 390 164 L 390 236 M 430 164 L 430 236" stroke="#86efac" strokeWidth="4" />
          {/* Signboard: BURUNG */}
          <rect x="242" y="72" width="156" height="44" rx="10" fill="#1d4ed8" stroke="#ffffff" strokeWidth="3" />
          <line x1="320" y1="116" x2="320" y2="164" stroke="#78350f" strokeWidth="7" />
          <text x="320" y="100" textAnchor="middle" fill="#ffffff" fontSize="18" fontWeight="800">
            BURUNG
          </text>
          {/* Pipit bird */}
          <g transform="translate(226,126)">
            <ellipse cx="20" cy="18" rx="14" ry="10" fill="#a16207" />
            <circle cx="30" cy="12" r="8" fill="#78350f" />
            <polygon points="37,11 43,13 37,15" fill="#f59e0b" />
            <circle cx="32" cy="11" r="1.5" fill="#fff" />
            <text x="22" y="39" textAnchor="middle" fill="#1e3a8a" fontSize="11" fontWeight="700">Pipit</text>
          </g>
          {/* Merpati bird */}
          <g transform="translate(362,126)">
            <ellipse cx="22" cy="18" rx="16" ry="11" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
            <circle cx="34" cy="11" r="8" fill="#f1f5f9" stroke="#64748b" strokeWidth="1.5" />
            <polygon points="41,10 47,12 41,14" fill="#fb923c" />
            <circle cx="36" cy="10" r="1.5" fill="#1e293b" />
            <text x="24" y="39" textAnchor="middle" fill="#1e3a8a" fontSize="11" fontWeight="700">Merpati</text>
          </g>
          <rect y="236" width="640" height="124" fill="#86efac" />
          <path d="M 0 264 Q 180 250 320 266 T 640 258 L 640 360 L 0 360 Z" fill="#fef3c7" opacity="0.7" />
        </svg>
      );

    case 'pos_kesehatan':
      return (
        <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
          <rect width="640" height="248" fill="#f0f9ff" />
          <rect x="42" y="38" width="556" height="206" rx="16" fill="#ffffff" stroke="#bae6fd" strokeWidth="3" />
          {/* Header band */}
          <rect x="190" y="22" width="260" height="38" rx="10" fill="#0284c7" />
          <text x="320" y="47" textAnchor="middle" fill="#ffffff" fontSize="16" fontWeight="700">
            POS KESEHATAN
          </text>
          {/* Poster / stethoscope silhouette */}
          <rect x="466" y="76" width="96" height="114" rx="10" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="2.5" />
          <path d="M 498 100 Q 494 136 514 138 Q 534 136 530 100" fill="none" stroke="#0369a1" strokeWidth="5" strokeLinecap="round" />
          <line x1="514" y1="138" x2="514" y2="156" stroke="#0369a1" strokeWidth="5" />
          <circle cx="514" cy="162" r="9" fill="#38bdf8" stroke="#0369a1" strokeWidth="3" />
          {/* Window */}
          <rect x="76" y="78" width="110" height="90" rx="8" fill="#bae6fd" stroke="#38bdf8" strokeWidth="3" />
          <line x1="131" y1="78" x2="131" y2="168" stroke="#ffffff" strokeWidth="4" />
          <line x1="76" y1="123" x2="186" y2="123" stroke="#ffffff" strokeWidth="4" />
          {/* Desk */}
          <rect x="240" y="198" width="176" height="44" rx="6" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="2.5" />
          {/* Floor */}
          <rect y="244" width="640" height="116" fill="#dbeafe" />
        </svg>
      );

    case 'jalan_pulang':
      return (
        <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
          <rect width="640" height="186" fill="#bae6fd" />
          <circle cx="96" cy="64" r="30" fill="#fde047" />
          {/* Hills */}
          <path d="M 0 186 Q 140 120 290 186 T 640 186 Z" fill="#86efac" />
          {/* River */}
          <path d="M 0 236 Q 190 218 360 236 T 640 226 L 640 296 L 0 296 Z" fill="#38bdf8" />
          {/* Boat in river */}
          <g transform="translate(466,216)">
            <path d="M 0 16 L 84 16 L 70 32 L 14 32 Z" fill="#92400e" stroke="#451a03" strokeWidth="2" />
            <polygon points="42,0 42,16 66,16" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
            <text x="42" y="48" textAnchor="middle" fill="#0c4a6e" fontSize="11" fontWeight="700">Perahu</text>
          </g>
          {/* Road */}
          <rect y="182" width="640" height="42" fill="#cbd5e1" />
          <line x1="0" y1="203" x2="640" y2="203" stroke="#ffffff" strokeWidth="4" strokeDasharray="24 18" />
          {/* Bus on road */}
          <g transform="translate(274,142)">
            <rect width="128" height="48" rx="10" fill="#f59e0b" stroke="#b45309" strokeWidth="2.5" />
            <rect x="12" y="10" width="22" height="18" rx="3" fill="#e0f2fe" />
            <rect x="42" y="10" width="22" height="18" rx="3" fill="#e0f2fe" />
            <rect x="72" y="10" width="22" height="18" rx="3" fill="#e0f2fe" />
            <rect x="102" y="10" width="18" height="24" rx="3" fill="#e0f2fe" />
            <circle cx="28" cy="48" r="10" fill="#1e293b" />
            <circle cx="100" cy="48" r="10" fill="#1e293b" />
          </g>
          {/* Bicycle left */}
          <g transform="translate(96,174)">
            <circle cx="16" cy="24" r="13" fill="none" stroke="#1e293b" strokeWidth="3.5" />
            <circle cx="56" cy="24" r="13" fill="none" stroke="#1e293b" strokeWidth="3.5" />
            <path d="M 16 24 L 36 8 L 56 24 M 36 8 L 30 24" stroke="#2563eb" strokeWidth="3.5" fill="none" />
          </g>
          {/* Foreground bank */}
          <rect y="286" width="640" height="74" fill="#bbf7d0" />
          {/* Cute butterfly */}
          <g transform="translate(566,136)">
            <ellipse cx="8" cy="10" rx="8" ry="6" fill="#f472b6" />
            <ellipse cx="22" cy="10" rx="8" ry="6" fill="#f472b6" />
            <line x1="15" y1="4" x2="15" y2="18" stroke="#1e293b" strokeWidth="2.5" />
          </g>
        </svg>
      );

    case 'tepi_sungai':
      return (
        <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
          <rect width="640" height="190" fill="#93c5fd" />
          <circle cx="520" cy="68" r="32" fill="#fde047" />
          <path d="M 0 184 Q 200 130 410 184 T 640 176 L 640 248 L 0 248 Z" fill="#4ade80" />
          {/* Calm river */}
          <rect y="206" width="640" height="58" fill="#0ea5e9" />
          <path d="M 40 226 Q 90 220 140 226 M 240 240 Q 290 234 340 240 M 440 224 Q 490 218 540 224" stroke="#bae6fd" strokeWidth="4" fill="none" strokeLinecap="round" />
          {/* Vehicle chips floating subtly on scenery */}
          <rect x="46" y="76" width="94" height="32" rx="16" fill="#ffffff" stroke="#0284c7" strokeWidth="2.5" />
          <text x="93" y="97" textAnchor="middle" fill="#0369a1" fontSize="13" fontWeight="700">Sepeda</text>
          <rect x="272" y="64" width="94" height="32" rx="16" fill="#ffffff" stroke="#0284c7" strokeWidth="2.5" />
          <text x="319" y="85" textAnchor="middle" fill="#0369a1" fontSize="13" fontWeight="700">Bus</text>
          <rect x="444" y="122" width="94" height="32" rx="16" fill="#ffffff" stroke="#0284c7" strokeWidth="2.5" />
          <text x="491" y="143" textAnchor="middle" fill="#0369a1" fontSize="13" fontWeight="700">Perahu</text>
          {/* Foreground bank */}
          <rect y="260" width="640" height="100" fill="#86efac" />
          {/* Reeds */}
          <path d="M 32 260 L 26 218 M 44 260 L 48 224 M 594 260 L 598 220 M 608 260 L 614 226" stroke="#15803d" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'rumah_sore':
      return (
        <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
          <rect width="640" height="248" fill="#fef3c7" />
          {/* Warm afternoon window */}
          <rect x="438" y="54" width="136" height="114" rx="10" fill="#fdba74" stroke="#92400e" strokeWidth="5" />
          <circle cx="526" cy="94" r="24" fill="#fef08a" />
          <line x1="506" y1="54" x2="506" y2="168" stroke="#92400e" strokeWidth="4" />
          <line x1="438" y1="112" x2="574" y2="112" stroke="#92400e" strokeWidth="4" />
          {/* Bookshelf */}
          <rect x="48" y="64" width="128" height="134" rx="8" fill="#d97706" stroke="#78350f" strokeWidth="3" />
          <rect x="60" y="84" width="18" height="42" rx="2" fill="#3b82f6" />
          <rect x="82" y="88" width="16" height="38" rx="2" fill="#22c55e" />
          <rect x="102" y="80" width="20" height="46" rx="2" fill="#ef4444" />
          <rect x="128" y="86" width="18" height="40" rx="2" fill="#eab308" />
          <rect x="54" y="126" width="116" height="8" fill="#78350f" />
          {/* Study desk */}
          <rect x="200" y="218" width="256" height="26" rx="6" fill="#b45309" stroke="#78350f" strokeWidth="2.5" />
          <rect x="218" y="244" width="14" height="60" fill="#78350f" />
          <rect x="424" y="244" width="14" height="60" fill="#78350f" />
          {/* Open notebook on desk */}
          <rect x="278" y="200" width="92" height="22" rx="3" fill="#ffffff" stroke="#0284c7" strokeWidth="2" />
          <line x1="324" y1="200" x2="324" y2="222" stroke="#93c5fd" strokeWidth="2" />
          {/* Floor */}
          <rect y="248" width="640" height="112" fill="#fed7aa" />
        </svg>
      );
  }
}
