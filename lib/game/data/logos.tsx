import type { ReactNode } from 'react'

export type LogoFamily = 'shield' | 'wing' | 'ring' | 'geometric' | 'speed' | 'monogram' | 'emblem'

export interface LogoDef {
  id: number
  name: string
  family: LogoFamily
  render: (p: string, s: string, initial: string) => ReactNode
}

export const LOGO_FAMILIES: { id: LogoFamily; name: string }[] = [
  { id: 'shield', name: 'Shields' },
  { id: 'wing', name: 'Wings' },
  { id: 'ring', name: 'Rings' },
  { id: 'geometric', name: 'Geometric' },
  { id: 'speed', name: 'Speed' },
  { id: 'monogram', name: 'Monogram' },
  { id: 'emblem', name: 'Emblems' },
]

const FONT = 'var(--font-heading), "Barlow Condensed", Impact, sans-serif'

const Mono = ({ ch, fill, y = 68, size = 54 }: { ch: string; fill: string; y?: number; size?: number }) => (
  <text x="50" y={y} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={size} fill={fill}>
    {ch}
  </text>
)

export const LOGOS: LogoDef[] = [
  // ---- shields ----
  { id: 0, name: 'Classic shield', family: 'shield', render: (p, s) => (<><path d="M50 6 L90 18 V52 C90 74 70 88 50 95 C30 88 10 74 10 52 V18 Z" fill={p} /><path d="M50 18 L80 27 V52 C80 67 66 77 50 83 C34 77 20 67 20 52 V27 Z" fill={s} /><path d="M50 18 L80 27 V52 C80 67 66 77 50 83 Z" fill={p} opacity={0.35} /></>) },
  { id: 1, name: 'Chevron shield', family: 'shield', render: (p, s) => (<><path d="M50 6 L90 18 V52 C90 74 70 88 50 95 C30 88 10 74 10 52 V18 Z" fill={p} /><path d="M24 40 L50 58 L76 40 V54 L50 72 L24 54 Z" fill={s} /></>) },
  { id: 2, name: 'Crest', family: 'shield', render: (p, s) => (<><path d="M50 8 L88 20 V50 C88 72 70 86 50 94 C30 86 12 72 12 50 V20 Z" fill={s} /><path d="M50 8 L88 20 V50 C88 72 70 86 50 94 Z" fill={p} /><rect x="22" y="34" width="56" height="10" fill={p} /><rect x="22" y="34" width="28" height="10" fill={s} /></>) },
  { id: 3, name: 'Pointed shield', family: 'shield', render: (p, s) => (<><path d="M50 4 L92 22 L82 70 L50 96 L18 70 L8 22 Z" fill={p} /><path d="M50 18 L80 31 L73 64 L50 82 L27 64 L20 31 Z" fill={s} /><circle cx="50" cy="50" r="10" fill={p} /></>) },
  { id: 4, name: 'Banner shield', family: 'shield', render: (p, s) => (<><path d="M14 14 H86 V56 C86 76 68 88 50 94 C32 88 14 76 14 56 Z" fill={p} /><rect x="6" y="42" width="88" height="16" fill={s} /><rect x="6" y="42" width="88" height="4" fill={p} opacity={0.5} /></>) },
  { id: 5, name: 'Split shield', family: 'shield', render: (p, s) => (<><path d="M50 6 L90 18 V52 C90 74 70 88 50 95 V6 Z" fill={p} /><path d="M50 6 L10 18 V52 C10 74 30 88 50 95 V6 Z" fill={s} /><path d="M50 6 L90 18 V52 C90 74 70 88 50 95 C30 88 10 74 10 52 V18 Z" fill="none" stroke={p} strokeWidth={4} /></>) },
  { id: 6, name: 'Racing shield', family: 'shield', render: (p, s) => (<><path d="M50 6 L90 18 V52 C90 74 70 88 50 95 C30 88 10 74 10 52 V18 Z" fill={s} /><path d="M38 6 L62 6 L58 95 L42 95 Z" fill={p} /><path d="M22 16 L30 16 L26 90 L19 86 Z" fill={p} opacity={0.7} /></>) },
  { id: 7, name: 'Heraldic', family: 'shield', render: (p, s) => (<><path d="M50 6 L90 18 V52 C90 74 70 88 50 95 C30 88 10 74 10 52 V18 Z" fill={p} /><path d="M50 22 L66 32 L62 54 L50 64 L38 54 L34 32 Z" fill={s} /><path d="M50 30 L50 60" stroke={p} strokeWidth={4} /><path d="M40 42 H60" stroke={p} strokeWidth={4} /></>) },

  // ---- wings ----
  { id: 8, name: 'Spread wings', family: 'wing', render: (p, s) => (<><path d="M50 60 C40 44 22 40 4 44 C14 48 18 52 20 58 C14 60 10 62 6 66 C18 66 26 66 32 70 C26 74 24 78 22 84 C34 78 44 74 50 76 C56 74 66 78 78 84 C76 78 74 74 68 70 C74 66 82 66 94 66 C90 62 86 60 80 58 C82 52 86 48 96 44 C78 40 60 44 50 60 Z" fill={p} /><circle cx="50" cy="52" r="11" fill={s} /><circle cx="50" cy="52" r="5" fill={p} /></>) },
  { id: 9, name: 'Winged wheel', family: 'wing', render: (p, s) => (<><circle cx="50" cy="56" r="20" fill={s} /><circle cx="50" cy="56" r="13" fill="none" stroke={p} strokeWidth={5} /><path d="M30 50 C20 38 10 36 2 40 C8 42 10 46 12 52 C20 50 26 50 30 50 Z M70 50 C80 38 90 36 98 40 C92 42 90 46 88 52 C80 50 74 50 70 50 Z" fill={p} /><path d="M32 60 C22 56 12 56 4 62 C12 62 16 64 20 70 C26 66 30 64 32 60 Z M68 60 C78 56 88 56 96 62 C88 62 84 64 80 70 C74 66 70 64 68 60 Z" fill={p} opacity={0.7} /></>) },
  { id: 10, name: 'Swift', family: 'wing', render: (p, s) => (<><path d="M8 50 C30 30 60 30 92 36 C70 40 60 48 56 60 C50 54 36 50 8 50 Z" fill={p} /><path d="M20 62 C40 56 60 58 84 66 C64 66 56 72 52 82 C46 74 36 66 20 62 Z" fill={s} /></>) },
  { id: 11, name: 'Falcon', family: 'wing', render: (p, s) => (<><path d="M50 30 L96 20 L72 46 L84 48 L58 62 L60 74 L50 66 L40 74 L42 62 L16 48 L28 46 L4 20 Z" fill={p} /><path d="M50 30 L72 46 L58 62 L50 54 L42 62 L28 46 Z" fill={s} /><circle cx="50" cy="42" r="4" fill={p} /></>) },
  { id: 12, name: 'Feather V', family: 'wing', render: (p, s) => (<><path d="M6 36 L44 72 L50 62 L30 36 Z" fill={p} /><path d="M94 36 L56 72 L50 62 L70 36 Z" fill={p} /><path d="M18 30 L46 56 L50 48 L34 30 Z" fill={s} /><path d="M82 30 L54 56 L50 48 L66 30 Z" fill={s} /></>) },
  { id: 13, name: 'Half wing', family: 'wing', render: (p, s) => (<><path d="M30 70 C30 44 46 26 92 22 C78 30 72 40 70 52 C62 48 50 50 44 58 C40 50 34 50 24 56 C32 58 32 64 30 70 Z" fill={p} /><circle cx="30" cy="74" r="9" fill={s} /><circle cx="30" cy="74" r="4" fill={p} /></>) },
  { id: 14, name: 'Phoenix', family: 'wing', render: (p, s) => (<><path d="M50 84 C50 60 30 50 8 52 C22 44 36 46 46 54 C40 38 42 24 50 14 C58 24 60 38 54 54 C64 46 78 44 92 52 C70 50 50 60 50 84 Z" fill={p} /><path d="M50 84 C50 68 42 60 32 58 C44 60 50 68 50 84 Z" fill={s} /><circle cx="50" cy="46" r="5" fill={s} /></>) },
  { id: 15, name: 'Aero', family: 'wing', render: (p, s) => (<><path d="M4 56 H96 L76 44 H24 Z" fill={p} /><path d="M20 66 H80 L70 60 H30 Z" fill={s} /><path d="M44 44 L50 24 L56 44 Z" fill={p} /></>) },

  // ---- rings ----
  { id: 16, name: 'Target', family: 'ring', render: (p, s) => (<><circle cx="50" cy="50" r="44" fill={p} /><circle cx="50" cy="50" r="30" fill={s} /><circle cx="50" cy="50" r="16" fill={p} /></>) },
  { id: 17, name: 'Orbit', family: 'ring', render: (p, s) => (<><circle cx="50" cy="50" r="40" fill="none" stroke={p} strokeWidth={10} /><circle cx="50" cy="50" r="14" fill={p} /><circle cx="84" cy="36" r="9" fill={s} stroke={p} strokeWidth={4} /></>) },
  { id: 18, name: 'Piston ring', family: 'ring', render: (p, s) => (<><circle cx="50" cy="50" r="42" fill={p} /><circle cx="50" cy="50" r="32" fill={s} /><rect x="42" y="18" width="16" height="64" rx="4" fill={p} /><rect x="30" y="42" width="40" height="16" rx="4" fill={p} /></>) },
  { id: 19, name: 'Double ring', family: 'ring', render: (p, s) => (<><circle cx="36" cy="50" r="26" fill="none" stroke={p} strokeWidth={9} /><circle cx="64" cy="50" r="26" fill="none" stroke={s} strokeWidth={9} /><circle cx="64" cy="50" r="26" fill="none" stroke={p} strokeWidth={9} strokeDasharray="82 200" transform="rotate(100 64 50)" /></>) },
  { id: 20, name: 'Gear', family: 'ring', render: (p, s) => (<><g fill={p}>{Array.from({ length: 10 }).map((_, i) => (<rect key={i} x="44" y="4" width="12" height="20" rx="2" transform={`rotate(${i * 36} 50 50)`} />))}</g><circle cx="50" cy="50" r="34" fill={p} /><circle cx="50" cy="50" r="20" fill={s} /><circle cx="50" cy="50" r="8" fill={p} /></>) },
  { id: 21, name: 'Sprocket', family: 'ring', render: (p, s) => (<><circle cx="50" cy="50" r="40" fill={p} /><g fill={s}>{Array.from({ length: 6 }).map((_, i) => (<circle key={i} cx="50" cy="22" r="7" transform={`rotate(${i * 60} 50 50)`} />))}</g><circle cx="50" cy="50" r="12" fill={s} /></>) },
  { id: 22, name: 'Ring badge', family: 'ring', render: (p, s) => (<><circle cx="50" cy="50" r="44" fill={p} /><circle cx="50" cy="50" r="36" fill="none" stroke={s} strokeWidth={3} /><rect x="8" y="42" width="84" height="16" fill={s} /><rect x="8" y="42" width="84" height="16" fill="none" stroke={p} strokeWidth={2} /></>) },
  { id: 23, name: 'Horseshoe', family: 'ring', render: (p, s) => (<><path d="M20 70 A30 30 0 1 1 80 70" fill="none" stroke={p} strokeWidth={14} strokeLinecap="round" /><rect x="14" y="68" width="14" height="20" rx="4" fill={s} /><rect x="72" y="68" width="14" height="20" rx="4" fill={s} /><circle cx="50" cy="50" r="8" fill={s} /></>) },

  // ---- geometric ----
  { id: 24, name: 'Diamond', family: 'geometric', render: (p, s) => (<><polygon points="50,6 94,50 50,94 6,50" fill={p} /><polygon points="50,26 74,50 50,74 26,50" fill={s} /></>) },
  { id: 25, name: 'Hexagon', family: 'geometric', render: (p, s) => (<><polygon points="50,6 90,28 90,72 50,94 10,72 10,28" fill={p} /><polygon points="50,24 74,38 74,62 50,76 26,62 26,38" fill={s} /><polygon points="50,24 74,38 50,52 26,38" fill={p} opacity={0.5} /></>) },
  { id: 26, name: 'Triangle', family: 'geometric', render: (p, s) => (<><path d="M50 8 L94 84 H6 Z" fill={p} /><path d="M50 34 L72 72 H28 Z" fill={s} /></>) },
  { id: 27, name: 'Rounded square', family: 'geometric', render: (p, s) => (<><rect x="10" y="10" width="80" height="80" rx="20" fill={p} /><rect x="30" y="30" width="40" height="40" rx="8" fill={s} /><rect x="30" y="30" width="20" height="20" rx="4" fill={p} opacity={0.6} /></>) },
  { id: 28, name: 'Infinity', family: 'geometric', render: (p, s) => (<><path d="M30 34 C10 34 10 66 30 66 C50 66 50 34 70 34 C90 34 90 66 70 66 C50 66 50 34 30 34 Z" fill="none" stroke={p} strokeWidth={11} /><circle cx="50" cy="50" r="6" fill={s} /></>) },
  { id: 29, name: 'Cube', family: 'geometric', render: (p, s) => (<><polygon points="50,8 90,30 50,52 10,30" fill={p} /><polygon points="10,30 50,52 50,94 10,72" fill={s} /><polygon points="90,30 50,52 50,94 90,72" fill={p} opacity={0.6} /></>) },
  { id: 30, name: 'Stacked bars', family: 'geometric', render: (p, s) => (<><rect x="10" y="20" width="80" height="14" rx="3" fill={p} /><rect x="22" y="43" width="68" height="14" rx="3" fill={s} /><rect x="34" y="66" width="56" height="14" rx="3" fill={p} /></>) },
  { id: 31, name: 'Pinwheel', family: 'geometric', render: (p, s) => (<g>{[0, 90, 180, 270].map((a, i) => (<path key={a} d="M50 50 L50 8 Q78 12 78 36 Z" fill={i % 2 ? s : p} transform={`rotate(${a} 50 50)`} />))}<circle cx="50" cy="50" r="8" fill={p} /></g>) },
  { id: 32, name: 'Star', family: 'geometric', render: (p, s) => (<><polygon points="50,6 61,38 94,38 67,58 77,92 50,72 23,92 33,58 6,38 39,38" fill={p} /><polygon points="50,30 56,46 72,46 59,56 64,72 50,62 36,72 41,56 28,46 44,46" fill={s} /></>) },
  { id: 33, name: 'Arrowhead', family: 'geometric', render: (p, s) => (<><path d="M50 6 L90 90 L50 70 L10 90 Z" fill={p} /><path d="M50 32 L66 74 L50 64 L34 74 Z" fill={s} /></>) },

  // ---- speed ----
  { id: 34, name: 'Speed lines', family: 'speed', render: (p, s) => (<><rect x="20" y="30" width="74" height="12" rx="6" fill={p} /><rect x="6" y="48" width="74" height="12" rx="6" fill={s} /><rect x="28" y="66" width="66" height="12" rx="6" fill={p} /></>) },
  { id: 35, name: 'Bolt', family: 'speed', render: (p, s) => (<><path d="M58 4 L22 56 H46 L38 96 L78 40 H54 Z" fill={p} /><path d="M54 20 L36 48 H52 L48 68 L62 46 H50 Z" fill={s} /></>) },
  { id: 36, name: 'Flag', family: 'speed', render: (p, s) => (<><rect x="12" y="12" width="76" height="60" fill={s} /><g fill={p}>{[0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => ((r + c) % 2 === 0 ? <rect key={`${r}${c}`} x={12 + c * 19} y={12 + r * 15} width="19" height="15" /> : null)))}</g><rect x="8" y="8" width="6" height="86" rx="2" fill={p} /></>) },
  { id: 37, name: 'Dash', family: 'speed', render: (p, s) => (<><path d="M10 70 L40 30 H90 L60 70 Z" fill={p} /><path d="M24 58 L42 36 H62 L46 58 Z" fill={s} /></>) },
  { id: 38, name: 'Tachometer', family: 'speed', render: (p, s) => (<><path d="M10 70 A40 40 0 0 1 90 70" fill="none" stroke={p} strokeWidth={12} /><path d="M10 70 A40 40 0 0 1 36 32" fill="none" stroke={s} strokeWidth={12} /><path d="M50 70 L74 42" stroke={s} strokeWidth={6} strokeLinecap="round" /><circle cx="50" cy="70" r="8" fill={p} /></>) },
  { id: 39, name: 'Comet', family: 'speed', render: (p, s) => (<><circle cx="68" cy="50" r="20" fill={p} /><path d="M50 36 L4 30 L52 46 Z M50 50 L10 50 L52 54 Z M50 64 L8 72 L54 60 Z" fill={s} /><circle cx="68" cy="50" r="9" fill={s} /></>) },
  { id: 40, name: 'Slash', family: 'speed', render: (p, s) => (<><rect x="6" y="20" width="88" height="60" rx="12" fill={s} /><path d="M38 20 H62 L48 80 H24 Z" fill={p} /><path d="M66 20 H78 L64 80 H52 Z" fill={p} opacity={0.6} /></>) },
  { id: 41, name: 'Twin stripe', family: 'speed', render: (p, s) => (<><circle cx="50" cy="50" r="44" fill={p} /><path d="M30 6 H44 L36 94 H22 Z" fill={s} /><path d="M52 6 H66 L58 94 H44 Z" fill={s} /></>) },

  // ---- monogram ----
  { id: 42, name: 'Circle monogram', family: 'monogram', render: (p, s, c) => (<><circle cx="50" cy="50" r="44" fill={p} /><Mono ch={c} fill={s} /></>) },
  { id: 43, name: 'Square monogram', family: 'monogram', render: (p, s, c) => (<><rect x="8" y="8" width="84" height="84" rx="10" fill={p} /><Mono ch={c} fill={s} /></>) },
  { id: 44, name: 'Shield monogram', family: 'monogram', render: (p, s, c) => (<><path d="M50 6 L90 18 V52 C90 74 70 88 50 95 C30 88 10 74 10 52 V18 Z" fill={p} /><Mono ch={c} fill={s} y={70} size={48} /></>) },
  { id: 45, name: 'Outline monogram', family: 'monogram', render: (p, s, c) => (<><circle cx="50" cy="50" r="42" fill="none" stroke={p} strokeWidth={6} /><Mono ch={c} fill={p} y={70} size={58} /><circle cx="50" cy="50" r="42" fill={s} opacity={0} /></>) },
  { id: 46, name: 'Hex monogram', family: 'monogram', render: (p, s, c) => (<><polygon points="50,4 92,27 92,73 50,96 8,73 8,27" fill={s} /><polygon points="50,12 85,31 85,69 50,88 15,69 15,31" fill={p} /><Mono ch={c} fill={s} /></>) },
  { id: 47, name: 'Tilted monogram', family: 'monogram', render: (p, s, c) => (<><rect x="14" y="14" width="72" height="72" rx="8" fill={p} transform="rotate(-8 50 50)" /><Mono ch={c} fill={s} /></>) },
  { id: 48, name: 'Banner monogram', family: 'monogram', render: (p, s, c) => (<><rect x="4" y="26" width="92" height="48" rx="6" fill={p} /><path d="M4 26 L14 50 L4 74 Z M96 26 L86 50 L96 74 Z" fill={s} /><Mono ch={c} fill={s} y={66} size={44} /></>) },
  { id: 49, name: 'Split monogram', family: 'monogram', render: (p, s, c) => (<><rect x="6" y="6" width="44" height="88" fill={p} /><rect x="50" y="6" width="44" height="88" fill={s} /><Mono ch={c} fill={p} y={70} size={56} /><clipPath id="lg-split"><rect x="6" y="6" width="44" height="88" /></clipPath><g clipPath="url(#lg-split)"><Mono ch={c} fill={s} y={70} size={56} /></g></>) },

  // ---- emblems ----
  { id: 50, name: 'Mountain', family: 'emblem', render: (p, s) => (<><circle cx="50" cy="50" r="44" fill={p} /><path d="M14 72 L38 36 L50 52 L60 40 L86 72 Z" fill={s} /><circle cx="68" cy="30" r="6" fill={s} /></>) },
  { id: 51, name: 'Piston', family: 'emblem', render: (p, s) => (<><rect x="26" y="10" width="48" height="36" rx="6" fill={p} /><rect x="30" y="18" width="40" height="4" fill={s} /><rect x="30" y="26" width="40" height="4" fill={s} /><rect x="44" y="46" width="12" height="20" fill={p} /><circle cx="50" cy="78" r="14" fill={p} /><circle cx="50" cy="78" r="6" fill={s} /></>) },
  { id: 52, name: 'Handlebar', family: 'emblem', render: (p, s) => (<><path d="M8 48 C24 36 40 36 50 48 C60 36 76 36 92 48" fill="none" stroke={p} strokeWidth={10} strokeLinecap="round" /><rect x="6" y="40" width="14" height="14" rx="3" fill={s} /><rect x="80" y="40" width="14" height="14" rx="3" fill={s} /><circle cx="50" cy="66" r="12" fill={p} /><circle cx="50" cy="66" r="5" fill={s} /></>) },
  { id: 53, name: 'Spark', family: 'emblem', render: (p, s) => (<><rect x="38" y="6" width="24" height="30" rx="4" fill={p} /><rect x="42" y="14" width="16" height="4" fill={s} /><rect x="42" y="22" width="16" height="4" fill={s} /><rect x="44" y="36" width="12" height="22" fill={s} /><path d="M50 58 L66 94 H34 Z" fill={p} /><path d="M50 70 L58 88 H42 Z" fill={s} /></>) },
  { id: 54, name: 'Sunrise', family: 'emblem', render: (p, s) => (<><rect x="6" y="60" width="88" height="12" rx="4" fill={p} /><path d="M20 58 A30 30 0 0 1 80 58 Z" fill={p} /><g stroke={s} strokeWidth={5} strokeLinecap="round">{[-60, -30, 0, 30, 60].map((a) => (<line key={a} x1="50" y1="52" x2="50" y2="26" transform={`rotate(${a} 50 58)`} />))}</g><rect x="20" y="78" width="60" height="8" rx="3" fill={s} /></>) },
  { id: 55, name: 'Helmet', family: 'emblem', render: (p, s) => (<><path d="M14 56 A36 36 0 0 1 86 56 V74 H14 Z" fill={p} /><path d="M22 50 H78 V64 C78 70 72 72 66 72 H34 C28 72 22 70 22 64 Z" fill={s} /><rect x="38" y="80" width="24" height="8" rx="2" fill={s} /></>) },
  { id: 56, name: 'Gauge needle', family: 'emblem', render: (p, s) => (<><circle cx="50" cy="50" r="44" fill={p} /><circle cx="50" cy="50" r="34" fill={s} /><path d="M50 50 L28 28" stroke={p} strokeWidth={6} strokeLinecap="round" /><circle cx="50" cy="50" r="7" fill={p} /><g fill={p}>{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (<rect key={a} x="48" y="18" width="4" height="7" rx="1" transform={`rotate(${a} 50 50)`} />))}</g></>) },
  { id: 57, name: 'Tyre tread', family: 'emblem', render: (p, s) => (<><circle cx="50" cy="50" r="44" fill={p} /><circle cx="50" cy="50" r="28" fill={s} /><g fill={s}>{Array.from({ length: 12 }).map((_, i) => (<rect key={i} x="46" y="6" width="8" height="12" rx="2" transform={`rotate(${i * 30} 50 50)`} />))}</g><circle cx="50" cy="50" r="12" fill={p} /></>) },
]

export const LOGO_COLORS: { name: string; hex: string }[] = [
  { name: 'Ember', hex: '#ff6a1a' },
  { name: 'Signal red', hex: '#e0262a' },
  { name: 'Crimson', hex: '#9c1c2b' },
  { name: 'Coral', hex: '#ff6b6b' },
  { name: 'Amber', hex: '#f5a623' },
  { name: 'Gold', hex: '#d4a634' },
  { name: 'Lime', hex: '#8bc34a' },
  { name: 'Racing green', hex: '#1f6b3a' },
  { name: 'Teal', hex: '#22c8a8' },
  { name: 'Ocean', hex: '#1f78c1' },
  { name: 'Navy', hex: '#1b2a4a' },
  { name: 'Sky', hex: '#5ec4ff' },
  { name: 'Violet', hex: '#6f4fd8' },
  { name: 'Magenta', hex: '#d63384' },
  { name: 'Bronze', hex: '#8a5a2b' },
  { name: 'Graphite', hex: '#3a4451' },
  { name: 'Silver', hex: '#c9d1d9' },
  { name: 'Ivory', hex: '#f3efe6' },
  { name: 'Jet', hex: '#0f1419' },
]
