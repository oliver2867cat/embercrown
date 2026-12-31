// A whole reign as text that can be copied into a note and pasted back:  EC1.<packed reign>.<check>
//
//   pack(S) -> code          unpack(code) -> { S } | { err: 'none' | 'damaged' | 'newer' }
//
// The reign's JSON is squeezed by predicting it one bit at a time from the last few characters, which suits a save
// full of repeated names far better than plain dictionary packing: a late reign stays a few thousand characters.
// CompressionStream would do, but it is missing before iOS 16.4. All arithmetic is on integers, so a code written on
// one phone reads the same on any other.

const PREFIX = 'EC1.';
const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const BITS = 18, SIZE = 1 << BITS, ORDERS = 6;

// squash: a 12-bit probability from a log-odds value; stretch: the way back. Tabled once.
const KNOTS = [1, 2, 3, 6, 10, 16, 27, 45, 73, 120, 194, 310, 488, 747, 1101, 1546, 2047, 2549, 2994, 3348, 3607, 3785,
  3901, 3975, 4024, 4050, 4068, 4079, 4085, 4089, 4092, 4093, 4094];
function squash(d) {
  if (d > 2047) return 4095;
  if (d < -2047) return 1;
  const w = d & 127, i = (d >> 7) + 16;
  return (KNOTS[i] * (128 - w) + KNOTS[i + 1] * w + 64) >> 7;
}
let STRETCH = null;
function stretchTable() {
  if (STRETCH) return STRETCH;
  const t = new Int16Array(4096);
  let pi = 0;
  for (let x = -2047; x <= 2047; x++) { const v = squash(x); for (let i = pi; i <= v; i++) t[i] = x; pi = Math.max(pi, v + 1); }
  for (let i = pi; i < 4096; i++) t[i] = 2047;
  STRETCH = t;
  return t;
}

// The predictor: one table for each length of context, mixed by weights that learn as they go.
function model() {
  const st = stretchTable();
  const slow = [], fast = [];
  for (let i = 0; i < ORDERS; i++) { slow.push(new Uint16Array(SIZE).fill(32768)); fast.push(new Uint16Array(SIZE).fill(32768)); }
  const n = ORDERS * 2, input = new Int32Array(n), at = new Int32Array(ORDERS), hash = new Int32Array(ORDERS);
  const weights = new Int32Array(256 * n).fill(16384);
  let part = 1, pr = 2048, last = [0, 0, 0, 0, 0, 0], word = 0;
  function look() {
    let dot = 0;
    const w0 = part * n;
    for (let i = 0; i < ORDERS; i++) {
      const a = (Math.imul(hash[i] ^ Math.imul(part, 0x9E3779B1), 0x2F0B4C47) >>> (32 - BITS));
      at[i] = a;
      input[i * 2] = st[slow[i][a] >> 4];
      input[i * 2 + 1] = st[fast[i][a] >> 4];
      dot += input[i * 2] * weights[w0 + i * 2] + input[i * 2 + 1] * weights[w0 + i * 2 + 1];
    }
    pr = squash(Math.max(-2047, Math.min(2047, Math.trunc(dot / 65536))));
  }
  look();
  return {
    p: () => pr,
    learn(bit) {
      const err = ((bit << 12) - pr) * 10, w0 = part * n;
      for (let j = 0; j < n; j++) weights[w0 + j] += (input[j] * err + 0x2000) >> 14;
      for (let i = 0; i < ORDERS; i++) {
        const s = slow[i], f = fast[i], a = at[i];
        if (bit) { s[a] += (65535 - s[a]) >> 4; f[a] += (65535 - f[a]) >> 2; } else { s[a] -= s[a] >> 4; f[a] -= f[a] >> 2; }
      }
      part = (part << 1) | bit;
      if (part > 255) {
        const c = part & 255;
        part = 1;
        last = [c].concat(last.slice(0, 5));
        const letter = (c >= 97 && c <= 122) || (c >= 65 && c <= 90) || c === 95;
        word = letter ? Math.imul(word + c, 0x2C1B3C6D) : 0;
        let h = 0;
        for (let i = 0; i < ORDERS; i++) {
          hash[i] = Math.imul(h + i * 0x3D4D51CB, 0x297A2D39);
          if (i < 5) h = Math.imul(h ^ (last[i] + 1), 0x01000193) + 0x1F351F35 | 0;
        }
        hash[5] = Math.imul(word ^ Math.imul(last[letter ? 5 : 0] + 7, 0x01000193), 0x297A2D39);
      }
      look();
    },
  };
}

function squeeze(bytes) {
  const m = model(), out = [];
  let lo = 0, hi = 0xFFFFFFFF;
  for (let i = 0; i < bytes.length; i++) {
    for (let b = 7; b >= 0; b--) {
      const bit = (bytes[i] >> b) & 1, mid = lo + Math.floor((hi - lo) / 4096) * m.p();
      if (bit) hi = mid; else lo = mid + 1;
      m.learn(bit);
      while (((lo ^ hi) & 0xFF000000) === 0) { out.push(hi >>> 24); lo = (lo << 8) >>> 0; hi = ((hi << 8) | 255) >>> 0; }
    }
  }
  out.push(hi >>> 24, (hi >>> 16) & 255, (hi >>> 8) & 255, hi & 255);
  return out;
}
function swell(data, from, length) {
  const m = model(), out = new Uint8Array(length);
  let lo = 0, hi = 0xFFFFFFFF, x = 0, k = from;
  const next = () => (k < data.length ? data[k++] : 0);
  for (let i = 0; i < 4; i++) x = ((x << 8) | next()) >>> 0;
  for (let i = 0; i < length; i++) {
    let c = 0;
    for (let b = 0; b < 8; b++) {
      const mid = lo + Math.floor((hi - lo) / 4096) * m.p(), bit = x <= mid ? 1 : 0;
      if (bit) hi = mid; else lo = mid + 1;
      m.learn(bit);
      c = (c << 1) | bit;
      while (((lo ^ hi) & 0xFF000000) === 0) { lo = (lo << 8) >>> 0; hi = ((hi << 8) | 255) >>> 0; x = ((x << 8) | next()) >>> 0; }
    }
    out[i] = c;
  }
  return out;
}

function to64(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const n = (bytes[i] << 16) | ((bytes[i + 1] || 0) << 8) | (bytes[i + 2] || 0);
    s += CHARS[n >> 18] + CHARS[(n >> 12) & 63] + (i + 1 < bytes.length ? CHARS[(n >> 6) & 63] : '') + (i + 2 < bytes.length ? CHARS[n & 63] : '');
  }
  return s;
}
function from64(s) {
  const out = [];
  let n = 0, bits = 0;
  for (let i = 0; i < s.length; i++) {
    const v = CHARS.indexOf(s[i]);
    if (v < 0) return null;
    n = ((n << 6) | v) & 0xFFFFFF; bits += 6;
    if (bits >= 8) { bits -= 8; out.push((n >> bits) & 255); }
  }
  return out;
}
// FNV-1a, in base 36: enough to notice a code that lost its tail in a message
function check(s) {
  let h = 0x811C9DC5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0;
  return ('000000' + h.toString(36)).slice(-6);
}

export function pack(S) {
  const bytes = new TextEncoder().encode(JSON.stringify(S));
  const n = bytes.length;
  const body = to64([n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].concat(squeeze(bytes)));
  return PREFIX + body + '.' + check(body);
}

export function unpack(text) {
  // messages and notes like to add spaces and line breaks, and people a word or two before and after
  const code = String(text == null ? '' : text).replace(/[\s\u200B\u00AD]+/g, '');
  const m = /EC(\d+)\.([A-Za-z0-9_-]*)(?:\.([a-z0-9]{6}))?/.exec(code);
  if (!m) return { err: 'none' };
  if (m[1] !== '1') return { err: 'newer' };
  if (!m[3] || check(m[2]) !== m[3]) return { err: 'damaged' };
  const data = from64(m[2]);
  if (!data || data.length < 8) return { err: 'damaged' };
  const n = ((data[0] << 24) | (data[1] << 16) | (data[2] << 8) | data[3]) >>> 0;
  if (n > 4e6) return { err: 'damaged' };
  try { return { S: JSON.parse(new TextDecoder().decode(swell(data, 4, n))) }; } catch (e) { return { err: 'damaged' }; }
}

export const CODE_ERR = {
  none: 'That is not an Embercrown save code.',
  damaged: 'This code is damaged. Copy the whole of it and try again.',
  newer: 'This code is from a newer version of Embercrown. Update the game first.',
};
