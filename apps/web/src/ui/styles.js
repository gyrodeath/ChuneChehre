// ChuneChehre (ચૂંટેલા ચહેરા / चुने चेहरे)
// Modular CSS Assembler: Reads Gazette design tokens, layout, dossier, insights, and M3 motion partials.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STYLES_DIR = path.join(__dirname, 'styles');

const CSS_PARTIALS = [
  'tokens.css',
  'base.css',
  'chrome.css',
  'workspace.css',
  'insights.css',
  'dossier.css',
  'motion.css'
];

const BUNDLED_CSS = CSS_PARTIALS
  .map(file => fs.readFileSync(path.join(STYLES_DIR, file), 'utf8'))
  .join('\n\n');

export function renderStyles() {
  return BUNDLED_CSS;
}
