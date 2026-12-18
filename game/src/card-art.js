// Card art: every suit is a distinct silhouette (cup, diamond dumpling,
// oval lantern, beaded abacus) so cards read by shape at thumbnail size,
// never by colour or text alone. All inline SVG, drawn for this game.

import { SUITS } from "./cards.js";

export function suitIcon(suitId, size = 44) {
  const s = SUITS[suitId];
  const c = s.colour, d = s.deep;
  const shapes = {
    cup: `<path d="M10 22 h44 l-5 20 a6 6 0 0 1 -6 5 H21 a6 6 0 0 1 -6 -5 Z" fill="${c}"/>
      <path d="M54 26 q12 2 9 10 q-3 8 -12 6" fill="none" stroke="${d}" stroke-width="5"/>
      <ellipse cx="32" cy="22" rx="22" ry="5" fill="${d}"/>
      <path d="M24 14 q3 -5 0 -9 M36 14 q3 -5 0 -9" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <rect x="14" y="52" width="36" height="5" rx="2.5" fill="${d}"/>`,
    diamond: `<path d="M32 6 L56 32 L32 58 L8 32 Z" fill="${c}"/>
      <path d="M32 16 L46 32 L32 48 L18 32 Z" fill="${s.paper}"/>
      <circle cx="32" cy="32" r="7" fill="${d}"/>
      <path d="M14 32 h8 M42 32 h8 M32 14 v8 M32 42 v8" stroke="${d}" stroke-width="3.5" stroke-linecap="round"/>`,
    lantern: `<rect x="24" y="4" width="16" height="6" rx="2" fill="${d}"/>
      <ellipse cx="32" cy="30" rx="21" ry="21" fill="${c}"/>
      <path d="M32 9 v42 M18 14 q-6 16 0 32 M46 14 q6 16 0 32" stroke="${d}" stroke-width="3" fill="none" opacity=".65"/>
      <circle cx="32" cy="30" r="7" fill="#ffd98a"/>
      <rect x="24" y="50" width="16" height="6" rx="2" fill="${d}"/>
      <path d="M32 56 v7 M27 56 l-2 6 M37 56 l2 6" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`,
    abacus: `<rect x="8" y="10" width="48" height="44" rx="5" fill="${c}"/>
      <rect x="13" y="15" width="38" height="34" rx="3" fill="${s.paper}"/>
      <rect x="13" y="28" width="38" height="4" fill="${d}"/>
      ${[19, 32, 45].map((x) => `<line x1="${x}" y1="15" x2="${x}" y2="49" stroke="${d}" stroke-width="2.5"/>`).join("")}
      <ellipse cx="19" cy="22" rx="5" ry="4" fill="${c}"/><ellipse cx="32" cy="22" rx="5" ry="4" fill="${d}"/>
      <ellipse cx="45" cy="38" rx="5" ry="4" fill="${c}"/><ellipse cx="19" cy="42" rx="5" ry="4" fill="${d}"/>
      <ellipse cx="32" cy="38" rx="5" ry="4" fill="${c}"/>`,
  };
  return `<svg class="suit-icon" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">${shapes[s.shape]}</svg>`;
}

export function intentIcon(kind, size = 30) {
  const paths = {
    sword: `<path d="M14 50 L44 12 l6 -6 -2 10 L20 52 Z" fill="#b9c9d6" stroke="#5b7183" stroke-width="2.5"/><path d="M12 44 l8 8 M10 56 l6 -6" stroke="#f2b04a" stroke-width="5" stroke-linecap="round"/>`,
    shield: `<path d="M32 5 L52 12 v16 q0 20 -20 30 Q12 48 12 28 V12 Z" fill="#7fb6d9"/><path d="M32 12 L45 17 v11 q0 14 -13 22 Q19 42 19 28 V17 Z" fill="#4a7fa5"/>`,
    cup: `<path d="M12 24 h40 l-4 18 a6 6 0 0 1 -6 5 H22 a6 6 0 0 1 -6 -5 Z" fill="#7fd1bd"/><ellipse cx="32" cy="24" rx="20" ry="5" fill="#2f8a73"/><path d="M25 16 q3 -5 0 -9 M38 16 q3 -5 0 -9" stroke="#bfe9dc" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    flame: `<path d="M32 4 q14 16 14 30 a14 14 0 1 1 -28 0 q0 -8 6 -14 q1 6 5 8 q-2 -12 3 -24Z" fill="#e2603a"/><path d="M32 30 q7 7 7 13 a7 7 0 1 1 -14 0 q0 -6 7 -13Z" fill="#f6c453"/>`,
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">${paths[kind] ?? paths.sword}</svg>`;
}

// The two duelists, drawn as simple warm portraits for the table corners.
export function portrait(who, size = 84) {
  if (who === "rival") {
    return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="48" fill="#3d2c22"/>
      <path d="M14 96 q6 -26 36 -26 t36 26Z" fill="#5b3a4a"/>
      <path d="M38 74 l12 12 12 -12 -4 -8 H42Z" fill="#e8dcc4"/>
      <circle cx="50" cy="44" r="24" fill="#e8b48c"/>
      <path d="M26 40 a24 24 0 0 1 48 0 l0 -6 a24 18 0 0 0 -48 0Z" fill="#4a4a4a"/>
      <circle cx="50" cy="22" r="7" fill="#4a4a4a"/>
      <path d="M34 44 q5 -3 10 0 M56 44 q5 -3 10 0" stroke="#333" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="39" cy="50" r="3" fill="#26221f"/><circle cx="61" cy="50" r="3" fill="#26221f"/>
      <path d="M36 62 q14 10 28 0 q-3 10 -14 10 t-14 -10Z" fill="#e6e2da"/>
      <path d="M42 58 q8 4 16 0" stroke="#a86a4a" stroke-width="3" fill="none" stroke-linecap="round"/>
    </svg>`;
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="48" fill="#173f39"/>
    <path d="M14 96 q6 -26 36 -26 t36 26Z" fill="#1f8a7a"/>
    <path d="M40 72 l10 12 10 -12 -3 -7 H43Z" fill="#f6ecd7"/>
    <circle cx="50" cy="44" r="24" fill="#f0c49c"/>
    <path d="M25 46 a25 25 0 0 1 50 0 q2 -22 -12 -28 q-20 -8 -32 6 q-8 9 -6 22Z" fill="#2b211c"/>
    <circle cx="70" cy="24" r="8" fill="#2b211c"/><circle cx="70" cy="24" r="3.5" fill="#c93b32"/>
    <circle cx="40" cy="49" r="3" fill="#26221f"/><circle cx="60" cy="49" r="3" fill="#26221f"/>
    <path d="M33 43 q6 -3 11 -1 M56 42 q6 -2 11 1" stroke="#2b211c" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="34" cy="57" r="4.5" fill="#e89a7a" opacity=".7"/><circle cx="66" cy="57" r="4.5" fill="#e89a7a" opacity=".7"/>
    <path d="M42 60 q8 6 16 0" stroke="#b45a41" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  </svg>`;
}

// Face-down card back: shikumen arch over a lantern, in the rival's plum.
export function cardBack() {
  return `<svg viewBox="0 0 100 140" aria-hidden="true">
    <rect width="100" height="140" rx="10" fill="#4a2c3d"/>
    <rect x="6" y="6" width="88" height="128" rx="8" fill="none" stroke="#d9a441" stroke-width="2.5"/>
    <path d="M22 118 V58 q0 -26 28 -26 t28 26 v60" fill="none" stroke="#e8dcc4" stroke-width="4"/>
    <path d="M14 44 L50 22 L86 44" fill="none" stroke="#e8dcc4" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="50" cy="76" rx="14" ry="17" fill="#c93b32"/>
    <path d="M50 59 v34 M40 64 q-4 12 0 24 M60 64 q4 12 0 24" stroke="#8c241e" stroke-width="2.5" fill="none"/>
    <circle cx="50" cy="76" r="4.5" fill="#ffd98a"/>
    <text x="50" y="130" text-anchor="middle" font-size="11" fill="#d9a441" font-family="serif">弄堂</text>
  </svg>`;
}
