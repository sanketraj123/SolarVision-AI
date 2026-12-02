const map = L.map('map').setView([18.5204, 73.8567], 15);
const imagery = L.tileLayer(
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
  { maxZoom: 19, attribution: 'Tiles © Esri' }
).addTo(map);
const osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  opacity: 0.24,
  attribution: '© OpenStreetMap contributors'
}).addTo(map);

const drawn = new L.FeatureGroup().addTo(map);
new L.Control.Draw({
  edit: { featureGroup: drawn },
  draw: { circle: false, circlemarker: false, marker: false, polyline: false }
}).addTo(map);

let selectedArea = 0;
let selectedName = 'Selected Rooftop';
let marker = null;
let buildingLayer = null;
let current = null;
let chatHistory = [];
let previousInteractionId = null;
let geminiConfigured = false;
let buildingAbort = null;

const locInput = document.getElementById('locInput');
const userTypeSelect = document.getElementById('userType');
const monthlyBillInput = document.getElementById('monthlyBill');
const roofLayerToggle = document.getElementById('roofLayer');
const solarAreaToggle = document.getElementById('solarAreaLayer');
const osmOverlayToggle = document.getElementById('osmOverlayLayer');

locInput.value = localStorage.getItem('solarLocation') || 'Pune, Maharashtra';

function t(key) {
  return window.SolarI18n ? window.SolarI18n.t(key) : key;
}

function esc(val) {
  return window.SolarI18n ? window.SolarI18n.escapeHtml(val) : String(val ?? '');
}

function money(n) {
  return window.SolarI18n ? window.SolarI18n.formatMoney(n) : '₹' + Math.round(n).toLocaleString('en-IN');
}

function getLang() {
  return window.SolarI18n ? window.SolarI18n.getLang() : 'en';
}

function areaOf(points) {
  const lat0 = (points.reduce((s, p) => s + p.lat, 0) / points.length) * (Math.PI / 180);
  const R = 6378137;
  let total = 0;
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const q = points[(i + 1) % points.length];
    const x1 = R * (p.lng * (Math.PI / 180)) * Math.cos(lat0);
    const y1 = R * (p.lat * (Math.PI / 180));
    const x2 = R * (q.lng * (Math.PI / 180)) * Math.cos(lat0);
    const y2 = R * (q.lat * (Math.PI / 180));
    total += x1 * y2 - x2 * y1;
  }
  return Math.abs(total / 2);
}

function renderSelectedCard() {
  const box = document.getElementById('selected');
  if (selectedArea < 1) {
    box.textContent = t('analyze_none');
    return;
  }
  box.innerHTML =
    '<b>' + esc(selectedName) + '</b><br>' +
    'Measured area: ' + selectedArea.toFixed(1) + ' m²<br>' +
    '<button class="btn btn-primary" style="margin-top:10px" onclick="runAnalysis()">' +
    esc(t('analyze_run_btn')) +
    '</button>';
}

function choose(layer, name) {
  drawn.clearLayers();
  drawn.addLayer(layer);
  const pts = layer.getLatLngs()[0];
  selectedArea = areaOf(pts);
  selectedName = name;
  renderSelectedCard();
}

map.on(L.Draw.Event.CREATED, (e) => choose(e.layer, 'Drawn Rooftop'));
map.on(L.Draw.Event.EDITED, (e) => {
  e.layers.eachLayer((layer) => choose(layer, selectedName));
});

if (roofLayerToggle) {
  roofLayerToggle.addEventListener('change', () => {
    if (!buildingLayer) return;
    if (roofLayerToggle.checked) map.addLayer(buildingLayer);
    else map.removeLayer(buildingLayer);
  });
}

if (solarAreaToggle) {
  solarAreaToggle.addEventListener('change', () => {
    if (solarAreaToggle.checked) map.addLayer(drawn);
    else map.removeLayer(drawn);
  });
}

if (osmOverlayToggle) {
  osmOverlayToggle.addEventListener('change', () => {
    if (osmOverlayToggle.checked) map.addLayer(osm);
    else map.removeLayer(osm);
  });
}

async function checkAiHealth() {
  const badge = document.getElementById('aiBadge');
  try {
    const r = await fetch('/api/health');
    const d = await r.json();
    geminiConfigured = Boolean(d.geminiConfigured);
    if (badge) {
      badge.className = 'ai-badge ' + (geminiConfigured ? 'ready' : 'missing');
      badge.textContent = geminiConfigured
        ? `${t('ai_badge_ready')} (${d.model})`
        : t('ai_badge_missing');
    }
  } catch (_e) {
    if (badge) {
      badge.className = 'ai-badge missing';
      badge.textContent = t('ai_badge_missing');
    }
  }
}

async function geocodeSingle(q) {
  try {
    const url =
      'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=in&q=' +
      encodeURIComponent(q);
    const r = await fetch(url, { headers: { Accept: 'application/json' } });
    if (r.ok) {
      const d = await r.json();
      if (d.length) return { lat: +d[0].lat, lon: +d[0].lon, display: d[0].display_name };
    }
  } catch (_e) {}

  try {
    const pUrl = 'https://photon.komoot.io/api/?limit=1&q=' + encodeURIComponent(q);
    const pr = await fetch(pUrl, { headers: { Accept: 'application/json' } });
    if (pr.ok) {
      const pd = await pr.json();
      const f = pd.features && pd.features[0];
      if (f && f.geometry && f.geometry.coordinates) {
        const [lon, lat] = f.geometry.coordinates;
        const p = f.properties || {};
        const display = [p.name, p.city || p.district, p.state, p.country].filter(Boolean).join(', ');
        return { lat: +lat, lon: +lon, display: display || q };
      }
    }
  } catch (_e) {}
  return null;
}

async function searchLocation() {
  const q = locInput.value.trim();
  if (!q) return;
  const btn = document.getElementById('searchBtn');
  btn.disabled = true;
  btn.textContent = 'Searching…';
  try {
    let hit = await geocodeSingle(q);
    let fallbackUsed = false;

    if (!hit) {
      const candidates = [];
      try {
        const gr = await fetch('/api/ai/geocode-hints', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: q })
        });
        if (gr.ok) {
          const gd = await gr.json();
          if (Array.isArray(gd.queries)) candidates.push(...gd.queries);
        }
      } catch (_e) {}

      const parts = q.split(/[\s,]+/).filter(Boolean);
      if (parts.length >= 2) candidates.push(parts.slice(-2).join(' ') + ', India');
      if (parts.length >= 3) candidates.push(parts.slice(-3).join(' ') + ', India');

      for (const cand of candidates) {
        hit = await geocodeSingle(cand);
        if (hit) {
          fallbackUsed = true;
          break;
        }
      }
    }

    if (!hit) throw Error('Location not found. Try adding city name, e.g. "Dighi Road, Bhosari, Pune"');

    map.setView([hit.lat, hit.lon], 17);
    if (marker) map.removeLayer(marker);
    marker = L.marker([hit.lat, hit.lon]).addTo(map).bindPopup(hit.display).openPopup();
    localStorage.setItem('solarLocation', hit.display);
    await loadBuildings(
      hit.lat,
      hit.lon,
      fallbackUsed ? `Matched nearby area: ${hit.display}. ` : ''
    );
  } catch (e) {
    document.getElementById('source').innerHTML =
      '<span class="estimate">Location search failed.</span> ' +
      esc(e.message) +
      '. You can still pan/zoom the map and draw manually.';
  } finally {
    btn.disabled = false;
    btn.textContent = t('analyze_search_btn');
  }
}

async function loadBuildings(lat, lon, prefixNote = '') {
  if (buildingAbort) buildingAbort.abort();
  buildingAbort = new AbortController();
  const timer = setTimeout(() => buildingAbort.abort(), 12000);

  if (buildingLayer) map.removeLayer(buildingLayer);
  document.getElementById('source').textContent =
    prefixNote + 'Loading real building footprints from OpenStreetMap…';
  const query = `[out:json][timeout:12];way["building"](around:500,${lat},${lon});out geom;`;
  try {
    const r = await fetch('https://overpass-api.de/api/interpreter?data=' + encodeURIComponent(query), {
      signal: buildingAbort.signal
    });
    if (!r.ok) throw Error('Overpass HTTP ' + r.status);
    const d = await r.json();
    const layers = [];
    (d.elements || []).forEach((el) => {
      if (!el.geometry || el.geometry.length < 3) return;
      const poly = L.polygon(
        el.geometry.map((p) => [p.lat, p.lon]),
        { color: '#f59e0b', weight: 1.2, fillOpacity: 0.14 }
      );
      const label = (el.tags && el.tags.name) ? el.tags.name : 'OpenStreetMap Building';
      poly.on('click', () => choose(poly, label));
      layers.push(poly);
    });
    buildingLayer = L.layerGroup(layers);
    if (!roofLayerToggle || roofLayerToggle.checked) buildingLayer.addTo(map);
    document.getElementById('source').innerHTML =
      esc(prefixNote) +
      '<span class="live">LIVE</span> OpenStreetMap: ' +
      layers.length +
      ' building footprints loaded. Click a building or draw your own rooftop.';
  } catch (_e) {
    document.getElementById('source').innerHTML =
      esc(prefixNote) +
      '<span class="estimate">Building service busy or timed out.</span> Satellite map remains active; zoom in and draw your rooftop manually.';
  } finally {
    clearTimeout(timer);
  }
}

async function solarResource(lat, lon) {
  try {
    const u =
      'https://power.larc.nasa.gov/api/temporal/climatology/point?parameters=ALLSKY_SFC_SW_DWN&community=RE&longitude=' +
      lon +
      '&latitude=' +
      lat +
      '&format=JSON';
    const r = await fetch(u);
    if (!r.ok) throw Error();
    const d = await r.json();
    const vals = Object.values(d.properties.parameter.ALLSKY_SFC_SW_DWN).filter(Number.isFinite);
    if (!vals.length) throw Error();
    const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
    return { daily: avg * 0.22, label: 'NASA POWER climatology + 22% system factor', live: true };
  } catch (_e) {
    return { daily: 4.2, label: 'Engineering fallback: 4.2 kWh/kWp/day', live: false };
  }
}

function renderAnalysisResult() {
  if (!current) return;
  const trees = Math.round(current.co2 / 21.77);
  const lifetimeCo2 = (current.co2 * 25) / 1000;
  const billOffset =
    current.monthlyBill > 0
      ? Math.min(100, Math.round((current.savings / 12 / current.monthlyBill) * 100))
      : null;

  document.getElementById('result').innerHTML =
    '<div class="panel resultbox">' +
    '<h2>' + esc(t('analyze_result_title')) + '</h2>' +
    '<div class="result-grid">' +
    '<div>' + esc(t('res_roof_area')) + '<b>' + current.roof.toFixed(1) + ' m²</b></div>' +
    '<div>' + esc(t('res_usable_area')) + '<b>' + current.usable.toFixed(1) + ' m²</b></div>' +
    '<div>' + esc(t('res_system_size')) + '<b>' + current.kwp.toFixed(1) + ' kWp</b></div>' +
    '<div>' + esc(t('res_panels')) + '<b>' + current.panels + '</b></div>' +
    '<div>' + esc(t('res_annual_energy')) + '<b>' + Math.round(current.annual).toLocaleString('en-IN') + ' kWh</b></div>' +
    '<div>' + esc(t('res_est_cost')) + '<b>' + money(current.cost) + '</b></div>' +
    '<div>' + esc(t('res_annual_savings')) + '<b>' + money(current.savings) + '</b></div>' +
    '<div>' + esc(t('res_payback')) + '<b>' + current.payback.toFixed(1) + ' yrs</b></div>' +
    '</div>' +
    (billOffset !== null
      ? '<p class="footer-note" style="margin-top:10px"><b>Bill Offset Estimate:</b> ~' + billOffset + '% of your ₹' + Math.round(current.monthlyBill).toLocaleString('en-IN') + '/month bill.</p>'
      : '') +
    '<div class="env-card">' +
    '<h3>' + esc(t('analyze_env_title')) + '</h3>' +
    '<div class="env-grid">' +
    '<div>' + esc(t('env_annual_co2')) + '<b>' + (current.co2 / 1000).toFixed(2) + ' t/yr</b></div>' +
    '<div>' + esc(t('env_lifetime_co2')) + '<b>' + lifetimeCo2.toFixed(1) + ' t</b></div>' +
    '<div>' + esc(t('env_trees')) + '<b>~' + trees + ' trees/yr</b></div>' +
    '</div></div>' +
    '<p class="footer-note"><b>Solar resource:</b> ' + esc(current.solarStatus) +
    '. <b>Assumptions:</b> 80% usable area, 0.15 kWp/m², ₹' + current.tariff + '/kWh, ₹55,000/kWp, 0.82 kg CO₂/kWh.</p>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
    '<button class="btn btn-dark" onclick="saveProject()">' + esc(t('analyze_save_btn')) + '</button>' +
    '<button class="btn btn-light" onclick="generateAiInsights()">' + esc(t('ai_generate_btn')) + '</button>' +
    '</div></div>';
}

function renderAiInsights(insights) {
  const container = document.getElementById('aiInsightsBox');
  if (!container) return;
  if (!insights) {
    container.innerHTML = '<p class="muted">' + esc(t('ai_empty_hint')) + '</p>';
    return;
  }
  const recsHtml = (insights.recommendations || [])
    .map((r) => {
      const cls = String(r.priority || '').toLowerCase() === 'high' ? 'high' : 'medium';
      return (
        '<div class="rec-item">' +
        '<div class="rec-top"><strong>' + esc(r.title) + '</strong>' +
        '<span class="rec-badge ' + cls + '">' + esc(r.priority || 'Medium') + '</span></div>' +
        '<p>' + esc(r.detail) + '</p></div>'
      );
    })
    .join('');

  const stepsHtml = (insights.nextSteps || [])
    .map((s) => '<li>' + esc(s) + '</li>')
    .join('');

  container.innerHTML =
    '<div class="ai-summary-box"><b>' + esc(insights.headline) + '</b><p style="margin:6px 0 0">' +
    esc(insights.summary) + '</p></div>' +
    '<p class="muted" style="margin:8px 0"><b>' + esc(t('analyze_env_title')) + ':</b> ' +
    esc(insights.environmentalImpact) + '</p>' +
    '<h4 style="margin:12px 0 6px">' + esc(t('ai_rec_title')) + '</h4>' +
    '<div class="rec-list">' + recsHtml + '</div>' +
    (stepsHtml
      ? '<h4 style="margin:12px 0 6px">' + esc(t('ai_next_title')) + '</h4><ol class="next-steps">' + stepsHtml + '</ol>'
      : '');
}

async function generateAiInsights() {
  if (!current) {
    alert(t('ai_empty_hint'));
    return;
  }
  const container = document.getElementById('aiInsightsBox');
  const btn = document.getElementById('aiRefreshBtn');
  if (btn) btn.disabled = true;
  if (container) container.innerHTML = '<p class="muted">' + esc(t('ai_generating')) + '</p>';

  try {
    const r = await fetch('/api/ai/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        analysis: current,
        language: getLang(),
        userType: current.userType || 'homeowner'
      })
    });
    const d = await r.json();
    if (!r.ok || !d.ok) throw Error(d.error || 'Gemini API request failed');
    current.aiInsights = d.insights;
    current.aiLanguage = d.language;
    renderAiInsights(d.insights);
  } catch (e) {
    if (container) {
      container.innerHTML =
        '<div class="error" style="display:block">' + esc(e.message) + '</div>';
    }
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function runAnalysis() {
  if (selectedArea < 10) {
    alert('Select a building or draw a rooftop first.');
    return;
  }
  document.getElementById('result').innerHTML =
    '<div class="panel" style="margin-top:16px"><b>Calculating…</b><p class="muted">Fetching solar-resource data for the selected map location.</p></div>';
  const center = map.getCenter();
  const solar = await solarResource(center.lat, center.lng);
  const userType = userTypeSelect ? userTypeSelect.value : 'homeowner';
  const monthlyBill = monthlyBillInput ? Number(monthlyBillInput.value || 0) : 0;
  const tariff = userType === 'business' ? 10 : 8;

  const usable = selectedArea * 0.8;
  const kwp = usable * 0.15;
  const panels = Math.floor((kwp * 1000) / 550);
  const annual = kwp * solar.daily * 365;
  const savings = annual * tariff;
  const cost = kwp * 55000;
  const payback = savings ? cost / savings : 0;
  const co2 = annual * 0.82;

  current = {
    name: selectedName,
    location: locInput.value,
    userType,
    monthlyBill,
    tariff,
    roof: selectedArea,
    usable,
    kwp,
    panels,
    annual,
    savings,
    cost,
    payback,
    co2,
    solarStatus: solar.label,
    liveSolar: solar.live,
    createdAt: new Date().toISOString()
  };

  renderAnalysisResult();
  await generateAiInsights();
}

function formatChatHtml(text) {
  const safe = esc(text || '');
  return safe
    .replace(/^#{1,6}\s*(.+)$/gm, '<b>$1</b>')
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/^\s*[-*]\s+/gm, '• ')
    .replace(/\n/g, '<br>');
}

function appendChatMessage(role, text) {
  const box = document.getElementById('chatBox');
  if (!box) return;
  const div = document.createElement('div');
  div.className = 'chat-msg ' + role;
  if (role === 'model') div.innerHTML = formatChatHtml(text);
  else div.textContent = text;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

async function sendChatMessage(presetText) {
  const input = document.getElementById('chatInput');
  const btn = document.getElementById('chatSendBtn');
  const text = (presetText || (input ? input.value : '')).trim();
  if (!text) return;
  if (input && !presetText) input.value = '';

  appendChatMessage('user', text);
  if (btn) btn.disabled = true;

  const pending = document.createElement('div');
  pending.className = 'chat-msg model';
  pending.textContent = t('ai_generating');
  const box = document.getElementById('chatBox');
  box.appendChild(pending);
  box.scrollTop = box.scrollHeight;

  try {
    const r = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: text,
        previousInteractionId,
        history: chatHistory,
        analysisContext: current,
        language: getLang(),
        userType: userTypeSelect ? userTypeSelect.value : 'homeowner'
      })
    });
    const d = await r.json();
    if (!r.ok || !d.ok) throw Error(d.error || 'Gemini chat failed');
    pending.innerHTML = formatChatHtml(d.reply);
    if (d.interactionId) previousInteractionId = d.interactionId;
    chatHistory.push({ role: 'user', text });
    chatHistory.push({ role: 'model', text: d.reply });
  } catch (e) {
    pending.textContent = 'Error: ' + e.message;
  } finally {
    if (btn) btn.disabled = false;
    box.scrollTop = box.scrollHeight;
  }
}

function saveProject() {
  if (!current) return;
  const a = JSON.parse(localStorage.getItem('solarProjects') || '[]');
  a.push(current);
  localStorage.setItem('solarProjects', JSON.stringify(a));
  alert('Project saved successfully. Opening Reports.');
  location.href = '/pages/reports.html';
}

function logout() {
  localStorage.removeItem('solarUser');
  location.href = '/pages/login.html';
}

if (window.SolarI18n) {
  window.SolarI18n.onChange(() => {
    checkAiHealth();
    renderSelectedCard();
    if (current) renderAnalysisResult();
    if (current && current.aiInsights) {
      generateAiInsights();
    }
  });
}

checkAiHealth();
searchLocation();
