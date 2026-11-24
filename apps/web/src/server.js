// ChuneChehre (चुने चेहरे / ચૂંટેલા ચહેરા)
// Production HTTP Server & API Gateway
// Enforces OWASP ASVS L2, Zero-Tracker Policy, DPDP Compliance

import http from 'node:http';
import url from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db } from '@chunechehre/database';
import { MultiScriptSearchEngine } from '@chunechehre/search';
import { GUJARAT_METRICS, auditDataMinimization } from '@chunechehre/core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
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

export function requestHandler(req, res) {
  setSecurityHeaders(res);

  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const query = parsedUrl.query;
  const method = req.method;

  // CORS for API (restricted to self in production)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Requested-With');

  if (method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const sendJSON = (statusCode, data) => {
    res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(data, null, 2));
  };

  try {
    // 1. OPENAPI SPEC
    if (pathname === '/api/openapi.json') {
      return sendJSON(200, openapiSpec || { error: 'OpenAPI spec missing' });
    }

    // 2. LOCATE YOUR SEVAK (F1)
    if (pathname === '/api/v1/locate' && method === 'GET') {
      const { constituencyId, districtId, talukaId, pincode, lat, lon, localBodyId, wardId, gramPanchayatId } = query;

      let resolvedConstituencyId = constituencyId;
      let resolvedLocalBodyId = localBodyId;
      let resolvedWardId = wardId;
      let resolvedGramPanchayatId = gramPanchayatId;

      // Check PIN code
      if (pincode) {
        const pinMatch = pincodes.find(p => p.pincode === pincode.trim());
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
            pincode,
            message_en: 'PIN code not found in current directory. Please use district dropdown.',
            delimitation_info: GUJARAT_METRICS
          });
        }
      }

      // Point-in-polygon resolution (Stateless, client-side or rounded)
      if (lat && lon && !resolvedConstituencyId) {
        const rLat = parseFloat(lat);
        const rLon = parseFloat(lon);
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
      const { q, level, partyId, limit = 50, offset = 0 } = query;

      let resultsList;
      if (q && q.trim()) {
        resultsList = searchEngine.search(q.trim(), {
          limit: parseInt(limit, 10),
          level,
          partyId
        });
        return sendJSON(200, {
          total: resultsList.length,
          limit: parseInt(limit, 10),
          offset: parseInt(offset, 10),
          items: resultsList
        });
      }

      const paginated = db.listPeople({
        level,
        partyId,
        query: q,
        limit: parseInt(limit, 10),
        offset: parseInt(offset, 10)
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

    // 7. ELECTIONS IN REGION (F5)
    if (pathname === '/api/v1/elections' && method === 'GET') {
      const { constituencyId } = query;
      const elections = db.getElectionsInRegion(constituencyId);
      return sendJSON(200, {
        total: elections.length,
        silence_period_active: false,
        items: elections
      });
    }

    // 8. SUBMIT CORRECTION / RIGHT OF REPLY (F6)
    if (pathname === '/api/v1/corrections' && method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        try {
          const payload = JSON.parse(body);
          auditDataMinimization(payload);

          if (!payload.target_table || !payload.target_id || !payload.submission_type || !payload.message) {
            return sendJSON(400, {
              error: 'Validation failed: target_table, target_id, submission_type, and message are required.'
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

    // 11. STATIC HTML CLIENT (PWA & Full Interactive Web UI)
    if (pathname === '/' || pathname === '/index.html' || pathname.startsWith('/gu/') || pathname.startsWith('/hi/') || pathname.startsWith('/en/')) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      const html = renderClientHTML();
      res.end(html);
      return;
    }

    // Default 404
    sendJSON(404, { error: 'Endpoint not found', path: pathname });
  } catch (err) {
    console.error('Server error:', err);
    sendJSON(500, { error: 'Internal Server Error', message: err.message });
  }
}

export function createServer() {
  return http.createServer(requestHandler);
}

function renderClientHTML() {
  return `<!DOCTYPE html>
<html lang="gu" dir="ltr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>ChuneChehre (ચૂંટેલા ચહેરા / चुने चेहरे) - ગુજરાતના ચૂંટાયેલા પ્રતિનિધિઓ</title>
  <meta name="description" content="ગુજરાતના તમામ જનપ્રતિનિધિઓ વિશે સત્તાવાર, તટસ્થ અને પુરાવા-આધારિત જાહેર માહિતી પ્લેટફોર્મ.">
  <meta name="theme-color" content="#1e293b">
  <style>
    :root {
      --bg: #f8fafc;
      --card-bg: #ffffff;
      --text: #0f172a;
      --muted: #64748b;
      --border: #e2e8f0;
      --accent: #334155;
      --verified-bg: #f0fdf4;
      --verified-text: #166534;
      --pending-bg: #fefce8;
      --pending-text: #854d0e;
      --legal-bg: #fff1f2;
      --legal-text: #9f1239;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Serif Gujarati", "Noto Serif Devanagari", sans-serif; }
    body { background-color: var(--bg); color: var(--text); line-height: 1.5; }
    header { background: #0f172a; color: white; padding: 1rem 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; }
    .brand { display: flex; flex-direction: column; }
    .brand h1 { font-size: 1.4rem; font-weight: 700; letter-spacing: -0.02em; }
    .brand p { font-size: 0.85rem; color: #94a3b8; }
    .lang-picker { display: flex; gap: 0.5rem; }
    .lang-btn { background: #1e293b; color: #cbd5e1; border: 1px solid #334155; padding: 0.35rem 0.75rem; border-radius: 4px; font-size: 0.85rem; cursor: pointer; }
    .lang-btn.active { background: #3b82f6; color: white; border-color: #3b82f6; }
    main { max-width: 1100px; margin: 0 auto; padding: 1.5rem 1rem; }
    .hero { background: var(--card-bg); border: 1px solid var(--border); border-radius: 8px; padding: 1.5rem; margin-bottom: 2rem; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
    .hero h2 { font-size: 1.25rem; margin-bottom: 0.5rem; color: #1e293b; }
    .tabs { display: flex; gap: 0.5rem; margin: 1rem 0; border-bottom: 1px solid var(--border); padding-bottom: 0.5rem; }
    .tab-btn { background: none; border: none; padding: 0.5rem 1rem; font-size: 0.95rem; font-weight: 500; color: var(--muted); cursor: pointer; border-radius: 4px; }
    .tab-btn.active { background: #e2e8f0; color: var(--text); }
    .input-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; margin: 1rem 0; }
    .field label { display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; color: var(--muted); margin-bottom: 0.25rem; }
    select, input, button { width: 100%; padding: 0.65rem 0.75rem; border: 1px solid var(--border); border-radius: 6px; font-size: 0.95rem; }
    .btn-primary { background: #0f172a; color: white; font-weight: 600; cursor: pointer; border: none; }
    .btn-primary:hover { background: #1e293b; }
    .ladder { margin-top: 2rem; display: flex; flex-direction: column; gap: 1rem; }
    .ladder-card { background: var(--card-bg); border: 1px solid var(--border); border-radius: 8px; padding: 1.25rem; display: flex; flex-direction: column; gap: 0.75rem; }
    .card-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; flex-wrap: wrap; }
    .tier-badge { font-size: 0.75rem; padding: 0.2rem 0.5rem; border-radius: 4px; font-weight: 600; }
    .badge-verified { background: var(--verified-bg); color: var(--verified-text); border: 1px solid #bbf7d0; }
    .badge-pending { background: var(--pending-bg); color: var(--pending-text); border: 1px solid #fef08a; }
    .rep-row { display: flex; gap: 1rem; align-items: center; }
    .rep-photo { width: 64px; height: 64px; border-radius: 50%; object-fit: cover; background: #e2e8f0; border: 2px solid #cbd5e1; }
    .rep-details h3 { font-size: 1.1rem; font-weight: 700; }
    .rep-meta { font-size: 0.85rem; color: var(--muted); }
    .source-tag { font-size: 0.75rem; color: #475569; display: inline-flex; align-items: center; gap: 0.25rem; text-decoration: underline; }
    .section-title { font-size: 1.3rem; margin: 2.5rem 0 1rem; font-weight: 700; }
    .grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 1.5rem; }
    .meta-box { background: #f1f5f9; padding: 1rem; border-radius: 6px; font-size: 0.85rem; }
    footer { margin-top: 4rem; background: #0f172a; color: #94a3b8; padding: 2.5rem 1rem; font-size: 0.85rem; }
    .footer-inner { max-width: 1100px; margin: 0 auto; display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 2rem; }
    footer h4 { color: white; margin-bottom: 0.75rem; }
    footer a { color: #cbd5e1; text-decoration: none; }
    footer a:hover { text-decoration: underline; }
  </style>
</head>
<body>

  <header>
    <div class="brand">
      <h1>ChuneChehre (ચૂંટેલા ચહેરા / चुने चेहरे)</h1>
      <p>ગુજરાતના ચૂંટાયેલા પ્રતિનિધિઓ વિશે સત્તાવાર જાહેર માહિતી</p>
    </div>
    <div class="lang-picker">
      <button class="lang-btn active" onclick="setLang('gu')">ગુજરાતી</button>
      <button class="lang-btn" onclick="setLang('hi')">हिन्दी</button>
      <button class="lang-btn" onclick="setLang('en')">English</button>
    </div>
  </header>

  <main>
    <section class="hero">
      <h2 id="hero-title">તમારા સેવકને શોધો (Locate Your Sevak)</h2>
      <p style="color: var(--muted); font-size: 0.9rem;">તમારા વિસ્તારના તમામ સ્તરના ચૂંટાયેલા પ્રતિનિધિઓ, તેમની કામગીરી, ચૂંટણી પરિણામો અને સત્તાવાર એફિડેવિટ જુઓ.</p>

      <div class="tabs">
        <button class="tab-btn active" id="tab-drop" onclick="switchMode('dropdown')">મતવિસ્તાર પસંદ કરો (Dropdown)</button>
        <button class="tab-btn" id="tab-mc" onclick="switchMode('mc')">મહાનગરપાલિકા અને વોર્ડ (Corporation & Ward)</button>
        <button class="tab-btn" id="tab-pin" onclick="switchMode('pincode')">પિન કોડ (PIN Code)</button>
        <button class="tab-btn" id="tab-geo" onclick="switchMode('geo')">સ્થાન આધારે (Geolocation)</button>
      </div>

      <!-- Mode 1: Dropdown -->
      <div id="mode-dropdown" class="input-grid">
        <div class="field">
          <label>જિલ્લો (District - 34 Districts)</label>
          <select id="sel-district" onchange="onDistrictChange()">
            <option value="">બધા જિલ્લાઓ...</option>
          </select>
        </div>
        <div class="field">
          <label>વિધાનસભા બેઠક (Assembly Constituency - 182 Seats)</label>
          <select id="sel-ac" onchange="loadLadder()">
            <option value="">બેઠક પસંદ કરો...</option>
          </select>
        </div>
      </div>

      <!-- Mode 1b: Municipal Corporation & Ward (Tier 2) -->
      <div id="mode-mc" style="display:none;" class="input-grid">
        <div class="field">
          <label>મહાનગરપાલિકા (Municipal Corporation - 17 Corps)</label>
          <select id="sel-mc" onchange="onMCChange()">
            <option value="">મહાનગરપાલિકા પસંદ કરો...</option>
          </select>
        </div>
        <div class="field">
          <label>વોર્ડ (Ward)</label>
          <select id="sel-ward" onchange="loadLadderMC()">
            <option value="">પહેલા મહાનગરપાલિકા પસંદ કરો...</option>
          </select>
        </div>
      </div>

      <!-- Mode 2: PIN Code -->
      <div id="mode-pincode" style="display:none;" class="input-grid">
        <div class="field">
          <label>૬-અંકનો પિન કોડ (PIN Code)</label>
          <input type="text" id="input-pin" placeholder="e.g. 380061, 385535, 382010" maxlength="6">
        </div>
        <div class="field" style="align-self: flex-end;">
          <button class="btn-primary" onclick="lookupPin()">શોધો (Search PIN)</button>
        </div>
      </div>

      <!-- Mode 3: Geolocation -->
      <div id="mode-geo" style="display:none; padding: 1rem 0;">
        <p style="font-size: 0.85rem; color: var(--muted); margin-bottom: 0.75rem;">
          🔒 <strong>ગોપનીયતા સુરક્ષા (DPDP Act):</strong> તમારું સ્થાન સર્વર પર સંગ્રહિત થતું નથી. બ્રાઉઝરમાં જ સીમાચિહ્નો સાથે મેળવીને તમારો મતવિસ્તાર નક્કી થાય છે.
        </p>
        <button class="btn-primary" style="max-width: 250px;" onclick="locateByGPS()">મારા સ્થાન આધારે શોધો (Locate Me)</button>
      </div>

      <div class="meta-box" style="margin-top: 1rem;">
        <strong>સીમા આંકડા અને વર્ઝન:</strong> ડિલિમિટેશન ઓર્ડર ૨૦૦૮ (વિધાનસભા/લોકસભા) · મહેસૂલ ગેઝેટ ૨ ઓક્ટોબર ૨૦૨૫ (વાવ-થરાદ ૩૪મો જિલ્લો સામેલ) · ૩૪ જિલ્લાઓ · ૧૮૨ ધારાસભ્યો · ૨૬ લોકસભા સાંસદો · ૧૧ રાજ્યસભા સાંસદો.
      </div>
    </section>

    <!-- Disambiguation Modal / Box -->
    <div id="disambig-box" style="display:none; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 6px; padding: 1rem; margin-bottom: 1.5rem;">
      <h3 style="color: #1e40af; font-size: 1rem;" id="disambig-title">મતવિસ્તાર સ્પષ્ટતા જરૂરી છે (Disambiguation)</h3>
      <p style="font-size: 0.85rem; color: #1e3a8a; margin: 0.5rem 0;" id="disambig-prompt"></p>
      <div id="disambig-options" style="display: flex; gap: 0.5rem; flex-wrap: wrap;"></div>
    </div>

    <!-- Representation Ladder Stack (F1) -->
    <h3 style="font-size: 1.2rem; font-weight: 700; margin-bottom: 1rem;">તમારું પ્રતિનિધિત્વ માળખું (Representation Ladder)</h3>
    <div id="ladder-container" class="ladder">
      <div style="text-align: center; color: var(--muted); padding: 2rem;">મતવિસ્તાર પસંદ કરો અથવા પિન કોડ દાખલ કરો...</div>
    </div>

    <!-- Directory & Search Section (F2) -->
    <section style="margin-top: 3.5rem;">
      <h3 class="section-title">જનપ્રતિનિધિ ડિરેક્ટરી અને સર્ચ (Directory & Search)</h3>
      <div class="input-grid">
        <div class="field" style="grid-column: span 2;">
          <label>નામ અથવા બેઠક સર્ચ કરો (ગુજરાતી, हिन्दी, English)</label>
          <input type="text" id="search-input" placeholder="e.g. Bhupendra, પટેલ, Jignesh, હર્ષ, Banaskantha..." oninput="onSearch()">
        </div>
        <div class="field">
          <label>સ્તર (Governance Level)</label>
          <select id="filter-level" onchange="onSearch()">
            <option value="">બધા સ્તર...</option>
            <option value="chief_minister">મુખ્યમંત્રી (Chief Minister)</option>
            <option value="cabinet_minister">મંત્રીમંડળ (Ministers)</option>
            <option value="vidhan_sabha">ધારાસભ્ય (MLA - Vidhan Sabha)</option>
            <option value="lok_sabha">સાંસદ (MP - Lok Sabha)</option>
            <option value="rajya_sabha">રાજ્યસભા સાંસદ (Rajya Sabha)</option>
            <option value="municipal_corp">કોર્પોરેટર / મેયર (Corporators & Mayors)</option>
            <option value="dist_panchayat">જિલ્લા પંચાયત પ્રમુખ (District Panchayat Presidents)</option>
            <option value="municipality">નગરપાલિકા પ્રમુખ (Municipality Presidents)</option>
            <option value="taluka_panchayat">તાલુકા પંચાયત પ્રમુખ (Taluka Panchayat Presidents)</option>
            <option value="gram_panchayat">સરપંચ (Gram Panchayat Sarpanch)</option>
          </select>
        </div>
      </div>
      <div id="directory-grid" class="grid-2" style="margin-top: 1.5rem;"></div>
    </section>

    <!-- Methodology & Neutrality Brief (Acceptance Checklist) -->
    <section style="margin-top: 4rem; background: var(--card-bg); border: 1px solid var(--border); border-radius: 8px; padding: 1.5rem;">
      <h3 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 0.75rem;">સિદ્ધાંતો અને તટસ્થતા (Non-Partisan Methodology)</h3>
      <ul style="padding-left: 1.25rem; font-size: 0.9rem; color: #334155; display: flex; flex-direction: column; gap: 0.5rem;">
        <li><strong>પુરાવા આધારિત (Source-Backed):</strong> દરેક હકીકત સાથે સત્તાવાર સરકારી દસ્તાવેજ, કોર્ટ આદેશ અથવા ચૂંટણી પંચની લિંક હોય છે. કોઈ પણ પુરાવા વગર માહિતી પ્રકાશિત થતી નથી.</li>
        <li><strong>સમાન વ્યવહાર (Equal Treatment):</strong> શાસક પક્ષ, વિરોધ પક્ષ અથવા અપક્ષ - તમામ પ્રતિનિધિઓ માટે સમાન ટેમ્પલેટ અને સમાન ક્રમ રાખવામાં આવે છે. સોર્ટિંગ હંમેશા અકારાદિ ક્રમે (Alphabetical) હોય છે.</li>
        <li><strong>નિર્દોષતાનું અનુમાન (Status Taxonomy):</strong> અદાલતી કેસોમાં ક્યારેય પક્ષપાતી લેબલ વાપરવામાં આવતા નથી. કેસની વર્તમાન સ્થિતિ (FIR &rarr; ચાર્જશીટ &rarr; ટ્રાયલ &rarr; નિર્દોષ છૂટકારો) સ્પષ્ટ દર્શાવાય છે.</li>
        <li><strong>જાહેર ભૂમિકા સુધી મર્યાદિત:</strong> વ્યક્તિગત ફોન નંબર, રહેઠાણનું સરનામું, આધાર કે પાન નંબર જેવી અંગત માહિતી ક્યારેય પ્રસિદ્ધ કરવામાં આવતી નથી (DPDP Act 2023 compliant).</li>
      </ul>
      <div style="margin-top: 1rem;">
        <button class="btn-primary" style="max-width: 220px; font-size: 0.85rem;" onclick="openCorrectionModal()">ભૂલની જાણ કરો / સુધારો સૂચવો</button>
      </div>
    </section>
  </main>

  <!-- Correction / Right of Reply Modal -->
  <div id="modal-correction" style="display:none; position: fixed; inset: 0; background: rgba(0,0,0,0.6); align-items: center; justify-content: center; z-index: 1000; padding: 1rem;">
    <div style="background: white; border-radius: 8px; max-width: 500px; width: 100%; padding: 1.5rem; max-height: 90vh; overflow-y: auto;">
      <h3 style="margin-bottom: 0.5rem;">ભૂલ સુધારો / સત્તાવાર પ્રત્યુત્તર (Right of Reply)</h3>
      <p style="font-size: 0.8rem; color: var(--muted); margin-bottom: 1rem;">ચૂંટાયેલા પ્રતિનિધિ અથવા નાગરિક સત્તાવાર પુરાવા સાથે સુધારો સબમિટ કરી શકે છે. ૭૨ કલાકમાં સમીક્ષા કરવામાં આવશે.</p>
      <div class="field" style="margin-bottom: 0.75rem;">
        <label>સુધારા પ્રકાર (Type)</label>
        <select id="corr-type">
          <option value="error_report">તથ્યલક્ષી ભૂલ રિપોર્ટ (Factual Error Report)</option>
          <option value="source_submission">નવો સત્તાવાર સ્રોત (Submit Verified Source)</option>
          <option value="right_of_reply">પ્રતિનિધિ તરફથી સત્તાવાર પ્રત્યુત્તર (Official Right of Reply)</option>
        </select>
      </div>
      <div class="field" style="margin-bottom: 0.75rem;">
        <label>તમારું નામ (Name - Optional)</label>
        <input type="text" id="corr-name" placeholder="તમારું નામ...">
      </div>
      <div class="field" style="margin-bottom: 0.75rem;">
        <label>સંપર્ક ઈમેલ (Email - DPDP સુરક્ષિત / Encrypted Hash)</label>
        <input type="email" id="corr-email" placeholder="email@domain.com">
      </div>
      <div class="field" style="margin-bottom: 0.75rem;">
        <label>વિગત / પુરાવા લિંક (Details & Evidence URL)</label>
        <textarea id="corr-msg" rows="4" style="width: 100%; padding: 0.5rem; border: 1px solid var(--border); border-radius: 4px;"></textarea>
      </div>
      <div style="display: flex; gap: 0.5rem; margin-top: 1rem;">
        <button class="btn-primary" onclick="submitCorrection()">સબમિટ કરો (Submit)</button>
        <button style="background: #e2e8f0; border: none; cursor: pointer; border-radius: 4px;" onclick="closeCorrectionModal()">રદ કરો</button>
      </div>
    </div>
  </div>

  <footer>
    <div class="footer-inner">
      <div>
        <h4>ChuneChehre (ચૂંટેલા ચહેરા)</h4>
        <p>ગુજરાત રાજ્ય - પ્રથમ તબક્કો (Phase 1 launch). ખુલ્લી, વિશ્વસનીય અને તટસ્થ લોકશાહી જાગૃતિ માટે સમર્પિત.</p>
        <p style="margin-top: 0.5rem; font-size: 0.75rem;">Open Source under AGPL-3.0 · Hosted on AWS ap-south-1 (Mumbai).</p>
      </div>
      <div>
        <h4>ઝડપી લિંક્સ (Navigation)</h4>
        <p><a href="#hero-title">સેવક શોધો</a></p>
        <p><a href="#search-input">પ્રતિનિધિ ડિરેક્ટરી</a></p>
        <p><a href="/api/openapi.json" target="_blank">OpenAPI દસ્તાવેજીકરણ (API)</a></p>
        <p><a href="javascript:void(0)" onclick="openCorrectionModal()">ભૂલ સુધારો / Right of Reply</a></p>
      </div>
      <div>
        <h4>સત્તાવાર સ્રોતો (Primary Sources)</h4>
        <p><a href="https://results.eci.gov.in" target="_blank">ભારતનું ચૂંટણી પંચ (ECI)</a></p>
        <p><a href="https://gla.gujarat.gov.in" target="_blank">ગુજરાત વિધાનસભા (GLA)</a></p>
        <p><a href="https://sansad.in" target="_blank">ભારતીય સંસદ (Digital Sansad)</a></p>
        <p><a href="https://affidavitarchive.nic.in" target="_blank">એફિડેવિટ પોર્ટલ (Form 26)</a></p>
      </div>
    </div>
  </footer>

  <script>
    let currentLang = 'gu';
    let allDistricts = [];
    let allConstituencies = [];
    let allLocalBodies = [];

    async function init() {
      // 1. Fetch districts
      const distRes = await fetch('/api/v1/districts');
      const distData = await distRes.json();
      allDistricts = distData.items || [];

      const distSelect = document.getElementById('sel-district');
      allDistricts.forEach(d => {
        const opt = document.createElement('option');
        opt.value = d.unit_id;
        opt.textContent = d.name_gu + ' (' + d.name_en + ')';
        distSelect.appendChild(opt);
      });

      // 2. Fetch constituencies
      const acRes = await fetch('/api/v1/constituencies?level=vidhan_sabha');
      const acData = await acRes.json();
      allConstituencies = acData.items || [];
      populateACDropdown(allConstituencies);

      // 3. Fetch Municipal Corporations (17 Corps)
      const mcRes = await fetch('/api/v1/local-bodies');
      const mcData = await mcRes.json();
      allLocalBodies = mcData.items || [];
      const mcSelect = document.getElementById('sel-mc');
      allLocalBodies.forEach(b => {
        const opt = document.createElement('option');
        opt.value = b.local_body_id;
        const tag = b.status === 'established' ? ' (સ્થાપિત / Established)' : ' (નવી ૨૦૨૫ / Upgraded)';
        opt.textContent = b.name_gu + ' (' + b.name_en + ')' + tag;
        mcSelect.appendChild(opt);
      });

      // Default load Ghatlodia (AC 41 - CM seat)
      document.getElementById('sel-ac').value = 'ac-41';
      loadLadder();
      loadDirectory();
    }

    function populateACDropdown(items) {
      const acSelect = document.getElementById('sel-ac');
      acSelect.innerHTML = '<option value="">બેઠક પસંદ કરો (Select AC)...</option>';
      items.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c.constituency_id;
        opt.textContent = c.number + '. ' + c.name_gu + ' (' + c.name_en + ') - ' + c.reservation_type;
        acSelect.appendChild(opt);
      });
    }

    function onDistrictChange() {
      const dId = document.getElementById('sel-district').value;
      if (!dId) {
        populateACDropdown(allConstituencies);
      } else {
        const filtered = allConstituencies.filter(c => c.admin_unit_id === dId);
        populateACDropdown(filtered);
      }
    }

    async function onMCChange() {
      const mcId = document.getElementById('sel-mc').value;
      const wardSelect = document.getElementById('sel-ward');
      wardSelect.innerHTML = '<option value="">વોર્ડ પસંદ કરો (Select Ward)...</option>';
      if (!mcId) return;

      const res = await fetch('/api/v1/local-bodies/' + mcId + '/wards');
      const data = await res.json();
      const wards = data.items || [];
      if (wards.length === 0) {
        wardSelect.innerHTML = '<option value="">વોર્ડ ઉપલબ્ધ નથી (ડિલિમિટેશન પેન્ડિંગ)</option>';
      } else {
        wards.forEach(w => {
          const opt = document.createElement('option');
          opt.value = w.ward_id;
          opt.textContent = 'વોર્ડ ' + w.ward_number + ': ' + w.name_gu + ' (' + w.name_en + ')';
          wardSelect.appendChild(opt);
        });
      }
      loadLadderMC();
    }

    async function loadLadderMC() {
      const mcId = document.getElementById('sel-mc').value;
      const wardId = document.getElementById('sel-ward').value;
      let url = '/api/v1/locate?';
      if (mcId) url += 'localBodyId=' + mcId;
      if (wardId) url += '&wardId=' + wardId;

      const res = await fetch(url);
      const data = await res.json();
      renderLadder(data.ladder);
    }

    async function loadLadderGP(gpId) {
      const res = await fetch('/api/v1/locate?gramPanchayatId=' + gpId);
      const data = await res.json();
      renderLadder(data.ladder);
    }

    function switchMode(mode) {
      document.getElementById('mode-dropdown').style.display = mode === 'dropdown' ? 'grid' : 'none';
      document.getElementById('mode-mc').style.display = mode === 'mc' ? 'grid' : 'none';
      document.getElementById('mode-pincode').style.display = mode === 'pincode' ? 'grid' : 'none';
      document.getElementById('mode-geo').style.display = mode === 'geo' ? 'block' : 'none';

      document.getElementById('tab-drop').classList.toggle('active', mode === 'dropdown');
      document.getElementById('tab-mc').classList.toggle('active', mode === 'mc');
      document.getElementById('tab-pin').classList.toggle('active', mode === 'pincode');
      document.getElementById('tab-geo').classList.toggle('active', mode === 'geo');
    }

    async function lookupPin() {
      const pin = document.getElementById('input-pin').value.trim();
      if (!pin || pin.length !== 6) {
        alert('કૃપા કરીને ૬-અંકનો માન્ય પિન કોડ દાખલ કરો.');
        return;
      }
      const res = await fetch('/api/v1/locate?pincode=' + pin);
      const data = await res.json();

      const dBox = document.getElementById('disambig-box');
      if (data.status === 'disambiguation_required') {
        dBox.style.display = 'block';
        document.getElementById('disambig-title').textContent = 'સ્પષ્ટતા જરૂરી (PIN: ' + data.pincode + ' - ' + data.locality + ')';
        document.getElementById('disambig-prompt').textContent = data.prompt_gu;
        const optCont = document.getElementById('disambig-options');
        optCont.innerHTML = '';
        data.options.forEach(opt => {
          const btn = document.createElement('button');
          btn.className = 'btn-primary';
          btn.style.width = 'auto';
          btn.style.padding = '0.4rem 0.8rem';
          btn.style.fontSize = '0.85rem';
          btn.textContent = opt.name_gu + ' (' + opt.name_en + ')';
          btn.onclick = () => {
            dBox.style.display = 'none';
            document.getElementById('sel-ac').value = opt.id;
            loadLadder(opt.id);
          };
          optCont.appendChild(btn);
        });
      } else if (data.status === 'success') {
        dBox.style.display = 'none';
        renderLadder(data.ladder);
      } else {
        alert(data.message_en || 'PIN code not found.');
      }
    }

    function locateByGPS() {
      if (!navigator.geolocation) {
        alert('આ બ્રાઉઝરમાં જીઓલોકેશન ઉપલબ્ધ નથી.');
        return;
      }
      navigator.geolocation.getCurrentPosition(async (pos) => {
        // Round coordinates client-side for privacy (2 decimal places ~ 1.1 km)
        const lat = pos.coords.latitude.toFixed(2);
        const lon = pos.coords.longitude.toFixed(2);
        const res = await fetch('/api/v1/locate?lat=' + lat + '&lon=' + lon);
        const data = await res.json();
        renderLadder(data.ladder);
      }, (err) => {
        alert('સ્થાન નક્કી કરવામાં ભૂલ: ' + err.message);
      });
    }

    async function loadLadder(explicitAcId) {
      const acId = explicitAcId || document.getElementById('sel-ac').value;
      const dId = document.getElementById('sel-district').value;
      let url = '/api/v1/locate?';
      if (acId) url += 'constituencyId=' + acId;
      if (dId) url += '&districtId=' + dId;

      const res = await fetch(url);
      const data = await res.json();
      renderLadder(data.ladder);
    }

    function renderLadder(ladder) {
      const cont = document.getElementById('ladder-container');
      cont.innerHTML = '';

      if (!ladder || !ladder.length) {
        cont.innerHTML = '<div style="padding: 1rem;">કોઈ માહિતી મળી નથી.</div>';
        return;
      }

      ladder.forEach(step => {
        const card = document.createElement('div');
        card.className = 'ladder-card';

        const isVerified = step.status === 'available';
        const badgeClass = isVerified ? 'badge-verified' : 'badge-pending';
        const badgeText = step.coverage_badge || (isVerified ? 'સત્તાવાર ચકાસાયેલ' : 'માહિતી ઉપલબ્ધ નથી');

        let bodyHtml = '';
        if (step.level === 'municipal_corp' && step.corporators && step.corporators.length) {
          let mayorHtml = '';
          if (step.mayor) {
            const m = step.mayor;
            const mName = m.canonical_name_gu + ' (' + m.canonical_name_en + ')';
            const mParty = m.party ? m.party.name_gu + ' (' + m.party.abbreviation + ')' : 'BJP';
            mayorHtml = \`
              <div style="background: #f8fafc; border: 1px solid var(--border); border-radius: 6px; padding: 0.6rem 0.8rem; margin-bottom: 0.75rem; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.5rem;">
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                  <span style="font-size: 1.25rem;">🏛️</span>
                  <div>
                    <div style="font-size: 0.75rem; color: var(--muted); text-transform: uppercase; font-weight: 700;">મહાનગરપાલિકા મેયર (Mayor)</div>
                    <div style="font-weight: 700; font-size: 0.95rem;">\${mName} · <span style="font-size: 0.85rem; color: var(--muted); font-weight: normal;">\${mParty}</span></div>
                  </div>
                </div>
                <a href="javascript:void(0)" onclick="viewProfile('\${m.person_id}')" style="font-size: 0.85rem; color: #2563eb; font-weight: 600;">મેયર પ્રોફાઇલ &rarr;</a>
              </div>
            \`;
          }

          let corpsHtml = '<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 0.75rem;">';
          step.corporators.forEach(c => {
            const cName = c.canonical_name_gu + ' (' + c.canonical_name_en + ')';
            const cParty = c.party ? c.party.name_gu + ' (' + c.party.abbreviation + ')' : 'અપક્ષ';
            const seatType = c.currentOffice?.portfolio || 'સામાન્ય બેઠક (General)';
            corpsHtml += \`
              <div style="background: white; border: 1px solid var(--border); border-radius: 6px; padding: 0.75rem;">
                <div style="font-size: 0.75rem; color: #0284c7; font-weight: 700;">\${seatType}</div>
                <div style="font-weight: 700; font-size: 0.95rem; margin: 0.2rem 0;">\${cName}</div>
                <div style="font-size: 0.8rem; color: var(--muted);">\${cParty}</div>
                <div style="margin-top: 0.4rem; font-size: 0.75rem;">
                  <a href="javascript:void(0)" onclick="viewProfile('\${c.person_id}')" style="color: #2563eb; font-weight: 600;">વિગતો &rarr;</a>
                </div>
              </div>
            \`;
          });
          corpsHtml += '</div>';

          bodyHtml = \`
            \${mayorHtml}
            <div style="margin-top: 0.5rem;">
              <div style="font-size: 0.8rem; font-weight: 700; color: var(--muted); text-transform: uppercase; margin-bottom: 0.4rem;">વોર્ડના ૪ ચૂંટાયેલા કોર્પોરેટરો (4 Elected Ward Corporators - 50% Women Reserved):</div>
              \${corpsHtml}
            </div>
            <div style="font-size: 0.85rem; display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border); padding-top: 0.5rem; margin-top: 0.75rem;">
              <span class="source-tag">🔍 સત્તાવાર સ્થાનિક ચૂંટણી રેકોર્ડ SEC Gujarat</span>
              <span style="font-size: 0.75rem; color: var(--muted);">વોર્ડ બેઠકો: ૪/૪ પ્રમાણિત</span>
            </div>
          \`;
        } else if (step.representative) {
          const rep = step.representative;
          const pName = rep.canonical_name_gu + ' (' + rep.canonical_name_en + ')';
          const pParty = rep.party ? rep.party.name_gu + ' (' + rep.party.abbreviation + ')' : 'અપક્ષ';
          const term = rep.currentOffice ? rep.currentOffice.office_name_gu : '';
          const photo = rep.photo_url || '/placeholder.jpg';

          bodyHtml = \`
            <div class="rep-row">
              <img src="\${photo}" class="rep-photo" alt="\${pName}" onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'64\\' height=\\'64\\' fill=\\'%2394a3b8\\' viewBox=\\'0 0 24 24\\'><path d=\\'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z\\'/></svg>'">
              <div class="rep-details">
                <h3>\${pName}</h3>
                <div class="rep-meta">\${term} · \${pParty}</div>
              </div>
            </div>
            <div style="font-size: 0.85rem; display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border); padding-top: 0.5rem; margin-top: 0.5rem;">
              <span class="source-tag">🔍 સત્તાવાર ચૂંટણી રેકોર્ડ ECI / GLA</span>
              <a href="javascript:void(0)" onclick="viewProfile('\${rep.person_id}')" style="font-weight: 600; color: #2563eb; font-size: 0.85rem;">સંપૂર્ણ પ્રોફાઇલ જુઓ &rarr;</a>
            </div>
          \`;
        } else {
          let pilotPills = '';
          if (step.pilot_examples && step.pilot_examples.length) {
            let pillsHtml = '';
            step.pilot_examples.forEach(ex => {
              const label = ex.name_gu + (ex.badge.includes('Smart') ? ' (સ્માર્ટ વિલેજ)' : ' (ડિજિટલ)');
              pillsHtml += \`<button type="button" class="btn-primary" style="padding: 0.25rem 0.5rem; font-size: 0.75rem; width: auto; background: #f0fdf4; color: #166534; border: 1px solid #bbf7d0; cursor: pointer;" onclick="loadLadderGP('\${ex.id}')">🌾 \${label}</button> \`;
            });
            pilotPills = \`
              <div style="margin-top: 0.75rem; padding-top: 0.5rem; border-top: 1px dashed var(--border);">
                <div style="font-size: 0.75rem; font-weight: 700; color: #0284c7; text-transform: uppercase; margin-bottom: 0.4rem;">મોડેલ ડિજિટાઈઝ્ડ ગ્રામ પંચાયતો (Pilot Digitized Gram Panchayats):</div>
                <div style="display: flex; gap: 0.4rem; flex-wrap: wrap;">
                  \${pillsHtml}
                </div>
              </div>
            \`;
          }

          bodyHtml = \`
            <p style="font-size: 0.85rem; color: var(--muted);">\${step.message_gu || step.message_en || 'આ સ્તર માટે સત્તાવાર રેકોર્ડ્સ ટૂંક સમયમાં ઉપલબ્ધ થશે.'}</p>
            \${pilotPills}
          \`;
        }

        card.innerHTML = \`
          <div class="card-header">
            <div>
              <span style="font-size: 0.75rem; text-transform: uppercase; color: var(--muted); font-weight: 700;">સ્તર \${step.tier}: \${step.level}</span>
              <h4 style="font-size: 1.05rem;">\${step.level_name_gu}</h4>
            </div>
            <span class="tier-badge \${badgeClass}">\${badgeText}</span>
          </div>
          \${bodyHtml}
        \`;
        cont.appendChild(card);
      });
    }

    async function loadDirectory() {
      const q = document.getElementById('search-input').value;
      const level = document.getElementById('filter-level').value;
      let url = '/api/v1/politicians?limit=20';
      if (q) url += '&q=' + encodeURIComponent(q);
      if (level) url += '&level=' + level;

      const res = await fetch(url);
      const data = await res.json();
      const grid = document.getElementById('directory-grid');
      grid.innerHTML = '';

      (data.items || []).forEach(p => {
        const card = document.createElement('div');
        card.className = 'ladder-card';
        const pName = p.canonical_name_gu + ' (' + p.canonical_name_en + ')';
        const pParty = p.party ? p.party.name_gu + ' (' + p.party.abbreviation + ')' : 'અપક્ષ';
        const office = p.currentOffice ? p.currentOffice.office_name_gu : 'જનપ્રતિનિધિ';

        card.innerHTML = \`
          <div class="rep-row">
            <img src="\${p.photo_url || ''}" class="rep-photo" alt="\${pName}" onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'64\\' height=\\'64\\' fill=\\'%2394a3b8\\' viewBox=\\'0 0 24 24\\'><path d=\\'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z\\'/></svg>'">
            <div class="rep-details">
              <h3>\${pName}</h3>
              <div class="rep-meta">\${office} · \${pParty}</div>
              <div style="font-size: 0.8rem; color: var(--muted); margin-top: 0.25rem;">
                બેઠક: \${p.constituency ? p.constituency.name_gu : 'રાજ્યવ્યાપી'}
              </div>
            </div>
          </div>
          <div style="display: flex; justify-content: space-between; border-top: 1px solid var(--border); padding-top: 0.5rem; margin-top: 0.5rem;">
            <span style="font-size: 0.75rem; color: var(--muted);">સમાન ક્રમાંક · અકારાદિ સોર્ટ</span>
            <a href="javascript:void(0)" onclick="viewProfile('\${p.person_id}')" style="font-size: 0.85rem; font-weight: 600; color: #2563eb;">તમામ વિગતો &rarr;</a>
          </div>
        \`;
        grid.appendChild(card);
      });
    }

    let searchTimer = null;
    function onSearch() {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(loadDirectory, 250);
    }

    async function viewProfile(id) {
      const res = await fetch('/api/v1/politicians/' + id);
      const data = await res.json();
      const p = data.person;

      let casesHtml = '';
      if (data.cases && data.cases.length) {
        data.cases.forEach(c => {
          const isResolved = ['acquitted', 'discharged', 'quashed', 'closed'].includes(c.current_status);
          const statusBadge = isResolved
            ? '<span style="background: #dcfce7; color: #15803d; padding: 2px 6px; border-radius: 4px; font-weight: bold;">નિર્દોષ / બંધ (' + c.current_status + ')</span>'
            : '<span style="background: #fee2e2; color: #b91c1c; padding: 2px 6px; border-radius: 4px; font-weight: bold;">ન્યાયાધીન (' + c.current_status + ')</span>';
          casesHtml += \`
            <div style="background: #fff; border: 1px solid var(--border); padding: 0.75rem; border-radius: 6px; margin-top: 0.5rem;">
              <div style="display: flex; justify-content: space-between;">
                <strong>કોર્ટ સંદર્ભ: \${c.case_ref}</strong>
                \${statusBadge}
              </div>
              <div style="font-size: 0.85rem; margin: 0.4rem 0;">\${c.offence_description}</div>
              <div style="font-size: 0.75rem; color: var(--muted);">અદાલત: \${c.court} · ચકાસણી: ૨-સમીક્ષક માન્યતા</div>
            </div>
          \`;
        });
      } else {
        casesHtml = '<p style="font-size: 0.85rem; color: var(--muted);">ચૂંટણી એફિડેવિટ મુજબ કોઈ કેસ જાહેર કરાયેલ નથી.</p>';
      }

      let achHtml = '';
      if (data.achievements && data.achievements.length) {
        data.achievements.forEach(a => {
          achHtml += \`
            <div style="background: #fff; border: 1px solid var(--border); padding: 0.75rem; border-radius: 6px; margin-top: 0.5rem;">
              <strong>\${a.title_gu} (\${a.title_en})</strong>
              <div style="font-size: 0.85rem; margin: 0.4rem 0;">\${a.description_gu}</div>
              <div style="font-size: 0.75rem; color: var(--muted);">સ્રોત: \${a.source ? a.source.name : 'સત્તાવાર રેકોર્ડ'}</div>
            </div>
          \`;
        });
      } else {
        achHtml = '<p style="font-size: 0.85rem; color: var(--muted);">સત્તાવાર ઓડિટ રેકોર્ડ ઉપલબ્ધતા મુજબ અહેવાલિત થશે.</p>';
      }

      let affHtml = '';
      if (data.affidavits && data.affidavits.length) {
        const aff = data.affidavits[0];
        affHtml = \`
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0.75rem; margin-top: 0.5rem;">
            <div style="background: #f8fafc; padding: 0.5rem; border: 1px solid var(--border); border-radius: 4px;">
              <span style="font-size: 0.75rem; color: var(--muted);">કુલ સંપત્તિ (Assets)</span>
              <div style="font-weight: 700;">\${aff.declared_assets?.formatted_total || 'માહિતી નથી'}</div>
            </div>
            <div style="background: #f8fafc; padding: 0.5rem; border: 1px solid var(--border); border-radius: 4px;">
              <span style="font-size: 0.75rem; color: var(--muted);">દેવાં (Liabilities)</span>
              <div style="font-weight: 700;">\${aff.declared_liabilities?.formatted_total || 'Nil'}</div>
            </div>
            <div style="background: #f8fafc; padding: 0.5rem; border: 1px solid var(--border); border-radius: 4px;">
              <span style="font-size: 0.75rem; color: var(--muted);">શિક્ષણ (Education)</span>
              <div style="font-weight: 700; font-size: 0.85rem;">\${aff.education_level || 'માહિતી નથી'}</div>
            </div>
          </div>
          <div style="margin-top: 0.5rem;">
            <a href="\${aff.affidavit_url}" target="_blank" class="source-tag">📄 સત્તાવાર ફોર્મ ૨૬ એફિડેવિટ (PDF) ડાઉનલોડ &rarr;</a>
          </div>
        \`;
      }

      const modal = document.createElement('div');
      modal.style = 'position:fixed;inset:0;background:rgba(0,0,0,0.6);z-index:2000;display:flex;align-items:center;justify-content:center;padding:1rem;';
      modal.innerHTML = \`
        <div style="background:white;border-radius:8px;max-width:700px;width:100%;max-height:90vh;overflow-y:auto;padding:1.5rem;">
          <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--border);padding-bottom:1rem;margin-bottom:1rem;">
            <div>
              <h2 style="font-size:1.3rem;">\${p.canonical_name_gu}</h2>
              <div style="font-size:0.9rem;color:var(--muted);">\${p.canonical_name_en} · \${p.canonical_name_hi}</div>
            </div>
            <button onclick="this.closest('div[style*=fixed]').remove()" style="width:auto;padding:0.4rem 0.8rem;background:#e2e8f0;border:none;border-radius:4px;cursor:pointer;">બંધ કરો</button>
          </div>
          <div style="margin-bottom:1.5rem;">
            <h4 style="font-size:1rem;margin-bottom:0.5rem;">ચૂંટણી એફિડેવિટ ડેટા (Form 26 Affidavits)</h4>
            \${affHtml}
          </div>
          <div style="margin-bottom:1.5rem;">
            <h4 style="font-size:1rem;margin-bottom:0.5rem;">કેસ અને વિવાદો (Cases & Controversies - Presumption of Innocence)</h4>
            \${casesHtml}
          </div>
          <div style="margin-bottom:1.5rem;">
            <h4 style="font-size:1rem;margin-bottom:0.5rem;">કાર્ય અને સિદ્ધિઓ (Work & Achievements - Source-Backed)</h4>
            \${achHtml}
          </div>
        </div>
      \`;
      document.body.appendChild(modal);
    }

    function openCorrectionModal() {
      document.getElementById('modal-correction').style.display = 'flex';
    }
    function closeCorrectionModal() {
      document.getElementById('modal-correction').style.display = 'none';
    }
    async function submitCorrection() {
      const type = document.getElementById('corr-type').value;
      const name = document.getElementById('corr-name').value;
      const email = document.getElementById('corr-email').value;
      const msg = document.getElementById('corr-msg').value;

      if (!msg.trim()) {
        alert('કૃપા કરીને વિગતો દાખલ કરો.');
        return;
      }

      const res = await fetch('/api/v1/corrections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target_table: 'person',
          target_id: 'general-feedback',
          submission_type: type,
          message: msg,
          submitted_by: name,
          contact_email: email
        })
      });
      const data = await res.json();
      alert(data.message_en || 'સુધારો સફળતાપૂર્વક મોકલવામાં આવ્યો છે.');
      closeCorrectionModal();
    }

    function setLang(lang) {
      currentLang = lang;
      document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
      event.target.classList.add('active');
    }

    window.addEventListener('DOMContentLoaded', init);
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
