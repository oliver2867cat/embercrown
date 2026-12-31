// Everything the game keeps on the phone. Storage may throw, be full, be empty on every visit or be missing altogether
// (a sandboxed frame), so every call is wrapped and memory stands in for it: play never stops because a write failed.
//
//   store.settings() / store.putSettings(o)     embercrown.settings   survives new reigns
//   store.ui() / store.putUI(o)                 embercrown.ui         conveniences only
//   store.reign()   -> { raw, S, problem }      embercrown.save       parsed, not yet checked by the engine
//   store.putReign(S) -> true when it really reached the disk
//   store.spare() / store.keepSpare()           embercrown.save.prev  the last save that opened cleanly
//   store.hall() / store.addHall(entry)         embercrown.hall       finished reigns
//   store.state     { kept, at }                kept: false when this copy cannot save by itself

export const KEYS = {
  save: 'embercrown.save', prev: 'embercrown.save.prev', ui: 'embercrown.ui',
  settings: 'embercrown.settings', hall: 'embercrown.hall',
};

const memory = Object.create(null);
let forced = false;

// Asking for window.localStorage is itself what throws in a sandboxed frame, so it is asked for afresh each time.
function disk() { return forced ? null : globalThis.localStorage; }

function get(key) {
  if (key in memory) return memory[key];
  try { const v = disk().getItem(key); return v == null ? null : v; } catch (e) { return null; }
}
// true when the value is on disk; otherwise it is held in memory for as long as the page lives
function put(key, text) {
  try { disk().setItem(key, text); delete memory[key]; return true; } catch (e) { memory[key] = text; return false; }
}
function drop(key) {
  delete memory[key];
  try { disk().removeItem(key); } catch (e) { /* nothing was kept, so there is nothing to remove */ }
}
function parse(text) { try { const o = JSON.parse(text); return o && typeof o === 'object' ? o : null; } catch (e) { return null; } }

function probe() {
  try { const k = 'embercrown.try'; disk().setItem(k, '1'); disk().removeItem(k); return true; } catch (e) { return false; }
}

export const store = {
  state: { kept: probe(), at: 0 },

  settings: () => parse(get(KEYS.settings)) || {},
  putSettings: o => put(KEYS.settings, JSON.stringify(o)),
  ui: () => parse(get(KEYS.ui)) || null,
  putUI: o => put(KEYS.ui, JSON.stringify(o)),

  reign() {
    const raw = get(KEYS.save);
    if (raw == null) return { raw: null, S: null, problem: null };
    const S = parse(raw);
    return { raw, S, problem: S ? null : 'The save is empty or unreadable.' };
  },
  putReign(S) {
    const ok = put(KEYS.save, JSON.stringify(S));
    store.state.kept = ok;
    store.state.at = Date.now();
    return ok;
  },
  dropReign: () => drop(KEYS.save),
  spare: () => parse(get(KEYS.prev)),
  keepSpare() { const raw = get(KEYS.save); if (raw != null) put(KEYS.prev, raw); },

  hall() { const h = parse(get(KEYS.hall)); return Array.isArray(h) ? h : []; },
  addHall(entry) { put(KEYS.hall, JSON.stringify([entry].concat(store.hall()).slice(0, 40))); },

  // the gallery and the tests play without touching a real reign
  memoryOnly() { forced = true; store.state.kept = false; },
};
