// ChuneChehre (चुने चेहरे / ચૂંટેલા ચહેરા)
// Self-hosted SVG Icon Registry & Non-Partisan Civic Brand Mark
// Zero external dependencies or icon CDNs.

export const BRAND_LOGO_SVG = `<svg class="brand-mark" width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true">
  <rect x="2" y="2" width="32" height="32" rx="10" fill="var(--primary-container, var(--accent-soft))" stroke="var(--outline-variant, var(--border-subtle))" stroke-width="1"/>
  <rect x="11" y="5.5" width="14" height="3" rx="1.5" fill="var(--seal, var(--seal-accent))"/>
  <path d="M9 26.5H27" stroke="var(--on-primary-container, var(--accent))" stroke-width="1.8" stroke-linecap="round"/>
  <path d="M12 23.5V16.2M18 23.5V14.5M24 23.5V16.2" stroke="var(--on-primary-container, var(--accent))" stroke-width="1.9" stroke-linecap="round"/>
  <path d="M9.5 15.2L18 10.6L26.5 15.2" stroke="var(--on-primary-container, var(--accent))" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="18" cy="13.5" r="1.4" fill="var(--seal, var(--seal-accent))"/>
</svg>`;

export const GUJARAT_OUTLINE_SVG = `<svg class="hero-map-bg" viewBox="0 0 400 340" fill="none" aria-hidden="true">
  <path d="M26 116 L68 82 L144 79 L169 96 L216 44 L276 41 L314 76 L346 128 L364 176 L332 222 L314 266 L316 308 L293 314 L283 278 L272 216 L246 196 L226 216 L218 256 L186 289 L126 274 L74 226 L66 186 L116 173 L149 152 L113 139 L56 146 Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" fill="currentColor" fill-opacity="0.03"/>
  <path d="M169 96 L149 152 M246 196 L262 126" stroke="currentColor" stroke-width="0.9" stroke-dasharray="4 4" stroke-opacity="0.45"/>
</svg>`;

const ICON_PATHS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/><path d="M9.5 21v-6h5v6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  map: '<path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20Z"/><path d="M9 4v13.5M15 6.5V20"/>',
  mapPin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  building: '<path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4M9 9v.01M9 12v.01M9 15v.01M9 18v.01"/>',
  mailbox: '<path d="M4 6h16v12H4z"/><path d="m4 7 8 6 8-6"/>',
  compass: '<circle cx="12" cy="12" r="9"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  fileText: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/>',
  scales: '<path d="M12 3v18M5 7h14M5 7l-2.5 6a3 3 0 0 0 5 0L5 7Zm14 0-2.5 6a3 3 0 0 0 5 0L19 7ZM8 21h8"/>',
  shieldCheck: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
  alertCircle: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
  xMark: '<path d="M18 6 6 18M6 6l12 12"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  arrowRight: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  arrowLeft: '<path d="M19 12H5m6-6-6 6 6 6"/>',
  chevronRight: '<path d="m9 6 6 6-6 6"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  download: '<path d="M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
  externalLink: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  gavel: '<path d="m14 13-7.5 7.5c-.83.83-2.17.83-3 0a2.12 2.12 0 0 1 0-3L11 10M16 16l6-6M8 8l6-6M9 7l8 8M21 11l-8-8"/>',
  award: '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',
  landmark: '<path d="M3 22h18M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 2 3 7h18l-9-5Z"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16.5l9 5 9-5"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  moreHorizontal: '<circle cx="5.5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18.5" cy="12" r="1.4"/>',
  users: '<path d="M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20"/><circle cx="10" cy="8" r="3.5"/><path d="M20 20v-1.5a3.5 3.5 0 0 0-2.5-3.35M15.5 4.7a3.5 3.5 0 0 1 0 6.6"/>',
  sprout: '<path d="M7 20h10M10 20c5.5-2.5.8-6.4 3-10M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8ZM14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2Z"/>',
  barChart: '<path d="M3 3v18h18M9 17V9M14 17V5M19 17v-4"/>',
  flag: '<path d="M5 3v18M5 4h11l-2 4 2 4H5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  compare: '<path d="M7 16V4m0 0-3 3m3-3 3 3M17 8v12m0 0-3-3m3 3 3-3"/>'
};

export function getSvgIcon(name, size = 16, cls = 'ui-icon') {
  const body = ICON_PATHS[name] || ICON_PATHS.info;
  return `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

export function getClientIconScript() {
  return `const SVG_PATHS = ${JSON.stringify(ICON_PATHS)};
    function svgIcon(name, size) {
      const s = size || 16;
      const p = SVG_PATHS[name] || SVG_PATHS.info;
      return '<svg class="ui-icon" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
    }
    function renderMonogramAvatar(person, sizePx) {
      const name = (person && (person.canonical_name_en || person.canonical_name_gu || person.name_en)) || 'Rep';
      const parts = String(name).trim().split(/\\s+/).filter(Boolean);
      const initials = parts.length >= 2
        ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
        : name.slice(0, 2).toUpperCase();
      const cls = sizePx && sizePx <= 48 ? 'rep-avatar rep-avatar-sm' : 'rep-avatar';
      return '<div class="' + cls + '" aria-hidden="true"><span>' + initials + '</span></div>';
    }`;
}
