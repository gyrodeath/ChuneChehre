// ChuneChehre (चुने चेहरे / ચૂંટેલા ચહેરા)
// Phase 2 Design System: Self-hosted fonts, CSS variables (Light/Dark),
// 8-pt spacing, 14/16/20/28/40 type scale, single neutral Teal accent,
// calm color-blind-safe legal status tokens, 44px touch targets, and reduced motion.

export function renderStyles() {
  return `
    /* 1. Self-hosted subset fonts (Zero external CDN calls) */
    @font-face {
      font-family: 'Inter';
      font-style: normal;
      font-display: swap;
      font-weight: 400;
      src: url('/assets/fonts/inter-latin-400-normal.woff2') format('woff2');
      unicode-range: U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;
    }
    @font-face {
      font-family: 'Inter';
      font-style: normal;
      font-display: swap;
      font-weight: 600;
      src: url('/assets/fonts/inter-latin-600-normal.woff2') format('woff2');
      unicode-range: U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;
    }
    @font-face {
      font-family: 'Inter';
      font-style: normal;
      font-display: swap;
      font-weight: 700;
      src: url('/assets/fonts/inter-latin-700-normal.woff2') format('woff2');
      unicode-range: U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;
    }
    @font-face {
      font-family: 'Noto Sans Gujarati';
      font-style: normal;
      font-display: swap;
      font-weight: 400;
      src: url('/assets/fonts/noto-sans-gujarati-gujarati-400-normal.woff2') format('woff2');
      unicode-range: U+0951-0952,U+0964-0965,U+0A80-0AFF,U+200C-200D,U+20B9,U+25CC,U+A830-A839;
    }
    @font-face {
      font-family: 'Noto Sans Gujarati';
      font-style: normal;
      font-display: swap;
      font-weight: 600;
      src: url('/assets/fonts/noto-sans-gujarati-gujarati-600-normal.woff2') format('woff2');
      unicode-range: U+0951-0952,U+0964-0965,U+0A80-0AFF,U+200C-200D,U+20B9,U+25CC,U+A830-A839;
    }
    @font-face {
      font-family: 'Noto Sans Gujarati';
      font-style: normal;
      font-display: swap;
      font-weight: 700;
      src: url('/assets/fonts/noto-sans-gujarati-gujarati-700-normal.woff2') format('woff2');
      unicode-range: U+0951-0952,U+0964-0965,U+0A80-0AFF,U+200C-200D,U+20B9,U+25CC,U+A830-A839;
    }
    @font-face {
      font-family: 'Noto Sans Devanagari';
      font-style: normal;
      font-display: swap;
      font-weight: 400;
      src: url('/assets/fonts/noto-sans-devanagari-devanagari-400-normal.woff2') format('woff2');
      unicode-range: U+0900-097F,U+1CD0-1CF9,U+200C-200D,U+20A8,U+20B9,U+20F0,U+25CC,U+A830-A839,U+A8E0-A8FF,U+11B00-11B09;
    }
    @font-face {
      font-family: 'Noto Sans Devanagari';
      font-style: normal;
      font-display: swap;
      font-weight: 600;
      src: url('/assets/fonts/noto-sans-devanagari-devanagari-600-normal.woff2') format('woff2');
      unicode-range: U+0900-097F,U+1CD0-1CF9,U+200C-200D,U+20A8,U+20B9,U+20F0,U+25CC,U+A830-A839,U+A8E0-A8FF,U+11B00-11B09;
    }
    @font-face {
      font-family: 'Noto Sans Devanagari';
      font-style: normal;
      font-display: swap;
      font-weight: 700;
      src: url('/assets/fonts/noto-sans-devanagari-devanagari-700-normal.woff2') format('woff2');
      unicode-range: U+0900-097F,U+1CD0-1CF9,U+200C-200D,U+20A8,U+20B9,U+20F0,U+25CC,U+A830-A839,U+A8E0-A8FF,U+11B00-11B09;
    }

    /* 2. Design Tokens */
    :root {
      color-scheme: light dark;
      --bg-canvas: #F8FAFC;
      --bg-surface: #FFFFFF;
      --bg-subtle: #F1F5F9;
      --bg-header: rgba(255, 255, 255, 0.94);
      --bg-footer: #0F172A;
      --text-primary: #0F172A;
      --text-secondary: #334155;
      --text-muted: #475569;
      --border-subtle: #E2E8F0;
      --border-strong: #CBD5E1;

      /* Single Neutral Civic Accent: Deep Teal */
      --accent: #0F766E;
      --accent-hover: #115E59;
      --accent-on: #FFFFFF;
      --accent-soft: #F0FDFA;
      --accent-text: #115E59;
      --accent-border: #99F6E4;
      --focus-ring: #0F766E;

      /* Legacy token aliases mapped cleanly for continuity */
      --bg: var(--bg-canvas);
      --card-bg: var(--bg-surface);
      --text: var(--text-primary);
      --muted: var(--text-muted);
      --border: var(--border-subtle);

      /* Calm Status & Legal Taxonomy (Color-Blind-Safe, Zero Alarming Red) */
      --verified-bg: #F0FDFA;
      --verified-text: #115E59;
      --verified-border: #99F6E4;
      --pending-bg: #FEFCE8;
      --pending-text: #713F12;
      --pending-border: #FDE047;

      --legal-resolved-bg: #CCFBF1;
      --legal-resolved-text: #115E59;
      --legal-resolved-border: #5EEAD4;
      --legal-process-bg: #F1F5F9;
      --legal-process-text: #334155;
      --legal-process-border: #CBD5E1;
      --legal-trial-bg: #FEF3C7;
      --legal-trial-text: #713F12;
      --legal-trial-border: #FCD34D;
      --legal-convicted-bg: #F3E8FF;
      --legal-convicted-text: #581C87;
      --legal-convicted-border: #D8B4FE;

      --error-bg: #FEF2F2;
      --error-text: #7F1D1D;
      --error-border: #FECACA;

      /* Typography Scale (14 / 16 / 20 / 28 / 40) */
      --font-sans: 'Inter', 'Noto Sans Gujarati', 'Noto Sans Devanagari', -apple-system, BlinkMacSystemFont, 'Kohinoor Gujarati', 'Kohinoor Devanagari', sans-serif;
      --text-sm: 0.875rem;   /* 14px */
      --text-base: 1rem;     /* 16px */
      --text-lg: 1.25rem;    /* 20px */
      --text-xl: 1.75rem;    /* 28px */
      --text-2xl: 2.5rem;    /* 40px */

      /* 8-pt Spacing & Radius */
      --sp-1: 4px;
      --sp-2: 8px;
      --sp-3: 12px;
      --sp-4: 16px;
      --sp-5: 24px;
      --sp-6: 32px;
      --sp-8: 48px;
      --sp-10: 64px;
      --radius-sm: 8px;
      --radius-md: 12px;
      --radius-lg: 16px;
      --radius-pill: 9999px;
      --container-max: 1120px;

      /* Soft Shadows & Motion */
      --shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.05);
      --shadow-md: 0 6px 18px rgba(15, 23, 42, 0.07);
      --shadow-lg: 0 16px 36px rgba(15, 23, 42, 0.12);
      --dur-fast: 160ms;
      --dur-base: 240ms;
      --dur-slow: 600ms;
      --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
      --touch-min: 44px;
    }

    [data-theme="dark"] {
      --bg-canvas: #0B1120;
      --bg-surface: #111827;
      --bg-subtle: #1E293B;
      --bg-header: rgba(15, 23, 42, 0.94);
      --bg-footer: #020617;
      --text-primary: #F8FAFC;
      --text-secondary: #CBD5E1;
      --text-muted: #94A3B8;
      --border-subtle: #1F2937;
      --border-strong: #334155;

      --accent: #0F766E;
      --accent-hover: #115E59;
      --accent-on: #FFFFFF;
      --accent-soft: rgba(20, 184, 166, 0.15);
      --accent-text: #5EEAD4;
      --accent-border: rgba(45, 212, 191, 0.35);
      --focus-ring: #2DD4BF;

      --verified-bg: rgba(20, 184, 166, 0.14);
      --verified-text: #5EEAD4;
      --verified-border: rgba(45, 212, 191, 0.35);
      --pending-bg: rgba(234, 179, 8, 0.15);
      --pending-text: #FDE047;
      --pending-border: rgba(250, 204, 21, 0.35);

      --legal-resolved-bg: rgba(20, 184, 166, 0.16);
      --legal-resolved-text: #5EEAD4;
      --legal-resolved-border: rgba(45, 212, 191, 0.35);
      --legal-process-bg: #1E293B;
      --legal-process-text: #CBD5E1;
      --legal-process-border: #334155;
      --legal-trial-bg: rgba(234, 179, 8, 0.16);
      --legal-trial-text: #FDE047;
      --legal-trial-border: rgba(250, 204, 21, 0.35);
      --legal-convicted-bg: rgba(192, 132, 252, 0.16);
      --legal-convicted-text: #E9D5FF;
      --legal-convicted-border: rgba(216, 180, 254, 0.35);

      --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.3);
      --shadow-md: 0 6px 18px rgba(0, 0, 0, 0.4);
      --shadow-lg: 0 16px 36px rgba(0, 0, 0, 0.55);
    }

    /* 3. Base Reset & Accessibility Defaults */
    *, *::before, *::after { box-sizing: border-box; }
    html { font-size: 16px; scroll-behavior: smooth; -webkit-text-size-adjust: 100%; }
    body {
      margin: 0;
      font-family: var(--font-sans);
      font-size: var(--text-base);
      line-height: 1.65;
      background-color: var(--bg-canvas);
      color: var(--text-primary);
      transition: background-color var(--dur-base) var(--ease-out), color var(--dur-base) var(--ease-out);
      overflow-x: hidden;
    }

    h1, h2, h3, h4, p, ul, ol { margin: 0; }

    :focus-visible {
      outline: 3px solid var(--focus-ring);
      outline-offset: 2px;
    }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }

    .skip-link {
      position: absolute;
      top: -100px;
      left: var(--sp-4);
      z-index: 9999;
      background: var(--accent);
      color: var(--accent-on);
      padding: var(--sp-3) var(--sp-4);
      border-radius: var(--radius-sm);
      font-weight: 600;
      text-decoration: none;
    }
    .skip-link:focus { top: var(--sp-4); }

    .ui-icon {
      display: inline-block;
      vertical-align: middle;
      flex-shrink: 0;
    }

    /* Neutral Monogram Avatar */
    .rep-avatar {
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background: var(--accent-soft);
      color: var(--accent-text);
      border: 1.5px solid var(--accent-border);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: var(--text-lg);
      letter-spacing: 0.02em;
      flex-shrink: 0;
      user-select: none;
    }
    .rep-avatar-sm {
      width: 44px;
      height: 44px;
      font-size: var(--text-sm);
    }

    /* 4. Header, Nav, Language & Theme Switchers */
    .site-header {
      position: relative;
      z-index: 500;
      background: var(--bg-header);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border-bottom: 1px solid var(--border-subtle);
      transition: background-color var(--dur-base) var(--ease-out), border-color var(--dur-base) var(--ease-out), box-shadow var(--dur-base) var(--ease-out);
    }
    .site-header.is-scrolled {
      box-shadow: var(--shadow-md);
    }
    @media (min-width: 1024px) {
      .site-header { position: sticky; top: 0; }
    }
    .header-inner {
      max-width: var(--container-max);
      margin: 0 auto;
      padding: var(--sp-2) var(--sp-4);
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: var(--sp-3);
    }
    .brand { display: flex; align-items: center; gap: var(--sp-3); min-width: 0; }
    .brand-text { display: flex; flex-direction: column; min-width: 0; }
    .brand h1 {
      font-size: 1.15rem;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: var(--text-primary);
      line-height: 1.25;
      display: flex;
      align-items: baseline;
      gap: 6px;
      flex-wrap: wrap;
    }
    .brand-sub {
      font-size: 0.85rem;
      font-weight: 500;
      color: var(--accent-text);
    }
    .brand p { font-size: var(--text-sm); color: var(--text-muted); line-height: 1.35; }
    .header-controls {
      display: flex;
      align-items: center;
      gap: var(--sp-2);
      flex-shrink: 0;
    }
    .header-nav {
      display: none;
      align-items: center;
      justify-content: center;
      width: 100%;
      padding-top: var(--sp-2);
      border-top: 1px solid var(--border-subtle);
    }
    @media (min-width: 1024px) {
      .header-nav { display: flex; }
    }

    /* Glassmorphic floating nav pill */
    .nav-pill {
      display: inline-flex;
      flex-wrap: wrap;
      justify-content: center;
      align-items: center;
      gap: 3px;
      background: var(--bg-subtle);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-pill);
      padding: 3px;
      margin: 0 auto;
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      transition: background-color var(--dur-base) var(--ease-out), border-color var(--dur-base) var(--ease-out);
    }
    [data-theme="dark"] .nav-pill {
      background: rgba(255, 255, 255, 0.05);
      border-color: rgba(255, 255, 255, 0.1);
    }

    .header-nav .nav-item, .header-nav a, .header-nav button {
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      height: 34px;
      min-height: 34px;
      padding: 0 10px;
      border-radius: var(--radius-pill);
      color: var(--text-secondary);
      font-size: 0.79rem;
      font-weight: 600;
      white-space: nowrap;
      text-decoration: none;
      background: transparent;
      border: 1px solid transparent;
      cursor: pointer;
      width: auto;
      transition: background-color var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out), box-shadow var(--dur-fast) var(--ease-out);
    }
    .header-nav .nav-item:hover {
      background: var(--accent-soft);
      color: var(--accent-text);
    }
    .header-nav .nav-item[aria-current="page"] {
      background: var(--bg-surface);
      color: var(--accent);
      border-color: var(--border-subtle);
      box-shadow: var(--shadow-sm);
      font-weight: 700;
    }

    .lang-picker {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      background: var(--bg-subtle);
      height: 38px;
      padding: 2px;
      border-radius: var(--radius-md);
      border: 1px solid var(--border-subtle);
    }
    .lang-btn {
      width: auto;
      min-height: var(--touch-min);
      height: auto;
      min-width: 44px;
      padding: 6px 12px;
      background: transparent;
      color: var(--text-secondary);
      border: 1px solid transparent;
      border-radius: 6px;
      font-size: 0.8rem;
      font-weight: 600;
      cursor: pointer;
      transition: background-color var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out);
    }
    .lang-btn:hover { color: var(--text-primary); background: var(--bg-surface); }
    .lang-btn.active {
      background: var(--accent);
      color: var(--accent-on);
      border-color: var(--accent);
    }
    .theme-btn {
      width: 44px;
      height: 44px;
      min-height: 44px;
      min-width: 44px;
      padding: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: var(--bg-subtle);
      color: var(--text-primary);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      cursor: pointer;
      transition: background-color var(--dur-fast) var(--ease-out);
    }
    .theme-btn:hover { background: var(--accent-soft); color: var(--accent-text); }
    #theme-icon-slot {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      line-height: 0;
    }

    /* Hamburger Button (mobile/tablet only, animated 2-bar to X morph) */
    .hamburger-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 44px;
      height: 44px;
      min-height: 44px;
      min-width: 44px;
      padding: 0;
      background: var(--bg-subtle);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      cursor: pointer;
      position: relative;
      transition: background-color var(--dur-fast) var(--ease-out);
    }
    .hamburger-btn:hover { background: var(--accent-soft); }
    @media (min-width: 1024px) {
      .hamburger-btn { display: none; }
    }
    .hamburger-bar {
      display: block;
      position: absolute;
      width: 18px;
      height: 2px;
      background: var(--text-primary);
      border-radius: 2px;
      transition: transform var(--dur-base) var(--ease-out);
    }
    .hamburger-bar:nth-child(1) { transform: translateY(-4px); }
    .hamburger-bar:nth-child(2) { transform: translateY(4px); }
    .hamburger-btn[aria-expanded="true"] .hamburger-bar:nth-child(1) {
      transform: translateY(0) rotate(45deg);
    }
    .hamburger-btn[aria-expanded="true"] .hamburger-bar:nth-child(2) {
      transform: translateY(0) rotate(-45deg);
    }

    /* Mobile Navigation Menu (slide-down glass overlay) */
    .mobile-nav-menu {
      position: absolute;
      top: calc(100% + 6px);
      left: var(--sp-3);
      right: var(--sp-3);
      z-index: 600;
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      box-shadow: 0 12px 32px rgba(15, 23, 42, 0.22);
      padding: var(--sp-3);
      display: flex;
      flex-direction: column;
      gap: 2px;
      opacity: 0;
      transform: translateY(-8px);
      pointer-events: none;
      transition: opacity var(--dur-base) var(--ease-out), transform var(--dur-base) var(--ease-out);
    }
    .mobile-nav-menu.is-open {
      opacity: 1;
      transform: translateY(0);
      pointer-events: auto;
    }
    @media (min-width: 1024px) {
      .mobile-nav-menu { display: none !important; }
    }
    .mobile-nav-item {
      display: flex;
      align-items: center;
      gap: var(--sp-2);
      min-height: var(--touch-min);
      padding: var(--sp-2) var(--sp-3);
      border-radius: var(--radius-sm);
      color: var(--text-secondary);
      font-size: var(--text-sm);
      font-weight: 600;
      text-decoration: none;
      background: transparent;
      border: none;
      cursor: pointer;
      width: 100%;
      text-align: left;
      font-family: inherit;
      transition: background-color var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out);
    }
    .mobile-nav-item:hover, .mobile-nav-item[aria-current="page"] {
      background: var(--accent-soft);
      color: var(--accent-text);
    }
    .mobile-nav-divider {
      height: 1px;
      background: var(--border-subtle);
      margin: var(--sp-1) var(--sp-3);
    }

    /* Trust Strip (data source verification badges below header) */
    .trust-strip {
      background: var(--bg-subtle);
      border-bottom: 1px solid var(--border-subtle);
      padding: 6px var(--sp-4);
      transition: background-color var(--dur-base) var(--ease-out), border-color var(--dur-base) var(--ease-out);
    }
    .trust-strip-inner {
      max-width: var(--container-max);
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .trust-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 3px 12px;
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-pill);
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--text-secondary);
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
      transition: border-color var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out);
    }
    .trust-pill:hover {
      border-color: var(--accent-border);
      color: var(--accent-text);
    }
    [data-theme="dark"] .trust-pill {
      background: rgba(255, 255, 255, 0.04);
      border-color: rgba(255, 255, 255, 0.08);
      color: var(--text-secondary);
    }

    /* 5. Layout Shell (Mobile Single Col -> 12-Col Desktop ~1120px) */
    main {
      max-width: var(--container-max);
      margin: 0 auto;
      padding: var(--sp-5) var(--sp-4) var(--sp-8);
    }
    .hero {
      position: relative;
      overflow: hidden;
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      padding: var(--sp-5);
      margin-bottom: var(--sp-6);
      box-shadow: var(--shadow-sm);
    }
    .hero-content { position: relative; z-index: 2; }
    .hero-map-bg {
      position: absolute;
      right: -24px;
      top: 50%;
      transform: translateY(-50%);
      width: min(360px, 55%);
      height: auto;
      color: var(--accent);
      opacity: 0.055;
      pointer-events: none;
      z-index: 1;
    }
    .hero h2 {
      font-size: clamp(1.375rem, 2.5vw, var(--text-xl));
      line-height: 1.3;
      color: var(--text-primary);
      margin-bottom: var(--sp-2);
    }
    .hero-desc {
      color: var(--text-muted);
      font-size: var(--text-base);
      max-width: 68ch;
    }

    /* Segmented Tabs - Mobile Scroll/Wrap Safe */
    .tabs-shell { position: relative; margin: var(--sp-4) 0; }
    .tabs {
      position: relative;
      display: flex;
      flex-wrap: wrap;
      gap: var(--sp-2);
      border-bottom: 1px solid var(--border-subtle);
      padding-bottom: var(--sp-3);
    }
    @media (max-width: 640px) {
      .tabs {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: var(--sp-2);
        padding-bottom: var(--sp-2);
      }
      .tab-btn {
        width: 100% !important;
        min-height: 48px !important;
        justify-content: center !important;
        text-align: center !important;
        font-size: 0.8rem !important;
        padding: 8px 6px !important;
        white-space: normal !important;
        line-height: 1.25 !important;
      }
      .tab-indicator { display: none !important; }
    }
    .tab-indicator {
      position: absolute;
      bottom: 0;
      left: 0;
      height: 2px;
      background: var(--accent);
      border-radius: 2px;
      transition: transform var(--dur-base) var(--ease-out), width var(--dur-base) var(--ease-out), opacity var(--dur-fast);
      pointer-events: none;
    }
    .geo-panel { padding: var(--sp-3) 0; display: flex; flex-direction: column; gap: var(--sp-3); align-items: flex-start; width: 100%; }
    .geo-privacy-note {
      display: flex;
      align-items: flex-start;
      gap: var(--sp-3);
      padding: var(--sp-3) var(--sp-4);
      background: var(--accent-soft);
      border: 1px solid var(--accent-border);
      border-radius: var(--radius-md);
      color: var(--text-secondary);
      font-size: var(--text-sm);
      width: 100%;
      box-sizing: border-box;
    }
    .geo-privacy-note .ui-icon { color: var(--accent-text); margin-top: 2px; }
    .btn-geo-action { width: auto; min-width: 240px; }
    @media (max-width: 640px) { .btn-geo-action { width: 100%; } }

    .inline-alert {
      margin-top: var(--sp-3);
      padding: var(--sp-3) var(--sp-4);
      background: var(--pending-bg);
      border: 1px solid var(--pending-border);
      color: var(--pending-text);
      border-radius: var(--radius-md);
      font-size: var(--text-sm);
      font-weight: 500;
    }
    .disambig-card {
      background: var(--accent-soft);
      border: 1px solid var(--accent-border);
      border-radius: var(--radius-lg);
      padding: var(--sp-5);
      margin-bottom: var(--sp-5);
    }
    .disambig-head { display: flex; align-items: center; gap: var(--sp-2); color: var(--accent-text); }
    .disambig-head h3 { font-size: var(--text-base); font-weight: 700; }
    .disambig-prompt { font-size: var(--text-sm); color: var(--text-secondary); margin: var(--sp-2) 0 var(--sp-3); }
    .disambig-options { display: flex; gap: var(--sp-2); flex-wrap: wrap; }
    .low-power .hero-map-bg { display: none; }
    .tab-btn {
      width: auto;
      min-height: var(--touch-min);
      padding: var(--sp-2) var(--sp-3);
      background: var(--bg-subtle);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      font-size: var(--text-sm);
      font-weight: 600;
      color: var(--text-secondary);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: var(--sp-2);
      white-space: nowrap;
      transition: background-color var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out), border-color var(--dur-fast) var(--ease-out);
    }
    .tab-btn:hover { background: var(--accent-soft); color: var(--accent-text); }
    .tab-btn.active {
      background: var(--accent);
      color: var(--accent-on);
      border-color: var(--accent);
    }

    /* 12-Col / Responsive Form Grid */
    .input-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--sp-4);
      margin: var(--sp-4) 0;
      align-items: end;
    }
    @media (min-width: 768px) {
      .input-grid { grid-template-columns: repeat(12, 1fr); }
      .input-grid > .field { grid-column: span 6; }
      .input-grid > .field.field-action { grid-column: span 2; }
      .input-grid > .field.field-search { grid-column: span 8; }
      .input-grid > .field.field-filter { grid-column: span 4; }
    }
    .field { display: flex; flex-direction: column; gap: var(--sp-1); min-width: 0; }
    .field label {
      display: flex;
      align-items: flex-end;
      min-height: 24px;
      font-size: var(--text-sm);
      font-weight: 600;
      color: var(--text-secondary);
      line-height: 1.35;
      margin-bottom: 2px;
    }
    @media (min-width: 768px) and (max-width: 1023px) {
      .field label {
        min-height: 42px;
      }
    }
    select, input[type="text"], input[type="email"], textarea {
      width: 100%;
      height: 44px;
      min-height: 44px;
      padding: 0 var(--sp-3);
      background: var(--bg-surface);
      color: var(--text-primary);
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-md);
      font-family: inherit;
      font-size: var(--text-base);
      line-height: 42px;
      box-sizing: border-box;
      transition: border-color var(--dur-fast) var(--ease-out), box-shadow var(--dur-fast) var(--ease-out);
    }
    select:hover, input:hover, textarea:hover { border-color: var(--accent); }
    select:disabled, input:disabled, button:disabled { opacity: 0.55; cursor: not-allowed; }

    /* Buttons (Never global width:100%) */
    .btn-primary, .btn-locate, .btn-secondary {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: var(--sp-2);
      height: 44px;
      min-height: 44px;
      padding: 0 var(--sp-4);
      border-radius: var(--radius-md);
      font-family: inherit;
      font-size: var(--text-base);
      font-weight: 600;
      cursor: pointer;
      text-decoration: none;
      box-sizing: border-box;
      transition: background-color var(--dur-fast) var(--ease-out), transform var(--dur-fast) var(--ease-out), box-shadow var(--dur-fast) var(--ease-out);
    }
    .btn-primary, .btn-locate {
      width: 100%;
      background: var(--accent);
      color: var(--accent-on);
      border: 1px solid var(--accent);
      box-shadow: var(--shadow-sm);
    }
    .btn-primary:hover, .btn-locate:hover {
      background: var(--accent-hover);
      border-color: var(--accent-hover);
      box-shadow: var(--shadow-md);
    }
    .btn-primary:active, .btn-locate:active { transform: translateY(1px); }
    .btn-secondary {
      width: auto;
      background: var(--bg-subtle);
      color: var(--text-primary);
      border: 1px solid var(--border-strong);
    }
    .btn-secondary:hover { background: var(--accent-soft); color: var(--accent-text); border-color: var(--accent-border); }

    .btn-link-action {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-height: var(--touch-min);
      padding: var(--sp-2) var(--sp-3);
      border-radius: var(--radius-sm);
      background: transparent;
      border: 1px solid transparent;
      color: var(--accent-text);
      font-family: inherit;
      font-size: var(--text-sm);
      font-weight: 600;
      cursor: pointer;
      text-decoration: none;
      position: relative;
    }
    .btn-link-action:hover { background: var(--accent-soft); }

    .icon-close-btn {
      width: var(--touch-min);
      height: var(--touch-min);
      flex-shrink: 0;
      padding: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: var(--bg-subtle);
      color: var(--text-primary);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      cursor: pointer;
    }
    .icon-close-btn:hover { background: var(--accent-soft); color: var(--accent-text); }

    /* Cards & Representation Ladder */
    .section-heading {
      font-size: clamp(1.25rem, 2.2vw, var(--text-xl));
      font-weight: 700;
      color: var(--text-primary);
      margin: var(--sp-6) 0 var(--sp-3);
      line-height: 1.3;
    }
    .ladder {
      margin-top: var(--sp-4);
      position: relative;
      display: flex;
      flex-direction: column;
      gap: var(--sp-4);
      padding-left: var(--sp-5);
    }
    .ladder::before {
      content: '';
      position: absolute;
      left: 7px;
      top: 18px;
      bottom: 18px;
      width: 2px;
      background: var(--border-strong);
      border-radius: 2px;
    }
    @media (max-width: 640px) {
      .ladder { padding-left: var(--sp-4); }
      .ladder::before { left: 5px; }
    }
    .ladder-step { position: relative; }
    .ladder-node {
      position: absolute;
      left: calc(-1 * var(--sp-5) + 1px);
      top: 24px;
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: var(--bg-surface);
      border: 3px solid var(--accent);
      z-index: 2;
    }
    .ladder-node.is-pending { border-color: var(--pending-text); }
    @media (max-width: 640px) {
      .ladder-node { left: calc(-1 * var(--sp-4)); width: 12px; height: 12px; }
    }
    .ladder-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      padding: var(--sp-5);
      display: flex;
      flex-direction: column;
      gap: var(--sp-3);
      box-shadow: var(--shadow-sm);
      transition: transform var(--dur-base) var(--ease-out), box-shadow var(--dur-base) var(--ease-out), border-color var(--dur-base) var(--ease-out);
    }
    .ladder-card:hover, .ladder-card:focus-within {
      transform: translateY(-2px);
      box-shadow: var(--shadow-md);
      border-color: var(--accent-border);
    }
    .card-header { display: flex; justify-content: space-between; align-items: flex-start; gap: var(--sp-3); flex-wrap: wrap; }
    .tier-label { font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.04em; color: var(--text-muted); font-weight: 700; display: block; margin-bottom: 2px; }
    .card-title { font-size: var(--text-lg); font-weight: 700; color: var(--text-primary); line-height: 1.4; }
    .card-footer-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: var(--sp-2);
      border-top: 1px solid var(--border-subtle);
      padding-top: var(--sp-3);
      margin-top: var(--sp-1);
    }
    .mayor-banner {
      background: var(--bg-subtle);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      padding: var(--sp-3) var(--sp-4);
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: var(--sp-3);
    }
    .corp-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--sp-3);
    }
    @media (min-width: 640px) {
      .corp-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    .corp-card {
      background: var(--bg-subtle);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      padding: var(--sp-3);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: var(--sp-2);
    }
    .corp-seat-tag { font-size: 0.75rem; color: var(--accent-text); font-weight: 700; }
    .pilot-box {
      margin-top: var(--sp-2);
      padding-top: var(--sp-3);
      border-top: 1px dashed var(--border-strong);
    }
    .pilot-title { font-size: 0.75rem; font-weight: 700; color: var(--accent-text); text-transform: uppercase; margin-bottom: var(--sp-2); }
    .pilot-actions { display: flex; gap: var(--sp-2); flex-wrap: wrap; }
    .pilot-btn {
      width: auto;
      min-height: var(--touch-min);
      padding: 6px var(--sp-3);
      background: var(--accent-soft);
      color: var(--accent-text);
      border: 1px solid var(--accent-border);
      border-radius: var(--radius-pill);
      font-family: inherit;
      font-size: var(--text-sm);
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: background-color var(--dur-fast) var(--ease-out);
    }
    .pilot-btn:hover { background: var(--accent); color: var(--accent-on); }
    .skeleton-card { height: 128px; border-radius: var(--radius-lg); border: 1px solid var(--border-subtle); }
    .tier-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: var(--text-sm);
      padding: 4px 10px;
      border-radius: var(--radius-pill);
      font-weight: 600;
      border: 1px solid transparent;
    }
    .badge-verified { background: var(--verified-bg); color: var(--verified-text); border-color: var(--verified-border); }
    .badge-pending { background: var(--pending-bg); color: var(--pending-text); border-color: var(--pending-border); }

    /* Calm Color-Blind-Safe Legal Chips */
    .legal-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: var(--radius-pill);
      font-size: var(--text-sm);
      font-weight: 600;
      border: 1px solid transparent;
    }
    .legal-chip-resolved { background: var(--legal-resolved-bg); color: var(--legal-resolved-text); border-color: var(--legal-resolved-border); }
    .legal-chip-process { background: var(--legal-process-bg); color: var(--legal-process-text); border-color: var(--legal-process-border); }
    .legal-chip-trial { background: var(--legal-trial-bg); color: var(--legal-trial-text); border-color: var(--legal-trial-border); }
    .legal-chip-convicted { background: var(--legal-convicted-bg); color: var(--legal-convicted-text); border-color: var(--legal-convicted-border); }

    .rep-row { display: flex; gap: var(--sp-4); align-items: center; }
    .rep-details { min-width: 0; }
    .rep-details .rep-name { font-size: var(--text-lg); font-weight: 700; color: var(--text-primary); line-height: 1.35; }
    .rep-meta { font-size: var(--text-sm); color: var(--text-muted); margin-top: 2px; }

    .source-tag {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-height: var(--touch-min);
      padding: 0 var(--sp-2);
      font-size: var(--text-sm);
      color: var(--accent-text);
      font-weight: 600;
      text-decoration: underline;
      text-underline-offset: 3px;
    }

    .section-title, .section-heading { font-size: clamp(1.25rem, 2.2vw, var(--text-xl)); margin: var(--sp-6) 0 var(--sp-4); font-weight: 700; color: var(--text-primary); }
    .section-block { margin-top: var(--sp-8); }
    .grid-2 { display: grid; grid-template-columns: 1fr; gap: var(--sp-4); margin-top: var(--sp-4); }
    @media (min-width: 768px) {
      .grid-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    .dir-summary { font-size: var(--text-sm); color: var(--text-muted); margin-top: var(--sp-2); min-height: 22px; }
    .dir-pagination { margin-top: var(--sp-5); display: flex; justify-content: center; }
    .empty-state {
      grid-column: 1 / -1;
      text-align: center;
      padding: var(--sp-6);
      background: var(--bg-surface);
      border: 1px dashed var(--border-strong);
      border-radius: var(--radius-lg);
      color: var(--text-muted);
    }
    .meta-box {
      background: var(--bg-subtle);
      border: 1px solid var(--border-subtle);
      color: var(--text-secondary);
      padding: var(--sp-4);
      border-radius: var(--radius-md);
      font-size: var(--text-sm);
      margin-top: var(--sp-4);
    }

    /* Elections Timeline & Scrollable Tables */
    .elections-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      flex-wrap: wrap;
      gap: var(--sp-3);
      margin-bottom: var(--sp-4);
    }
    .elections-filter-wrap { width: 100%; max-width: 320px; }
    .rpa-banner {
      background: var(--bg-subtle);
      border: 1px solid var(--border-subtle);
      border-left: 4px solid var(--accent);
      border-radius: var(--radius-md);
      padding: var(--sp-3) var(--sp-4);
      font-size: var(--text-sm);
      color: var(--text-secondary);
      margin-bottom: var(--sp-5);
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: var(--sp-2);
    }
    .rpa-banner-text { display: flex; align-items: flex-start; gap: var(--sp-2); flex: 1; min-width: 240px; }
    .rpa-banner-text .ui-icon { color: var(--accent-text); margin-top: 2px; }
    .timeline { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--sp-2); margin: var(--sp-3) 0; }
    @media (min-width: 640px) { .timeline { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
    @media (min-width: 1024px) { .timeline { grid-template-columns: repeat(6, minmax(0, 1fr)); } }
    .timeline-step {
      background: var(--bg-subtle);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      padding: var(--sp-3);
    }
    .timeline-step.is-poll { border-color: var(--accent-border); background: var(--accent-soft); }
    .timeline-step.is-count { border-color: var(--verified-border); background: var(--verified-bg); }
    .timeline-step .label { font-size: 0.72rem; color: var(--text-muted); text-transform: uppercase; font-weight: 700; }
    .timeline-step.is-poll .label, .timeline-step.is-poll .val { color: var(--accent-text); }
    .timeline-step.is-count .label, .timeline-step.is-count .val { color: var(--verified-text); }
    .timeline-step .val { font-weight: 700; color: var(--text-primary); margin-top: 4px; font-size: var(--text-sm); }

    .table-scroll-wrap {
      width: 100%;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      margin-top: var(--sp-3);
    }
    .results-table { width: 100%; border-collapse: collapse; font-size: var(--text-sm); min-width: 580px; }
    .results-table th, .results-table td { padding: var(--sp-2) var(--sp-3); border-bottom: 1px solid var(--border-subtle); text-align: left; vertical-align: middle; }
    .results-table th { background: var(--bg-subtle); font-weight: 700; color: var(--text-secondary); font-size: 0.75rem; text-transform: uppercase; }
    .results-table tr.winner-row { background: var(--verified-bg); }
    .table-person-btn {
      width: auto;
      min-height: var(--touch-min);
      padding: 6px 4px;
      background: transparent;
      border: none;
      color: var(--accent-text);
      font-family: inherit;
      font-size: var(--text-sm);
      font-weight: 600;
      text-align: left;
      cursor: pointer;
      text-decoration: underline;
      text-underline-offset: 2px;
    }
    .table-expand-bar { margin-top: var(--sp-3); display: flex; justify-content: center; }
    .upcoming-note {
      display: flex;
      align-items: flex-start;
      gap: var(--sp-2);
      background: var(--pending-bg);
      border: 1px solid var(--pending-border);
      color: var(--pending-text);
      border-radius: var(--radius-md);
      padding: var(--sp-3) var(--sp-4);
      font-size: var(--text-sm);
      margin-top: var(--sp-2);
    }

    .stat-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      background: var(--bg-subtle);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-pill);
      padding: 4px 12px;
      font-size: var(--text-sm);
      font-weight: 600;
      color: var(--text-secondary);
    }
    .stat-pill.is-accent { background: var(--accent-soft); color: var(--accent-text); border-color: var(--accent-border); }

    /* Skeleton Shimmer & Animations */
    .skeleton {
      background: linear-gradient(90deg, var(--bg-subtle) 25%, var(--border-subtle) 50%, var(--bg-subtle) 75%);
      background-size: 200% 100%;
      border-radius: var(--radius-md);
      animation: ccShimmer 1.4s infinite linear;
    }
    @keyframes ccShimmer {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }
    .reveal-item {
      opacity: 1;
      transform: translateY(0);
      transition: opacity var(--dur-base) var(--ease-out), transform var(--dur-base) var(--ease-out);
    }

    /* Footer */
    footer {
      margin-top: var(--sp-10);
      background: var(--bg-footer);
      color: #CBD5E1;
      padding: var(--sp-8) var(--sp-4);
      font-size: var(--text-sm);
    }
    .footer-inner {
      max-width: var(--container-max);
      margin: 0 auto;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: var(--sp-6);
    }
    footer h3, footer h4 { color: #FFFFFF; margin-bottom: var(--sp-3); font-size: var(--text-base); }
    .footer-meta { margin-top: var(--sp-3); font-size: 0.8rem; color: #94A3B8; }
    .footer-links { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 2px; }
    footer a, .footer-link-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-height: var(--touch-min);
      padding: 4px 0;
      color: #E2E8F0;
      font-family: inherit;
      font-size: var(--text-sm);
      font-weight: 500;
      text-decoration: none;
      background: transparent;
      border: none;
      cursor: pointer;
      width: auto;
      text-align: left;
    }
    footer a:hover, .footer-link-btn:hover { text-decoration: underline; color: #5EEAD4; }
    .view-crossfade { animation: ccFadeIn 180ms var(--ease-out); }
    @keyframes ccFadeIn { from { opacity: 0.4; } to { opacity: 1; } }

    /* Dialogs, Sticky Profile Tabs, Source Popovers, Equal Record Grid & Charts */
    .dialog-backdrop {
      position: fixed;
      inset: 0;
      z-index: 2000;
      background: rgba(15, 23, 42, 0.65);
      backdrop-filter: blur(4px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: var(--sp-3);
      overflow-y: auto;
    }
    #modal-correction, #modal-changelog { z-index: 2100; }
    .dialog-sheet {
      background: var(--bg-surface);
      color: var(--text-primary);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-lg);
      width: 100%;
      max-width: 640px;
      max-height: 92vh;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .profile-sheet { max-width: 920px; }
    .dialog-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: var(--sp-3);
      padding: var(--sp-4) var(--sp-5);
      border-bottom: 1px solid var(--border-subtle);
      background: var(--bg-surface);
      flex-wrap: wrap;
      flex-shrink: 0;
    }
    .dialog-header > :first-child { flex: 1 1 260px; min-width: 0; }
    .dialog-header-actions {
      display: flex;
      gap: 8px;
      align-items: center;
      flex-shrink: 0;
    }
    @media (max-width: 639px) {
      .dialog-header {
        position: relative;
        padding: var(--sp-3);
        padding-right: 54px;
        gap: var(--sp-2);
      }
      .dialog-header > :first-child { flex: 1 1 100%; width: 100%; }
      .dialog-header-actions { width: 100%; justify-content: flex-start; margin-top: 2px; }
      .dialog-header-actions .icon-close-btn {
        position: absolute;
        top: var(--sp-3);
        right: var(--sp-3);
      }
      .dialog-body { padding: var(--sp-3); }
    }
    .dialog-body {
      padding: var(--sp-5);
      overflow-y: auto;
      flex: 1 1 auto;
      min-height: 0;
    }
    .profile-tabs-sticky {
      position: sticky;
      top: 0;
      z-index: 10;
      flex-shrink: 0;
      min-height: 52px;
      display: flex;
      align-items: center;
      gap: var(--sp-1);
      padding: var(--sp-2) var(--sp-5);
      background: var(--bg-subtle);
      border-bottom: 1px solid var(--border-subtle);
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
    }
    @media (max-width: 639px) {
      .profile-tabs-sticky { padding: var(--sp-2) var(--sp-3); }
    }
    .profile-tab-btn {
      width: auto;
      flex-shrink: 0;
      min-height: var(--touch-min);
      padding: var(--sp-2) var(--sp-3);
      border: 1px solid transparent;
      border-bottom: 2px solid transparent;
      border-radius: var(--radius-sm);
      background: transparent;
      color: var(--text-secondary);
      font-family: inherit;
      font-size: var(--text-sm);
      font-weight: 600;
      cursor: pointer;
      transition: background-color var(--dur-fast), color var(--dur-fast), border-color var(--dur-fast);
    }
    .profile-tab-btn:hover { background: var(--bg-surface); color: var(--text-primary); }
    .profile-tab-btn.active {
      background: var(--bg-surface);
      color: var(--accent-text);
      border-color: var(--border-subtle);
      border-bottom-color: var(--accent);
    }
    .equal-record-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--sp-5);
    }
    @media (min-width: 768px) {
      .equal-record-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; }
    }
    .record-col { min-width: 0; }
    .record-col h3, .panel-heading {
      display: flex;
      align-items: center;
      gap: var(--sp-2);
      font-size: var(--text-base);
      font-weight: 700;
      color: var(--text-primary);
      margin-bottom: var(--sp-3);
      flex-wrap: wrap;
    }
    .stack-sm { display: flex; flex-direction: column; gap: var(--sp-2); }
    .stack-md { display: flex; flex-direction: column; gap: var(--sp-3); }
    .sub-card {
      background: var(--bg-subtle);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      padding: var(--sp-4);
      margin-bottom: var(--sp-3);
      overflow-wrap: anywhere;
      word-break: break-word;
    }
    .sub-card-head { display: flex; justify-content: space-between; align-items: flex-start; gap: var(--sp-2); flex-wrap: wrap; }
    .sub-card-head strong { min-width: 0; overflow-wrap: anywhere; }

    /* Cases Summary, Preview Containment & Full Legal Ledger */
    .cases-summary-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: var(--sp-3);
    }
    .case-stat-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 4px 10px;
      font-size: 0.78rem;
      font-weight: 600;
      border-radius: var(--radius-pill);
      background: var(--bg-subtle);
      border: 1px solid var(--border-subtle);
      color: var(--text-secondary);
    }
    .case-stat-pill.is-resolved {
      background: var(--status-resolved-bg);
      color: var(--status-resolved-text);
      border-color: var(--status-resolved-border);
    }
    .case-stat-pill.is-pending {
      background: var(--status-pending-bg);
      color: var(--status-pending-text);
      border-color: var(--status-pending-border);
    }
    .case-stat-pill.is-convicted {
      background: var(--status-convicted-bg, #FEF2F2);
      color: var(--status-convicted-text, #991B1B);
      border-color: var(--status-convicted-border, #FECACA);
    }
    .cases-preview-wrap {
      max-height: 310px;
      overflow-y: auto;
      padding-right: 4px;
      scrollbar-width: thin;
    }
    .btn-view-all-inline {
      width: auto;
      min-height: 30px;
      padding: 2px 10px;
      font-family: inherit;
      font-size: 0.76rem;
      font-weight: 700;
      border-radius: var(--radius-pill);
      border: 1px solid var(--accent-border);
      background: var(--accent-soft);
      color: var(--accent-text);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .btn-view-all-inline:hover { border-color: var(--accent); }
    .cases-preview-footer {
      margin-top: var(--sp-2);
      padding: var(--sp-3);
      background: var(--bg-subtle);
      border: 1px dashed var(--border-strong);
      border-radius: var(--radius-md);
      display: flex;
      flex-direction: column;
      gap: var(--sp-2);
    }
    .btn-view-all-cases {
      width: 100%;
      min-height: var(--touch-min);
      padding: 8px var(--sp-4);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      background: var(--bg-surface);
      color: var(--accent-text);
      border: 1px solid var(--accent-border);
      border-radius: var(--radius-sm);
      font-family: inherit;
      font-size: var(--text-sm);
      font-weight: 700;
      cursor: pointer;
      transition: background-color var(--dur-fast), border-color var(--dur-fast), transform var(--dur-fast);
    }
    .btn-view-all-cases:hover {
      background: var(--accent-soft);
      border-color: var(--accent);
    }
    .cases-ledger-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: var(--sp-3);
      margin-bottom: var(--sp-3);
    }
    .cases-ledger-toolbar {
      display: flex;
      flex-direction: column;
      gap: var(--sp-2);
      margin-bottom: var(--sp-3);
      padding: var(--sp-3);
      background: var(--bg-subtle);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
    }
    .cases-filter-row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .cases-filter-chip {
      width: auto;
      min-height: var(--touch-min);
      padding: 8px 14px;
      border-radius: var(--radius-pill);
      border: 1px solid var(--border-strong);
      background: var(--bg-surface);
      color: var(--text-secondary);
      font-family: inherit;
      font-size: 0.8rem;
      font-weight: 600;
      cursor: pointer;
    }
    .cases-filter-chip.active {
      background: var(--accent-soft);
      color: var(--accent-text);
      border-color: var(--accent);
    }
    .cases-search-input {
      width: 100%;
      min-height: 40px;
      padding: 8px 12px;
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-sm);
      background: var(--bg-surface);
      color: var(--text-primary);
      font-family: inherit;
      font-size: var(--text-sm);
    }
    .cases-ledger-scroll {
      max-height: 52vh;
      overflow-y: auto;
      padding-right: 4px;
      scrollbar-width: thin;
    }
    .legal-stepper {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      margin: var(--sp-2) 0;
    }
    .legal-stepper .step {
      font-size: 0.72rem;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: var(--radius-pill);
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      color: var(--text-muted);
    }
    .legal-stepper .step.is-done { color: var(--text-secondary); border-color: var(--border-strong); }
    .legal-stepper .step.is-current {
      background: var(--accent-soft);
      color: var(--accent-text);
      border-color: var(--accent-border);
      font-weight: 700;
    }
    .stat-grid-3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: var(--sp-2); margin-top: var(--sp-3); }
    .stat-tile { background: var(--bg-surface); border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); padding: var(--sp-2) var(--sp-3); }
    .stat-lbl { font-size: 0.75rem; color: var(--text-muted); display: block; }
    .stat-val { font-size: var(--text-base); font-weight: 700; color: var(--text-primary); }

    /* Interactive Source Popover */
    .source-pop-wrap { position: relative; display: inline-block; max-width: 100%; }
    .btn-source-pop {
      width: auto;
      min-height: var(--touch-min);
      padding: 4px var(--sp-3);
      background: var(--bg-surface);
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-pill);
      color: var(--text-secondary);
      font-family: inherit;
      font-size: 0.78rem;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      cursor: pointer;
    }
    .btn-source-pop:hover { border-color: var(--accent); color: var(--accent-text); }
    .source-popover {
      position: relative;
      margin-top: var(--sp-2);
      padding: var(--sp-3);
      background: var(--bg-surface);
      border: 1px solid var(--accent-border);
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-md);
      font-size: var(--text-sm);
      z-index: 20;
    }
    .pop-title { font-weight: 700; color: var(--text-primary); margin-bottom: 4px; }
    .pop-meta { font-size: 0.8rem; color: var(--text-muted); margin-bottom: 6px; }
    .pop-link {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-height: var(--touch-min);
      color: var(--accent-text);
      font-weight: 600;
      text-decoration: underline;
    }

    /* Accessible Animated Bar Charts */
    .chart-card {
      background: var(--bg-subtle);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      padding: var(--sp-4);
      margin-bottom: var(--sp-4);
    }
    .chart-title { display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: var(--text-sm); margin-bottom: var(--sp-3); color: var(--text-primary); }
    .bar-row { margin-bottom: var(--sp-3); }
    .bar-row:last-child { margin-bottom: 0; }
    .bar-meta { display: flex; justify-content: space-between; font-size: var(--text-sm); margin-bottom: 4px; gap: 8px; }
    .bar-track {
      height: 10px;
      width: 100%;
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-pill);
      overflow: hidden;
    }
    .bar-fill {
      height: 100%;
      background: var(--accent);
      border-radius: var(--radius-pill);
      transition: width var(--dur-slow) var(--ease-out);
    }

    /* Methodology Grid & Modal Footer Actions */
    .methodology-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--sp-3);
      margin: var(--sp-2) 0 var(--sp-4);
    }
    @media (min-width: 768px) {
      .methodology-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    .principle-card {
      background: var(--bg-subtle);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      padding: var(--sp-4);
      display: flex;
      align-items: flex-start;
      gap: var(--sp-3);
      font-size: var(--text-sm);
      color: var(--text-secondary);
    }
    .principle-icon {
      width: 36px;
      height: 36px;
      border-radius: var(--radius-sm);
      background: var(--accent-soft);
      color: var(--accent-text);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .method-actions, .dialog-footer-actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--sp-3);
      justify-content: flex-end;
    }
    .method-actions { justify-content: flex-start; }

    /* Gujarat District & Constituency Insights Explorer */
    .section-head-inline {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      flex-wrap: wrap;
      gap: var(--sp-3);
      margin-bottom: var(--sp-4);
    }
    .section-head-inline .section-heading { margin-bottom: 4px; }
    .insights-kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
      gap: var(--sp-3);
      margin-bottom: var(--sp-4);
    }
    .insight-kpi-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      padding: var(--sp-4);
      box-shadow: var(--shadow-sm);
    }
    .insight-kpi-label {
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--text-muted);
      display: block;
    }
    .insight-kpi-val {
      font-size: 1.55rem;
      font-weight: 800;
      color: var(--text-primary);
      margin: 4px 0 2px;
      letter-spacing: -0.02em;
    }
    .insights-charts-row {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--sp-4);
      margin-bottom: var(--sp-4);
    }
    @media (min-width: 768px) {
      .insights-charts-row { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    .insights-explorer-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--sp-4);
      align-items: start;
    }
    @media (min-width: 980px) {
      .insights-explorer-grid { grid-template-columns: 1.45fr 1fr; }
    }
    .insights-map-card, .insights-detail-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      padding: var(--sp-4);
      box-shadow: var(--shadow-sm);
      min-width: 0;
    }
    .insights-card-head h3 {
      font-size: var(--text-base);
      font-weight: 700;
      margin: 0 0 var(--sp-2);
    }
    .region-filter-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: var(--sp-3);
    }
    .district-cartogram-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 6px;
    }
    @media (min-width: 560px) {
      .district-cartogram-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    }
    @media (min-width: 980px) {
      .district-cartogram-grid.is-geo-grid {
        grid-template-columns: repeat(6, minmax(0, 1fr));
        grid-auto-rows: minmax(52px, auto);
      }
      .district-cartogram-grid.is-geo-grid .district-tile {
        grid-column: var(--g-col, auto) / span var(--g-cspan, 1);
        grid-row: var(--g-row, auto) / span var(--g-rspan, 1);
      }
    }
    .district-tile {
      width: 100%;
      min-height: 52px;
      padding: 6px 6px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border-strong);
      background: var(--bg-subtle);
      color: var(--text-primary);
      font-family: inherit;
      text-align: left;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 2px;
      transition: background-color var(--dur-fast), border-color var(--dur-fast), box-shadow var(--dur-fast);
    }
    .district-tile:hover {
      border-color: var(--accent);
      background: var(--accent-soft);
    }
    .district-tile.is-selected {
      background: var(--accent-soft);
      border-color: var(--accent);
      box-shadow: 0 0 0 2px var(--accent-soft);
    }
    .district-tile.is-new {
      border-style: dashed;
    }
    .dtile-name {
      font-size: 0.685rem;
      letter-spacing: -0.01em;
      font-weight: 700;
      line-height: 1.2;
      word-break: normal;
      overflow-wrap: break-word;
    }
    .dtile-meta {
      font-size: 0.68rem;
      color: var(--text-muted);
      font-weight: 600;
    }
    .insights-detail-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      flex-wrap: wrap;
      gap: var(--sp-2);
    }
    .insights-ac-scroll {
      max-height: 410px;
      overflow-y: auto;
      padding-right: 4px;
      scrollbar-width: thin;
      display: flex;
      flex-direction: column;
      gap: var(--sp-2);
    }
    .insight-ac-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: var(--sp-2);
      padding: var(--sp-3);
      background: var(--bg-subtle);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
    }
    .insight-ac-main { min-width: 0; flex: 1 1 200px; }
    .insight-ac-head {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: 2px;
    }
    .insight-ac-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      align-items: center;
    }
    .btn-xs {
      min-height: 34px;
      padding: 4px 10px;
      font-size: 0.78rem;
      width: auto;
    }

    /* Side-by-Side Representative Comparison */
    .compare-picker-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      padding: var(--sp-4);
      box-shadow: var(--shadow-sm);
      margin-bottom: var(--sp-4);
    }
    .compare-selects-row {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--sp-3);
      align-items: end;
    }
    @media (min-width: 768px) {
      .compare-selects-row { grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); }
    }
    .compare-swap-col {
      display: flex;
      justify-content: center;
      align-items: center;
    }
    .compare-swap-btn {
      width: auto;
      min-height: 44px;
      padding: 0 14px;
    }
    .compare-actions-row {
      display: flex;
      flex-wrap: wrap;
      gap: var(--sp-2);
      margin-top: var(--sp-3);
    }
    .compare-actions-row .btn-primary, .compare-actions-row .btn-secondary {
      width: auto;
    }
    .compare-headers-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--sp-3);
      margin-bottom: var(--sp-3);
    }
    @media (min-width: 700px) {
      .compare-headers-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    .compare-head-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      padding: var(--sp-4);
      box-shadow: var(--shadow-sm);
      min-width: 0;
    }
    .compare-table-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      overflow: hidden;
      box-shadow: var(--shadow-sm);
    }
    .compare-metric-row {
      padding: var(--sp-3) var(--sp-4);
      border-bottom: 1px solid var(--border-subtle);
    }
    .compare-metric-row:last-child { border-bottom: none; }
    .compare-metric-lbl {
      font-size: 0.78rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.03em;
      color: var(--text-muted);
      margin-bottom: var(--sp-2);
    }
    .compare-metric-vals {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--sp-3);
    }
    @media (min-width: 700px) {
      .compare-metric-vals { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    .compare-cell {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      padding: var(--sp-2) var(--sp-3);
      background: var(--bg-subtle);
      border-radius: var(--radius-sm);
      min-width: 0;
      overflow-wrap: anywhere;
    }
    .compare-slot-tag {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: var(--accent-soft);
      color: var(--accent-text);
      font-size: 0.72rem;
      font-weight: 800;
      flex-shrink: 0;
      margin-top: 2px;
    }
    .btn-compare-toggle {
      width: auto;
      min-height: var(--touch-min);
      padding: 8px 12px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border-strong);
      background: var(--bg-surface);
      color: var(--text-secondary);
      font-family: inherit;
      font-size: 0.78rem;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      transition: background-color var(--dur-fast), border-color var(--dur-fast), color var(--dur-fast);
    }
    .btn-compare-toggle:hover { border-color: var(--accent); color: var(--accent-text); }
    .btn-compare-toggle.is-added {
      background: var(--accent-soft);
      border-color: var(--accent);
      color: var(--accent-text);
      font-weight: 700;
    }
    .compare-dock {
      position: fixed;
      bottom: 16px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 900;
      width: calc(100% - 24px);
      max-width: 720px;
      background: var(--bg-surface);
      border: 1px solid var(--accent-border);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-lg);
      padding: 10px 14px;
    }
    .compare-dock[hidden] { display: none; }
    .compare-dock-inner {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
    }
    .compare-dock-slots {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }
    .compare-dock-actions {
      display: flex;
      gap: 8px;
      align-items: center;
    }
    @media (max-width: 639px) {
      .compare-dock { bottom: 10px; padding: 8px 10px; }
      .compare-dock-inner { gap: 6px; }
    }
    body.has-compare-dock { padding-bottom: 96px; }
    .btn-sm { min-height: var(--touch-min); padding: 8px 14px; font-size: 0.82rem; width: auto; }
    .dock-remove-btn {
      background: transparent;
      border: none;
      color: inherit;
      font-size: 1.1rem;
      line-height: 1;
      cursor: pointer;
      padding: 8px;
      width: auto;
      min-width: var(--touch-min);
      min-height: var(--touch-min);
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    /* Respect prefers-reduced-motion */
    @media (prefers-reduced-motion: reduce) {
      html { scroll-behavior: auto; }
      *, *::before, *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
      }
      .hero-map-bg { display: none; }
    }
  `;
}
