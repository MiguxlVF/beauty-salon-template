/* Mi Salón · QR code generator (byte mode, error correction M, versions 1-6).
   Returns an SVG string; returns '' when the text does not fit (more than 106 bytes). */
'use strict';
const QR = (() => {
  // [total codewords, ec codewords per block, blocks] for level M, versions 1..6
  const SPEC = [null, [26, 10, 1], [44, 16, 1], [70, 26, 1], [100, 18, 2], [134, 24, 2], [172, 16, 4]];
  const ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34]];
  const EXP = new Array(512), LOG = new Array(256);
  for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);
  function rsGen(n) { // generator polynomial, highest degree first (leading 1 omitted)
    let g = [1];
    for (let i = 0; i < n; i++) { const r = new Array(g.length + 1).fill(0); g.forEach((c, j) => { r[j] ^= c; r[j + 1] ^= mul(c, EXP[i]); }); g = r; }
    return g.slice(1);
  }
  function rsRem(data, n) {
    const g = rsGen(n), r = new Array(n).fill(0);
    data.forEach(b => { const f = b ^ r.shift(); r.push(0); g.forEach((c, i) => { r[i] ^= mul(c, f); }); });
    return r;
  }
  function codewords(bytes, ver) {
    const [total, ecn, nb] = SPEC[ver], dataLen = total - ecn * nb;
    const bits = [];
    const put = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push((v >>> i) & 1); };
    put(4, 4); put(bytes.length, 8); bytes.forEach(b => put(b, 8));
    put(0, Math.min(4, dataLen * 8 - bits.length));
    while (bits.length % 8) bits.push(0);
    const data = [];
    for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));
    for (let p = 0; data.length < dataLen; p++) data.push(p % 2 ? 0x11 : 0xec);
    const per = dataLen / nb, blocks = [], ecs = [];
    for (let b = 0; b < nb; b++) { const d = data.slice(b * per, (b + 1) * per); blocks.push(d); ecs.push(rsRem(d, ecn)); }
    const out = [];
    for (let i = 0; i < per; i++) blocks.forEach(d => out.push(d[i]));
    for (let i = 0; i < ecn; i++) ecs.forEach(e => out.push(e[i]));
    return out;
  }
  function formatBits(mask) { // level M = 00
    const d = mask; let r = d << 10;
    for (let i = 14; i >= 10; i--) if ((r >>> i) & 1) r ^= 0x537 << (i - 10);
    return ((d << 10) | r) ^ 0x5412;
  }
  const MASKS = [(r, c) => (r + c) % 2 === 0, r => r % 2 === 0, (r, c) => c % 3 === 0, (r, c) => (r + c) % 3 === 0,
    (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0, (r, c) => (r * c) % 2 + (r * c) % 3 === 0,
    (r, c) => ((r * c) % 2 + (r * c) % 3) % 2 === 0, (r, c) => ((r + c) % 2 + (r * c) % 3) % 2 === 0];

  function build(ver, cw, mask) {
    const n = ver * 4 + 17, m = [...Array(n)].map(() => new Array(n).fill(0)), fn = [...Array(n)].map(() => new Array(n).fill(false));
    const set = (r, c, v) => { m[r][c] = v ? 1 : 0; fn[r][c] = true; };
    const finder = (r0, c0) => { for (let r = -1; r <= 7; r++) for (let c = -1; c <= 7; c++) { const rr = r0 + r, cc = c0 + c; if (rr < 0 || cc < 0 || rr >= n || cc >= n) continue; const ring = Math.max(Math.abs(r - 3), Math.abs(c - 3)); set(rr, cc, ring !== 2 && ring !== 4); } };
    finder(0, 0); finder(0, n - 7); finder(n - 7, 0);
    for (let i = 8; i < n - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    const al = ALIGN[ver];
    al.forEach(r => al.forEach(c => { if (fn[r][c]) return; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) set(r + y, c + x, Math.max(Math.abs(x), Math.abs(y)) !== 1); }));
    const fb = formatBits(mask), bit = i => (fb >>> i) & 1;
    for (let i = 0; i <= 5; i++) set(i, 8, bit(i));
    set(7, 8, bit(6)); set(8, 8, bit(7)); set(8, 7, bit(8));
    for (let i = 9; i < 15; i++) set(8, 14 - i, bit(i));
    for (let i = 0; i < 8; i++) set(8, n - 1 - i, bit(i));
    for (let i = 8; i < 15; i++) set(n - 15 + i, 8, bit(i));
    set(n - 8, 8, 1); // dark module
    let k = 0;
    for (let right = n - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < n; vert++) for (let j = 0; j < 2; j++) {
        const c = right - j, up = ((right + 1) & 2) === 0, r = up ? n - 1 - vert : vert;
        if (fn[r][c]) continue;
        let v = k < cw.length * 8 ? (cw[k >>> 3] >>> (7 - (k & 7))) & 1 : 0; k++;
        if (MASKS[mask](r, c)) v ^= 1;
        m[r][c] = v;
      }
    }
    return m;
  }
  function penalty(m) {
    const n = m.length; let p = 0;
    const runs = line => { let s = 0, run = 1; for (let i = 1; i <= n; i++) { if (i < n && line[i] === line[i - 1]) run++; else { if (run >= 5) s += run - 2; run = 1; } } return s; };
    const cols = [...Array(n)].map((_, c) => m.map(r => r[c]));
    m.forEach(r => { p += runs(r); }); cols.forEach(c => { p += runs(c); });
    for (let r = 0; r < n - 1; r++) for (let c = 0; c < n - 1; c++) { const v = m[r][c]; if (v === m[r][c + 1] && v === m[r + 1][c] && v === m[r + 1][c + 1]) p += 3; }
    const pat = '10111010000', pat2 = '00001011101';
    [...m, ...cols].forEach(l => { const s = l.join(''); for (let i = 0; i + 11 <= n; i++) { const t = s.substr(i, 11); if (t === pat || t === pat2) p += 40; } });
    const dark = m.flat().reduce((a, b) => a + b, 0);
    p += Math.floor(Math.abs(dark * 20 - n * n * 10) / (n * n)) * 10;
    return p;
  }
  function matrix(text) {
    const bytes = [...new TextEncoder().encode(text)];
    let ver = 1;
    while (ver <= 6 && SPEC[ver][0] - SPEC[ver][1] * SPEC[ver][2] - 2 < bytes.length) ver++;
    if (ver > 6) return null;
    const cw = codewords(bytes, ver);
    let best = null, bestP = Infinity;
    for (let mk = 0; mk < 8; mk++) { const mm = build(ver, cw, mk), p = penalty(mm); if (p < bestP) { bestP = p; best = mm; } }
    return best;
  }
  function svg(text, label) {
    const m = matrix(text); if (!m) return '';
    const n = m.length, q = 4; let d = '';
    m.forEach((row, r) => row.forEach((v, c) => { if (v) d += `M${c + q} ${r + q}h1v1h-1z`; }));
    return `<svg class="qr-svg" viewBox="0 0 ${n + q * 2} ${n + q * 2}" role="img" aria-label="${label || 'Código QR'}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#1c1220"/></svg>`;
  }
  return { svg, matrix, _rsRem: rsRem, _formatBits: formatBits };
})();
window.QR = QR;
