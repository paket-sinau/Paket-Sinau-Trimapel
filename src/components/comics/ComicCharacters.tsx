import type { ComicCharacterKey, ComicExpression, ComicPose } from '../../types/comic';

interface CharacterProps {
  expression?: ComicExpression;
  pose?: ComicPose;
  className?: string;
  flipX?: boolean;
  label?: string;
}

function FaceEyes({
  expression = 'senang',
  cxLeft,
  cxRight,
  cy,
}: {
  expression?: ComicExpression;
  cxLeft: number;
  cxRight: number;
  cy: number;
}) {
  if (expression === 'senang' || expression === 'bangga') {
    return (
      <g stroke="#1e293b" strokeWidth="2.4" fill="none" strokeLinecap="round">
        <path d={`M ${cxLeft - 4} ${cy + 1} Q ${cxLeft} ${cy - 4} ${cxLeft + 4} ${cy + 1}`} />
        <path d={`M ${cxRight - 4} ${cy + 1} Q ${cxRight} ${cy - 4} ${cxRight + 4} ${cy + 1}`} />
      </g>
    );
  }
  if (expression === 'kaget') {
    return (
      <g>
        <circle cx={cxLeft} cy={cy} r="4.5" fill="#fff" stroke="#1e293b" strokeWidth="2" />
        <circle cx={cxRight} cy={cy} r="4.5" fill="#fff" stroke="#1e293b" strokeWidth="2" />
        <circle cx={cxLeft} cy={cy} r="2" fill="#1e293b" />
        <circle cx={cxRight} cy={cy} r="2" fill="#1e293b" />
      </g>
    );
  }
  if (expression === 'berpikir') {
    return (
      <g>
        <circle cx={cxLeft} cy={cy - 1} r="2.8" fill="#1e293b" />
        <circle cx={cxRight} cy={cy - 1} r="2.8" fill="#1e293b" />
        <path
          d={`M ${cxLeft - 5} ${cy - 7} Q ${cxLeft} ${cy - 10} ${cxLeft + 4} ${cy - 7}`}
          stroke="#1e293b"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d={`M ${cxRight - 4} ${cy - 9} L ${cxRight + 5} ${cy - 8}`}
          stroke="#1e293b"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
      </g>
    );
  }
  // bingung
  return (
    <g>
      <circle cx={cxLeft} cy={cy} r="2.8" fill="#1e293b" />
      <circle cx={cxRight} cy={cy} r="2.8" fill="#1e293b" />
      <path
        d={`M ${cxLeft - 4} ${cy - 7} L ${cxLeft + 4} ${cy - 9}`}
        stroke="#1e293b"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d={`M ${cxRight - 4} ${cy - 9} L ${cxRight + 4} ${cy - 6}`}
        stroke="#1e293b"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </g>
  );
}

function FaceMouth({
  expression = 'senang',
  cx,
  cy,
}: {
  expression?: ComicExpression;
  cx: number;
  cy: number;
}) {
  if (expression === 'bangga') {
    return (
      <path
        d={`M ${cx - 8} ${cy} Q ${cx} ${cy + 9} ${cx + 8} ${cy} Z`}
        fill="#fb7185"
        stroke="#1e293b"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    );
  }
  if (expression === 'kaget') {
    return <ellipse cx={cx} cy={cy + 3} rx="4.5" ry="5.5" fill="#1e293b" />;
  }
  if (expression === 'bingung') {
    return (
      <path
        d={`M ${cx - 6} ${cy + 3} Q ${cx - 2} ${cy} ${cx} ${cy + 3} T ${cx + 6} ${cy + 2}`}
        fill="none"
        stroke="#1e293b"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    );
  }
  if (expression === 'berpikir') {
    return (
      <path
        d={`M ${cx - 5} ${cy + 2} Q ${cx} ${cy + 3} ${cx + 5} ${cy}`}
        fill="none"
        stroke="#1e293b"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    );
  }
  return (
    <path
      d={`M ${cx - 7} ${cy} Q ${cx} ${cy + 7} ${cx + 7} ${cy}`}
      fill="none"
      stroke="#1e293b"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  );
}

/**
 * Sasa: anak perempuan, kerudung kuning, ransel biru.
 */
export function CharacterSasa({
  expression = 'senang',
  pose = 'berdiri',
  className = 'w-28 h-36',
  flipX = false,
  label = 'Sasa',
}: CharacterProps) {
  return (
    <svg
      viewBox="0 0 120 160"
      className={className}
      role="img"
      aria-label={`${label} (${expression})`}
      style={flipX ? { transform: 'scaleX(-1)' } : undefined}
    >
      {/* Blue backpack */}
      <rect x="24" y="84" width="24" height="44" rx="10" fill="#2563eb" stroke="#1e3a8a" strokeWidth="2.5" />
      <rect x="28" y="96" width="16" height="14" rx="4" fill="#60a5fa" opacity="0.85" />
      {/* Backpack strap */}
      <path d="M 46 86 Q 52 104 48 122" stroke="#1d4ed8" strokeWidth="5" fill="none" strokeLinecap="round" />

      {/* Yellow kerudung back */}
      <path
        d="M 28 58 Q 24 18 60 16 Q 96 18 92 58 L 96 90 Q 60 106 24 90 Z"
        fill="#facc15"
        stroke="#ca8a04"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Hair/kerudung top highlight */}
      <path d="M 38 34 Q 58 22 78 32" stroke="#fef08a" strokeWidth="4" fill="none" strokeLinecap="round" />

      {/* Face */}
      <circle cx="60" cy="58" r="22" fill="#fed7aa" stroke="#9a3412" strokeWidth="2" />
      <circle cx="46" cy="63" r="3.5" fill="#fb7185" opacity="0.4" />
      <circle cx="74" cy="63" r="3.5" fill="#fb7185" opacity="0.4" />
      <FaceEyes expression={expression} cxLeft={52} cxRight={68} cy={55} />
      <FaceMouth expression={expression} cx={60} cy={65} />

      {/* Shirt / dress */}
      <path
        d="M 39 88 Q 60 98 81 88 L 88 134 Q 60 140 32 134 Z"
        fill="#38bdf8"
        stroke="#0369a1"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Skirt trim */}
      <path d="M 34 128 Q 60 134 86 128" stroke="#e0f2fe" strokeWidth="4" fill="none" />

      {/* Arms by pose */}
      {pose === 'menunjuk' ? (
        <>
          <path d="M 40 94 L 26 116" stroke="#fed7aa" strokeWidth="9" strokeLinecap="round" />
          <path d="M 80 94 L 106 82" stroke="#fed7aa" strokeWidth="9" strokeLinecap="round" />
          <circle cx="108" cy="81" r="4.5" fill="#fed7aa" stroke="#9a3412" strokeWidth="1.5" />
        </>
      ) : pose === 'memegang' ? (
        <>
          <path d="M 40 94 L 30 112" stroke="#fed7aa" strokeWidth="9" strokeLinecap="round" />
          <path d="M 80 94 L 94 106" stroke="#fed7aa" strokeWidth="9" strokeLinecap="round" />
          {/* Notebook & pencil */}
          <rect x="78" y="98" width="24" height="20" rx="3" fill="#ffffff" stroke="#0284c7" strokeWidth="2" />
          <line x1="82" y1="104" x2="98" y2="104" stroke="#93c5fd" strokeWidth="2" />
          <line x1="82" y1="109" x2="95" y2="109" stroke="#93c5fd" strokeWidth="2" />
          <line x1="82" y1="114" x2="92" y2="114" stroke="#93c5fd" strokeWidth="2" />
        </>
      ) : (
        <>
          <path d="M 40 94 L 29 118" stroke="#fed7aa" strokeWidth="9" strokeLinecap="round" />
          <path d="M 80 94 L 91 118" stroke="#fed7aa" strokeWidth="9" strokeLinecap="round" />
        </>
      )}

      {/* Legs & shoes */}
      <rect x="46" y="135" width="9" height="16" rx="4" fill="#1e3a8a" />
      <rect x="65" y="135" width="9" height="16" rx="4" fill="#1e3a8a" />
      <ellipse cx="50" cy="153" rx="8" ry="4.5" fill="#334155" />
      <ellipse cx="69" cy="153" rx="8" ry="4.5" fill="#334155" />
    </svg>
  );
}

/**
 * Dika: anak laki-laki, topi merah terbalik, kaus hijau.
 */
export function CharacterDika({
  expression = 'senang',
  pose = 'berdiri',
  className = 'w-28 h-36',
  flipX = false,
  label = 'Dika',
}: CharacterProps) {
  return (
    <svg
      viewBox="0 0 120 160"
      className={className}
      role="img"
      aria-label={`${label} (${expression})`}
      style={flipX ? { transform: 'scaleX(-1)' } : undefined}
    >
      {/* Hair back */}
      <circle cx="60" cy="54" r="24" fill="#1e293b" />
      {/* Ears */}
      <circle cx="37" cy="58" r="5" fill="#fdba74" stroke="#9a3412" strokeWidth="1.8" />
      <circle cx="83" cy="58" r="5" fill="#fdba74" stroke="#9a3412" strokeWidth="1.8" />
      {/* Face */}
      <circle cx="60" cy="58" r="22" fill="#fed7aa" stroke="#9a3412" strokeWidth="2" />
      {/* Backwards red cap */}
      <path
        d="M 35 48 Q 37 22 60 22 Q 83 22 85 48 Z"
        fill="#ef4444"
        stroke="#991b1b"
        strokeWidth="2.4"
      />
      {/* Brim pointing backwards (left) */}
      <path
        d="M 37 44 L 18 48 Q 16 53 24 53 L 40 48 Z"
        fill="#dc2626"
        stroke="#991b1b"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="60" cy="24" r="3" fill="#fef2f2" />
      <path d="M 52 44 Q 60 40 68 44" stroke="#1e293b" strokeWidth="2" fill="none" strokeLinecap="round" />

      <circle cx="46" cy="63" r="3.2" fill="#fb7185" opacity="0.35" />
      <circle cx="74" cy="63" r="3.2" fill="#fb7185" opacity="0.35" />
      <FaceEyes expression={expression} cxLeft={52} cxRight={68} cy={56} />
      <FaceMouth expression={expression} cx={60} cy={66} />

      {/* Green t-shirt */}
      <path
        d="M 36 86 Q 60 92 84 86 L 86 126 L 34 126 Z"
        fill="#22c55e"
        stroke="#15803d"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path d="M 48 88 Q 60 95 72 88" stroke="#bbf7d0" strokeWidth="3" fill="none" />

      {/* Shorts */}
      <rect x="37" y="124" width="46" height="17" rx="4" fill="#334155" stroke="#0f172a" strokeWidth="2" />
      <line x1="60" y1="128" x2="60" y2="141" stroke="#64748b" strokeWidth="2" />

      {/* Arms by pose */}
      {pose === 'menunjuk' ? (
        <>
          <path d="M 36 92 L 22 114" stroke="#fed7aa" strokeWidth="9" strokeLinecap="round" />
          <path d="M 84 92 L 108 78" stroke="#fed7aa" strokeWidth="9" strokeLinecap="round" />
          <circle cx="110" cy="77" r="4.5" fill="#fed7aa" stroke="#9a3412" strokeWidth="1.5" />
        </>
      ) : pose === 'memegang' ? (
        <>
          <path d="M 36 92 L 25 110" stroke="#fed7aa" strokeWidth="9" strokeLinecap="round" />
          <path d="M 84 92 L 96 106" stroke="#fed7aa" strokeWidth="9" strokeLinecap="round" />
          <circle cx="101" cy="106" r="8" fill="#fef08a" stroke="#ca8a04" strokeWidth="2" />
        </>
      ) : (
        <>
          <path d="M 36 92 L 26 116" stroke="#fed7aa" strokeWidth="9" strokeLinecap="round" />
          <path d="M 84 92 L 94 116" stroke="#fed7aa" strokeWidth="9" strokeLinecap="round" />
        </>
      )}

      {/* Legs & sneakers */}
      <rect x="44" y="140" width="9" height="13" rx="3" fill="#fed7aa" />
      <rect x="67" y="140" width="9" height="13" rx="3" fill="#fed7aa" />
      <ellipse cx="48" cy="154" rx="8.5" ry="4.5" fill="#dc2626" />
      <ellipse cx="71" cy="154" rx="8.5" ry="4.5" fill="#dc2626" />
    </svg>
  );
}

/**
 * Kiko: kucing oranye kecil yang selalu ikut dan bereaksi lucu tanpa bicara.
 */
export function CharacterKiko({
  expression = 'senang',
  className = 'w-20 h-20',
  flipX = false,
  label = 'Kiko',
}: CharacterProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      role="img"
      aria-label={`${label} (${expression})`}
      style={flipX ? { transform: 'scaleX(-1)' } : undefined}
    >
      {/* Curled tail */}
      <path
        d="M 74 72 Q 94 64 88 46 Q 85 40 80 45"
        fill="none"
        stroke="#ea580c"
        strokeWidth="8"
        strokeLinecap="round"
      />
      {/* Body */}
      <ellipse cx="52" cy="70" rx="22" ry="18" fill="#fb923c" stroke="#c2410c" strokeWidth="2.4" />
      <ellipse cx="52" cy="74" rx="12" ry="10" fill="#ffedd5" />
      {/* Ears */}
      <polygon points="34,42 36,20 50,36" fill="#fb923c" stroke="#c2410c" strokeWidth="2.2" strokeLinejoin="round" />
      <polygon points="54,36 68,20 70,42" fill="#fb923c" stroke="#c2410c" strokeWidth="2.2" strokeLinejoin="round" />
      <polygon points="38,38 39,26 47,35" fill="#fdba74" />
      <polygon points="57,35 65,26 66,38" fill="#fdba74" />
      {/* Head */}
      <circle cx="52" cy="48" r="20" fill="#fb923c" stroke="#c2410c" strokeWidth="2.4" />
      {/* Forehead stripes */}
      <path d="M 46 31 L 47 37 M 52 29 L 52 36 M 58 31 L 57 37" stroke="#c2410c" strokeWidth="2.2" strokeLinecap="round" />
      {/* Eyes */}
      {expression === 'kaget' ? (
        <>
          <circle cx="44" cy="47" r="4.5" fill="#fff" stroke="#1e293b" strokeWidth="1.8" />
          <circle cx="60" cy="47" r="4.5" fill="#fff" stroke="#1e293b" strokeWidth="1.8" />
          <circle cx="44" cy="47" r="2" fill="#1e293b" />
          <circle cx="60" cy="47" r="2" fill="#1e293b" />
        </>
      ) : expression === 'senang' || expression === 'bangga' ? (
        <g stroke="#1e293b" strokeWidth="2.2" fill="none" strokeLinecap="round">
          <path d="M 40 48 Q 44 43 48 48" />
          <path d="M 56 48 Q 60 43 64 48" />
        </g>
      ) : (
        <>
          <circle cx="44" cy="47" r="2.8" fill="#1e293b" />
          <circle cx="60" cy="47" r="2.8" fill="#1e293b" />
        </>
      )}
      {/* Cute nose & mouth */}
      <polygon points="50,53 54,53 52,56" fill="#be123c" />
      <path d="M 48 58 Q 52 61 56 58" fill="none" stroke="#1e293b" strokeWidth="1.8" strokeLinecap="round" />
      {/* Whiskers */}
      <path d="M 32 52 L 42 54 M 31 56 L 42 56 M 72 52 L 62 54 M 73 56 L 62 56" stroke="#7c2d12" strokeWidth="1.5" strokeLinecap="round" />
      {/* Paws */}
      <ellipse cx="42" cy="86" rx="7" ry="4.5" fill="#ffedd5" stroke="#c2410c" strokeWidth="2" />
      <ellipse cx="62" cy="86" rx="7" ry="4.5" fill="#ffedd5" stroke="#c2410c" strokeWidth="2" />
    </svg>
  );
}

/**
 * Figuran reusable: pedagang pasar.
 */
export function CharacterPedagang({
  expression = 'senang',
  pose = 'menunjuk',
  className = 'w-28 h-36',
  flipX = false,
  label = 'Pedagang',
}: CharacterProps) {
  return (
    <svg
      viewBox="0 0 120 160"
      className={className}
      role="img"
      aria-label={`${label} (${expression})`}
      style={flipX ? { transform: 'scaleX(-1)' } : undefined}
    >
      {/* Straw/vendor cap */}
      <ellipse cx="60" cy="36" rx="30" ry="7" fill="#d97706" stroke="#92400e" strokeWidth="2" />
      <path d="M 42 35 Q 60 14 78 35 Z" fill="#f59e0b" stroke="#92400e" strokeWidth="2" />
      {/* Face */}
      <circle cx="60" cy="56" r="21" fill="#fed7aa" stroke="#9a3412" strokeWidth="2" />
      <FaceEyes expression={expression} cxLeft={52} cxRight={68} cy={54} />
      <FaceMouth expression={expression} cx={60} cy={63} />
      {/* Shirt + apron */}
      <path d="M 34 86 Q 60 92 86 86 L 90 144 L 30 144 Z" fill="#7c3aed" stroke="#4c1d95" strokeWidth="2.4" />
      <rect x="42" y="96" width="36" height="46" rx="4" fill="#fef3c7" stroke="#b45309" strokeWidth="2" />
      {/* Arms */}
      {pose === 'menunjuk' ? (
        <>
          <path d="M 34 94 L 20 116" stroke="#fed7aa" strokeWidth="9" strokeLinecap="round" />
          <path d="M 86 94 L 106 86" stroke="#fed7aa" strokeWidth="9" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M 34 94 L 24 118" stroke="#fed7aa" strokeWidth="9" strokeLinecap="round" />
          <path d="M 86 94 L 96 118" stroke="#fed7aa" strokeWidth="9" strokeLinecap="round" />
        </>
      )}
      <ellipse cx="48" cy="150" rx="9" ry="5" fill="#1e293b" />
      <ellipse cx="72" cy="150" rx="9" ry="5" fill="#1e293b" />
    </svg>
  );
}

/**
 * Figuran reusable: dokter pos kesehatan dengan stetoskop.
 */
export function CharacterDokter({
  expression = 'senang',
  pose = 'memegang',
  className = 'w-28 h-36',
  flipX = false,
  label = 'Bu Dokter',
}: CharacterProps) {
  return (
    <svg
      viewBox="0 0 120 160"
      className={className}
      role="img"
      aria-label={`${label} (${expression})`}
      style={flipX ? { transform: 'scaleX(-1)' } : undefined}
    >
      {/* Headscarf / hair teal */}
      <path
        d="M 29 56 Q 28 18 60 16 Q 92 18 91 56 L 94 86 Q 60 100 26 86 Z"
        fill="#0d9488"
        stroke="#115e59"
        strokeWidth="2.4"
      />
      {/* Face */}
      <circle cx="60" cy="56" r="21" fill="#fed7aa" stroke="#9a3412" strokeWidth="2" />
      <FaceEyes expression={expression} cxLeft={52} cxRight={68} cy={53} />
      <FaceMouth expression={expression} cx={60} cy={63} />
      {/* White doctor coat */}
      <path d="M 32 86 Q 60 94 88 86 L 92 146 L 28 146 Z" fill="#ffffff" stroke="#64748b" strokeWidth="2.4" />
      {/* Inner teal top */}
      <polygon points="52,88 68,88 64,122 56,122" fill="#99f6e4" />
      {/* Stethoscope */}
      <path d="M 46 84 Q 44 114 60 116 Q 76 114 74 84" fill="none" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="60" y1="116" x2="60" y2="127" stroke="#334155" strokeWidth="3.5" />
      <circle cx="60" cy="130" r="6" fill="#94a3b8" stroke="#1e293b" strokeWidth="2" />
      {/* Arms */}
      {pose === 'menunjuk' ? (
        <>
          <path d="M 34 96 L 20 116" stroke="#fed7aa" strokeWidth="9" strokeLinecap="round" />
          <path d="M 86 96 L 104 86" stroke="#fed7aa" strokeWidth="9" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M 34 96 L 26 118" stroke="#fed7aa" strokeWidth="9" strokeLinecap="round" />
          <path d="M 86 96 L 78 122" stroke="#fed7aa" strokeWidth="9" strokeLinecap="round" />
        </>
      )}
      <ellipse cx="48" cy="151" rx="9" ry="5" fill="#334155" />
      <ellipse cx="72" cy="151" rx="9" ry="5" fill="#334155" />
    </svg>
  );
}

export function ComicCharacterAvatar({
  character,
  expression = 'senang',
  pose = 'berdiri',
  className,
  flipX,
}: CharacterProps & { character: ComicCharacterKey }) {
  switch (character) {
    case 'sasa':
      return <CharacterSasa expression={expression} pose={pose} className={className} flipX={flipX} />;
    case 'dika':
      return <CharacterDika expression={expression} pose={pose} className={className} flipX={flipX} />;
    case 'kiko':
      return <CharacterKiko expression={expression} pose={pose} className={className} flipX={flipX} />;
    case 'pedagang':
      return <CharacterPedagang expression={expression} pose={pose} className={className} flipX={flipX} />;
    case 'dokter':
      return <CharacterDokter expression={expression} pose={pose} className={className} flipX={flipX} />;
  }
}

export function getCharacterDisplayName(character: ComicCharacterKey): string {
  switch (character) {
    case 'sasa':
      return 'Sasa';
    case 'dika':
      return 'Dika';
    case 'kiko':
      return 'Kiko';
    case 'pedagang':
      return 'Pedagang';
    case 'dokter':
      return 'Bu Dokter';
  }
}
