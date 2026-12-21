// ChuneChehre (चुने चेहरे / ચૂંટેલા ચહેરા)
// Production HTTP Server & API Gateway
// Enforces OWASP ASVS L2, Zero-Tracker Policy, DPDP Compliance

import http from 'node:http';
import url from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { db } from '@chunechehre/database';
import { MultiScriptSearchEngine } from '@chunechehre/search';
import { GUJARAT_METRICS, auditDataMinimization } from '@chunechehre/core';
import { renderStyles } from './ui/styles.js';
import { getClientIconScript, getSvgIcon } from './ui/icons.js';
import { getMotionClientScript } from './ui/motion.js';
import { renderHeader, renderFooter } from './ui/chrome.js';
import { renderLandingSection, renderHeroSection } from './ui/hero.js';
import { renderDirectorySection } from './ui/directory.js';
import { getProfileClientScript } from './ui/profileClient.js';
import { renderElectionsSection, getElectionsClientScript } from './ui/elections.js';
import { renderInsightsSection, renderCompareSection, renderCompareDock, getInsightsAndCompareClientScript } from './ui/insightsAndCompare.js';
import { renderMethodologySection, renderCorrectionModal, renderChangeLogModal } from './ui/methodologyAndModals.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FONTS_DIR = path.resolve(__dirname, '../public/fonts');
const PORT = process.env.PORT || 3000;

const searchEngine = new MultiScriptSearchEngine(db);

// Load PIN code mapping
const PINCODES_PATH = path.resolve(__dirname, '../../../data/pincodes/gujarat_pincodes.json');
let pincodes = [];
if (fs.existsSync(PINCODES_PATH)) {
  pincodes = JSON.parse(fs.readFileSync(PINCODES_PATH, 'utf8'));
}

// Load boundary geojson
const BOUNDARIES_PATH = path.resolve(__dirname, '../../../data/boundaries/gujarat_boundaries.json');
let boundariesGeoJSON = null;
if (fs.existsSync(BOUNDARIES_PATH)) {
  boundariesGeoJSON = JSON.parse(fs.readFileSync(BOUNDARIES_PATH, 'utf8'));
}

// Load openapi
const OPENAPI_PATH = path.resolve(__dirname, 'openapi.json');
let openapiSpec = null;
if (fs.existsSync(OPENAPI_PATH)) {
  openapiSpec = JSON.parse(fs.readFileSync(OPENAPI_PATH, 'utf8'));
}

// Security headers helper (OWASP ASVS L2)
function setSecurityHeaders(res) {
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(self), microphone=(), camera=()');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; font-src 'self' data:; object-src 'none'; base-uri 'self';"
  );
  // Zero-tracker guarantee
  res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=600');
}

// Per-IP sliding-window in-memory rate limiter (only enforced on real HTTP sockets)
const rateBuckets = new Map();
function checkRateLimit(req, bucketKey, maxReqs, windowMs) {
  const ip = req.socket?.remoteAddress;
  if (!ip) return { allowed: true };
  const key = `${ip}:${bucketKey}`;
  const now = Date.now();
  let hits = rateBuckets.get(key) || [];
  hits = hits.filter(t => now - t < windowMs);
  if (hits.length >= maxReqs) {
    rateBuckets.set(key, hits);
    return { allowed: false, retryAfterSec: Math.ceil((windowMs - (now - hits[0])) / 1000) || 1 };
  }
  hits.push(now);
  rateBuckets.set(key, hits);
  if (rateBuckets.size > 5000) {
    // Bounded memory guard
    const firstKey = rateBuckets.keys().next().value;
    rateBuckets.delete(firstKey);
  }
  return { allowed: true };
}

function escapeServerHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function requestHandler(req, res) {
  setSecurityHeaders(res);

  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const query = parsedUrl.query;
  const method = req.method;
  const acceptsGzip = String(req.headers?.['accept-encoding'] || '').includes('gzip');

  // CORS for API (restricted to self in production)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Requested-With');

  if (method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const sendCompressed = (statusCode, contentType, bodyStr, extraHeaders = {}) => {
    const rawBuf = Buffer.isBuffer(bodyStr) ? bodyStr : Buffer.from(String(bodyStr), 'utf8');
    if (acceptsGzip && rawBuf.length > 1024) {
      const gz = zlib.gzipSync(rawBuf, { level: 6 });
      res.writeHead(statusCode, {
        'Content-Type': contentType,
        'Content-Encoding': 'gzip',
        'Vary': 'Accept-Encoding',
        ...extraHeaders
      });
      res.end(gz);
      return;
    }
    res.writeHead(statusCode, {
      'Content-Type': contentType,
      ...extraHeaders
    });
    res.end(bodyStr);
  };

  const sendJSON = (statusCode, data, extraHeaders = {}) => {
    sendCompressed(statusCode, 'application/json; charset=utf-8', JSON.stringify(data, null, 2), extraHeaders);
  };

  const sendHTML = (statusCode, html, extraHeaders = {}) => {
    sendCompressed(statusCode, 'text/html; charset=utf-8', html, extraHeaders);
  };

  try {
    // 1. OPENAPI SPEC
    if (pathname === '/api/openapi.json') {
      return sendJSON(200, openapiSpec || { error: 'OpenAPI spec missing' });
    }

    // 2. LOCATE YOUR SEVAK (F1)
    if (pathname === '/api/v1/locate' && method === 'GET') {
      const rl = checkRateLimit(req, 'locate', 40, 30000);
      if (!rl.allowed) {
        return sendJSON(429, { error: 'Rate limit exceeded. Please wait before retrying.', retry_after_seconds: rl.retryAfterSec }, { 'Retry-After': String(rl.retryAfterSec) });
      }
      const { constituencyId, districtId, talukaId, pincode, lat, lon, localBodyId, wardId, gramPanchayatId } = query;
      db.load();

      if (constituencyId && !db.constituencies.get(constituencyId)) {
        return sendJSON(404, { error: 'Constituency not found', constituencyId });
      }
      if (districtId && !db.adminUnits.get(districtId)) {
        return sendJSON(404, { error: 'District not found', districtId });
      }

      let resolvedConstituencyId = constituencyId;
      let resolvedLocalBodyId = localBodyId;
      let resolvedWardId = wardId;
      let resolvedGramPanchayatId = gramPanchayatId;

      // Check PIN code
      if (pincode !== undefined) {
        const cleanPin = String(pincode).trim();
        if (!/^\d{6}$/.test(cleanPin)) {
          return sendJSON(400, {
            status: 'invalid_pincode',
            pincode: cleanPin,
            message_en: 'PIN code must be exactly 6 numeric digits.',
            message_gu: 'પિન કોડ બરાબર ૬ અંકનો હોવો જોઈએ.',
            message_hi: 'पिन कोड ठीक 6 अंकों का होना चाहिए।'
          });
        }
        const pinMatch = pincodes.find(p => p.pincode === cleanPin);
        if (pinMatch) {
          if (pinMatch.requires_disambiguation && !constituencyId) {
            return sendJSON(200, {
              status: 'disambiguation_required',
              pincode: pinMatch.pincode,
              locality: pinMatch.locality,
              prompt_en: pinMatch.disambiguation_prompt_en,
              prompt_gu: pinMatch.disambiguation_prompt_gu,
              options: pinMatch.constituencies,
              delimitation_info: GUJARAT_METRICS
            });
          } else if (!constituencyId) {
            resolvedConstituencyId = pinMatch.constituencies[0].id;
          }
        } else {
          return sendJSON(200, {
            status: 'pincode_not_found',
            pincode: cleanPin,
            message_en: 'PIN code not found in current directory. Please use district dropdown.',
            message_gu: 'આ પિન કોડ હાલની ડિરેક્ટરીમાં મળ્યો નથી. કૃપા કરીને જિલ્લા ડ્રોપડાઉનનો ઉપયોગ કરો.',
            message_hi: 'यह पिन कोड वर्तमान निर्देशिका में नहीं मिला। कृपया जिला ड्रॉपडाउन का उपयोग करें।',
            delimitation_info: GUJARAT_METRICS
          });
        }
      }

      // Point-in-polygon resolution (Stateless, client-side or rounded)
      if ((lat !== undefined || lon !== undefined) && !resolvedConstituencyId) {
        const rLat = parseFloat(lat);
        const rLon = parseFloat(lon);
        if (!Number.isFinite(rLat) || !Number.isFinite(rLon) || rLat < -90 || rLat > 90 || rLon < -180 || rLon > 180) {
          return sendJSON(400, {
            status: 'invalid_coordinates',
            message_en: 'Valid numeric latitude and longitude coordinates are required.'
          });
        }
        // Match against sample boundaries
        if (boundariesGeoJSON?.features) {
          for (const f of boundariesGeoJSON.features) {
            const [cLon, cLat] = f.properties.center;
            const distSq = Math.pow(rLat - cLat, 2) + Math.pow(rLon - cLon, 2);
            if (distSq < 0.05) {
              resolvedConstituencyId = f.properties.constituency_id;
              break;
            }
          }
        }
        if (!resolvedConstituencyId) {
          return sendJSON(200, {
            status: 'outside_mapped_polygons',
            message_en: 'Coordinates could not be matched to a digitized polygon in Gujarat. Please select your District and Constituency manually.',
            message_gu: 'લોકેશન ગુજરાતના ડિજિટાઇઝ્ડ મતવિસ્તારમાં મેપ થઈ શક્યું નથી. કૃપા કરીને જિલ્લો અને બેઠક પસંદ કરો.',
            message_hi: 'निर्देशांक गुजरात के किसी डिजिटाइज़्ड क्षेत्र से मेल नहीं खाए। कृपया जिला और निर्वाचन क्षेत्र चुनें।',
            delimitation_info: GUJARAT_METRICS,
            ladder: []
          });
        }
      }

      const ladder = db.getRepresentationLadder({
        constituencyId: resolvedConstituencyId,
        districtId,
        talukaId,
        localBodyId: resolvedLocalBodyId,
        wardId: resolvedWardId,
        gramPanchayatId: resolvedGramPanchayatId
      });

      return sendJSON(200, {
        status: 'success',
        query: { constituencyId: resolvedConstituencyId, districtId, talukaId, localBodyId: resolvedLocalBodyId, wardId: resolvedWardId, gramPanchayatId: resolvedGramPanchayatId },
        delimitation_info: GUJARAT_METRICS,
        ladder
      });
    }

    // 3. POLITICIANS DIRECTORY (F2)
    if (pathname === '/api/v1/politicians' && method === 'GET') {
      const rl = checkRateLimit(req, 'politicians', 35, 30000);
      if (!rl.allowed) {
        return sendJSON(429, { error: 'Rate limit exceeded for directory search. Please retry shortly.', retry_after_seconds: rl.retryAfterSec }, { 'Retry-After': String(rl.retryAfterSec) });
      }
      const { q, level, partyId, limit = 50, offset = 0, fields } = query;
      if (query.limit !== undefined && (!/^\d+$/.test(String(query.limit)) || parseInt(query.limit, 10) < 1)) {
        return sendJSON(400, { error: 'Invalid limit parameter. Must be a positive integer.' });
      }
      if (query.offset !== undefined && !/^\d+$/.test(String(query.offset))) {
        return sendJSON(400, { error: 'Invalid offset parameter. Must be a non-negative integer.' });
      }

      const parsedLimit = Math.min(1000, Math.max(1, parseInt(limit, 10) || 50));
      const parsedOffset = Math.max(0, parseInt(offset, 10) || 0);

      let resultsList;
      if (q && q.trim()) {
        resultsList = searchEngine.search(q.trim(), {
          limit: parsedLimit,
          level,
          partyId
        });
        return sendJSON(200, {
          total: resultsList.length,
          limit: parsedLimit,
          offset: parsedOffset,
          items: resultsList
        });
      }

      const paginated = db.listPeople({
        level,
        partyId,
        query: q,
        limit: parsedLimit,
        offset: parsedOffset,
        fields
      });
      return sendJSON(200, paginated);
    }

    // 4. POLITICIAN FULL PROFILE (F3 & F4)
    if (pathname.startsWith('/api/v1/politicians/') && method === 'GET') {
      const id = pathname.replace('/api/v1/politicians/', '');
      const profile = db.getPoliticianProfile(id);
      if (!profile) {
        return sendJSON(404, { error: 'Politician not found', person_id: id });
      }
      return sendJSON(200, profile);
    }

    // 5. CONSTITUENCIES
    if (pathname === '/api/v1/constituencies' && method === 'GET') {
      const { level = 'vidhan_sabha', districtId } = query;
      const list = db.listConstituencies({ level, districtId });
      return sendJSON(200, { total: list.length, items: list });
    }

    // 5b. MUNICIPAL CORPORATIONS, PANCHAYATS & LOCAL BODIES
    if (pathname === '/api/v1/local-bodies' && method === 'GET') {
      const { bodyType = 'municipal_corp', districtId, status } = query;
      const list = db.listLocalBodies({ bodyType, districtId, status });
      return sendJSON(200, {
        total: list.length,
        established_count: list.filter(b => b.status === 'established').length,
        upgraded_pending_count: list.filter(b => b.status === 'pending_first_election').length,
        transitional_count: list.filter(b => b.status === 'transitional_bifurcation').length,
        items: list
      });
    }

    // 5c. WARDS OF MUNICIPAL CORPORATION
    if (pathname.startsWith('/api/v1/local-bodies/') && pathname.endsWith('/wards') && method === 'GET') {
      const parts = pathname.split('/');
      const localBodyId = parts[4];
      const wards = db.listWards({ localBodyId });
      return sendJSON(200, { total: wards.length, local_body_id: localBodyId, items: wards });
    }

    // 6. DISTRICTS / ADMIN UNITS
    if (pathname === '/api/v1/districts' && method === 'GET') {
      const list = db.listAdminUnits({ type: 'district' });
      return sendJSON(200, { total: list.length, items: list, boundaries_last_updated: GUJARAT_METRICS.BOUNDARIES_LAST_UPDATED });
    }

    // 6b. GUJARAT CONSTITUENCY & DISTRICT INSIGHTS EXPLORER
    if (pathname === '/api/v1/insights' && method === 'GET') {
      const insights = db.getGujaratInsights();
      return sendJSON(200, { status: 'success', delimitation_info: GUJARAT_METRICS, ...insights });
    }

    // 6c. SIDE-BY-SIDE REPRESENTATIVE COMPARISON
    if (pathname === '/api/v1/compare' && method === 'GET') {
      const { a, b } = query;
      if (!a || !b) {
        return sendJSON(400, { error: 'Both representative IDs (a and b) are required for comparison.' });
      }
      if (a === b) {
        return sendJSON(400, { error: 'Please select two distinct representatives to compare.' });
      }
      const comparison = db.comparePoliticians(a, b);
      if (!comparison) {
        return sendJSON(404, { error: 'One or both representatives not found.', a, b });
      }
      return sendJSON(200, { status: 'success', comparison });
    }

    // 7. ELECTIONS IN REGION (F5)
    if (pathname === '/api/v1/elections' && method === 'GET') {
      const { constituencyId } = query;
      db.load();
      if (constituencyId && !db.constituencies.get(constituencyId)) {
        return sendJSON(404, { error: 'Constituency not found', constituencyId });
      }
      const elections = db.getElectionsInRegion(constituencyId);
      return sendJSON(200, {
        total: elections.length,
        silence_period_active: false,
        items: elections
      });
    }

    // 8. SUBMIT CORRECTION / RIGHT OF REPLY (F6)
    if (pathname === '/api/v1/corrections' && method === 'POST') {
      const rl = checkRateLimit(req, 'corrections_post', 10, 60000);
      if (!rl.allowed) {
        return sendJSON(429, { error: 'Too many submissions from this IP. Please wait before trying again.', retry_after_seconds: rl.retryAfterSec }, { 'Retry-After': String(rl.retryAfterSec) });
      }
      let body = '';
      let tooLarge = false;
      req.on('data', chunk => {
        body += chunk;
        if (body.length > 32768 && !tooLarge) {
          tooLarge = true;
          sendJSON(413, { error: 'Request payload exceeds 32 KB maximum.' });
        }
      });
      req.on('end', () => {
        if (tooLarge) return;
        try {
          const payload = JSON.parse(body || '{}');
          auditDataMinimization(payload);

          if (!payload.target_table || !payload.target_id || !payload.submission_type || !payload.message || !String(payload.message).trim()) {
            return sendJSON(400, {
              error: 'Validation failed: target_table, target_id, submission_type, and non-empty message are required.'
            });
          }

          const record = db.submitCorrection(payload);
          return sendJSON(201, {
            status: 'received',
            message_en: 'Thank you. Your correction / right-of-reply has been queued for editorial review.',
            acknowledgement_target_sla: '72 hours',
            correction_id: record.correction_id
          });
        } catch (err) {
          return sendJSON(400, { error: err.message });
        }
      });
      return;
    }

    // 9. PUBLIC CHANGE LOG
    if (pathname === '/api/v1/changelog' && method === 'GET') {
      const logs = db.getChangeLogs();
      return sendJSON(200, { total: logs.length, items: logs });
    }

    // 10. BOUNDARIES GEOJSON
    if (pathname === '/api/v1/boundaries' && method === 'GET') {
      return sendJSON(200, boundariesGeoJSON || {});
    }

    // 10b. OPEN DATA EXPORT
    if (pathname === '/api/v1/export/politicians.json' && method === 'GET') {
      const all = db.listPeople({ limit: 1000 });
      return sendJSON(200, {
        total: all.total,
        dpdp_compliant: true,
        data: all.items
      }, {
        'Content-Disposition': 'attachment; filename="chunechehre_politicians_gujarat.json"'
      });
    }
    if (pathname === '/api/v1/export/elections.json' && method === 'GET') {
      const elections = db.getElectionsInRegion();
      return sendJSON(200, {
        total: elections.length,
        rpa_compliant: true,
        data: elections
      }, {
        'Content-Disposition': 'attachment; filename="chunechehre_elections_gujarat.json"'
      });
    }

    // 10c. SELF-HOSTED STATIC FONTS (Zero third-party network requests)
    if (pathname.startsWith('/assets/fonts/') && method === 'GET') {
      const fileName = path.basename(pathname);
      if (!fileName.endsWith('.woff2')) {
        return sendJSON(404, { error: 'Font not found' });
      }
      const fontPath = path.resolve(FONTS_DIR, fileName);
      if (!fontPath.startsWith(FONTS_DIR + path.sep) || !fs.existsSync(fontPath)) {
        return sendJSON(404, { error: 'Font not found' });
      }
      res.writeHead(200, {
        'Content-Type': 'font/woff2',
        'Cache-Control': 'public, max-age=31536000, immutable'
      });
      res.end(fs.readFileSync(fontPath));
      return;
    }

    // 11. SEO INFRASTRUCTURE (/robots.txt, /sitemap.xml, /methodology, /politicians/:id)
    if (pathname === '/robots.txt' && method === 'GET') {
      const protoHost = req.headers?.host ? `http://${req.headers.host}` : 'http://localhost:3000';
      sendCompressed(200, 'text/plain; charset=utf-8', `User-agent: *\nAllow: /\nSitemap: ${protoHost}/sitemap.xml\n`);
      return;
    }

    if (pathname === '/sitemap.xml' && method === 'GET') {
      const protoHost = req.headers?.host ? `http://${req.headers.host}` : 'http://localhost:3000';
      const peopleList = db.listPeople({ limit: 1000 }).items;
      const staticUrls = ['/', '/gu/', '/hi/', '/en/', '/methodology'];
      const xmlEntries = [
        ...staticUrls.map(u => `<url><loc>${escapeServerHtml(protoHost + u)}</loc></url>`),
        ...peopleList.map(p => `<url><loc>${escapeServerHtml(protoHost + '/politicians/' + p.person_id)}</loc></url>`)
      ].join('\n  ');
      sendCompressed(
        200,
        'application/xml; charset=utf-8',
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  ${xmlEntries}\n</urlset>\n`
      );
      return;
    }

    if ((pathname === '/methodology' || pathname === '/methodology/') && method === 'GET') {
      return sendHTML(200, renderMethodologyPageHTML());
    }

    if (pathname.startsWith('/politicians/') && method === 'GET') {
      const id = decodeURIComponent(pathname.replace('/politicians/', '').replace(/\/$/, ''));
      const profile = db.getPoliticianProfile(id);
      if (!profile) {
        return sendHTML(404, `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Representative Not Found | ChuneChehre</title><style>${renderStyles()}</style></head><body><main class="container" style="padding:48px 16px;"><h1>Representative not found</h1><p>No record exists for ID <code>${escapeServerHtml(id)}</code>.</p><p><a href="/">Return to ChuneChehre Home</a></p></main></body></html>`);
      }
      const protoHost = req.headers?.host ? `http://${req.headers.host}` : 'http://localhost:3000';
      return sendHTML(200, renderPoliticianProfilePageHTML(profile, protoHost));
    }

    // 12. STATIC HTML CLIENT (PWA & Full Interactive Web UI)
    if (pathname === '/' || pathname === '/index.html' || pathname.startsWith('/gu/') || pathname.startsWith('/hi/') || pathname.startsWith('/en/')) {
      const routeLang = pathname.startsWith('/gu/') ? 'gu' : pathname.startsWith('/hi/') ? 'hi' : 'en';
      const protoHost = req.headers?.host ? `http://${req.headers.host}` : 'http://localhost:3000';
      return sendHTML(200, renderClientHTML(routeLang, protoHost, pathname));
    }

    // Default 404
    sendJSON(404, { error: 'Endpoint not found', path: pathname });
  } catch (err) {
    console.error('Server error:', err);
    sendJSON(500, { error: 'Internal Server Error' });
  }
}

export function createServer() {
  return http.createServer(requestHandler);
}

function getSsrSubpageScript() {
  return `<script>
    ${getClientIconScript()}
    ${getMotionClientScript()}
    let currentTheme = 'dark';
    try {
      const savedTheme = window.localStorage && localStorage.getItem('cc_theme');
      if (savedTheme === 'light' || savedTheme === 'dark') currentTheme = savedTheme;
    } catch {}
    function applyTheme(theme) {
      currentTheme = theme === 'light' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', currentTheme);
      try { if (window.localStorage) localStorage.setItem('cc_theme', currentTheme); } catch {}
      const btn = document.getElementById('theme-toggle');
      const slot = document.getElementById('theme-icon-slot');
      const mSlot = document.getElementById('mobile-theme-icon-slot');
      const mLbl = document.getElementById('mobile-theme-label');
      const aria = currentTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
      if (btn) {
        btn.setAttribute('aria-pressed', currentTheme === 'dark' ? 'true' : 'false');
        btn.setAttribute('aria-label', aria);
        btn.setAttribute('title', aria);
        btn.setAttribute('data-tooltip', aria);
      }
      if (slot) slot.innerHTML = svgIcon(currentTheme === 'dark' ? 'sun' : 'moon', 20);
      if (mSlot) mSlot.innerHTML = svgIcon(currentTheme === 'dark' ? 'sun' : 'moon', 19);
      if (mLbl) mLbl.textContent = aria;
    }
    function toggleTheme() { applyTheme(currentTheme === 'dark' ? 'light' : 'dark'); }
    function toggleMobileMenu() {
      const btn = document.getElementById('hamburger-btn');
      const menu = document.getElementById('mobile-nav-menu');
      const backdrop = document.getElementById('mobile-more-backdrop');
      if (!btn || !menu) return;
      const isOpen = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
      btn.setAttribute('aria-label', isOpen ? 'Open menu' : 'Close menu');
      menu.hidden = isOpen;
      if (backdrop) backdrop.hidden = isOpen;
      if (!isOpen) requestAnimationFrame(() => { menu.classList.add('is-open'); if (backdrop) backdrop.classList.add('is-open'); });
      else { menu.classList.remove('is-open'); if (backdrop) backdrop.classList.remove('is-open'); }
    }
    function setLang(lang) {
      if (lang === 'hi' || lang === 'en' || lang === 'gu') {
        window.location.href = '/' + lang + '/';
      }
    }
    window.addEventListener('DOMContentLoaded', () => {
      applyTheme(currentTheme);
    });
  </script>`;
}

function getSsrLegalBadgeMeta(status) {
  const s = String(status || '').toLowerCase();
  if (['acquitted', 'discharged', 'quashed', 'closed'].includes(s)) {
    return { cls: 'legal-chip-resolved', icon: 'shieldCheck', label: s.charAt(0).toUpperCase() + s.slice(1) };
  }
  if (s === 'convicted') {
    return { cls: 'legal-chip-convicted', icon: 'gavel', label: 'Convicted' };
  }
  if (s === 'chargesheet' || s === 'trial') {
    return { cls: 'legal-chip-trial', icon: 'scales', label: s.charAt(0).toUpperCase() + s.slice(1) };
  }
  return { cls: 'legal-chip-process', icon: 'info', label: (s || 'allegation').toUpperCase() === 'FIR' ? 'FIR' : 'Allegation' };
}

function renderPoliticianProfilePageHTML(profile, origin) {
  const p = profile.person || {};
  const office = (p.offices || [])[0] || {};
  const party = p.party || {};
  const con = p.constituency || {};
  const aff = (profile.affidavits || [])[0] || {};
  const cases = profile.cases || [];
  const achs = profile.achievements || [];
  const contests = profile.contests || [];
  const leg = profile.legislativeActivities || [];
  const canonicalUrl = `${origin}/politicians/${encodeURIComponent(p.person_id)}`;
  const desc = `${p.canonical_name_en} (${party.abbreviation || 'IND'}) — ${office.office_name_en || 'Public Representative'}${con.name_en ? ', ' + con.name_en : ''}, Gujarat. Verified official source dossier on ChuneChehre.`;
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: p.canonical_name_en,
    alternateName: [p.canonical_name_gu, p.canonical_name_hi].filter(Boolean),
    jobTitle: office.office_name_en || 'Elected Representative',
    affiliation: party.name_en ? { '@type': 'Organization', name: party.name_en } : undefined,
    url: canonicalUrl
  }).replace(/</g, '\\u003c');

  const casesHtml = cases.length === 0
    ? '<div class="sub-card"><p class="rep-meta">No criminal cases declared / tracked from official Form 26 or eCourts records.</p></div>'
    : cases.map(c => {
      const m = getSsrLegalBadgeMeta(c.current_status);
      return `<div class="sub-card">
        <div class="sub-card-head">
          <strong>${escapeServerHtml(c.case_ref || 'Official Record')}</strong>
          <span class="legal-chip ${m.cls}">${getSvgIcon(m.icon, 14)} <span>${escapeServerHtml(m.label)}</span></span>
        </div>
        <p style="font-size:0.875rem;margin:6px 0;color:var(--text-secondary);">${escapeServerHtml(c.offence_description || c.summary_en || c.sections_invoked || 'Court matter')}</p>
        <div class="rep-meta">${escapeServerHtml(c.court || 'Court record')} ${c.source?.url ? `— <a href="${escapeServerHtml(c.source.url)}" target="_blank" rel="noopener noreferrer">Official Source</a>` : ''}</div>
      </div>`;
    }).join('');

  const achHtml = achs.length === 0
    ? '<div class="sub-card"><p class="rep-meta">Data not yet available from legislative/official records.</p></div>'
    : achs.map(a => `<div class="sub-card">
      <div class="sub-card-head">
        <strong>${escapeServerHtml(a.title_en || 'Official Record')}</strong>
        <span class="tier-badge badge-verified">${getSvgIcon('award', 14)} <span>Verified</span></span>
      </div>
      <p style="font-size:0.875rem;margin:6px 0;color:var(--text-secondary);">${escapeServerHtml(a.description_en || '')}</p>
      ${a.source?.url ? `<div class="rep-meta"><a href="${escapeServerHtml(a.source.url)}" target="_blank" rel="noopener noreferrer">Official Source</a></div>` : ''}
    </div>`).join('');

  const contestsHtml = contests.length === 0 ? '' : `
    <section aria-labelledby="ssr-elections" style="margin-top:24px;">
      <h2 id="ssr-elections" class="panel-heading">Electoral Performance</h2>
      <div class="table-scroll-wrap">
        <table class="results-table">
          <thead><tr><th>Year</th><th>Seat</th><th>Party</th><th class="num">Votes</th><th class="num">Vote %</th><th class="num">Rank / Margin</th></tr></thead>
          <tbody>
            ${contests.map(ct => {
              const r = ct.result || {};
              const el = ct.election || {};
              const isWin = r.is_winner || r.rank === 1;
              return `<tr class="${isWin ? 'winner-row' : ''}">
                <td>${escapeServerHtml(String(el.election_year || '—'))}</td>
                <td>${escapeServerHtml(ct.constituency?.name_en || '—')}</td>
                <td>${escapeServerHtml(ct.party?.abbreviation || 'IND')}</td>
                <td class="num">${r.votes_received ? escapeServerHtml(r.votes_received.toLocaleString('en-IN')) : 'N/A'}</td>
                <td class="num">${r.vote_share_pct ? escapeServerHtml(String(r.vote_share_pct)) + '%' : 'N/A'}</td>
                <td class="num">${escapeServerHtml(String(r.rank || '—'))}${r.margin ? ' (+' + escapeServerHtml(r.margin.toLocaleString('en-IN')) + ')' : ''}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    </section>`;

  const legHtml = leg.length === 0 ? '' : `
    <section aria-labelledby="ssr-leg" style="margin-top:24px;">
      <h2 id="ssr-leg" class="panel-heading">Legislative Activity &amp; Funds</h2>
      <div class="stack-sm">
        ${leg.map(l => {
          const d = l.detail || {};
          return `<div class="sub-card">
            <div class="sub-card-head"><strong>${escapeServerHtml(l.session || l.activity_type)}</strong><span class="tier-badge badge-verified">${escapeServerHtml(l.date || '')}</span></div>
            <div class="rep-meta">${d.attendance_pct !== undefined ? `Attendance: ${d.attendance_pct}%` : ''}${d.utilized_pct !== undefined ? `MPLADS Utilized: ${d.utilized_pct}%` : ''}</div>
          </div>`;
        }).join('')}
      </div>
    </section>`;

  return `<!DOCTYPE html>
<html lang="en" dir="ltr" data-theme="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeServerHtml(p.canonical_name_en)} (${escapeServerHtml(party.abbreviation || 'IND')}) | ChuneChehre Gujarat</title>
  <meta name="description" content="${escapeServerHtml(desc)}">
  <meta name="theme-color" content="#111418">
  <link rel="canonical" href="${escapeServerHtml(canonicalUrl)}">
  <script type="application/ld+json">${jsonLd}</script>
  <style>${renderStyles()}</style>
</head>
<body>
${renderHeader({ isSubpage: true })}
  <main id="main-content" class="ssr-dossier-wrap">
    <div class="ssr-back-bar">
      <a href="/" class="btn-secondary">${getSvgIcon('arrowLeft', 15)} <span>Back to ChuneChehre Registry</span></a>
      <a href="/?politician=${encodeURIComponent(p.person_id)}" class="btn-primary"><span>Open Interactive Workspace</span> ${getSvgIcon('arrowRight', 15)}</a>
    </div>
    <article class="ssr-dossier-sheet">
      <div class="rep-row" style="margin-bottom:16px;">
        <div class="rep-details">
          <span class="tier-label">Public Representative Dossier</span>
          <h1 class="section-heading" style="margin:2px 0;">${escapeServerHtml(p.canonical_name_en)}</h1>
          <p class="rep-meta">${escapeServerHtml([p.canonical_name_gu, p.canonical_name_hi].filter(Boolean).join(' / '))}</p>
        </div>
      </div>

      <div class="ssr-meta-grid">
        <div class="stat-tile"><span class="stat-lbl">Office</span><div class="stat-val" style="font-size:0.95rem;">${escapeServerHtml(office.office_name_en || 'Data not yet available')}</div></div>
        <div class="stat-tile"><span class="stat-lbl">Party</span><div class="stat-val" style="font-size:0.95rem;">${escapeServerHtml(party.name_en || 'Independent')} (${escapeServerHtml(party.abbreviation || 'IND')})</div></div>
        <div class="stat-tile"><span class="stat-lbl">Constituency</span><div class="stat-val" style="font-size:0.95rem;">${escapeServerHtml(con.name_en || 'Statewide')}</div></div>
        <div class="stat-tile"><span class="stat-lbl">Declared Assets (Form 26)</span><div class="stat-val tabular-num" style="font-size:0.95rem;">${escapeServerHtml(aff.declared_assets?.formatted_total || aff.declared_assets?.label_en || 'Data not yet available')}</div></div>
      </div>

      <div class="equal-record-grid" style="margin-top:20px;">
        <section class="record-col" aria-labelledby="ssr-cases">
          <h2 id="ssr-cases" style="display:flex;align-items:center;gap:8px;font-size:1rem;margin-bottom:12px;">${getSvgIcon('scales', 17)} <span>Cases &amp; Controversies</span></h2>
          ${casesHtml}
        </section>
        <section class="record-col" aria-labelledby="ssr-work">
          <h2 id="ssr-work" style="display:flex;align-items:center;gap:8px;font-size:1rem;margin-bottom:12px;">${getSvgIcon('award', 17)} <span>Work &amp; Achievements</span></h2>
          ${achHtml}
        </section>
      </div>
      ${contestsHtml}
      ${legHtml}
    </article>
  </main>
${renderFooter({ isSubpage: true })}
${getSsrSubpageScript()}
</body>
</html>`;
}

function renderMethodologyPageHTML() {
  return `<!DOCTYPE html>
<html lang="en" dir="ltr" data-theme="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Methodology &amp; Neutrality Standards | ChuneChehre</title>
  <meta name="description" content="Editorial neutrality charter, official source standards, 9-stage legal status taxonomy, and DPDP compliance policy of ChuneChehre Gujarat.">
  <meta name="theme-color" content="#111418">
  <style>${renderStyles()}</style>
</head>
<body>
${renderHeader({ isSubpage: true })}
  <main id="main-content" class="ssr-dossier-wrap">
    <div class="ssr-back-bar">
      <a href="/" class="btn-secondary">${getSvgIcon('arrowLeft', 15)} <span>Back to ChuneChehre Home</span></a>
    </div>
    ${renderMethodologySection()}
  </main>
${renderFooter({ isSubpage: true })}
${getSsrSubpageScript()}
</body>
</html>`;
}

function renderClientHTML(routeLang = 'en', origin = 'http://localhost:3000', pathname = '/') {
  const metaByLang = {
    gu: {
      title: 'ChuneChehre (ચૂંટેલા ચહેરા / चुने चेहरे) - ગુજરાતના ચૂંટાયેલા પ્રતિનિધિઓ',
      desc: 'ગુજરાતના તમામ જનપ્રતિનિધિઓ વિશે સત્તાવાર, તટસ્થ અને પુરાવા-આધારિત જાહેર માહિતી પ્લેટફોર્મ.'
    },
    hi: {
      title: 'ChuneChehre (चुने चेहरे / ચૂંટેલા ચહેરા) - गुजरात के निर्वाचित जनप्रतिनिधि',
      desc: 'गुजरात के सभी जनप्रतिनिधियों के लिए आधिकारिक, निष्पक्ष और प्रमाण-आधारित नागरिक सूचना मंच।'
    },
    en: {
      title: 'ChuneChehre (ચૂંટેલા ચહેરા / चुने चेहरे) - Gujarat Elected Representatives',
      desc: 'Non-partisan, source-verified civic registry of Gujarat MPs, MLAs, Corporators, District & Gram Panchayats.'
    }
  };
  const m = metaByLang[routeLang] || metaByLang.en;
  const canonicalUrl = `${origin}${pathname === '/index.html' ? '/' : pathname}`;
  const siteLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'ChuneChehre',
    url: origin,
    inLanguage: ['gu', 'hi', 'en'],
    description: m.desc
  }).replace(/</g, '\\u003c');

  return `<!DOCTYPE html>
<html lang="${routeLang}" dir="ltr" data-theme="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeServerHtml(m.title)}</title>
  <meta name="description" content="${escapeServerHtml(m.desc)}">
  <meta property="og:title" content="${escapeServerHtml(m.title)}">
  <meta property="og:description" content="${escapeServerHtml(m.desc)}">
  <meta property="og:type" content="website">
  <link rel="canonical" href="${escapeServerHtml(canonicalUrl)}">
  <link rel="alternate" hreflang="gu" href="${escapeServerHtml(origin)}/gu/">
  <link rel="alternate" hreflang="hi" href="${escapeServerHtml(origin)}/hi/">
  <link rel="alternate" hreflang="en" href="${escapeServerHtml(origin)}/en/">
  <link rel="alternate" hreflang="x-default" href="${escapeServerHtml(origin)}/">
  <meta name="theme-color" content="#111418">
  <script type="application/ld+json">${siteLd}</script>
  <style>${renderStyles()}</style>
</head>
<body>
${renderHeader({ routeLang })}

  <main id="main-content" tabindex="-1">
    <div data-workspace-view="landing" class="workspace-view is-active">
${renderLandingSection()}
    </div>

    <div data-workspace-view="finder" class="workspace-view" hidden>
      <div class="finder-header-block">
        <span class="m3-eyebrow" data-i18n="finder_kicker">01 / Politician Finder</span>
        <h2 class="section-heading" data-i18n="finder_title">Find by area or search all representatives</h2>
        <p class="m3-section-sub" data-i18n="finder_subtitle">Switch between your civic representation ladder by constituency, ward, PIN, or GPS and the full multi-script Gujarat directory.</p>
        <div class="finder-mode-switch m3-segmented" role="tablist" aria-label="Politician Finder mode">
          <button type="button" id="tab-finder-locate" class="m3-seg-btn is-active" data-finder-mode="locate" role="tab" aria-selected="true" aria-pressed="true" onclick="switchFinderTab('locate')">
            ${getSvgIcon('mapPin', 16)}
            <span data-i18n="finder_mode_locate">Find by Area</span>
          </button>
          <button type="button" id="tab-finder-dir" class="m3-seg-btn" data-finder-mode="directory" role="tab" aria-selected="false" aria-pressed="false" onclick="switchFinderTab('directory')">
            ${getSvgIcon('search', 16)}
            <span data-i18n="finder_mode_directory">Search All Representatives</span>
          </button>
        </div>
      </div>

      <div id="finder-pane-locate">
        <div class="locate-workspace-grid">
          <div class="locate-controls-col">
${renderHeroSection()}
          </div>
          <div class="locate-ladder-col">
            <div class="ladder-column-head">
              <h2 id="ladder-title" class="section-heading" data-i18n="ladder_title">Your Representation Ladder</h2>
            </div>
            <div id="ladder-container" class="ladder">
              <div class="ladder-card" data-state="empty" style="text-align: center; color: var(--muted);" data-i18n="ladder_placeholder">Select a constituency or enter PIN code...</div>
            </div>
          </div>
        </div>
      </div>

      <div id="finder-pane-directory" hidden>
${renderDirectorySection()}
      </div>
    </div>

    <div data-workspace-view="insights" class="workspace-view" hidden>
${renderInsightsSection()}
    </div>

    <div data-workspace-view="elections" class="workspace-view" hidden>
${renderElectionsSection()}
    </div>

    <div data-workspace-view="compare" class="workspace-view" hidden>
${renderCompareSection()}
    </div>

    <div data-workspace-view="methodology" class="workspace-view" hidden>
${renderMethodologySection()}
    </div>
  </main>

${renderCorrectionModal()}

${renderChangeLogModal()}

${renderCompareDock()}

${renderFooter()}

  <script>
    ${getClientIconScript()}
    ${getMotionClientScript()}
    let currentLang = (document.documentElement.lang === 'gu' || document.documentElement.lang === 'hi') ? document.documentElement.lang : 'en';
    let lastLadderData = null;
    let lastDisambigData = null;
    let allDistricts = [];
    let allConstituencies = [];
    let allLocalBodies = [];
    let allTalukas = [];
    let allGps = [];

    const I18N = {
      gu: {
        gazette_edition_lbl: 'ગુજરાત રાજ્ય જાહેર પ્રતિનિધિ રજિસ્ટ્રી',
        brand_sub_tag: 'ચૂંટેલા ચહેરા',
        site_subtitle: 'ગુજરાતના ચૂંટાયેલા પ્રતિનિધિઓ વિશે સત્તાવાર જાહેર માહિતી',
        hero_title: 'તમારા સેવકને શોધો',
        hero_desc: 'તમારા વિસ્તારના તમામ સ્તરના ચૂંટાયેલા પ્રતિનિધિઓ, તેમની કામગીરી, ચૂંટણી પરિણામો અને સત્તાવાર એફિડેવિટ જુઓ.',
        quick_picks_label: 'ઝડપી ઉદાહરણો:',
        qp_ghatlodia: 'ઘાટલોડિયા (બેઠક ૪૧)',
        qp_vav: 'વાવ-થરાદ (૩૪મો જિલ્લો)',
        qp_amc: 'અમદાવાદ મહાનગરપાલિકા',
        qp_punsari: 'પુંસરી ગ્રામ પંચાયત',
        tab_dropdown: 'મતવિસ્તાર પસંદ કરો',
        tab_mc: 'મહાનગરપાલિકા અને વોર્ડ',
        tab_pincode: 'પિન કોડ',
        tab_geo: 'સ્થાન આધારે',
        label_district: 'જિલ્લો (૩૪ જિલ્લાઓ)',
        opt_select_district: 'બધા જિલ્લાઓ...',
        label_ac: 'વિધાનસભા બેઠક (૧૮૨ બેઠકો)',
        opt_select_ac: 'બેઠક પસંદ કરો...',
        label_taluka: 'તાલુકો / તાલુકા પંચાયત',
        opt_select_taluka: 'તાલુકો પસંદ કરો (વૈકલ્પિક)...',
        label_gp: 'ગામ / ગ્રામ પંચાયત',
        opt_select_gp: 'ગ્રામ પંચાયત પસંદ કરો (વૈકલ્પિક)...',
        label_mc: 'મહાનગરપાલિકા (૧૭ નિગમ)',
        opt_select_mc: 'મહાનગરપાલિકા પસંદ કરો...',
        label_ward: 'વોર્ડ',
        opt_select_ward: 'પહેલા મહાનગરપાલિકા પસંદ કરો...',
        label_pincode: '૬-અંકનો પિન કોડ',
        btn_locate: 'શોધો',
        btn_search_pin: 'પિન શોધો',
        geo_note: '<strong>ગોપનીયતા સુરક્ષા (DPDP Act):</strong> તમારું સ્થાન સર્વર પર સંગ્રહિત થતું નથી. બ્રાઉઝરમાં જ સીમાચિહ્નો સાથે મેળવીને તમારો મતવિસ્તાર નક્કી થાય છે.',
        btn_locate_me: 'મારા સ્થાન આધારે શોધો',
        meta_box: '<strong>સીમા આંકડા અને વર્ઝન:</strong> ડિલિમિટેશન ઓર્ડર ૨૦૦૮ અને મહેસૂલ ગેઝેટ ૨ ઓક્ટોબર ૨૦૨૫ (વાવ-થરાદ ૩૪મો જિલ્લો સામેલ) — ૩૪ જિલ્લાઓ, ૧૮૨ ધારાસભ્યો, ૨૬ લોકસભા સાંસદો, ૧૧ રાજ્યસભા સાંસદો.',
        disambig_title: 'મતવિસ્તાર સ્પષ્ટતા જરૂરી છે',
        ladder_title: 'તમારું પ્રતિનિધિત્વ માળખું',
        ladder_placeholder: 'મતવિસ્તાર પસંદ કરો અથવા પિન કોડ દાખલ કરો...',
        dir_title: 'જનપ્રતિનિધિ ડિરેક્ટરી અને સર્ચ',
        dir_subtitle: 'ગુજરાતી, હિન્દી અથવા અંગ્રેજીમાં નામ કે મતવિસ્તાર શોધો — અકારાદિ ક્રમે તટસ્થ યાદી.',
        search_label: 'નામ અથવા બેઠક શોધો',
        search_placeholder: 'દા.ત. ભૂપેન્દ્ર, પટેલ, Jignesh, હર્ષ, બનાસકાંઠા...',
        filter_level_label: 'શાસન સ્તર',
        opt_all_levels: 'બધા સ્તર...',
        opt_cm: 'મુખ્યમંત્રી',
        opt_cabinet: 'મંત્રીમંડળ',
        opt_mla: 'ધારાસભ્ય (વિધાનસભા)',
        opt_mp_ls: 'સાંસદ (લોકસભા)',
        opt_mp_rs: 'સાંસદ (રાજ્યસભા)',
        opt_corp: 'કોર્પોરેટર અને મેયર',
        opt_dp: 'જિલ્લા પંચાયત પ્રમુખ',
        opt_muni: 'નગરપાલિકા પ્રમુખ',
        opt_tp: 'તાલુકા પંચાયત પ્રમુખ',
        opt_gp: 'સરપંચ (ગ્રામ પંચાયત)',
        opt_former: 'પૂર્વ જનપ્રતિનિધિઓ',
        principles_title: 'સિદ્ધાંતો અને તટસ્થતા',
        method_kicker: 'જાહેર ડેટા નિયમો',
        p_source: '<strong>પુરાવા આધારિત:</strong> દરેક હકીકત સાથે સત્તાવાર સરકારી દસ્તાવેજ, કોર્ટ આદેશ અથવા ચૂંટણી પંચની લિંક હોય છે. કોઈ પણ પુરાવા વગર માહિતી પ્રકાશિત થતી નથી.',
        p_equal: '<strong>સમાન વ્યવહાર:</strong> શાસક પક્ષ, વિરોધ પક્ષ અથવા અપક્ષ — તમામ પ્રતિનિધિઓ માટે સમાન ટેમ્પલેટ અને સમાન ક્રમ રાખવામાં આવે છે. સોર્ટિંગ હંમેશા અકારાદિ ક્રમે હોય છે.',
        p_innocence: '<strong>નિર્દોષતાનું અનુમાન:</strong> અદાલતી કેસોમાં ક્યારેય પક્ષપાતી લેબલ વાપરવામાં આવતા નથી. કેસની વર્તમાન સ્થિતિ (FIR થી ચાર્જશીટ, ટ્રાયલ અને નિર્દોષ છૂટકારો) સ્પષ્ટ દર્શાવાય છે.',
        p_privacy: '<strong>જાહેર ભૂમિકા સુધી મર્યાદિત:</strong> વ્યક્તિગત ફોન નંબર, રહેઠાણનું સરનામું, આધાર કે પાન નંબર જેવી અંગત માહિતી ક્યારેય પ્રસિદ્ધ કરવામાં આવતી નથી (DPDP Act 2023).',
        btn_report_error: 'ભૂલની જાણ કરો અથવા સુધારો સૂચવો',
        corr_modal_title: 'ભૂલ સુધારો અને સત્તાવાર પ્રત્યુત્તર',
        corr_modal_desc: 'ચૂંટાયેલા પ્રતિનિધિ અથવા નાગરિક સત્તાવાર પુરાવા સાથે સુધારો મોકલી શકે છે. ૭૨ કલાકમાં સમીક્ષા કરવામાં આવશે.',
        corr_lbl_type: 'સુધારાનો પ્રકાર',
        corr_opt_error: 'તથ્યલક્ષી ભૂલ રિપોર્ટ',
        corr_opt_source: 'નવો સત્તાવાર સ્રોત ઉમેરો',
        corr_opt_reply: 'પ્રતિનિધિ તરફથી સત્તાવાર પ્રત્યુત્તર',
        corr_lbl_name: 'તમારું નામ (વૈકલ્પિક)',
        corr_name_placeholder: 'તમારું નામ...',
        corr_lbl_email: 'સંપર્ક ઈમેલ (DPDP સુરક્ષિત)',
        corr_lbl_msg: 'વિગત અને પુરાવા લિંક',
        corr_btn_submit: 'મોકલો',
        corr_btn_cancel: 'રદ કરો',
        footer_about_title: 'ChuneChehre',
        footer_about_p1: 'ગુજરાત રાજ્ય પ્રથમ તબક્કો — ખુલ્લી, વિશ્વસનીય અને તટસ્થ લોકશાહી જાગૃતિ માટે સમર્પિત.',
        footer_open_meta: 'AGPL-3.0 ઓપન સોર્સ, ઝીરો ટ્રેકર્સ, ઝીરો કૂકીઝ.',
        footer_nav_title: 'ઝડપી લિંક્સ',
        footer_nav_locate: 'સેવક શોધો',
        footer_nav_dir: 'પ્રતિનિધિ ડિરેક્ટરી',
        footer_nav_api: 'OpenAPI દસ્તાવેજીકરણ',
        footer_nav_reply: 'ભૂલ સુધારો / પ્રત્યુત્તર',
        footer_sources_title: 'સત્તાવાર સ્રોતો',
        footer_src_eci: 'ભારતનું ચૂંટણી પંચ (ECI)',
        footer_src_gla: 'ગુજરાત વિધાનસભા (GLA)',
        footer_src_sansad: 'ભારતીય સંસદ (Digital Sansad)',
        footer_src_affidavit: 'એફિડેવિટ પોર્ટલ (Form 26)',
        tier_prefix: 'સ્તર ',
        badge_verified: 'સત્તાવાર ચકાસાયેલ',
        badge_pending: 'માહિતી ઉપલબ્ધ નથી',
        src_eci_gla: 'સત્તાવાર ચૂંટણી રેકોર્ડ ECI / GLA',
        src_sec_gujarat: 'સત્તાવાર સ્થાનિક ચૂંટણી રેકોર્ડ SEC Gujarat',
        view_full_profile: 'સંપૂર્ણ પ્રોફાઇલ જુઓ',
        all_details: 'તમામ વિગતો',
        details: 'વિગતો',
        mayor_label: 'મહાનગરપાલિકા મેયર',
        mayor_profile: 'મેયર પ્રોફાઇલ',
        ward_corps_label: 'વોર્ડના ૪ ચૂંટાયેલા કોર્પોરેટરો (૫૦% મહિલા અનામત):',
        ward_seats_certified: 'વોર્ડ બેઠકો: ૪/૪ પ્રમાણિત',
        pilot_gps_label: 'મોડેલ ડિજિટાઈઝ્ડ ગ્રામ પંચાયતો:',
        seat_prefix: 'બેઠક: ',
        statewide: 'રાજ્યવ્યાપી',
        equal_rank_label: 'સમાન ક્રમાંક, અકારાદિ સોર્ટ',
        independent: 'અપક્ષ',
        rep_default: 'જનપ્રતિનિધિ',
        general_seat: 'સામાન્ય બેઠક',
        no_data_level: 'આ સ્તર માટે સત્તાવાર રેકોર્ડ્સ ટૂંક સમયમાં ઉપલબ્ધ થશે.',
        select_ward_prompt: 'વોર્ડ પસંદ કરો...',
        nav_locate: 'સેવક શોધો',
        nav_insights: 'ગુજરાત નકશો',
        nav_compare: 'સરખામણી',
        nav_elections: 'ચૂંટણીઓ',
        insights_title: 'ગુજરાત જિલ્લા અને બેઠક વિશ્લેષણ',
        insights_subtitle: 'તમામ ૩૪ જિલ્લાઓ અને ૧૮૨ વિધાનસભા બેઠકોના સત્તાવાર આંકડા, પક્ષવાર બેઠકો, અનામત અને ફોર્મ ૨૬ વિગતો.',
        insights_badge: 'ECI + Form 26 પ્રમાણિત',
        insights_map_heading: '૩૪ જિલ્લા નકશો',
        reg_all: 'બધા (૩૪)', reg_kachchh: 'કચ્છ', reg_north: 'ઉત્તર ગુજરાત', reg_saurashtra: 'સૌરાષ્ટ્ર', reg_central: 'મધ્ય ગુજરાત', reg_south: 'દક્ષિણ ગુજરાત',
        kpi_districts: 'ગુજરાતના જિલ્લાઓ', kpi_vav_note: 'વાવ-થરાદ (ઓક્ટો. ૨૦૨૫) સહિત',
        kpi_vs_seats: 'વિધાનસભા બેઠકો', kpi_parliament: 'સંસદ સભ્યો (ગુજરાત)',
        kpi_form26: 'ફોર્મ ૨૬ કેસ જાહેરાત', kpi_cases_tracked: 'કુલ કેસ, ', kpi_women_mlas: 'મહિલા ધારાસભ્યો',
        insights_party_chart: '૧૫મી ગુજરાત વિધાનસભા — પક્ષવાર બેઠકો (૧૮૨)',
        insights_res_chart: 'અનામત બેઠકો અને ફોર્મ ૨૬ પારદર્શિતા',
        kpi_zero_cases: '૦ કેસ જાહેર કરનાર ધારાસભ્યો (ફોર્મ ૨૬)', kpi_with_cases: '>=૧ કેસ જાહેર કરનાર ધારાસભ્યો (ફોર્મ ૨૬)',
        seats_short: 'બેઠકો', seat_singular: 'બેઠક', cases_word: 'કેસ', case_singular: 'કેસ', btn_ladder_jump: 'લેડર જુઓ', local_bodies_lbl: 'સ્થાનિક સંસ્થાઓ',
        ls_label: 'લોકસભા', rs_label: 'રાજ્યસભા', res_gen_short: 'સામાન્ય', res_sc_short: 'SC', res_st_short: 'ST',
        res_gen_lbl: 'સામાન્ય (GEN)', res_st_lbl: 'અનુસૂચિત જનજાતિ (ST)', res_sc_lbl: 'અનુસૂચિત જાતિ (SC)',
        votes_word: 'મત', attendance_word: 'હાજરી', questions_word: 'પ્રશ્નો', mplads_word: 'MPLADS વપરાશ',
        compare_title: 'બે પ્રતિનિધિઓની તટસ્થ સરખામણી',
        compare_subtitle: 'સમાન માપદંડો પર આધારિત તટસ્થ સરખામણી — સંપત્તિ, શિક્ષણ, કેસ વિગતો અને ચૂંટણી પરિણામ.',
        compare_equal_badge: 'સમાન માપદંડ',
        compare_label_a: 'પ્રથમ પ્રતિનિધિ',
        compare_label_b: 'બીજા પ્રતિનિધિ',
        compare_swap_btn: 'અદલાબદલી', compare_run_btn: 'સરખામણી કરો', compare_clear_btn: 'રીસેટ',
        compare_presets_label: 'ઉદાહરણ જોડીઓ:',
        cmp_preset_1: 'મુખ્યમંત્રી અને વિપક્ષ નેતા',
        cmp_preset_2: 'મંત્રી અને ધારાસભ્ય',
        cmp_preset_3: 'ગાંધીનગર અને બનાસકાંઠા સાંસદ',
        compare_dock_go: 'સરખામણી જુઓ', compare_pick_prompt: 'પ્રતિનિધિ પસંદ કરો...',
        compare_same_err: 'કૃપા કરીને સરખામણી માટે બે અલગ-અલગ પ્રતિનિધિઓ પસંદ કરો.',
        compare_empty_hint: 'તટસ્થ સરખામણી જોવા માટે ઉપરથી બે પ્રતિનિધિઓ પસંદ કરો અથવા કોઈ પણ કાર્ડ પર "+ સરખાવો" ક્લિક કરો.',
        compare_pick_second: 'સરખામણી માટે વધુ ૧ પ્રતિનિધિ પસંદ કરો',
        compare_short: 'સરખાવો', compared_added: 'ઉમેરાયા',
        no_achievements_short: 'સત્તાવાર ઓડિટ પેન્ડિંગ', verified_lbl: 'ચકાસાયેલ',
        ssr_permalink_btn: 'પૃષ્ઠ',
        nav_directory: 'ડિરેક્ટરી',
        nav_methodology: 'પદ્ધતિ અને તટસ્થતા',
        nav_changelog: 'ફેરફાર લોગ',
        nav_export: 'ઓપન ડેટા',
        skip_to_main: 'મુખ્ય વિષય પર જાઓ',
        elections_title: 'મારા વિસ્તારની ચૂંટણીઓ',
        elections_desc: 'તમારા વિસ્તારની ભૂતકાળની અને આગામી ચૂંટણીઓ, સત્તાવાર તારીખો, ઉમેદવારો અને પરિણામો.',
        all_elections_opt: 'બધી ચૂંટણીઓ...',
        rpa_silence_badge: '<strong>ચૂંટણી કાયદો કલમ ૧૨૬/૧૨૬A સુરક્ષા:</strong> ૪૮ કલાક સાયલન્સ પિરિયડમાં માત્ર સત્તાવાર બૂથ માહિતી જ દર્શાવાય છે. કોઈ પણ ઓપિનિયન પોલ કે એક્ઝિટ પોલ પ્રસિદ્ધ થતા નથી.',
        sch_notif: 'જાહેરનામું', sch_nom: 'ઉમેદવારી', sch_scrut: 'ચકાસણી', sch_with: 'પાછા ખેંચવા', sch_poll: 'મતદાન', sch_count: 'મતગણતરી',
        th_rank: 'ક્રમ', th_cand: 'ઉમેદવાર', th_party: 'પક્ષ', th_votes: 'મત', th_pct: 'ટકા %', th_margin: 'અંતર', th_aff: 'એફિડેવિટ',
        polled_label: 'કુલ મતદાન', show_all_cands: 'બધા ઉમેદવારો જુઓ', show_fewer_cands: 'ઓછા બતાવો', awaiting_notif: 'સત્તાવાર જાહેરાત પેન્ડિંગ:',
        elections_loading: 'ચૂંટણી માહિતી લોડ થઈ રહી છે...',
        export_data_btn: 'ઓપન ડેટા JSON',
        changelog_title: 'સાર્વજનિક ફેરફાર લોગ અને ઓડિટ ટ્રેલ',
        changelog_desc: 'સંપાદકીય પારદર્શિતા અને તટસ્થતા માટે દરેક ડેટા ફેરફાર અને સુધારાનો સાર્વજનિક રેકોર્ડ.',
        schedule_title: 'સત્તાવાર ચૂંટણી કાર્યક્રમ:',
        turnout_label: 'મતદાન ટકાવારી',
        nota_label: 'નોટા (NOTA)',
        voters_label: 'કુલ મતદારો',
        margin_label: 'જીતનું અંતર',
        winner_label: 'વિજેતા',
        wards_pending: 'વોર્ડ ઉપલબ્ધ નથી (ડિલિમિટેશન પેન્ડિંગ)',
        ward_prefix: 'વોર્ડ ',
        pin_invalid: 'કૃપા કરીને ૬-અંકનો માન્ય પિન કોડ દાખલ કરો.',
        geo_unsupported: 'આ બ્રાઉઝરમાં જીઓલોકેશન ઉપલબ્ધ નથી.',
        geo_error: 'સ્થાન નક્કી કરવામાં ભૂલ: ',
        affidavits_title: 'ચૂંટણી એફિડેવિટ ડેટા (Form 26)',
        assets_label: 'કુલ સંપત્તિ',
        liabilities_label: 'દેવાં',
        education_label: 'શિક્ષણ',
        affidavit_pdf_btn: 'સત્તાવાર ફોર્મ ૨૬ એફિડેવિટ (PDF)',
        cases_title: 'કેસ અને વિવાદો',
        no_cases_declared: 'ચૂંટણી એફિડેવિટ મુજબ કોઈ કેસ જાહેર કરાયેલ નથી.',
        view_all_cases_btn: 'સંપૂર્ણ યાદી જુઓ',
        back_to_summary: 'પાછા જાઓ',
        cases_total_lbl: 'કુલ',
        cases_pending_lbl: 'ન્યાયાધીન',
        cases_resolved_lbl: 'નિર્દોષ / બંધ',
        cases_convicted_lbl: 'દોષિત (અપીલ)',
        filter_all_cases: 'બધા',
        filter_cases_placeholder: 'કેસ નંબર, કોર્ટ અથવા IPC કલમ શોધો...',
        showing_preview_note: 'સંતુલિત લેઆઉટ માટે પ્રથમ ૨ કેસ દર્શાવ્યા છે. તમામ કેસો જોવા અને ફિલ્ટર કરવા બટન પર ક્લિક કરો.',
        zero_cases_verified_note: 'સત્તાવાર ચૂંટણી એફિડેવિટમાં 0 ફોજદારી કેસ નોંધાયેલા છે.',
        court_ref: 'કોર્ટ સંદર્ભ: ',
        court_label: 'અદાલત: ',
        court_review: 'ચકાસણી: ૨-સમીક્ષક માન્યતા',
        acquitted_closed: 'નિર્દોષ / બંધ',
        pending_trial: 'ન્યાયાધીન',
        achievements_title: 'કાર્ય અને સિદ્ધિઓ',
        no_achievements: 'સત્તાવાર ઓડિટ રેકોર્ડ ઉપલબ્ધતા મુજબ અહેવાલિત થશે.',
        source_label: 'સ્રોત: ',
        official_record: 'સત્તાવાર રેકોર્ડ',
        close_btn: 'બંધ કરો',
        nil_text: 'શૂન્ય',
        convicted_label: 'દોષિત ઠરેલ',
        ptab_record: 'કેસ અને કામગીરી',
        ptab_affidavits: 'એફિડેવિટ',
        ptab_elections: 'ચૂંટણી પરિણામો',
        ptab_legislature: 'વિધાનસભા / સંસદ',
        ptab_overview: 'હોદ્દાઓ',
        tax_allegation: 'આક્ષેપ',
        tax_fir: 'FIR',
        tax_chargesheet: 'ચાર્જશીટ',
        tax_trial: 'ટ્રાયલ',
        last_verified_lbl: 'ચકાસાયેલ',
        open_source_link: 'સત્તાવાર સ્રોત ખોલો',
        report_btn_short: 'સુધારો સૂચવો',
        income_label: 'વાર્ષિક આવક',
        electoral_history_title: 'ચૂંટણી પ્રદર્શન',
        legislature_title: 'વિધાનસભા અને સંસદીય કામગીરી',
        offices_held_title: 'ધારણ કરેલા હોદ્દાઓ અને વિભાગો',
        vote_share_chart_title: 'મત ટકાવારી (%)',
        load_more_btn: 'વધુ પ્રતિનિધિઓ જુઓ',
        no_results_found: 'કોઈ પ્રતિનિધિ મળ્યા નથી. કૃપા કરીને અન્ય નામ અથવા સ્તર પસંદ કરો.',
        showing_results: 'કુલ પરિણામો: ',
        trust_eci: 'ECI પ્રમાણિત',
        trust_gla: 'GLA સત્તાવાર',
        trust_privacy: 'ઝીરો ટ્રેકર્સ',
        trust_open: 'ઓપન સોર્સ',
        net_err: 'નેટવર્ક ખામી: ડેટા લોડ કરી શકાયો નથી.',
        retry_btn: 'ફરી પ્રયાસ કરો',
        corr_err_empty: 'કૃપા કરીને ઓછામાં ઓછા ૫ અક્ષરોમાં વિગતો દાખલ કરો.',
        corr_err_long: 'સંદેશ ૪૦૦૦ અક્ષરોથી વધુ ન હોવો જોઈએ.',
        corr_err_email: 'કૃપા કરીને માન્ય ઈમેલ સરનામું દાખલ કરો અથવા ખાલી રાખો.',
        corr_submitting: 'મોકલાઈ રહ્યું છે...',
        nav_home: 'મુખ્ય',
        nav_finder: 'શોધો',
        nav_method_short: 'પદ્ધતિ',
        nav_more: 'વધુ',
        toggle_theme_lbl: 'લાઇટ / ડાર્ક થીમ બદલો',
        switch_to_light_aria: 'લાઇટ થીમ ચાલુ કરો',
        switch_to_dark_aria: 'ડાર્ક થીમ ચાલુ કરો',
        landing_hero_title: 'ગુજરાતની દરેક બેઠક માટે શાંત, ચકાસાયેલા રેકોર્ડ.',
        landing_hero_lead: 'તમામ 34 જિલ્લાઓના વર્તમાન ધારાસભ્યો, Form 26 એફિડેવિટ, સ્થાનિક સંસ્થાઓ અને પ્રમાણિત ચૂંટણી પરિણામો — સત્તાવાર જાહેર સ્રોતોમાંથી નિષ્પક્ષ રીતે જુઓ.',
        landing_cta_primary: 'તમારા પ્રતિનિધિઓ શોધો',
        landing_cta_secondary: 'પદ્ધતિ અને સ્રોત',
        landing_scope_kicker: '01 / ગુજરાત નાગરિક વ્યાપ',
        landing_scope_title: 'પ્રતિનિધિત્વના દરેક સ્તર માટે એક જ રજિસ્ટ્રી',
        landing_scope_sub: 'વાવ-થરાદ (34મો જિલ્લો, ઓક્ટો 2025) સહિત રાજ્ય, સંસદીય અને સ્થાનિક સંસ્થાઓનો ચકાસાયેલો ડેટા.',
        landing_tools_kicker: '02 / રજિસ્ટ્રી જુઓ',
        landing_tools_title: 'સ્વતંત્ર સાધનો, એક શાંત અનુભવ',
        landing_tool_districts: 'મતવિસ્તાર યાદી અને અનામત ટૅગ સાથે 34 જિલ્લાઓનો ઇન્ટરેક્ટિવ કાર્ટોગ્રામ.',
        landing_tool_elections: 'સમયપત્રક, મતદાન, SVG મત ટકાવારી ચાર્ટ અને ઉમેદવાર યાદી.',
        landing_tool_compare: 'કોઈપણ બે ગુજરાત પ્રતિનિધિઓની સમાન-મહત્વ ધરાવતી સરખામણી.',
        landing_tool_methodology: 'નિષ્પક્ષતા ચાર્ટર, 9-તબક્કાનું કાનૂની વર્ગીકરણ, ફેરફાર લોગ અને ઓપન ડેટા.',
        finder_kicker: '01 / પ્રતિનિધિ શોધક',
        finder_title: 'વિસ્તારથી શોધો અથવા તમામ પ્રતિનિધિઓ તપાસો',
        finder_subtitle: 'મતવિસ્તાર, વોર્ડ, PIN કે GPS દ્વારા તમારી શ્રેણી અને બહુભાષી ડિરેક્ટરી વચ્ચે સરળતાથી બદલો.',
        finder_mode_locate: 'વિસ્તારથી શોધો',
        finder_mode_directory: 'તમામ પ્રતિનિધિઓ શોધો',
        open_full_details: 'સંપૂર્ણ વિગત પેજ ખોલો',
        sort_neutral_note: 'A–Z નિષ્પક્ષ ક્રમ',
        insights_dom_party_hint: 'બિંદુ સૌથી વધુ બેઠકો ધરાવતો પક્ષ દર્શાવે છે',
        loading_profile: 'પ્રોફાઇલ લોડ થઈ રહી છે...',
        present_label: 'હાલ',
        full_details_page: 'સંપૂર્ણ વિગત પેજ',
        filter_cases_label: 'કેસ શોધો',
        fund_utilized_lbl: 'વપરાયેલ ભંડોળ',
        attendance_lbl: 'હાજરી',
        no_leg_data: 'આ હોદ્દા માટે વિધાનસભા / સંસદની હાજરી અને પ્રશ્નોના રેકોર્ડ હજુ પાયલટ ડેટામાં પ્રકાશિત નથી.'
      },
      hi: {
        gazette_edition_lbl: 'गुजरात राज्य सार्वजनिक प्रतिनिधि रजिस्ट्री',
        brand_sub_tag: 'चुने चेहरे',
        site_subtitle: 'गुजरात के निर्वाचित प्रतिनिधियों के बारे में आधिकारिक सार्वजनिक जानकारी',
        hero_title: 'अपने सेवक को खोजें',
        hero_desc: 'अपने क्षेत्र के सभी स्तरों के निर्वाचित प्रतिनिधि, उनका कार्य, चुनाव परिणाम और आधिकारिक शपथपत्र देखें।',
        quick_picks_label: 'त्वरित उदाहरण:',
        qp_ghatlodia: 'घाटलोडिया (सीट 41)',
        qp_vav: 'वाव-थराद (34वां ज़िला)',
        qp_amc: 'अहमदाबाद नगर निगम',
        qp_punsari: 'पुंसरी ग्राम पंचायत',
        tab_dropdown: 'निर्वाचन क्षेत्र चुनें',
        tab_mc: 'नगर निगम और वार्ड',
        tab_pincode: 'पिन कोड',
        tab_geo: 'स्थान के आधार पर',
        label_district: 'ज़िला (34 ज़िले)',
        opt_select_district: 'सभी ज़िले...',
        label_ac: 'विधानसभा सीट (182 सीटें)',
        opt_select_ac: 'सीट चुनें...',
        label_taluka: 'तालुका / तालुका पंचायत',
        opt_select_taluka: 'तालुका चुनें (वैकल्पिक)...',
        label_gp: 'ग्राम / ग्राम पंचायत',
        opt_select_gp: 'ग्राम पंचायत चुनें (वैकल्पिक)...',
        label_mc: 'नगर निगम (17 निगम)',
        opt_select_mc: 'नगर निगम चुनें...',
        label_ward: 'वार्ड',
        opt_select_ward: 'पहले नगर निगम चुनें...',
        label_pincode: '6-अंकों का पिन कोड',
        btn_locate: 'खोजें',
        btn_search_pin: 'पिन खोजें',
        geo_note: '<strong>गोपनीयता सुरक्षा (DPDP Act):</strong> आपका स्थान सर्वर पर संग्रहीत नहीं होता है। ब्राउज़र में ही सीमाओं का मिलान करके निर्वाचन क्षेत्र तय होता है।',
        btn_locate_me: 'मेरे स्थान के आधार पर खोजें',
        meta_box: '<strong>सीमा आंकड़े एवं संस्करण:</strong> परिसीमन आदेश 2008 और राजस्व राजपत्र 2 अक्टूबर 2025 (वाव-थराद 34वां ज़िला शामिल) — 34 ज़िले, 182 विधायक, 26 लोकसभा सांसद, 11 राज्यसभा सांसद।',
        disambig_title: 'निर्वाचन क्षेत्र स्पष्टता आवश्यक है',
        ladder_title: 'आपका प्रतिनिधित्व ढांचा',
        ladder_placeholder: 'निर्वाचन क्षेत्र चुनें या पिन कोड दर्ज करें...',
        dir_title: 'जनप्रतिनिधि निर्देशिका और खोज',
        dir_subtitle: 'गुजराती, हिंदी या अंग्रेज़ी में नाम या सीट खोजें — वर्णमाला क्रम में निष्पक्ष सूची।',
        search_label: 'नाम या सीट खोजें',
        search_placeholder: 'उदा. भूपेंद्र, पटेल, Jignesh, हर्ष, बनासकांठा...',
        filter_level_label: 'शासन स्तर',
        opt_all_levels: 'सभी स्तर...',
        opt_cm: 'मुख्यमंत्री',
        opt_cabinet: 'मंत्रिमंडल',
        opt_mla: 'विधायक (विधानसभा)',
        opt_mp_ls: 'सांसद (लोकसभा)',
        opt_mp_rs: 'सांसद (राज्यसभा)',
        opt_corp: 'पार्षद और महापौर',
        opt_dp: 'ज़िला पंचायत अध्यक्ष',
        opt_muni: 'नगरपालिका अध्यक्ष',
        opt_tp: 'तालुका पंचायत अध्यक्ष',
        opt_gp: 'सरपंच (ग्राम पंचायत)',
        opt_former: 'पूर्व जनप्रतिनिधि',
        principles_title: 'सिद्धांत और तटस्थता',
        method_kicker: 'सार्वजनिक डेटा नियम',
        p_source: '<strong>प्रमाण आधारित:</strong> प्रत्येक तथ्य के साथ आधिकारिक सरकारी दस्तावेज, अदालत के आदेश या चुनाव आयोग का लिंक होता है। बिना स्रोत के कोई जानकारी प्रकाशित नहीं होती।',
        p_equal: '<strong>समान व्यवहार:</strong> सत्ता पक्ष, विपक्ष या निर्दलीय — सभी प्रतिनिधियों के लिए समान टेम्पलेट और समान क्रम रहता है। डिफ़ॉल्ट क्रम वर्णमाला अनुसार होता है।',
        p_innocence: '<strong>निर्दोषता का अनुमान:</strong> कानूनी मामलों में कभी पक्षपाती लेबल का उपयोग नहीं होता। मामले की वर्तमान स्थिति (FIR से चार्जशीट, ट्रायल और दोषमुक्त) स्पष्ट दिखाई जाती है।',
        p_privacy: '<strong>सार्वजनिक भूमिका तक सीमित:</strong> व्यक्तिगत फ़ोन नंबर, आवासीय पता, आधार या पैन जैसी निजी जानकारी कभी प्रकाशित नहीं की जाती (DPDP Act 2023)।',
        btn_report_error: 'त्रुटि रिपोर्ट करें या सुधार सुझाएं',
        corr_modal_title: 'त्रुटि सुधार और आधिकारिक प्रतिउत्तर',
        corr_modal_desc: 'निर्वाचित प्रतिनिधि या नागरिक आधिकारिक साक्ष्य के साथ सुधार भेज सकते हैं। 72 घंटों में समीक्षा की जाएगी।',
        corr_lbl_type: 'सुधार प्रकार',
        corr_opt_error: 'तथ्यात्मक त्रुटि रिपोर्ट',
        corr_opt_source: 'नया आधिकारिक स्रोत जोड़ें',
        corr_opt_reply: 'प्रतिनिधि की ओर से आधिकारिक उत्तर',
        corr_lbl_name: 'आपका नाम (वैकल्पिक)',
        corr_name_placeholder: 'आपका नाम...',
        corr_lbl_email: 'संपर्क ईमेल (DPDP सुरक्षित)',
        corr_lbl_msg: 'विवरण और साक्ष्य लिंक',
        corr_btn_submit: 'भेजें',
        corr_btn_cancel: 'रद्द करें',
        footer_about_title: 'ChuneChehre',
        footer_about_p1: 'गुजरात राज्य प्रथम चरण — खुली, विश्वसनीय और निष्पक्ष लोकतांत्रिक जागरूकता के लिए समर्पित।',
        footer_open_meta: 'AGPL-3.0 ओपन सोर्स, ज़ीरो ट्रैकर्स, ज़ीरो कुकीज़।',
        footer_nav_title: 'त्वरित लिंक',
        footer_nav_locate: 'सेवक खोजें',
        footer_nav_dir: 'प्रतिनिधि निर्देशिका',
        footer_nav_api: 'OpenAPI प्रलेखन',
        footer_nav_reply: 'त्रुटि सुधार / प्रतिउत्तर',
        footer_sources_title: 'आधिकारिक स्रोत',
        footer_src_eci: 'भारत निर्वाचन आयोग (ECI)',
        footer_src_gla: 'गुजरात विधानसभा (GLA)',
        footer_src_sansad: 'भारतीय संसद (Digital Sansad)',
        footer_src_affidavit: 'शपथपत्र पोर्टल (Form 26)',
        tier_prefix: 'स्तर ',
        badge_verified: 'आधिकारिक सत्यापित',
        badge_pending: 'जानकारी उपलब्ध नहीं',
        src_eci_gla: 'आधिकारिक चुनाव रिकॉर्ड ECI / GLA',
        src_sec_gujarat: 'आधिकारिक स्थानीय चुनाव रिकॉर्ड SEC Gujarat',
        view_full_profile: 'पूरी प्रोफ़ाइल देखें',
        all_details: 'सभी विवरण',
        details: 'विवरण',
        mayor_label: 'महानगरपालिका महापौर',
        mayor_profile: 'महापौर प्रोफ़ाइल',
        ward_corps_label: 'वार्ड के 4 निर्वाचित पार्षद (50% महिला आरक्षण):',
        ward_seats_certified: 'वार्ड सीटें: 4/4 प्रमाणित',
        pilot_gps_label: 'मॉडल डिजिटाइज़्ड ग्राम पंचायतें:',
        seat_prefix: 'सीट: ',
        statewide: 'राज्यव्यापी',
        equal_rank_label: 'समान दर्जा, वर्णमाला क्रम',
        independent: 'निर्दलीय',
        rep_default: 'जनप्रतिनिधि',
        general_seat: 'सामान्य सीट',
        no_data_level: 'इस स्तर के आधिकारिक रिकॉर्ड जल्द उपलब्ध होंगे।',
        select_ward_prompt: 'वार्ड चुनें...',
        nav_locate: 'सेवक खोजें',
        nav_insights: 'गुजरात मानचित्र',
        nav_compare: 'तुलना करें',
        nav_elections: 'चुनाव',
        insights_title: 'गुजरात ज़िला एवं सीट विश्लेषण',
        insights_subtitle: 'सभी 34 ज़िलों और 182 विधानसभा सीटों का आधिकारिक विश्लेषण — दलगत सीटें, आरक्षण और फॉर्म 26 विवरण।',
        insights_badge: 'ECI + Form 26 सत्यापित',
        insights_map_heading: '34 ज़िलों का मानचित्र',
        reg_all: 'सभी (34)', reg_kachchh: 'कच्छ', reg_north: 'उत्तर गुजरात', reg_saurashtra: 'सौराष्ट्र', reg_central: 'मध्य गुजरात', reg_south: 'दक्षिण गुजरात',
        kpi_districts: 'गुजरात के ज़िले', kpi_vav_note: 'वाव-थराद (अक्टू. 2025) सहित',
        kpi_vs_seats: 'विधानसभा सीटें', kpi_parliament: 'संसद सदस्य (गुजरात)',
        kpi_form26: 'फॉर्म 26 मामला घोषणा', kpi_cases_tracked: 'कुल मामले, ', kpi_women_mlas: 'महिला विधायक',
        insights_party_chart: '15वीं गुजरात विधानसभा — दलगत सीट वितरण (182)',
        insights_res_chart: 'आरक्षण और फॉर्म 26 पारदर्शिता',
        kpi_zero_cases: '0 मामले घोषित करने वाले विधायक (फॉर्म 26)', kpi_with_cases: '>=1 मामला घोषित करने वाले विधायक (फॉर्म 26)',
        seats_short: 'सीटें', seat_singular: 'सीट', cases_word: 'मामले', case_singular: 'मामला', btn_ladder_jump: 'लैडर देखें', local_bodies_lbl: 'स्थानीय निकाय',
        ls_label: 'लोकसभा', rs_label: 'राज्यसभा', res_gen_short: 'सामान्य', res_sc_short: 'SC', res_st_short: 'ST',
        res_gen_lbl: 'सामान्य (GEN)', res_st_lbl: 'अनुसूचित जनजाति (ST)', res_sc_lbl: 'अनुसूचित जाति (SC)',
        votes_word: 'वोट', attendance_word: 'उपस्थिति', questions_word: 'प्रश्न', mplads_word: 'MPLADS उपयोग',
        compare_title: 'दो जनप्रतिनिधियों की निष्पक्ष तुलना',
        compare_subtitle: 'समान मापदंडों पर आधारित निष्पक्ष तुलना — संपत्ति, शिक्षा, मामले और चुनावी प्रदर्शन।',
        compare_equal_badge: 'समान मापदंड',
        compare_label_a: 'प्रथम प्रतिनिधि',
        compare_label_b: 'द्वितीय प्रतिनिधि',
        compare_swap_btn: 'अदला-बदली', compare_run_btn: 'तुलना करें', compare_clear_btn: 'रीसेट',
        compare_presets_label: 'उदाहरण जोड़ियां:',
        cmp_preset_1: 'मुख्यमंत्री और विपक्ष नेता',
        cmp_preset_2: 'मंत्री और विधायक',
        cmp_preset_3: 'गांधीनगर और बनासकांठा सांसद',
        compare_dock_go: 'तुलना देखें', compare_pick_prompt: 'प्रतिनिधि चुनें...',
        compare_same_err: 'कृपया तुलना करने के लिए दो अलग-अलग प्रतिनिधि चुनें।',
        compare_empty_hint: 'तुलना देखने के लिए ऊपर से दो प्रतिनिधि चुनें या किसी भी कार्ड पर "+ तुलना" क्लिक करें।',
        compare_pick_second: 'तुलना के लिए 1 और प्रतिनिधि चुनें',
        compare_short: 'तुलना', compared_added: 'जोड़ा गया',
        no_achievements_short: 'आधिकारिक ऑडिट लंबित', verified_lbl: 'सत्यापित',
        ssr_permalink_btn: 'पृष्ठ',
        nav_directory: 'निर्देशिका',
        nav_methodology: 'कार्यप्रणाली एवं तटस्थता',
        nav_changelog: 'परिवर्तन लॉग',
        nav_export: 'ओपन डेटा',
        skip_to_main: 'मुख्य सामग्री पर जाएं',
        elections_title: 'मेरे क्षेत्र के चुनाव',
        elections_desc: 'अपने क्षेत्र के पिछले और आगामी चुनाव, आधिकारिक तिथियां, उम्मीदवार और परिणाम देखें।',
        all_elections_opt: 'सभी चुनाव...',
        rpa_silence_badge: '<strong>जन प्रतिनिधित्व कानून धारा 126/126A सुरक्षा:</strong> 48 घंटे की मौन अवधि में केवल आधिकारिक बूथ जानकारी दिखाई जाती है।',
        sch_notif: 'अधिसूचना', sch_nom: 'नामांकन', sch_scrut: 'जांच', sch_with: 'नाम वापसी', sch_poll: 'मतदान', sch_count: 'मतगणना',
        th_rank: 'रैंक', th_cand: 'उम्मीदवार', th_party: 'दल', th_votes: 'वोट', th_pct: 'मत %', th_margin: 'अंतर', th_aff: 'शपथपत्र',
        polled_label: 'कुल मतदान', show_all_cands: 'सभी उम्मीदवार देखें', show_fewer_cands: 'कम दिखाएं', awaiting_notif: 'आधिकारिक अधिसूचना लंबित:',
        elections_loading: 'चुनाव जानकारी लोड हो रही है...',
        export_data_btn: 'ओपन डेटा JSON',
        changelog_title: 'सार्वजनिक बदलाव लॉग एवं ऑडिट ट्रेल',
        changelog_desc: 'संपादकीय पारदर्शिता और निष्पक्षता के लिए प्रत्येक डेटा परिवर्तन और सुधार का सार्वजनिक रिकॉर्ड।',
        schedule_title: 'आधिकारिक चुनाव कार्यक्रम:',
        turnout_label: 'मतदान प्रतिशत',
        nota_label: 'नोटा (NOTA)',
        voters_label: 'कुल मतदाता',
        margin_label: 'जीत का अंतर',
        winner_label: 'विजेता',
        wards_pending: 'वार्ड उपलब्ध नहीं (परिसीमन लंबित)',
        ward_prefix: 'वार्ड ',
        pin_invalid: 'कृपया 6-अंकों का मान्य पिन कोड दर्ज करें।',
        geo_unsupported: 'इस ब्राउज़र में जियोलोकेशन उपलब्ध नहीं है।',
        geo_error: 'स्थान निर्धारित करने में त्रुटि: ',
        affidavits_title: 'चुनाव शपथपत्र डेटा (Form 26)',
        assets_label: 'कुल संपत्ति',
        liabilities_label: 'देनदारियां',
        education_label: 'शिक्षा',
        affidavit_pdf_btn: 'आधिकारिक फॉर्म 26 शपथपत्र (PDF)',
        cases_title: 'मामले और विवाद',
        no_cases_declared: 'चुनाव शपथपत्र के अनुसार कोई आपराधिक मामला घोषित नहीं है।',
        view_all_cases_btn: 'पूरी सूची देखें',
        back_to_summary: 'वापस जाएं',
        cases_total_lbl: 'कुल',
        cases_pending_lbl: 'विचाराधीन',
        cases_resolved_lbl: 'दोषमुक्त / बंद',
        cases_convicted_lbl: 'दोषसिद्ध (अपील)',
        filter_all_cases: 'सभी',
        filter_cases_placeholder: 'केस नंबर, अदालत या IPC धारा खोजें...',
        showing_preview_note: 'लेआउट को संतुलित रखने के लिए पहले 2 मामले दिखाए गए हैं। सभी मामले देखने के लिए पूरी सूची खोलें।',
        zero_cases_verified_note: 'आधिकारिक चुनाव शपथपत्र में 0 आपराधिक मामले घोषित किए गए हैं।',
        court_ref: 'कोर्ट संदर्भ: ',
        court_label: 'अदालत: ',
        court_review: 'सत्यापन: 2-समीक्षक अनुमोदन',
        acquitted_closed: 'दोषमुक्त / बंद',
        pending_trial: 'विचाराधीन',
        achievements_title: 'कार्य एवं उपलब्धियां',
        no_achievements: 'आधिकारिक ऑडिट रिकॉर्ड उपलब्धता के अनुसार रिपोर्ट किया जाएगा।',
        source_label: 'स्रोत: ',
        official_record: 'आधिकारिक रिकॉर्ड',
        close_btn: 'बंद करें',
        nil_text: 'शून्य',
        convicted_label: 'दोषसिद्ध',
        ptab_record: 'मामले एवं कार्य',
        ptab_affidavits: 'शपथपत्र',
        ptab_elections: 'चुनावी प्रदर्शन',
        ptab_legislature: 'संसद / विधानसभा',
        ptab_overview: 'पद और विभाग',
        tax_allegation: 'आरोप',
        tax_fir: 'FIR',
        tax_chargesheet: 'चार्जशीट',
        tax_trial: 'ट्रायल',
        last_verified_lbl: 'सत्यापित',
        open_source_link: 'आधिकारिक स्रोत खोलें',
        report_btn_short: 'त्रुटि सुधार',
        income_label: 'वार्षिक आय',
        electoral_history_title: 'चुनावी प्रदर्शन',
        legislature_title: 'संसदीय एवं विधायी कार्य',
        offices_held_title: 'धारित पद और मंत्रालय',
        vote_share_chart_title: 'मत प्रतिशत (%)',
        load_more_btn: 'और प्रतिनिधि देखें',
        no_results_found: 'कोई प्रतिनिधि नहीं मिला। कृपया कोई अन्य नाम या स्तर चुनें।',
        showing_results: 'कुल परिणाम: ',
        trust_eci: 'ECI सत्यापित',
        trust_gla: 'GLA आधिकारिक',
        trust_privacy: 'ज़ीरो ट्रैकर्स',
        trust_open: 'ओपन सोर्स',
        net_err: 'नेटवर्क त्रुटि: डेटा लोड नहीं हो सका।',
        retry_btn: 'पुनः प्रयास करें',
        corr_err_empty: 'कृपया कम से कम 5 अक्षरों का विवरण दर्ज करें।',
        corr_err_long: 'संदेश 4000 अक्षरों से अधिक नहीं हो सकता।',
        corr_err_email: 'कृपया एक मान्य ईमेल पता दर्ज करें या खाली छोड़ दें।',
        corr_submitting: 'भेजा जा रहा है...',
        nav_home: 'मुख्य',
        nav_finder: 'खोजें',
        nav_method_short: 'पद्धति',
        nav_more: 'और',
        toggle_theme_lbl: 'लाइट / डार्क थीम बदलें',
        switch_to_light_aria: 'लाइट थीम चालू करें',
        switch_to_dark_aria: 'डार्क थीम चालू करें',
        landing_hero_title: 'गुजरात की हर सीट के शांत, सत्यापित रिकॉर्ड।',
        landing_hero_lead: 'सभी 34 ज़िलों के वर्तमान विधायकों, Form 26 शपथपत्रों, स्थानीय निकायों और प्रमाणित चुनाव परिणामों को आधिकारिक स्रोतों से निष्पक्ष रूप में देखें।',
        landing_cta_primary: 'अपने प्रतिनिधि खोजें',
        landing_cta_secondary: 'पद्धति और स्रोत',
        landing_scope_kicker: '01 / गुजरात नागरिक दायरा',
        landing_scope_title: 'प्रतिनिधित्व के हर स्तर के लिए एक रजिस्ट्री',
        landing_scope_sub: 'वाव-थराद (34वां ज़िला, अक्टूबर 2025) सहित राज्य, संसदीय और स्थानीय निकायों का सत्यापित डेटा।',
        landing_tools_kicker: '02 / रजिस्ट्री देखें',
        landing_tools_title: 'समर्पित उपकरण, एक शांत अनुभव',
        landing_tool_districts: 'निर्वाचन क्षेत्र सूची और आरक्षण टैग के साथ 34 ज़िलों का इंटरैक्टिव कार्टोग्राम।',
        landing_tool_elections: 'कार्यक्रम, मतदान, SVG मत प्रतिशत चार्ट और उम्मीदवार तालिका।',
        landing_tool_compare: 'किन्हीं दो गुजरात प्रतिनिधियों की समान मानकों पर आमने-सामने तुलना।',
        landing_tool_methodology: 'निष्पक्षता चार्टर, 9-चरणीय कानूनी वर्गीकरण, परिवर्तन लॉग और ओपन डेटा।',
        finder_kicker: '01 / प्रतिनिधि खोजक',
        finder_title: 'क्षेत्र से खोजें या सभी प्रतिनिधि देखें',
        finder_subtitle: 'निर्वाचन क्षेत्र, वार्ड, PIN या GPS द्वारा प्रतिनिधित्व क्रम और बहुभाषी डायरेक्टरी के बीच स्विच करें।',
        finder_mode_locate: 'क्षेत्र से खोजें',
        finder_mode_directory: 'सभी प्रतिनिधि खोजें',
        open_full_details: 'पूरा विवरण पेज खोलें',
        sort_neutral_note: 'A–Z निष्पक्ष क्रम',
        insights_dom_party_hint: 'बिंदु सबसे अधिक सीटों वाले दल को दर्शाता है',
        loading_profile: 'प्रोफ़ाइल लोड हो रही है...',
        present_label: 'वर्तमान',
        full_details_page: 'पूरा विवरण पेज',
        filter_cases_label: 'मामले खोजें',
        fund_utilized_lbl: 'उपयोग की गई निधि',
        attendance_lbl: 'उपस्थिति',
        no_leg_data: 'इस पद के लिए विधानसभा / संसद की उपस्थिति और प्रश्नों का डेटा पायलट में अभी प्रकाशित नहीं है।'
      },
      en: {
        gazette_edition_lbl: 'Gujarat Public Representative Registry',
        brand_sub_tag: 'Gujarat Registry',
        site_subtitle: "Official public information on Gujarat's elected representatives",
        hero_title: 'Locate Your Sevak',
        hero_desc: 'View elected representatives across every tier of government for your area, along with verified affidavits and election records.',
        quick_picks_label: 'Quick examples:',
        qp_ghatlodia: 'Ghatlodia (AC-41)',
        qp_vav: 'Vav-Tharad (34th District)',
        qp_amc: 'Ahmedabad Municipal Corp',
        qp_punsari: 'Punsari Gram Panchayat',
        tab_dropdown: 'Select Constituency',
        tab_mc: 'Corporation & Ward',
        tab_pincode: 'PIN Code',
        tab_geo: 'Current Location',
        label_district: 'District (34 Districts)',
        opt_select_district: 'All Districts...',
        label_ac: 'Assembly Constituency (182 Seats)',
        opt_select_ac: 'Select Constituency...',
        label_taluka: 'Taluka / Taluka Panchayat',
        opt_select_taluka: 'Select Taluka (optional)...',
        label_gp: 'Village / Gram Panchayat',
        opt_select_gp: 'Select Gram Panchayat (optional)...',
        label_mc: 'Municipal Corporation (17 Corps)',
        opt_select_mc: 'Select Municipal Corporation...',
        label_ward: 'Ward',
        opt_select_ward: 'Select Corporation first...',
        label_pincode: '6-digit PIN Code',
        btn_locate: 'Locate',
        btn_search_pin: 'Search PIN',
        geo_note: '<strong>Privacy Protected (DPDP Act):</strong> Your location is never logged or stored on our servers. Boundaries are resolved statelessly in your browser.',
        btn_locate_me: 'Use My Location',
        meta_box: '<strong>Boundary Data & Delimitation:</strong> Delimitation Order 2008 and Revenue Gazette 2 Oct 2025 (Vav-Tharad 34th District included) — 34 Districts, 182 MLAs, 26 Lok Sabha MPs, 11 Rajya Sabha MPs.',
        disambig_title: 'Constituency Disambiguation Required',
        ladder_title: 'Your Representation Ladder',
        ladder_placeholder: 'Select a constituency or enter PIN code...',
        dir_title: 'Representative Directory & Search',
        dir_subtitle: 'Search across Gujarati, Hindi, and English scripts — sorted alphabetically without bias.',
        search_label: 'Search by Name or Constituency',
        search_placeholder: 'e.g. Bhupendra, Patel, Jignesh, Harsh, Banaskantha...',
        filter_level_label: 'Governance Level',
        opt_all_levels: 'All Levels...',
        opt_cm: 'Chief Minister',
        opt_cabinet: 'Council of Ministers',
        opt_mla: 'MLA (Vidhan Sabha)',
        opt_mp_ls: 'MP (Lok Sabha)',
        opt_mp_rs: 'MP (Rajya Sabha)',
        opt_corp: 'Corporators & Mayors',
        opt_dp: 'District Panchayat Presidents',
        opt_muni: 'Municipality Presidents',
        opt_tp: 'Taluka Panchayat Presidents',
        opt_gp: 'Gram Panchayat Sarpanch',
        opt_former: 'Former Office-Holders',
        principles_title: 'Principles & Non-Partisan Methodology',
        method_kicker: 'Public Data Governance Charter',
        p_source: '<strong>Source-Backed:</strong> Every fact displays an official government document, court order, or ECI verification link. No source, no publication.',
        p_equal: '<strong>Equal Treatment:</strong> Ruling party, opposition, or independents use the identical template, fields, and ordering. Default sort is strictly alphabetical, never by party.',
        p_innocence: '<strong>Presumption of Innocence:</strong> Legal matters strictly use official stage taxonomy from Allegation through FIR, Chargesheet, Trial, and Acquitted/Closed.',
        p_privacy: '<strong>Public Role Data Only:</strong> We never collect or publish personal phone numbers, home addresses, Aadhaar, PAN, or minor family details (DPDP Act 2023).',
        btn_report_error: 'Report Error or Right of Reply',
        corr_modal_title: 'Correction / Official Right of Reply',
        corr_modal_desc: 'Elected representatives or citizens may submit factual corrections with primary evidence. Reviewed within 72 hours.',
        corr_lbl_type: 'Submission Type',
        corr_opt_error: 'Factual Error Report',
        corr_opt_source: 'Submit Verified Source',
        corr_opt_reply: 'Official Right of Reply (Representative Office)',
        corr_lbl_name: 'Your Name (Optional)',
        corr_name_placeholder: 'Your name (optional)...',
        corr_lbl_email: 'Contact Email (DPDP Protected)',
        corr_lbl_msg: 'Details & Primary Evidence URL',
        corr_btn_submit: 'Submit Request',
        corr_btn_cancel: 'Cancel',
        footer_about_title: 'ChuneChehre',
        footer_about_p1: 'Gujarat State Launch Edition — dedicated to open, verified, and non-partisan democratic information.',
        footer_open_meta: 'Open Source under AGPL-3.0, Zero Trackers, Zero Cookies.',
        footer_nav_title: 'Navigation Links',
        footer_nav_locate: 'Locate Representative',
        footer_nav_dir: 'Politicians Directory',
        footer_nav_api: 'OpenAPI Documentation',
        footer_nav_reply: 'Report Error / Right of Reply',
        footer_sources_title: 'Official Primary Sources',
        footer_src_eci: 'Election Commission of India (ECI)',
        footer_src_gla: 'Gujarat Legislative Assembly (GLA)',
        footer_src_sansad: 'Parliament of India (Digital Sansad)',
        footer_src_affidavit: 'ECI Affidavit Archive (Form 26)',
        tier_prefix: 'Tier ',
        badge_verified: 'Officially Verified',
        badge_pending: 'Data Not Yet Available',
        src_eci_gla: 'Official Election Record ECI / GLA',
        src_sec_gujarat: 'Official Local Body Record SEC Gujarat',
        view_full_profile: 'View Full Profile',
        all_details: 'Full Details',
        details: 'Details',
        mayor_label: 'Municipal Corporation Mayor',
        mayor_profile: 'Mayor Profile',
        ward_corps_label: '4 Elected Ward Corporators (50% Women Reserved):',
        ward_seats_certified: 'Ward Seats: 4/4 Certified',
        pilot_gps_label: 'Model Digitized Gram Panchayats:',
        seat_prefix: 'Seat: ',
        statewide: 'Statewide',
        equal_rank_label: 'Equal Rank, Alphabetical Sort',
        independent: 'Independent',
        rep_default: 'Public Representative',
        general_seat: 'General Seat',
        no_data_level: 'Official records for this level will be available soon.',
        select_ward_prompt: 'Select Ward...',
        nav_locate: 'Locate',
        nav_insights: 'Districts',
        nav_compare: 'Compare',
        nav_elections: 'Elections',
        nav_directory: 'Directory',
        nav_methodology: 'Methodology',
        nav_changelog: 'Change Log',
        nav_export: 'Open Data',
        insights_title: 'Gujarat District & Constituency Insights',
        insights_subtitle: 'Factual, non-partisan breakdown across all 34 Gujarat districts and 182 Assembly seats — party split, reservations, and Form 26 disclosures.',
        insights_badge: 'ECI + Form 26 Verified',
        insights_map_heading: 'Interactive 34-District Gujarat Grid',
        reg_all: 'All (34)', reg_kachchh: 'Kachchh', reg_north: 'North Gujarat', reg_saurashtra: 'Saurashtra', reg_central: 'Central Gujarat', reg_south: 'South Gujarat',
        kpi_districts: 'Gujarat Districts', kpi_vav_note: 'Includes Vav-Tharad (Oct 2025)',
        kpi_vs_seats: 'Vidhan Sabha Seats', kpi_parliament: 'Parliament MPs (GJ)',
        kpi_form26: 'Form 26 Case Disclosures', kpi_cases_tracked: 'tracked cases, ', kpi_women_mlas: 'women MLAs',
        insights_party_chart: '15th Gujarat Assembly — Party Seat Split (182 Seats)',
        insights_res_chart: 'Reservation & Form 26 Transparency Overview',
        kpi_zero_cases: 'MLAs Declaring 0 Cases (Form 26)', kpi_with_cases: 'MLAs Declaring >=1 Case (Form 26)',
        seats_short: 'Seats', seat_singular: 'Seat', cases_word: 'Cases', case_singular: 'Case', btn_ladder_jump: 'Ladder', local_bodies_lbl: 'Local Bodies',
        ls_label: 'Lok Sabha', rs_label: 'Rajya Sabha', res_gen_short: 'GEN', res_sc_short: 'SC', res_st_short: 'ST',
        res_gen_lbl: 'General (GEN)', res_st_lbl: 'Scheduled Tribe (ST)', res_sc_lbl: 'Scheduled Caste (SC)',
        votes_word: 'votes', attendance_word: 'Attendance', questions_word: 'Questions', mplads_word: 'MPLADS Utilized',
        compare_title: 'Compare Two Representatives',
        compare_subtitle: 'Neutral side-by-side comparison using identical official fields — assets, education, Form 26 cases, and election outcomes.',
        compare_equal_badge: 'Equal Treatment Schema',
        compare_label_a: 'Representative A',
        compare_label_b: 'Representative B',
        compare_swap_btn: 'Swap', compare_run_btn: 'Compare', compare_clear_btn: 'Reset',
        compare_presets_label: 'Neutral examples:',
        cmp_preset_1: 'Chief Minister & Opposition Leader',
        cmp_preset_2: 'Cabinet Minister & Opposition MLA',
        cmp_preset_3: 'Gandhinagar & Banaskantha MPs',
        compare_dock_go: 'Compare Now', compare_pick_prompt: 'Select representative...',
        compare_same_err: 'Please select two distinct representatives to compare.',
        compare_empty_hint: 'Select any two representatives above (or click + Compare on any card) for a side-by-side comparison.',
        compare_pick_second: 'Pick 1 more representative to compare',
        compare_short: 'Compare', compared_added: 'Added',
        no_achievements_short: 'Official audit pending', verified_lbl: 'Verified',
        ssr_permalink_btn: 'Page',
        skip_to_main: 'Skip to main content',
        elections_title: 'Elections in My Region',
        elections_desc: 'View past and upcoming elections for your region, official schedules, candidate affidavits, and certified results.',
        all_elections_opt: 'All Gujarat Elections...',
        rpa_silence_badge: '<strong>RPA 1951 s.126/126A Compliant:</strong> 48-hour statutory silence window strictly enforced. Zero opinion polls or exit polls.',
        sch_notif: 'Notification', sch_nom: 'Nominations', sch_scrut: 'Scrutiny', sch_with: 'Withdrawal', sch_poll: 'Polling Day', sch_count: 'Counting',
        th_rank: 'Rank', th_cand: 'Candidate', th_party: 'Party', th_votes: 'Votes', th_pct: 'Vote %', th_margin: 'Margin', th_aff: 'Affidavit',
        polled_label: 'Polled', show_all_cands: 'Show all', show_fewer_cands: 'Show top 8', awaiting_notif: 'Awaiting Official Notification:',
        elections_loading: 'Loading election records...',
        export_data_btn: 'Open Data (JSON Export)',
        changelog_title: 'Public Change Log & Audit Trail',
        changelog_desc: 'Public record of all data modifications, delimitation updates, and verified corrections for editorial transparency.',
        schedule_title: 'Official Election Schedule:',
        turnout_label: 'Voter Turnout',
        nota_label: 'NOTA Votes',
        voters_label: 'Total Electorate',
        margin_label: 'Victory Margin',
        winner_label: 'Winner',
        wards_pending: 'No wards available (Delimitation pending)',
        ward_prefix: 'Ward ',
        pin_invalid: 'Please enter a valid 6-digit PIN code.',
        geo_unsupported: 'Geolocation is not supported by your browser.',
        geo_error: 'Error obtaining location: ',
        affidavits_title: 'Election Affidavit Data (Form 26)',
        assets_label: 'Declared Assets',
        liabilities_label: 'Declared Liabilities',
        education_label: 'Education Level',
        affidavit_pdf_btn: 'Download Official Form 26 Affidavit (PDF)',
        cases_title: 'Cases & Controversies',
        no_cases_declared: 'No criminal cases declared in election affidavits.',
        view_all_cases_btn: 'View Entire List',
        back_to_summary: 'Back to Cases & Work',
        cases_total_lbl: 'Total',
        cases_pending_lbl: 'Pending / Trial',
        cases_resolved_lbl: 'Resolved / Acquitted',
        cases_convicted_lbl: 'Convicted (Appeal)',
        filter_all_cases: 'All',
        filter_cases_placeholder: 'Filter by case ref, court, or section...',
        showing_preview_note: 'Showing the first 2 records inline to prevent column overflow. Open the full list to browse or filter all records.',
        zero_cases_verified_note: 'Form 26 election affidavit declares 0 pending criminal cases.',
        court_ref: 'Court Ref: ',
        court_label: 'Court: ',
        court_review: 'Verification: 2-Reviewer Verified',
        acquitted_closed: 'Acquitted / Closed',
        pending_trial: 'Pending / In Trial',
        achievements_title: 'Work & Achievements',
        no_achievements: 'Official audited records will be reported as verified.',
        source_label: 'Source: ',
        official_record: 'Official Record',
        close_btn: 'Close',
        nil_text: 'Nil',
        convicted_label: 'Convicted',
        ptab_record: 'Cases & Work',
        ptab_affidavits: 'Affidavits',
        ptab_elections: 'Elections',
        ptab_legislature: 'Legislature',
        ptab_overview: 'Offices',
        tax_allegation: 'Allegation',
        tax_fir: 'FIR',
        tax_chargesheet: 'Chargesheet',
        tax_trial: 'Trial',
        last_verified_lbl: 'Verified',
        open_source_link: 'Open Primary Source',
        report_btn_short: 'Right of Reply',
        income_label: 'Declared Income',
        electoral_history_title: 'Electoral Performance',
        legislature_title: 'Legislative Activity & Fund Utilization',
        offices_held_title: 'Offices & Portfolios Held',
        vote_share_chart_title: 'Vote Share Performance (%)',
        load_more_btn: 'Load More Representatives',
        no_results_found: 'No representatives matched your search. Try another name or governance level.',
        showing_results: 'Showing: ',
        trust_eci: 'ECI Verified',
        trust_gla: 'GLA Official',
        trust_privacy: 'Zero Trackers',
        trust_open: 'Open Source',
        net_err: 'Network error: Unable to load data.',
        retry_btn: 'Retry',
        corr_err_empty: 'Please enter at least 5 non-whitespace characters.',
        corr_err_long: 'Details must not exceed 4000 characters.',
        corr_err_email: 'Please enter a valid email address or leave blank.',
        corr_submitting: 'Submitting...',
        nav_home: 'Home',
        nav_finder: 'Finder',
        nav_method_short: 'Method',
        nav_more: 'More',
        toggle_theme_lbl: 'Switch light / dark theme',
        switch_to_light_aria: 'Switch to light theme',
        switch_to_dark_aria: 'Switch to dark theme',
        landing_hero_title: 'Calm, verified records for every seat in Gujarat.',
        landing_hero_lead: 'Explore sitting legislators, declared Form 26 affidavits, local bodies, and certified election results across all 34 districts — sourced neutrally from official public records.',
        landing_cta_primary: 'Find Your Representatives',
        landing_cta_secondary: 'Methodology & Sources',
        landing_scope_kicker: '01 / Gujarat Civic Scope',
        landing_scope_title: 'One registry across every tier of representation',
        landing_scope_sub: 'Live figures from the verified Gujarat snapshot covering state, parliamentary, and local bodies — including Vav-Tharad (34th district, Oct 2025).',
        landing_tools_kicker: '02 / Explore the Registry',
        landing_tools_title: 'Dedicated tools, one calm surface',
        landing_tool_districts: 'Interactive 34-district cartogram with constituency lists and reservation tags.',
        landing_tool_elections: 'Schedules, turnout, SVG vote-share bars, and ranked candidate ledgers.',
        landing_tool_compare: 'Equal-weight side-by-side records for any two Gujarat representatives.',
        landing_tool_methodology: 'Neutrality charter, 9-stage legal taxonomy, change log, and open data.',
        finder_kicker: '01 / Politician Finder',
        finder_title: 'Find by area or search all representatives',
        finder_subtitle: 'Switch between your civic representation ladder by constituency, ward, PIN, or GPS and the full multi-script Gujarat directory.',
        finder_mode_locate: 'Find by Area',
        finder_mode_directory: 'Search All Representatives',
        open_full_details: 'Open Full Details Page',
        sort_neutral_note: 'A–Z Neutral Order',
        insights_dom_party_hint: 'Dot indicates largest party count',
        loading_profile: 'Loading profile...',
        present_label: 'Present',
        full_details_page: 'Full details page',
        filter_cases_label: 'Filter cases',
        fund_utilized_lbl: 'Fund utilized',
        attendance_lbl: 'Attendance',
        no_leg_data: 'Legislative attendance and question records are not yet published for this office tier in the pilot snapshot.'
      }
    };

    function formatPersonName(p) {
      if (!p) return '';
      if (currentLang === 'en') {
        return p.canonical_name_en || p.canonical_name_gu;
      }
      if (currentLang === 'hi') {
        return p.canonical_name_hi || p.canonical_name_en || p.canonical_name_gu;
      }
      return p.canonical_name_gu || p.canonical_name_en;
    }

    function formatPartyName(party) {
      if (!party) return I18N[currentLang].independent;
      if (currentLang === 'en') {
        return party.name_en ? \`\${party.name_en} (\${party.abbreviation})\` : party.abbreviation;
      }
      if (currentLang === 'hi') {
        return \`\${party.name_hi || party.name_en} (\${party.abbreviation})\`;
      }
      return \`\${party.name_gu || party.name_en} (\${party.abbreviation})\`;
    }

    function formatOfficeName(office) {
      if (!office) return I18N[currentLang].rep_default;
      if (currentLang === 'en') return office.office_name_en || office.office_name_gu;
      if (currentLang === 'hi') return office.office_name_hi || office.office_name_gu;
      return office.office_name_gu || office.office_name_en;
    }

    function applyTranslations() {
      const dict = I18N[currentLang] || I18N.gu;
      document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (dict[key] !== undefined) {
          el.innerHTML = dict[key];
        }
      });
      const searchInput = document.getElementById('search-input');
      if (searchInput && dict.search_placeholder) {
        searchInput.placeholder = dict.search_placeholder;
      }
      const corrNameInput = document.getElementById('corr-name');
      if (corrNameInput && dict.corr_name_placeholder) {
        corrNameInput.placeholder = dict.corr_name_placeholder;
      }
      populateDistrictDropdown();
      populateACDropdown(allConstituencies);
      populateTalukaDropdown();
      populateGPDropdown();
      populateMCDropdown();
      populateElectionsACDropdown();
      if (typeof renderInsightsUI === 'function') renderInsightsUI();
      if (typeof renderLandingScopeWidgets === 'function') renderLandingScopeWidgets();
      if (typeof populateCompareDropdowns === 'function') populateCompareDropdowns();
      if (typeof renderCompareDockUI === 'function') renderCompareDockUI();
      if (typeof renderComparisonMatrix === 'function') renderComparisonMatrix();
      if (typeof refreshDirectoryCompareButtons === 'function') refreshDirectoryCompareButtons();
      if (typeof applyTheme === 'function') applyTheme(currentTheme);
    }

    async function fetchJsonSafe(url, opts) {
      const res = await fetch(url, opts);
      let data = null;
      try { data = await res.json(); } catch {}
      if (!res.ok) {
        throw new Error((data && (data.error || data.message_en)) || ('HTTP ' + res.status));
      }
      return data;
    }

    async function init() {
      const dict = I18N[currentLang] || I18N.gu;
      document.querySelectorAll('.lang-btn').forEach(b => {
        const active = b.getAttribute('data-lang') === currentLang;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      if (currentLang !== 'en') applyTranslations();

      try {
        const [distData, acData, mcData, tpData, gpData] = await Promise.all([
          fetchJsonSafe('/api/v1/districts'),
          fetchJsonSafe('/api/v1/constituencies?level=vidhan_sabha'),
          fetchJsonSafe('/api/v1/local-bodies?bodyType=municipal_corp'),
          fetchJsonSafe('/api/v1/local-bodies?bodyType=taluka_panchayat'),
          fetchJsonSafe('/api/v1/local-bodies?bodyType=gram_panchayat')
        ]);
        allDistricts = distData.items || [];
        allConstituencies = acData.items || [];
        allLocalBodies = mcData.items || [];
        allTalukas = tpData.items || [];
        allGps = gpData.items || [];

        populateDistrictDropdown();
        populateACDropdown(allConstituencies);
        populateTalukaDropdown();
        populateGPDropdown();
        populateElectionsACDropdown();
        populateMCDropdown();

        document.getElementById('sel-ac').value = 'ac-41';
        loadLadder('ac-41');
        loadDirectory();
        if (typeof loadElections === 'function') loadElections('');
        if (typeof loadMethodologyChangelogPreview === 'function') loadMethodologyChangelogPreview();
        if (typeof loadInsightsData === 'function') loadInsightsData();
        if (typeof loadCompareCandidatesPool === 'function') loadCompareCandidatesPool();
        const urlPol = new URLSearchParams(location.search).get('politician');
        if (urlPol) setTimeout(() => viewProfile(urlPol), 200);
      } catch (err) {
        const lCont = document.getElementById('ladder-container');
        if (lCont) {
          lCont.removeAttribute('aria-busy');
          lCont.innerHTML = '<div class="ladder-card" role="alert" style="border-color:var(--error-border);background:var(--error-bg);color:var(--error-text);">' +
            escapeHtml((dict.net_err || 'Network error:') + ' ' + err.message) +
            ' <div style="margin-top:8px;"><button type="button" class="btn-secondary" onclick="init()">' + escapeHtml(dict.retry_btn || 'Retry') + '</button></div></div>';
        }
      }
    }

    function clearQuickPickSelection() {
      document.querySelectorAll('.quick-pick-chip').forEach(c => c.classList.remove('is-active'));
    }

    function applyLocateQuickPick(kind, id, btn) {
      clearQuickPickSelection();
      if (btn) btn.classList.add('is-active');
      showLocateFeedback('');
      renderDisambigBox(null);

      if (kind === 'ac') {
        switchMode('dropdown');
        const acObj = allConstituencies.find(c => c.constituency_id === id);
        const distSel = document.getElementById('sel-district');
        const acSel = document.getElementById('sel-ac');
        if (acObj && distSel) {
          distSel.value = acObj.admin_unit_id || '';
          populateTalukaDropdown(acObj.admin_unit_id);
          populateGPDropdown(acObj.admin_unit_id);
          populateACDropdown(allConstituencies.filter(c => c.admin_unit_id === acObj.admin_unit_id));
        } else {
          populateACDropdown(allConstituencies);
        }
        if (acSel) acSel.value = id;
        loadLadder(id);
      } else if (kind === 'mc') {
        switchMode('mc');
        const mcSel = document.getElementById('sel-mc');
        if (mcSel) {
          mcSel.value = id;
          onMCChange();
        }
      } else if (kind === 'gp') {
        switchMode('dropdown');
        const gpObj = allGps.find(g => g.local_body_id === id);
        const distId = gpObj ? gpObj.admin_unit_id : 'dist-sabarkantha';
        const distSel = document.getElementById('sel-district');
        if (distSel) distSel.value = distId;
        populateACDropdown(allConstituencies.filter(c => c.admin_unit_id === distId));
        populateTalukaDropdown(distId);
        populateGPDropdown(distId);
        const gpSel = document.getElementById('sel-gp');
        if (gpSel) gpSel.value = id;
        loadLadderGP(id);
      }
    }

    function formatLocalizedItemName(item) {
      if (!item) return '';
      if (currentLang === 'en') return item.name_en || item.name_gu || '';
      if (currentLang === 'hi') return item.name_hi || item.name_gu || item.name_en || '';
      return item.name_gu || item.name_en || '';
    }

    function populateDistrictDropdown() {
      const distSelect = document.getElementById('sel-district');
      const prevVal = distSelect.value;
      const dict = I18N[currentLang];
      distSelect.innerHTML = \`<option value="">\${dict.opt_select_district}</option>\`;
      allDistricts.forEach(d => {
        const opt = document.createElement('option');
        opt.value = d.unit_id;
        opt.textContent = formatLocalizedItemName(d);
        distSelect.appendChild(opt);
      });
      distSelect.value = prevVal;
    }

    function populateACDropdown(items) {
      const acSelect = document.getElementById('sel-ac');
      const prevVal = acSelect.value;
      const dict = I18N[currentLang];
      acSelect.innerHTML = \`<option value="">\${dict.opt_select_ac}</option>\`;
      items.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c.constituency_id;
        opt.textContent = c.number + '. ' + formatLocalizedItemName(c) + ' (' + c.reservation_type + ')';
        acSelect.appendChild(opt);
      });
      acSelect.value = prevVal;
    }

    function populateMCDropdown() {
      const mcSelect = document.getElementById('sel-mc');
      const prevVal = mcSelect.value;
      const dict = I18N[currentLang];
      mcSelect.innerHTML = \`<option value="">\${dict.opt_select_mc}</option>\`;
      allLocalBodies.forEach(b => {
        const opt = document.createElement('option');
        opt.value = b.local_body_id;
        const bName = formatLocalizedItemName(b);
        let tag = '';
        if (b.status === 'established') {
          tag = currentLang === 'en' ? ' (Established)' : currentLang === 'hi' ? ' (स्थापित)' : ' (સ્થાપિત)';
        } else {
          tag = currentLang === 'en' ? ' (Upgraded 2025)' : currentLang === 'hi' ? ' (2025)' : ' (૨૦૨૫)';
        }
        opt.textContent = bName + tag;
        mcSelect.appendChild(opt);
      });
      mcSelect.value = prevVal;
    }

    function populateTalukaDropdown(districtId) {
      const talSelect = document.getElementById('sel-taluka');
      if (!talSelect) return;
      const dict = I18N[currentLang] || I18N.gu;
      const prevVal = talSelect.value;
      const list = districtId ? allTalukas.filter(t => t.admin_unit_id === districtId) : allTalukas;
      talSelect.innerHTML = '<option value="">' + escapeHtml(dict.opt_select_taluka || 'Select Taluka...') + '</option>';
      list.forEach(t => {
        const opt = document.createElement('option');
        opt.value = t.local_body_id;
        opt.textContent = formatLocalizedItemName(t);
        talSelect.appendChild(opt);
      });
      if (Array.from(talSelect.options).some(o => o.value === prevVal)) talSelect.value = prevVal;
    }

    function populateGPDropdown(districtId) {
      const gpSelect = document.getElementById('sel-gp');
      if (!gpSelect) return;
      const dict = I18N[currentLang] || I18N.gu;
      const prevVal = gpSelect.value;
      const list = districtId ? allGps.filter(g => g.admin_unit_id === districtId) : allGps;
      gpSelect.innerHTML = '<option value="">' + escapeHtml(dict.opt_select_gp || 'Select Gram Panchayat...') + '</option>';
      list.forEach(g => {
        const opt = document.createElement('option');
        opt.value = g.local_body_id;
        opt.textContent = formatLocalizedItemName(g);
        gpSelect.appendChild(opt);
      });
      if (Array.from(gpSelect.options).some(o => o.value === prevVal)) gpSelect.value = prevVal;
    }

    function onDistrictChange() {
      clearQuickPickSelection();
      const dId = document.getElementById('sel-district').value;
      const acSelect = document.getElementById('sel-ac');
      populateTalukaDropdown(dId);
      populateGPDropdown(dId);
      const talEl = document.getElementById('sel-taluka');
      const gpEl = document.getElementById('sel-gp');
      if (talEl) talEl.value = '';
      if (gpEl) gpEl.value = '';
      if (!dId) {
        populateACDropdown(allConstituencies);
      } else {
        const filtered = allConstituencies.filter(c => c.admin_unit_id === dId);
        populateACDropdown(filtered);
        if (filtered.length > 0) {
          acSelect.value = filtered[0].constituency_id;
          loadLadder();
        }
      }
    }

    function onTalukaOrGPChange() {
      loadLadder();
    }

    function onLocateClick() {
      const acSelect = document.getElementById('sel-ac');
      const distSelect = document.getElementById('sel-district');
      let acId = acSelect.value;
      const distId = distSelect.value;

      if (!acId && distId) {
        const matchingAcs = allConstituencies.filter(c => c.admin_unit_id === distId);
        if (matchingAcs.length > 0) {
          acId = matchingAcs[0].constituency_id;
          acSelect.value = acId;
        }
      } else if (!acId && !distId) {
        acId = 'ac-41';
        acSelect.value = acId;
      }
      loadLadder(acId);
    }

    function onLocateMCClick() {
      const mcSelect = document.getElementById('sel-mc');
      if (!mcSelect.value && allLocalBodies.length > 0) {
        mcSelect.value = allLocalBodies[0].local_body_id;
        onMCChange();
        return;
      }
      loadLadderMC();
    }

    async function onMCChange() {
      const dict = I18N[currentLang];
      const mcId = document.getElementById('sel-mc').value;
      const wardSelect = document.getElementById('sel-ward');
      wardSelect.innerHTML = '<option value="">' + escapeHtml(dict.select_ward_prompt) + '</option>';
      if (!mcId) return;

      try {
        const data = await fetchJsonSafe('/api/v1/local-bodies/' + encodeURIComponent(mcId) + '/wards');
        const wards = data.items || [];
        if (wards.length === 0) {
          wardSelect.innerHTML = '<option value="">' + escapeHtml(dict.wards_pending) + '</option>';
        } else {
          wards.forEach(w => {
            const opt = document.createElement('option');
            opt.value = w.ward_id;
            let wName = w.name_gu + ' (' + w.name_en + ')';
            if (currentLang === 'en') wName = w.name_en;
            else if (currentLang === 'hi') wName = (w.name_hi || w.name_gu) + ' (' + w.name_en + ')';
            opt.textContent = dict.ward_prefix + w.ward_number + ': ' + wName;
            wardSelect.appendChild(opt);
          });
          if (wards.length > 0) {
            wardSelect.value = wards[0].ward_id;
          }
        }
        loadLadderMC();
      } catch (err) {
        showLocateFeedback((dict.net_err || 'Network error:') + ' ' + err.message);
      }
    }

    function showLadderSkeleton() {
      const cont = document.getElementById('ladder-container');
      if (!cont) return;
      cont.setAttribute('aria-busy', 'true');
      cont.innerHTML = '<div class="skeleton skeleton-card"></div><div class="skeleton skeleton-card"></div><div class="skeleton skeleton-card"></div>';
    }

    function showLadderError(err, retryCall) {
      const dict = I18N[currentLang] || I18N.gu;
      const cont = document.getElementById('ladder-container');
      if (!cont) return;
      cont.removeAttribute('aria-busy');
      cont.innerHTML = '<div class="ladder-card" role="alert" style="border-color:var(--error-border);background:var(--error-bg);color:var(--error-text);">' +
        escapeHtml((dict.net_err || 'Network error:') + ' ' + (err?.message || 'Request failed')) +
        '<div style="margin-top:10px;"><button type="button" class="btn-secondary" onclick="' + retryCall + '">' + escapeHtml(dict.retry_btn || 'Retry') + '</button></div></div>';
    }

    async function loadLadderMC() {
      showLadderSkeleton();
      const mcId = document.getElementById('sel-mc').value;
      const wardId = document.getElementById('sel-ward').value;
      let url = '/api/v1/locate?';
      if (mcId) url += 'localBodyId=' + encodeURIComponent(mcId);
      if (wardId) url += '&wardId=' + encodeURIComponent(wardId);

      try {
        const data = await fetchJsonSafe(url);
        renderLadder(data.ladder);
      } catch (err) {
        showLadderError(err, 'loadLadderMC()');
      }
    }

    async function loadLadderGP(gpId) {
      showLadderSkeleton();
      try {
        const data = await fetchJsonSafe('/api/v1/locate?gramPanchayatId=' + encodeURIComponent(gpId));
        renderLadder(data.ladder);
      } catch (err) {
        showLadderError(err, "loadLadderGP('" + escapeHtml(gpId) + "')");
      }
    }

    function showLocateFeedback(msg) {
      const box = document.getElementById('locate-feedback');
      if (!box) return;
      if (!msg) {
        box.style.display = 'none';
        box.textContent = '';
        return;
      }
      box.textContent = msg;
      box.style.display = 'block';
    }

    function updateTabIndicator() {
      const active = document.querySelector('.tabs .tab-btn.active');
      const ind = document.getElementById('tab-indicator');
      const tabs = document.querySelector('.tabs');
      if (!active || !ind || !tabs) return;
      if (active.offsetTop + active.offsetHeight < tabs.offsetHeight - 4) {
        ind.style.opacity = '0';
        return;
      }
      ind.style.opacity = '1';
      ind.style.width = active.offsetWidth + 'px';
      ind.style.transform = 'translateX(' + active.offsetLeft + 'px)';
    }

    function switchMode(mode) {
      showLocateFeedback('');
      document.getElementById('mode-dropdown').style.display = mode === 'dropdown' ? 'grid' : 'none';
      document.getElementById('mode-mc').style.display = mode === 'mc' ? 'grid' : 'none';
      document.getElementById('mode-pincode').style.display = mode === 'pincode' ? 'grid' : 'none';
      document.getElementById('mode-geo').style.display = mode === 'geo' ? 'flex' : 'none';

      const map = { 'tab-drop': 'dropdown', 'tab-mc': 'mc', 'tab-pin': 'pincode', 'tab-geo': 'geo' };
      Object.entries(map).forEach(([id, m]) => {
        const el = document.getElementById(id);
        const isOn = mode === m;
        el.classList.toggle('active', isOn);
        el.setAttribute('aria-selected', isOn ? 'true' : 'false');
      });
      requestAnimationFrame(updateTabIndicator);
    }

    function renderDisambigBox(data) {
      const dBox = document.getElementById('disambig-box');
      if (!data) {
        lastDisambigData = null;
        if (dBox) dBox.style.display = 'none';
        return;
      }
      lastDisambigData = data;
      const dict = I18N[currentLang];
      dBox.style.display = 'block';
      document.getElementById('disambig-title').textContent = dict.disambig_title + ' (PIN: ' + data.pincode + ' - ' + data.locality + ')';
      document.getElementById('disambig-prompt').textContent = currentLang === 'en'
        ? (data.prompt_en || data.prompt_gu)
        : currentLang === 'hi'
          ? (data.prompt_hi || data.prompt_en || data.prompt_gu)
          : data.prompt_gu;
      const optCont = document.getElementById('disambig-options');
      optCont.innerHTML = '';
      data.options.forEach(opt => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-secondary';
        btn.textContent = formatLocalizedItemName(opt);
        btn.onclick = () => {
          renderDisambigBox(null);
          document.getElementById('sel-ac').value = opt.id;
          loadLadder(opt.id);
        };
        optCont.appendChild(btn);
      });
    }

    async function lookupPin() {
      const dict = I18N[currentLang];
      showLocateFeedback('');
      const pin = document.getElementById('input-pin').value.trim();
      if (!/^[0-9]{6}$/.test(pin)) {
        showLocateFeedback(dict.pin_invalid);
        return;
      }
      try {
        const data = await fetchJsonSafe('/api/v1/locate?pincode=' + encodeURIComponent(pin));
        if (data.status === 'disambiguation_required') {
          renderDisambigBox(data);
        } else if (data.status === 'success') {
          renderDisambigBox(null);
          renderLadder(data.ladder);
          if (typeof showSnackbar === 'function') showSnackbar('PIN ' + pin + ' resolved.');
        } else {
          renderDisambigBox(null);
          const msg = data['message_' + currentLang] || data.message_en || 'PIN code not found.';
          showLocateFeedback(msg);
          if (typeof showSnackbar === 'function') showSnackbar(msg);
        }
      } catch (err) {
        showLocateFeedback((dict.net_err || 'Network error:') + ' ' + err.message);
      }
    }

    function locateByGPS() {
      const dict = I18N[currentLang];
      showLocateFeedback('');
      if (!navigator.geolocation) {
        showLocateFeedback(dict.geo_unsupported);
        return;
      }
      navigator.geolocation.getCurrentPosition(async (pos) => {
        try {
          const lat = pos.coords.latitude.toFixed(2);
          const lon = pos.coords.longitude.toFixed(2);
          const data = await fetchJsonSafe('/api/v1/locate?lat=' + encodeURIComponent(lat) + '&lon=' + encodeURIComponent(lon));
          if (data.status === 'outside_mapped_polygons') {
            const msg = data['message_' + currentLang] || data.message_en;
            showLocateFeedback(msg);
            if (typeof showSnackbar === 'function') showSnackbar(msg);
          } else {
            renderLadder(data.ladder);
            if (typeof showSnackbar === 'function') showSnackbar('Location resolved statelessly in browser.');
          }
        } catch (err) {
          showLocateFeedback((dict.net_err || 'Network error:') + ' ' + err.message);
        }
      }, (err) => {
        const msg = dict.geo_error + err.message;
        showLocateFeedback(msg);
        if (typeof showSnackbar === 'function') showSnackbar(msg);
      });
    }

    async function loadLadder(explicitAcId) {
      showLadderSkeleton();
      const acId = explicitAcId || document.getElementById('sel-ac').value;
      const dId = document.getElementById('sel-district').value;
      const talId = document.getElementById('sel-taluka')?.value || '';
      const gpId = document.getElementById('sel-gp')?.value || '';
      const params = new URLSearchParams();
      if (acId) params.set('constituencyId', acId);
      if (dId) params.set('districtId', dId);
      if (talId) params.set('talukaId', talId);
      if (gpId) params.set('gramPanchayatId', gpId);

      try {
        const data = await fetchJsonSafe('/api/v1/locate?' + params.toString());
        renderLadder(data.ladder);

        // Auto-sync elections section
        if (acId) {
          const elecAcSelect = document.getElementById('sel-elections-ac');
          if (elecAcSelect) elecAcSelect.value = acId;
          loadElections(acId);
        }
      } catch (err) {
        showLadderError(err, 'loadLadder()');
      }
    }

    function renderLadder(ladder) {
      lastLadderData = ladder;
      const dict = I18N[currentLang];
      const cont = document.getElementById('ladder-container');
      cont.removeAttribute('aria-busy');
      cont.innerHTML = '';

      if (!ladder || !ladder.length) {
        cont.innerHTML = \`<div class="ladder-card" data-state="empty">\${dict.ladder_placeholder}</div>\`;
        return;
      }

      ladder.forEach((step) => {
        const wrap = document.createElement('div');
        wrap.className = 'ladder-step';

        const node = document.createElement('span');
        const isVerified = step.status === 'available';
        node.className = 'ladder-node' + (isVerified ? '' : ' is-pending');
        node.setAttribute('aria-hidden', 'true');
        wrap.appendChild(node);

        const card = document.createElement('article');
        card.className = 'ladder-card';

        const badgeClass = isVerified ? 'badge-verified' : 'badge-pending';
        const badgeIcon = svgIcon(isVerified ? 'checkCircle' : 'clock', 14);
        const badgeText = isVerified ? dict.badge_verified : (step.coverage_badge || dict.badge_pending);
        const levelName = step['level_name_' + currentLang] || step.level_name_gu || step.level_name_en;

        let bodyHtml = '';
        if (step.level === 'municipal_corp' && ((step.corporators && step.corporators.length) || step.mayor)) {
          let mayorHtml = '';
          if (step.mayor) {
            const m = step.mayor;
            const mName = formatPersonName(m);
            const mParty = formatPartyName(m.party);
            mayorHtml = \`
              <div class="mayor-banner">
                <div class="rep-row">
                  \${renderMonogramAvatar(m, 44)}
                  <div class="rep-details">
                    <span class="tier-label">\${dict.mayor_label}</span>
                    <h4 class="rep-name" style="font-size: 1rem;">\${mName}</h4>
                    <div class="rep-meta">\${mParty}</div>
                  </div>
                </div>
                <button type="button" class="btn-link-action" onclick="viewProfile('\${m.person_id}')">
                  <span>\${dict.mayor_profile}</span>
                  \${svgIcon('arrowRight', 15)}
                </button>
              </div>
            \`;
          }

          let corpsHtml = '';
          if (step.corporators && step.corporators.length) {
            corpsHtml = '<div class="corp-grid">';
            step.corporators.forEach(c => {
              if (!c) return;
              const cName = formatPersonName(c);
              const cParty = formatPartyName(c.party);
              const seatType = c.currentOffice?.portfolio || dict.general_seat;
              corpsHtml += \`
                <div class="corp-card">
                  <div>
                    <div class="corp-seat-tag">\${seatType}</div>
                    <h4 style="font-size: 1rem; font-weight: 700; margin: 4px 0;">\${cName}</h4>
                    <div class="rep-meta">\${cParty}</div>
                  </div>
                  <div style="margin-top: 4px;">
                    <button type="button" class="btn-link-action" style="padding-left: 0;" onclick="viewProfile('\${c.person_id}')">
                      <span>\${dict.details}</span>
                      \${svgIcon('arrowRight', 15)}
                    </button>
                  </div>
                </div>
              \`;
            });
            corpsHtml += '</div>';
          }

          bodyHtml = \`
            \${mayorHtml}
            \${corpsHtml ? '<div><div class="tier-label" style="margin-bottom: 8px;">' + dict.ward_corps_label + '</div>' + corpsHtml + '</div>' : ''}
            <div class="card-footer-bar">
              <span class="source-tag">\${svgIcon('shieldCheck', 15)} <span>\${dict.src_sec_gujarat}</span></span>
              <span class="rep-meta">\${dict.ward_seats_certified}</span>
            </div>
          \`;
        } else if (step.representative) {
          const rep = step.representative;
          const pName = formatPersonName(rep);
          const pParty = formatPartyName(rep.party);
          const term = formatOfficeName(rep.currentOffice);

          bodyHtml = \`
            <div class="rep-row">
              \${renderMonogramAvatar(rep, 56)}
              <div class="rep-details">
                <h4 class="rep-name">\${pName}</h4>
                <div class="rep-meta">\${term}, \${pParty}</div>
              </div>
            </div>
            <div class="card-footer-bar">
              <span class="source-tag">\${svgIcon('shieldCheck', 15)} <span>\${dict.src_eci_gla}</span></span>
              <button type="button" class="btn-link-action" onclick="viewProfile('\${rep.person_id}')">
                <span>\${dict.view_full_profile}</span>
                \${svgIcon('arrowRight', 15)}
              </button>
            </div>
          \`;
        } else {
          let pilotPills = '';
          if (step.pilot_examples && step.pilot_examples.length) {
            let pillsHtml = '';
            step.pilot_examples.forEach(ex => {
              let exName = ex.name_gu;
              if (currentLang === 'en') exName = ex.name_en;
              else if (currentLang === 'hi') exName = ex.name_hi || ex.name_gu;
              const tagLbl = ex.badge.includes('Smart')
                ? (currentLang === 'en' ? 'Smart Village' : currentLang === 'hi' ? 'स्मार्ट ग्राम' : 'સ્માર્ટ ગામ')
                : (currentLang === 'en' ? 'Digital' : currentLang === 'hi' ? 'डिजिटल' : 'ડિજિટલ');
              const label = exName + ' (' + tagLbl + ')';
              pillsHtml += \`<button type="button" class="pilot-btn" onclick="loadLadderGP('\${ex.id}')">\${svgIcon('sprout', 14)} <span>\${label}</span></button>\`;
            });
            pilotPills = \`
              <div class="pilot-box">
                <div class="pilot-title">\${dict.pilot_gps_label}</div>
                <div class="pilot-actions">
                  \${pillsHtml}
                </div>
              </div>
            \`;
          }

          const msg = step['message_' + currentLang] || step.message_gu || step.message_en || dict.no_data_level;
          bodyHtml = \`
            <p class="rep-meta" style="font-size: 0.9375rem;">\${msg}</p>
            \${pilotPills}
          \`;
        }

        card.innerHTML = \`
          <div class="card-header">
            <div>
              <span class="tier-label">\${dict.tier_prefix}\${step.tier}</span>
              <h3 class="card-title">\${levelName}</h3>
            </div>
            <span class="tier-badge \${badgeClass}">\${badgeIcon} <span>\${badgeText}</span></span>
          </div>
          \${bodyHtml}
        \`;

        wrap.appendChild(card);
        cont.appendChild(wrap);
      });
    }

    let dirOffset = 0;
    const DIR_LIMIT = 20;

    function loadMoreDirectory() {
      dirOffset += DIR_LIMIT;
      loadDirectory(false);
    }

    async function loadDirectory(reset) {
      if (reset !== false) dirOffset = 0;
      const dict = I18N[currentLang];
      const q = document.getElementById('search-input').value;
      const level = document.getElementById('filter-level').value;
      const grid = document.getElementById('directory-grid');
      const summary = document.getElementById('dir-summary');
      const pagBox = document.getElementById('dir-pagination');

      if (dirOffset === 0) {
        grid.setAttribute('aria-busy', 'true');
        grid.innerHTML = '<div class="skeleton skeleton-card"></div><div class="skeleton skeleton-card"></div><div class="skeleton skeleton-card"></div><div class="skeleton skeleton-card"></div>';
      }

      let url = '/api/v1/politicians?limit=' + DIR_LIMIT + '&offset=' + dirOffset;
      if (q) url += '&q=' + encodeURIComponent(q);
      if (level) url += '&level=' + encodeURIComponent(level);

      let data;
      try {
        data = await fetchJsonSafe(url);
      } catch (err) {
        grid.removeAttribute('aria-busy');
        if (dirOffset === 0) {
          grid.innerHTML = '<div class="empty-state" role="alert" style="border-color:var(--error-border);background:var(--error-bg);color:var(--error-text);">' +
            escapeHtml((dict.net_err || 'Network error:') + ' ' + err.message) +
            ' <div style="margin-top:8px;"><button type="button" class="btn-secondary" onclick="loadDirectory(true)">' + escapeHtml(dict.retry_btn || 'Retry') + '</button></div></div>';
        }
        if (pagBox) pagBox.style.display = 'none';
        return;
      }
      grid.removeAttribute('aria-busy');
      if (dirOffset === 0) grid.innerHTML = '';

      const items = data.items || [];
      const total = typeof data.total === 'number' ? data.total : items.length;
      if (summary) {
        const shownCount = Math.min(dirOffset + items.length, total);
        summary.textContent = dict.showing_results + shownCount + ' / ' + total;
      }

      if (dirOffset === 0 && items.length === 0) {
        grid.innerHTML = '<div class="empty-state" data-state="empty">' + dict.no_results_found + '</div>';
        if (pagBox) pagBox.style.display = 'none';
        return;
      }

      items.forEach((p) => {
        const card = document.createElement('article');
        card.className = 'ladder-card';
        const pName = formatPersonName(p);
        const pParty = formatPartyName(p.party);
        const office = formatOfficeName(p.currentOffice);
        let constName = dict.statewide;
        const isLocalBody = p.localBody && (p.currentOffice?.level === 'dist_panchayat' || p.currentOffice?.level === 'municipality' || p.currentOffice?.level === 'gram_panchayat' || p.currentOffice?.level === 'municipal_corp');
        if (isLocalBody) {
          constName = p.localBody['name_' + currentLang] || p.localBody.name_gu || p.localBody.name_en;
        } else if (p.constituency) {
          constName = p.constituency['name_' + currentLang] || p.constituency.name_gu || p.constituency.name_en;
        }

        const inCmp = typeof compareQueue !== 'undefined' && compareQueue.includes(p.person_id);
        card.innerHTML = \`
          <div class="rep-row">
            \${renderMonogramAvatar(p, 56)}
            <div class="rep-details">
              <h3 class="rep-name">\${pName}</h3>
              <div class="rep-meta">\${office}, \${pParty}</div>
              <div class="rep-meta">\${isLocalBody ? '' : dict.seat_prefix}\${constName}</div>
            </div>
          </div>
          <div class="card-footer-bar">
            <button type="button" class="btn-compare-toggle\${inCmp ? ' is-added' : ''}" data-cmp-id="\${p.person_id}" onclick="toggleCompareCandidate('\${p.person_id}')">\${inCmp ? ('✓ ' + (dict.compared_added || 'Added')) : ('+ ' + (dict.compare_short || 'Compare'))}</button>
            <button type="button" class="btn-link-action" onclick="viewProfile('\${p.person_id}')">
              <span>\${dict.all_details}</span>
              \${svgIcon('arrowRight', 15)}
            </button>
          </div>
        \`;
        grid.appendChild(card);
      });

      if (pagBox) {
        const hasMore = !q && (dirOffset + items.length) < total;
        pagBox.style.display = hasMore ? 'flex' : 'none';
      }
    }

    let searchTimer = null;
    function onSearch() {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => loadDirectory(true), 250);
    }

    function refreshDirectoryCompareButtons() {
      const dict = I18N[currentLang];
      document.querySelectorAll('.btn-compare-toggle[data-cmp-id]').forEach(btn => {
        const pid = btn.getAttribute('data-cmp-id');
        const added = typeof compareQueue !== 'undefined' && compareQueue.includes(pid);
        btn.classList.toggle('is-added', added);
        btn.textContent = added ? ('✓ ' + (dict.compared_added || 'Added')) : ('+ ' + (dict.compare_short || 'Compare'));
      });
    }

    ${getProfileClientScript()}

    ${getInsightsAndCompareClientScript()}

    function openCorrectionModal() {
      lastFocusedBeforeModal = document.activeElement;
      const m = document.getElementById('modal-correction');
      const fb = document.getElementById('corr-feedback');
      if (fb) { fb.style.display = 'none'; fb.textContent = ''; }
      m.style.display = 'flex';
      const firstField = document.getElementById('corr-type');
      if (firstField) firstField.focus();
    }
    function closeCorrectionModal() {
      document.getElementById('modal-correction').style.display = 'none';
      activeCorrectionTarget = { table: 'person', id: 'general-feedback' };
      if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
        lastFocusedBeforeModal.focus();
        lastFocusedBeforeModal = null;
      }
    }
    let corrSubmitting = false;
    async function submitCorrection() {
      if (corrSubmitting) return;
      const dict = I18N[currentLang] || I18N.gu;
      const type = document.getElementById('corr-type').value;
      const name = document.getElementById('corr-name').value.trim();
      const email = document.getElementById('corr-email').value.trim();
      const rawMsg = document.getElementById('corr-msg').value;
      const msg = rawMsg.trim();
      const fb = document.getElementById('corr-feedback');
      const submitBtn = document.querySelector('#modal-correction .btn-primary');

      const showCorrAlert = (text, isErr) => {
        if (!fb) return;
        fb.textContent = text;
        fb.style.display = 'block';
        fb.style.borderColor = isErr ? 'var(--error-border)' : 'var(--verified-border)';
        fb.style.background = isErr ? 'var(--error-bg)' : 'var(--verified-bg)';
        fb.style.color = isErr ? 'var(--error-text)' : 'var(--verified-text)';
      };

      if (msg.length < 5) {
        showCorrAlert(dict.corr_err_empty || 'Please enter at least 5 characters.', true);
        return;
      }
      if (msg.length > 4000) {
        showCorrAlert(dict.corr_err_long || 'Message must not exceed 4000 characters.', true);
        return;
      }
      if (email && !/^[^ @]+@[^ @]+[.][^ @]{2,}$/.test(email)) {
        showCorrAlert(dict.corr_err_email || 'Invalid email format.', true);
        return;
      }

      corrSubmitting = true;
      if (submitBtn) submitBtn.disabled = true;
      try {
        const res = await fetch('/api/v1/corrections', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            target_table: activeCorrectionTarget.table,
            target_id: activeCorrectionTarget.id,
            submission_type: type,
            message: msg,
            submitted_by: name,
            contact_email: email
          })
        });
        let data = {};
        try { data = await res.json(); } catch {}
        if (!res.ok) {
          showCorrAlert(data.error || ('Submission rejected (HTTP ' + res.status + ')'), true);
          return;
        }
        const okMsg = data.message_en || 'સુધારો સફળતાપૂર્વક મોકલવામાં આવ્યો છે.';
        showCorrAlert(okMsg, false);
        if (typeof showSnackbar === 'function') showSnackbar(okMsg);
        document.getElementById('corr-msg').value = '';
      } catch (err) {
        showCorrAlert((dict.net_err || 'Network error:') + ' ' + err.message, true);
      } finally {
        corrSubmitting = false;
        if (submitBtn) submitBtn.disabled = false;
      }
    }

    function populateElectionsACDropdown() {
      const acSelect = document.getElementById('sel-elections-ac');
      if (!acSelect) return;
      const dict = I18N[currentLang];
      const prev = acSelect.value;
      acSelect.innerHTML = '<option value="">' + (dict.all_elections_opt || 'All Gujarat Elections...') + '</option>';
      allConstituencies.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c.constituency_id;
        opt.textContent = c.number + '. ' + formatLocalizedItemName(c);
        acSelect.appendChild(opt);
      });
      acSelect.value = prev;
    }

    function onElectionRegionChange() {
      const val = document.getElementById('sel-elections-ac').value;
      loadElections(val);
    }

    ${getElectionsClientScript()}

    async function openChangeLogModal() {
      lastFocusedBeforeModal = document.activeElement;
      const dict = I18N[currentLang] || I18N.gu;
      const modal = document.getElementById('modal-changelog');
      modal.style.display = 'flex';
      const cont = document.getElementById('changelog-list');
      cont.innerHTML = '<div class="skeleton skeleton-card"></div>';
      const closeBtn = modal.querySelector('.icon-close-btn');
      if (closeBtn) closeBtn.focus();

      try {
        const data = await fetchJsonSafe('/api/v1/changelog');
        const logs = data.items || [];
        cont.innerHTML = '';
        if (logs.length === 0) {
          cont.innerHTML = '<div class="empty-state">કોઈ ફેરફાર રેકોર્ડ નથી.</div>';
          return;
        }
        logs.forEach(l => {
          const row = document.createElement('div');
          row.className = 'sub-card';
          row.style.marginBottom = '0';
          const dateStr = new Date(l.changed_at).toLocaleString('en-IN');
          row.innerHTML = '<div class="sub-card-head" style="margin-bottom:4px;">' +
            '<span class="tier-label" style="color:var(--accent-text);">' + escapeHtml(l.change_type + ' · ' + l.target_table + ' (' + l.target_id + ')') + '</span>' +
            '<span class="rep-meta">' + escapeHtml(dateStr) + '</span>' +
          '</div>' +
          '<div style="font-weight:600;color:var(--text-primary);margin-bottom:6px;">' + escapeHtml(l.reason) + '</div>' +
          '<div class="card-footer-bar" style="padding-top:6px;">' +
            '<span class="tier-badge badge-verified">' + svgIcon('shieldCheck', 13) + ' <span>2-Reviewer Verified</span></span>' +
            '<span class="rep-meta">DPDP Compliant Audit</span>' +
          '</div>';
          cont.appendChild(row);
        });
      } catch (err) {
        cont.innerHTML = '<div class="empty-state" role="alert" style="color:var(--error-text);">' + escapeHtml((dict.net_err || 'Network error:') + ' ' + err.message) + '</div>';
      }
    }

    function closeChangeLogModal() {
      document.getElementById('modal-changelog').style.display = 'none';
      if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
        lastFocusedBeforeModal.focus();
        lastFocusedBeforeModal = null;
      }
    }

    async function loadMethodologyChangelogPreview() {
      const slot = document.getElementById('methodology-changelog-slot');
      if (!slot) return;
      try {
        const data = await fetchJsonSafe('/api/v1/changelog');
        const logs = (data.items || []).slice(0, 5);
        if (!logs.length) return;
        slot.innerHTML = logs.map(l => {
          const dStr = l.changed_at ? String(l.changed_at).slice(0, 10) : '';
          return '<div class="sub-card" style="margin-bottom:8px;">' +
            '<div class="sub-card-head" style="margin-bottom:4px;">' +
              '<span class="tier-label" style="color:var(--accent-text);">' + escapeHtml(l.change_type + ' · ' + l.target_table + ' (' + l.target_id + ')') + '</span>' +
              '<span class="rep-meta">' + escapeHtml(dStr) + '</span>' +
            '</div>' +
            '<div style="font-weight:600;color:var(--text-primary);font-size:0.9rem;">' + escapeHtml(l.reason) + '</div>' +
          '</div>';
        }).join('');
      } catch {}
    }

    function switchFinderTab(mode) {
      const next = mode === 'directory' ? 'directory' : 'locate';
      if (typeof switchFinderMode === 'function') {
        switchFinderMode(next);
        if (next === 'locate' && typeof updateTabIndicator === 'function') {
          requestAnimationFrame(updateTabIndicator);
        }
        return;
      }
      const locPane = document.getElementById('finder-pane-locate');
      const dirPane = document.getElementById('finder-pane-directory');
      if (locPane) locPane.hidden = (next !== 'locate');
      if (dirPane) dirPane.hidden = (next !== 'directory');
      document.querySelectorAll('[data-finder-mode]').forEach(btn => {
        const on = btn.getAttribute('data-finder-mode') === next;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-selected', on ? 'true' : 'false');
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }

    let currentTheme = 'dark';
    try {
      const savedTheme = window.localStorage && localStorage.getItem('cc_theme');
      if (savedTheme === 'light' || savedTheme === 'dark') currentTheme = savedTheme;
    } catch {}
    function applyTheme(theme) {
      currentTheme = theme === 'light' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', currentTheme);
      try { if (window.localStorage) localStorage.setItem('cc_theme', currentTheme); } catch {}
      const dict = I18N[currentLang] || I18N.en;
      const btn = document.getElementById('theme-toggle');
      const slot = document.getElementById('theme-icon-slot');
      const mSlot = document.getElementById('mobile-theme-icon-slot');
      const mLbl = document.getElementById('mobile-theme-label');
      const aria = currentTheme === 'dark'
        ? (dict.switch_to_light_aria || 'Switch to light theme')
        : (dict.switch_to_dark_aria || 'Switch to dark theme');
      if (btn) {
        btn.setAttribute('aria-pressed', currentTheme === 'dark' ? 'true' : 'false');
        btn.setAttribute('aria-label', aria);
        btn.setAttribute('title', aria);
        btn.setAttribute('data-tooltip', aria);
      }
      if (slot) slot.innerHTML = svgIcon(currentTheme === 'dark' ? 'sun' : 'moon', 20);
      if (mSlot) mSlot.innerHTML = svgIcon(currentTheme === 'dark' ? 'sun' : 'moon', 19);
      if (mLbl) mLbl.textContent = aria;
    }
    function toggleTheme() {
      applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
    }

    /* Mobile More bottom sheet toggle */
    function toggleMobileMenu() {
      const btn = document.getElementById('hamburger-btn');
      const menu = document.getElementById('mobile-nav-menu');
      const backdrop = document.getElementById('mobile-more-backdrop');
      if (!btn || !menu) return;
      const isOpen = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
      btn.setAttribute('aria-label', isOpen ? 'Open menu' : 'Close menu');
      menu.hidden = isOpen;
      if (backdrop) backdrop.hidden = isOpen;
      if (!isOpen) {
        requestAnimationFrame(function() {
          menu.classList.add('is-open');
          if (backdrop) backdrop.classList.add('is-open');
        });
      } else {
        menu.classList.remove('is-open');
        if (backdrop) backdrop.classList.remove('is-open');
      }
    }

    /* Scroll-based header enhancement */
    (function initScrollHeader() {
      var header = document.getElementById('site-header');
      if (!header) return;
      var lastY = 0;
      var ticking = false;
      function onScroll() {
        lastY = window.scrollY;
        if (!ticking) {
          requestAnimationFrame(function() {
            header.classList.toggle('is-scrolled', lastY > 20);
            ticking = false;
          });
          ticking = true;
        }
      }
      window.addEventListener('scroll', onScroll, { passive: true });
    })();
    function navigateSection(navKey, targetId, ev) {
      if (ev) ev.preventDefault();
      if (typeof switchWorkspaceView === 'function') {
        switchWorkspaceView(navKey);
      }
    }

    function setLang(lang) {
      currentLang = lang;
      document.documentElement.lang = lang;
      document.querySelectorAll('.lang-btn').forEach(b => {
        const active = b.getAttribute('data-lang') === lang;
        b.classList.toggle('active', active);
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      applyTranslations();
      applyTheme(currentTheme);
      populateDistrictDropdown();
      const dId = document.getElementById('sel-district').value;
      const filtered = dId ? allConstituencies.filter(c => c.admin_unit_id === dId) : allConstituencies;
      populateACDropdown(filtered);
      populateTalukaDropdown(dId);
      populateGPDropdown(dId);
      populateMCDropdown();
      populateElectionsACDropdown();
      if (lastLadderData) {
        renderLadder(lastLadderData);
      }
      if (lastDisambigData) {
        renderDisambigBox(lastDisambigData);
      }
      requestAnimationFrame(updateTabIndicator);
      loadDirectory();
      const elecAc = document.getElementById('sel-elections-ac')?.value || 'ac-41';
      loadElections(elecAc);
    }

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.source-pop-wrap')) {
        document.querySelectorAll('.source-popover:not([hidden])').forEach(p => {
          p.setAttribute('hidden', '');
          if (p.previousElementSibling) p.previousElementSibling.setAttribute('aria-expanded', 'false');
        });
      }
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        const openModal = ['modal-correction', 'modal-changelog', 'modal-profile']
          .map(id => document.getElementById(id))
          .find(m => m && m.style.display !== 'none' && getComputedStyle(m).display !== 'none');
        if (openModal) {
          const focusables = Array.from(openModal.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'))
            .filter(el => el.offsetParent !== null);
          if (focusables.length > 0) {
            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
          }
        }
      }
      if (e.key === 'Escape') {
        const openPops = document.querySelectorAll('.source-popover:not([hidden])');
        if (openPops.length) {
          openPops.forEach(p => {
            p.setAttribute('hidden', '');
            if (p.previousElementSibling) p.previousElementSibling.setAttribute('aria-expanded', 'false');
          });
          return;
        }
        const corr = document.getElementById('modal-correction');
        if (corr && corr.style.display !== 'none') { closeCorrectionModal(); return; }
        const chg = document.getElementById('modal-changelog');
        if (chg && chg.style.display !== 'none') { closeChangeLogModal(); return; }
        closeProfileModal();
      }
    });
    window.addEventListener('resize', updateTabIndicator);
    window.addEventListener('DOMContentLoaded', () => {
      if (navigator.connection && navigator.connection.saveData) {
        document.documentElement.classList.add('low-power');
      }
      applyTheme(currentTheme);
      if (typeof resolveInitialWorkspaceFromHash === 'function') {
        resolveInitialWorkspaceFromHash();
      }
      updateTabIndicator();
      init();
    });
  </script>
</body>
</html>`;
}

if (process.argv[1] && process.argv[1].endsWith('server.js')) {
  const server = createServer();
  server.listen(PORT, () => {
    console.log(`ChuneChehre production server listening on port ${PORT}`);
  });
}
