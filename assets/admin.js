/* =====================================================================
   Area admin - VERSIONE LOCALE (nessuna password, nessun token GitHub)
   - Le modifiche si salvano nel browser di questo dispositivo (localStorage)
   - "Scarica per pubblicare" scarica torneo.json e log.json: caricali in data/ su GitHub
   - Il sito pubblico cambia solo quando i due file vengono caricati nel repository
   ===================================================================== */

const LS_STATE = 'ortigia_admin_state_v1';
const LS_LOG = 'ortigia_admin_log_v1';
const LS_PUB = 'ortigia_admin_pubrev_v1';
const ADMIN_NAME = 'admin';

let baseSnapshot = '';
let baseRevision = 0;
let cachedLog = [];

function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
function lsDel(k) { try { localStorage.removeItem(k); } catch (e) { /* ignora */ } }

async function fetchJson(path) {
  try {
    const r = await fetch(path + '?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) return null;
    return await r.json();
  } catch (e) {
    return null;
  }
}

function snapshot() {
  propagateKO();
  const copy = clone(state);
  delete copy.meta;
  return JSON.stringify(copy);
}

/* ---------------------------------------------------------------------
   Caricamento: copia locale se presente, altrimenti dati pubblicati
   --------------------------------------------------------------------- */
async function adminLoad(forcePublished) {
  let data = null, log = [], note = '';
  if (forcePublished) { lsDel(LS_STATE); lsDel(LS_LOG); }
  else {
    const s = lsGet(LS_STATE);
    if (s) { try { data = JSON.parse(s); } catch (e) { data = null; } }
    if (data && isCurrentFormat(data)) {
      try { log = JSON.parse(lsGet(LS_LOG) || '[]'); } catch (e) { log = []; }
    } else {
      data = null;
    }
  }
  if (!data) {
    const pub = await fetchJson(CONFIG.dataPath);
    const pubLog = await fetchJson(CONFIG.logPath);
    log = Array.isArray(pubLog) ? pubLog : [];
    if (pub && isCurrentFormat(pub)) {
      data = pub;
      lsSet(LS_PUB, String((pub.meta && pub.meta.revision) || 0));
    } else {
      const prevMeta = pub && pub.meta ? pub.meta : null;
      data = clone(defaultState);
      if (prevMeta) data.meta = prevMeta;
      note = pub ? 'Aggiornamento database al nuovo formato (numero giocatori variabile)' : 'Inizializzazione database (data/torneo.json)';
      lsSet(LS_PUB, '0');
    }
  }
  pendingActions.length = 0;
  startApp(data);
  baseRevision = (state.meta && state.meta.revision) || 0;
  baseSnapshot = snapshot();
  cachedLog = log;
  if (note) logAction(note);
  updateDirty();
}

async function adminReload() {
  if (collectChanges().length && !confirm('Annullare le modifiche non salvate e tornare all\'ultimo salvataggio?')) return;
  try { await adminLoad(false); showToast('Ripristinato l\'ultimo salvataggio.'); }
  catch (e) { showToast(e.message, true); }
}

async function adminUsePublished() {
  if (!confirm('Scartare la copia di questo dispositivo (anche i salvataggi non pubblicati) e caricare la versione pubblicata sul sito?')) return;
  try { await adminLoad(true); showToast('Caricata la versione pubblicata.'); }
  catch (e) { showToast(e.message, true); }
}

function scoreText(m) {
  if (!m) return '—';
  if (m.s1 === '' && m.s2 === '') return '—';
  return (m.s1 === '' ? '–' : m.s1) + '-' + (m.s2 === '' ? '–' : m.s2);
}

// Dopo "Nuovo torneo" / "Importa": le modifiche successive si confrontano con la nuova struttura
function rebaseSnapshot() {
  baseSnapshot = snapshot();
}

function collectChanges() {
  if (!state || !baseSnapshot) return [];
  const out = [];
  const before = JSON.parse(baseSnapshot);
  const after = JSON.parse(snapshot());

  pendingActions.forEach(a => out.push({ tipo: 'azione', rif: a, prima: '', dopo: '' }));

  if (JSON.stringify(before.config) !== JSON.stringify(after.config)) {
    out.push({
      tipo: 'formato', rif: 'Calendario partite',
      prima: before.config ? cfgText(before.config) : '', dopo: cfgText(after.config)
    });
  }

  Object.keys(after.groups).forEach(k => {
    const a = after.groups[k], b = before.groups[k];
    if (!b) return;
    a.players.forEach((name, i) => {
      if (b.players[i] !== name) {
        out.push({ tipo: 'nome', rif: 'Girone ' + k + ' · posizione ' + (i + 1), prima: b.players[i] || '', dopo: name });
      }
    });
    a.matches.forEach((m, i) => {
      const bm = b.matches[i];
      if (scoreText(bm) !== scoreText(m)) {
        out.push({
          tipo: 'risultato',
          rif: 'Girone ' + k + ' · ' + m.turn + ' · ' + a.players[m.p1] + ' vs ' + a.players[m.p2],
          prima: scoreText(bm),
          dopo: scoreText(m)
        });
      }
    });
  });

  const koMatches = ko => {
    const list = [];
    ko.rounds.forEach(r => r.matches.forEach(m => { if (!m.bye) list.push(m); }));
    if (ko.third) list.push(ko.third);
    return list;
  };
  const bMap = {};
  if (before.ko && before.ko.rounds) koMatches(before.ko).forEach(m => { bMap[m.id] = m; });
  koMatches(after.ko).forEach(m => {
    const bm = bMap[m.id];
    if (bm && scoreText(bm) !== scoreText(m)) {
      out.push({ tipo: 'risultato', rif: (m.label || m.short) + ': ' + m.t1 + ' vs ' + m.t2, prima: scoreText(bm), dopo: scoreText(m) });
    }
  });

  return out;
}


// Chiamata da app.js ad ogni modifica dello stato
function onStateChanged() {
  updateDirty();
}

function updateDirty() {
  if (!state) return;
  const n = collectChanges().length;
  const b = document.getElementById('btnSave');
  if (b) {
    b.disabled = n === 0;
    b.textContent = n ? '💾 Salva (' + n + ')' : '💾 Salva';
  }
  const pub = parseInt(lsGet(LS_PUB) || '0', 10);
  const toPublish = baseRevision > pub;
  const bar = document.getElementById('adminBar');
  if (bar) {
    bar.innerHTML = '🛠️ <strong>Modalità locale</strong> (senza password) · ' +
      (n ? '<strong>' + n + ' modifiche non salvate</strong>' : 'tutto salvato su questo dispositivo') + ' · ' +
      (toPublish ? '<strong>da pubblicare</strong>: usa «Scarica per pubblicare»' : 'allineato all\'ultima pubblicazione');
  }
}

window.addEventListener('beforeunload', e => {
  if (state && collectChanges().length) {
    e.preventDefault();
    e.returnValue = '';
  }
});

/* ---------------------------------------------------------------------
   Salvataggio locale e pubblicazione
   --------------------------------------------------------------------- */
function adminSave() {
  const changes = collectChanges();
  if (!changes.length) { showToast('Nessuna modifica da salvare.'); return true; }
  const now = new Date().toISOString();
  const entries = changes.map(c => Object.assign({ ts: now, utente: ADMIN_NAME }, c));
  state.meta = { revision: baseRevision + 1, updatedAt: now, updatedBy: ADMIN_NAME };
  cachedLog = cachedLog.concat(entries);
  const ok = lsSet(LS_STATE, JSON.stringify(state)) && lsSet(LS_LOG, JSON.stringify(cachedLog));
  baseRevision = state.meta.revision;
  baseSnapshot = snapshot();
  pendingActions.length = 0;
  updateMeta();
  updateDirty();
  if (ok) showToast('Salvato su questo dispositivo. Per pubblicare premi «Scarica per pubblicare».');
  else showToast('Impossibile salvare nel browser. Premi «Scarica per pubblicare» per non perdere i dati.', true);
  return ok;
}

function downloadText(name, text) {
  const blob = new Blob([text], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function adminPublish() {
  if (collectChanges().length) {
    if (!confirm('Ci sono modifiche non salvate. Le salvo e preparo i file da pubblicare?')) return;
    adminSave();
  }
  downloadText('torneo.json', JSON.stringify(state, null, 2) + '\n');
  setTimeout(() => downloadText('log.json', JSON.stringify(cachedLog, null, 2) + '\n'), 500);
  lsSet(LS_PUB, String(baseRevision));
  updateDirty();
  alert('Scaricati torneo.json e log.json (se il browser chiede di consentire più download, accetta).\n\n' +
    'Per pubblicare:\n1. Apri il repository Ortigia/index su GitHub\n2. Entra nella cartella data\n' +
    '3. Add file → Upload files\n4. Trascina torneo.json e log.json (sostituiscono quelli esistenti)\n5. Commit changes\n\n' +
    'Il sito pubblico si aggiorna dopo 1-2 minuti.');
}

/* ---------------------------------------------------------------------
   Storico modifiche (copia locale, include lo storico già pubblicato)
   --------------------------------------------------------------------- */
function renderLog() {
  drawLog();
}

function drawLog() {
  const box = document.getElementById('logContainer');
  if (!box) return;
  const q = (document.getElementById('logFilter').value || '').toLowerCase().trim();
  const tipo = document.getElementById('logTipo').value;

  const rows = cachedLog.slice().reverse().filter(e => {
    if (tipo !== 'ALL' && e.tipo !== tipo) return false;
    if (!q) return true;
    return [e.utente, e.tipo, e.rif, e.prima, e.dopo].join(' ').toLowerCase().includes(q);
  });

  if (!rows.length) {
    box.innerHTML = '<p class="loading">Nessuna modifica registrata.</p>';
    return;
  }

  const shown = rows.slice(0, 300);
  box.innerHTML = '<div class="log-wrap"><table class="log-table"><thead><tr>' +
    '<th>Data</th><th>Utente</th><th>Tipo</th><th>Riferimento</th><th>Prima</th><th>Dopo</th>' +
    '</tr></thead><tbody>' +
    shown.map(e =>
      '<tr><td>' + esc(new Date(e.ts).toLocaleString('it-IT')) + '</td>' +
      '<td>' + esc(e.utente) + '</td>' +
      '<td><span class="tipo-tag tipo-' + esc(e.tipo) + '">' + esc(e.tipo) + '</span></td>' +
      '<td>' + esc(e.rif) + '</td>' +
      '<td>' + esc(e.prima) + '</td>' +
      '<td><strong>' + esc(e.dopo) + '</strong></td></tr>'
    ).join('') +
    '</tbody></table></div>' +
    (rows.length > shown.length
      ? '<p class="loading">Mostrate le ultime ' + shown.length + ' di ' + rows.length + ' voci. Usa il filtro per restringere.</p>'
      : '');
}

/* ---------------------------------------------------------------------
   Nuovo torneo: elenco giocatori (testo o Excel) + calendario
   --------------------------------------------------------------------- */
function parseNames() {
  const raw = document.getElementById('setupNames').value.split(/\r?\n/);
  return raw.map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean);
}

function validateNames(names) {
  if (names.length < MIN_PLAYERS) return 'Servono almeno ' + MIN_PLAYERS + ' giocatori (inseriti: ' + names.length + ').';
  if (names.length > MAX_PLAYERS) return 'Massimo ' + MAX_PLAYERS + ' giocatori (inseriti: ' + names.length + ').';
  const seen = {};
  const dup = [];
  names.forEach(n => {
    const key = n.toLowerCase();
    if (seen[key] && dup.indexOf(n) < 0) dup.push(n);
    seen[key] = true;
  });
  if (dup.length) return 'Nomi duplicati: ' + dup.join(', ') + '. Rendi ogni nome unico (per esempio aggiungendo l\'iniziale).';
  return '';
}

function readSetupConfig() {
  const campi = parseInt(document.getElementById('setupCampi').value, 10);
  const slotMin = parseInt(document.getElementById('setupSlot').value, 10);
  const start = document.getElementById('setupStart').value;
  const giorni = parseInt(document.getElementById('setupGiorni').value, 10);
  if (!(campi >= 1 && campi <= 12)) return null;
  if (!(slotMin >= 5 && slotMin <= 180)) return null;
  if (!/^\d{2}:\d{2}$/.test(start)) return null;
  if (!(giorni >= 1 && giorni <= 3)) return null;
  return { campi, slotMin, start, giorni };
}

function updateSetupPreview() {
  const box = document.getElementById('setupPreview');
  if (!box) return;
  const names = parseNames();
  const err = names.length ? validateNames(names) : 'Inserisci l\'elenco dei giocatori o carica un file Excel.';
  if (err) { box.className = 'setup-preview err'; box.textContent = err; return; }
  if (!readSetupConfig()) { box.className = 'setup-preview err'; box.textContent = 'Controlla i valori del calendario (campi 1-12, slot 5-180 min, orario di inizio).'; return; }
  const d = describeStructure(names.length);
  const slots = Math.ceil(d.groupMatches / Math.max(1, parseInt(document.getElementById('setupCampi').value, 10)));
  box.className = 'setup-preview';
  box.innerHTML = '<strong>' + names.length + ' giocatori</strong> → ' + d.G + ' gironi (' + esc(d.text) + '), ' + d.groupMatches + ' partite di girone (circa ' + slots + ' slot).<br>' +
    'Tabellone a eliminazione da ' + d.B + (d.byes ? ' con ' + d.byes + ' bye: ' + d.played + ' partite nel turno preliminare.' : ', senza bye.') +
    '<br>' + (document.getElementById('setupSeeded').checked ? 'Distribuzione nei gironi secondo l\'ordine dell\'elenco (teste di serie).' : 'Distribuzione nei gironi per sorteggio casuale.');
}

function loadExcelNames(event) {
  const file = event.target.files[0];
  if (!file) return;
  if (typeof XLSX === 'undefined') {
    showToast('Libreria Excel non disponibile (serve connessione internet). Incolla i nomi nella casella.', true);
    event.target.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const wb = XLSX.read(e.target.result, { type: 'array' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
      const names = extractNames(rows);
      if (!names.length) throw new Error('Nessun nome trovato nel file.');
      document.getElementById('setupNames').value = names.join('\n');
      updateSetupPreview();
      showToast('Caricati ' + names.length + ' nomi dal file.');
    } catch (err) {
      showToast('Lettura del file non riuscita: ' + err.message, true);
    }
    event.target.value = '';
  };
  reader.readAsArrayBuffer(file);
}

// Individua i nomi: colonne "Cognome" + "Nome" oppure la colonna con più testo
function extractNames(rows) {
  const cell = v => String(v === null || v === undefined ? '' : v).trim();
  const head = (rows[0] || []).map(cell);
  const hc = head.findIndex(h => /^cognome$/i.test(h));
  const hn = head.findIndex(h => /^nome$/i.test(h));
  if (hc >= 0 && hn >= 0 && hc !== hn) {
    return rows.slice(1).map(r => (cell(r[hc]) + ' ' + cell(r[hn])).trim()).filter(Boolean);
  }
  const width = Math.max.apply(null, rows.map(r => r.length).concat([1]));
  let best = 0, bestCount = -1;
  for (let c = 0; c < width; c++) {
    const count = rows.filter(r => { const v = cell(r[c]); return v && isNaN(Number(v)); }).length;
    if (count > bestCount) { best = c; bestCount = count; }
  }
  let names = rows.map(r => cell(r[best])).filter(Boolean);
  if (names.length && /^(nome|nomi|giocatore|giocatori|cognome e nome|cognome nome|nominativo|nominativi|partecipanti?|name|names|players?)$/i.test(names[0])) names = names.slice(1);
  return names;
}

function createTournament() {
  const names = parseNames();
  const err = validateNames(names);
  if (err) { alert(err); return; }
  const cfg = readSetupConfig();
  if (!cfg) { alert('Controlla i valori del calendario.'); return; }
  const d = describeStructure(names.length);
  if (!confirm('Creare un nuovo torneo con ' + names.length + ' giocatori (' + d.G + ' gironi, tabellone da ' + d.B + ')?\nGironi, risultati e tabellone attuali verranno sostituiti (dopo il Salva).')) return;
  const meta = state.meta;
  state = makeTournament(names, cfg, document.getElementById('setupSeeded').checked);
  state.meta = meta;
  logAction('Nuovo torneo: ' + names.length + ' giocatori, ' + d.G + ' gironi, tabellone da ' + d.B + (d.byes ? ' (' + d.byes + ' bye)' : ''));
  rebaseSnapshot();
  renderAll();
  touch();
  gotoTab('groups');
  showToast('Nuovo torneo creato. Premi Salva per pubblicarlo.');
}

/* ---------------------------------------------------------------------
   Avvio: nessun login, si apre direttamente
   --------------------------------------------------------------------- */
(function initAdmin() {
  adminLoad(false).catch(e => {
    console.error(e);
    document.getElementById('app').innerHTML =
      '<p class="loading">⚠️ Impossibile caricare i dati.<br><small>Dettaglio: ' + esc(e && e.message ? e.message : e) + '</small></p>';
  });
})();
