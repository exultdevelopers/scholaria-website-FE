/**
 * Inline SVG artwork used by templates in src/components.
 * Shapes only (no <svg> wrapper); each component supplies its own viewBox.
 */

/** Pillar card windows. viewBox 0 0 160 120. */
export const PILLAR_ART = {
  education:
    '<ellipse cx="80" cy="104" rx="58" ry="8" fill="#fff" opacity=".5"/><path d="M80 42C62 32 40 32 22 38v56c18-6 40-6 58 4z" fill="#fff"/><path d="M80 42c18-10 40-10 58-4v56c-18-6-40-6-58 4z" fill="#EEF5FF"/><path d="M80 42v56" stroke="#1E4FB8" stroke-width="3"/><path d="M32 52c12-4 26-4 38 0M32 62c12-4 26-4 38 0M32 72c12-4 26-4 38 0M90 52c12-4 26-4 38 0M90 62c12-4 26-4 38 0" stroke="#9CC6F5" stroke-width="3" stroke-linecap="round"/><path d="M104 14l18-6 5 16-18 6z" fill="#fff"/><path d="M84 6l10-2 2 10-10 2z" fill="#fff" opacity=".7"/><path d="M136 22l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#FFE27A"/>',
  creation:
    '<ellipse cx="80" cy="104" rx="58" ry="8" fill="#fff" opacity=".5"/><circle cx="50" cy="80" r="22" fill="#FF5E8A"/><circle cx="80" cy="92" r="12" fill="#FFC23D"/><circle cx="34" cy="54" r="9" fill="#4FB3FF"/><circle cx="96" cy="70" r="6" fill="#3DBE7A"/><path d="M72 70L124 18" stroke="#7A4B2A" stroke-width="10" stroke-linecap="round"/><path d="M76 66l-6-6" stroke="#C9CED8" stroke-width="12"/><path d="M66 62c-8 0-16 8-16 20 10 0 18-6 20-14z" fill="#FF5E57"/><path d="M130 40l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#fff"/>',
  exploration:
    '<ellipse cx="80" cy="104" rx="58" ry="8" fill="#fff" opacity=".5"/><circle cx="120" cy="32" r="14" fill="#FFC23D"/><ellipse cx="120" cy="32" rx="25" ry="6" fill="none" stroke="#fff" stroke-width="3" transform="rotate(-20 120 32)"/><path d="M62 70l-16 32M62 70l2 34M62 70l18 30" stroke="#fff" stroke-width="4" stroke-linecap="round"/><rect x="34" y="54" width="62" height="20" rx="7" fill="#fff" transform="rotate(-28 65 64)"/><rect x="88" y="38" width="16" height="24" rx="5" fill="#FF5E57" transform="rotate(-28 96 50)"/><circle cx="30" cy="24" r="2.5" fill="#fff"/><circle cx="52" cy="14" r="2" fill="#fff"/><circle cx="146" cy="66" r="2.5" fill="#fff"/>',
};

/** Learning-loop step icons. viewBox 0 0 150 130. */
export const LOOP_ICONS = {
  wonder:
    '<circle cx="75" cy="50" r="40" fill="#FF5E57"/><ellipse cx="60" cy="34" rx="12" ry="8" fill="#fff" opacity=".35"/><text x="75" y="66" text-anchor="middle" font-family="Unbounded" font-weight="700" font-size="44" fill="#fff">?</text><path d="M75 90c-6 10 6 18 0 34" stroke="#0E1A3A" stroke-opacity=".5" stroke-width="2" fill="none"/>',
  explore:
    '<circle cx="64" cy="56" r="32" fill="#fff" fill-opacity=".55" stroke="#3A73C9" stroke-width="10"/><path d="M88 80l30 30" stroke="#3A73C9" stroke-width="14" stroke-linecap="round"/><path d="M64 40l4.5 11.5L80 56l-11.5 4.5L64 72l-4.5-11.5L48 56l11.5-4.5z" fill="#FFC23D"/>',
  make: '<rect x="30" y="84" width="90" height="30" rx="8" fill="#4FB3FF"/><rect x="42" y="52" width="52" height="30" rx="8" fill="#FF6A3D"/><rect x="64" y="20" width="40" height="30" rx="8" fill="#3DBE7A" transform="rotate(8 84 35)"/><rect x="30" y="84" width="90" height="8" rx="4" fill="#fff" opacity=".3"/>',
  share:
    '<path d="M14 24h78a12 12 0 0 1 12 12v30a12 12 0 0 1-12 12H44l-18 16v-16H14A12 12 0 0 1 2 66V36a12 12 0 0 1 12-12z" fill="#7B5CFF"/><path d="M60 58h76a12 12 0 0 1 12 12v26a12 12 0 0 1-12 12h-8v14l-16-14H60a12 12 0 0 1-12-12V70a12 12 0 0 1 12-12z" fill="#FFE27A"/><circle cx="82" cy="84" r="4" fill="#0E1A3A"/><circle cx="98" cy="84" r="4" fill="#0E1A3A"/><circle cx="114" cy="84" r="4" fill="#0E1A3A"/>',
};

/** The hand-drawn question mark in the "Curious?" headline. Animated by hero.css. */
export const QUESTION_MARK =
  '<svg viewBox="0 0 50 74" aria-hidden="true"><path class="hook" pathLength="100" d="M9 22C9 11.5 16.5 5 25.5 5S42 11 42 20c0 9.5-7 12.5-12 16.5-3.8 3-5 6-5 10.5v3.5"/><circle class="dot" cx="25" cy="66" r="6.2"/></svg>';

/** Icons used in toast notifications. */
export const TOAST_ICONS = {
  spark: '<svg aria-hidden="true"><use href="#spl"/></svg>',
  badge:
    '<svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="17" fill="#9211A7"/><path d="M18 8l3 6.5 7 .8-5.2 4.8 1.5 7-6.3-3.6-6.3 3.6 1.5-7L8 15.3l7-.8z" fill="#8FD35A"/></svg>',
};
