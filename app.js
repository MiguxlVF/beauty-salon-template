/* Mi Salón · panel del administrador */
'use strict';

const ICONS = {
  grid: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  receipt: '<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2.2.6 3.5 2.6 3.5 6"/>',
  scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.1 8.1 20 20M8.1 15.9 20 4"/>',
  package: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  badge: '<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M8 17c.8-1.8 2.2-2.6 4-2.6s3.2.8 4 2.6"/>',
  wallet: '<path d="M3 7a2 2 0 0 1 2-2h13v4"/><path d="M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2z"/><circle cx="16" cy="14.5" r="1.2"/>',
  chart: '<path d="M5 20V11M11 20V5M17 20v-6M3 20h18"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13"/><path d="M12 8C10 4 6 4 6 6.5S9 8 12 8zm0 0c2-4 6-4 6-1.5S15 8 12 8z"/>',
  message: '<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z"/><path d="M9 10.5h6M9 13.5h4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  left: '<path d="m15 18-6-6 6-6"/>',
  right: '<path d="m9 18 6-6-6-6"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.6 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.6-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/><path d="M5 19h14"/>',
  camera: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
  thumb: '<path d="M14 9h4.5a2 2 0 0 1 2 2.3l-1 6A2 2 0 0 1 17.5 19H8V10l4-7a2 2 0 0 1 2 2.2z"/><path d="M4 10h4v9H4z"/>',
  pin: '<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13 7 4 4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  logout: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
  tiktok: '<path d="M14 3.5v11a3.75 3.75 0 1 1-3.75-3.75"/><path d="M14 3.5c.3 2.7 2.1 4.6 5 4.9"/>',
  play: '<path d="M8 5.2v13.6a.6.6 0 0 0 .9.5l10.6-6.8a.6.6 0 0 0 0-1L8.9 4.7a.6.6 0 0 0-.9.5z"/>',
  sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
  muted: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>',
  expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  cake: '<path d="M4 21v-8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8M2 21h20M4 16c2 1.5 4 1.5 6 0s4-1.5 6 0 2.7 1 4 0M12 11V7"/><path d="M12 3.5c.8.9.8 1.8 0 2.5-.8-.7-.8-1.6 0-2.5z"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',
  wifi: '<path d="M2 8.5a15 15 0 0 1 20 0M5.5 12a10 10 0 0 1 13 0M9 15.5a5 5 0 0 1 6 0"/><path d="M12 19h.01"/><path d="M3 3l18 18"/>',
  cloud: '<path d="M7 18a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 8.5a4.8 4.8 0 0 1-1 9.5z"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
  sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
  wa: '<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z"/><path d="M9.3 8.8c-.3 2.4 2.6 5.6 5.4 5.9l1.1-1.2-1.7-1-.7.6c-1-.4-1.9-1.3-2.3-2.3l.6-.7-1-1.7z"/>',
  truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
  okc: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.5 2.5L16 9.5"/>',
  late: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  noc: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
  leaf: '<path d="M5 19c0-8 6-14 14-14 0 8-6 14-14 14z"/><path d="M5 19 13 11"/>',
  brush: '<path d="M18 3l3 3-8.5 8.5-3-3z"/><path d="M9.5 11.5c-2.5 0-4.5 1.6-4.5 4 0 1.6-1 3-2 3.5 2.4 1 6.2.8 8-1 1.4-1.4 1.5-3.5 1.5-3.5"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/><circle cx="12" cy="16" r="1.4"/>',
  cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
};
const ic = (n, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const h = U.esc;

/* ---------- Estado de la interfaz (no se guarda) ---------- */
const ui = {
  periodo: 'mes',
  ventas: { q: '', rango: 'mes', metodo: '', estado: '', limite: 40 },
  venta: null,
  agenda: { vista: 'dia', fecha: U.today(), emp: '' },
  clientes: { q: '', filtro: 'todos' },
  inv: { tab: 'productos' },
  emp: { tab: 'equipo', semana: U.today(), dia: U.today(), periodo: 'mes' },
  fin: { periodo: 'mes' },
  rep: null,
  reserva: null,
  pServCat: '',
  lastRoute: '',
};

/* ---------- Utilidades de presentación ---------- */
const PILL_CITA = { Confirmada: 'brand', Pendiente: 'warn', Completada: 'ok', Cancelada: 'bad' };
const pillCita = e => `<span class="pill ${PILL_CITA[e] || ''}">${h(e)}</span>`;
const pillVenta = e => `<span class="pill ${e === 'Pagado' ? 'ok' : 'warn'}">${e === 'Pagado' ? 'Pagado' : 'Por cobrar'}</span>`;
const hashN = s => { let x = 0; for (const ch of String(s)) x = (x * 31 + ch.charCodeAt(0)) >>> 0; return x; };
const avatar = (name, extra = '') => `<span class="avatar av-${hashN(name) % 6}" ${extra} aria-hidden="true">${h(U.initials(name))}</span>`;
function kpi(icon, label, value, sub = '', tone = 'brand', serie) {
  return `<div class="kpi"><span class="kpi-ic tone-${tone}" aria-hidden="true">${ic(icon)}</span><div class="kpi-label">${label}</div><div class="kpi-value" data-count>${value}</div>${sub ? `<div class="kpi-sub">${sub}</div>` : ''}${Array.isArray(serie) ? spark(serie, tone) : ''}</div>`;
}
// Tendencia mínima (últimos días) para las tarjetas de indicadores
function spark(vals, tone = 'brand') {
  if (!vals || vals.length < 2) return '';
  const max = Math.max(...vals), min = Math.min(...vals), span = max - min;
  const pts = vals.map((v, i) => (i / (vals.length - 1) * 100).toFixed(2) + ',' + (span ? 29 - (v - min) / span * 25 : 18).toFixed(2)).join(' ');
  const gid = 'sg' + (spark.n = (spark.n || 0) + 1);
  return `<svg class="spark sp-${tone}" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".24"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><polygon class="spark-area" points="0,32 ${pts} 100,32" style="fill:url(#${gid})"/><polyline class="spark-line" points="${pts}"/></svg>`;
}
function servImg(s, optName, cls = '') {
  if (!s) return '';
  return `<span class="simg ${cls}">${s.foto ? `<img src="${s.foto}" alt="" loading="lazy">` : ART.svc(s.id, optName)}</span>`;
}
const DONUT_C = ['#6b2fa0', '#d9bbf5', '#b07f5a', '#23706a', '#6a6272'];
function donut(items, centerTop, centerBottom) {
  const tot = U.sum(items, x => x[1]) || 1, r = 54, C = 2 * Math.PI * r;
  let off = 0;
  const segs = items.map(([l, v], i) => { const len = v / tot * C; const s = `<circle r="${r}" cx="70" cy="70" fill="none" stroke="${DONUT_C[i % DONUT_C.length]}" stroke-width="18" stroke-dasharray="${len.toFixed(2)} ${(C - len).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" style="--len:${len.toFixed(2)};--c:${C.toFixed(2)};--d:${i * 90}ms" class="seg-arc"/>`; off += len; return s; }).join('');
  return `<div class="donut"><svg viewBox="0 0 140 140" aria-hidden="true"><circle r="${r}" cx="70" cy="70" fill="none" stroke="var(--bg)" stroke-width="18"/><g transform="rotate(-90 70 70)">${segs}</g></svg><div class="donut-c"><b>${centerTop}</b><span>${centerBottom}</span></div></div>
  <ul class="donut-legend">${items.map(([l, v], i) => `<li><i style="background:${DONUT_C[i % DONUT_C.length]}"></i><span>${h(l)}</span><b class="num">${U.money0(v)}</b><span class="muted num">${Math.round(v / tot * 100)}%</span></li>`).join('')}</ul>`;
}
function cumpleTxt(md) { if (!md) return ''; const [m, d] = md.split('-'); return +d + ' de ' + U.MESES_L[+m - 1]; }
function diasHasta(md) { if (!md) return 999; const T = U.today(); let f = T.slice(0, 4) + '-' + md; if (f < T) f = (+T.slice(0, 4) + 1) + '-' + md; return U.diffDays(T, f); }
const qty = (q, u) => (Number.isInteger(q) ? q : (+q).toFixed(2).replace(/\.?0+$/, '')) + ' ' + u;
const hace = f => { const d = U.diffDays(f, U.today()); return d <= 0 ? 'hoy' : d === 1 ? 'ayer' : 'hace ' + d + ' días'; };
const pl = (n, uno, varios) => n + ' ' + (n === 1 ? uno : varios);
const pctTxt = x => Math.round(x * 100) + '%';
function delta(cur, prev, invert = false, label = '') {
  if (!prev && !cur) return '';
  const p = U.pct(cur, prev);
  const cls = Math.abs(p) < 0.01 ? 'flat' : ((p > 0) !== invert ? 'up' : 'down');
  const s = (p > 0 ? '+' : p < 0 ? '−' : '') + Math.abs(Math.round(p * 100)) + '%';
  return `<span class="delta ${cls}" title="${h(label)}">${s}</span>`;
}
function waBtn(tel, text, o = {}) {
  const only = o.iconOnly;
  return `<a class="btn btn-wa ${o.big ? '' : 'btn-sm'} ${only ? 'btn-icon' : ''}" href="${U.wa(tel, text)}" target="_blank" rel="noopener" data-wa="${o.cid || ''}" data-tipo="${o.tipo || 'Chat'}" ${o.citas ? `data-citas="${o.citas}"` : ''} data-texto="${h(text || '')}" ${only ? `aria-label="${h(o.label || 'Escribir por WhatsApp')}" title="${h(o.label || 'Escribir por WhatsApp')}"` : ''}>${ic('wa', o.big ? '' : 'ico-sm')}${only ? '' : h(o.label || 'WhatsApp')}</a>`;
}
function td(label, html, cls = '') { return `<td data-label="${h(label)}" class="${cls}"><span>${html}</span></td>`; }
function niceMax(m) { if (m <= 0) return 10; const p = Math.pow(10, Math.floor(Math.log10(m))); const n = m / p; const f = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10; return f * p; }
function shortMoney(n) { return n >= 1000 ? 'S/ ' + (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace('.0', '') + ' mil' : 'S/ ' + Math.round(n); }

function barChart(cols, opt = {}) {
  const max = niceMax(Math.max(1, ...cols.flatMap(c => [c.v, c.v2 || 0, c.prev || 0])));
  const lines = [1, 0.5].map(f => `<div class="gridline" style="bottom:calc(26px + ${f} * (100% - 26px))"><span>${shortMoney(max * f)}</span></div>`).join('');
  const body = cols.map((c, i) => {
    const bar = (v, cls) => `<span class="bar ${cls}" style="height:${(v / max * 100).toFixed(2)}%;--i:${i}"></span>`;
    const prev = c.prev != null ? `<span class="prev" style="bottom:${(c.prev / max * 100).toFixed(2)}%"></span>` : '';
    return `<button type="button" class="col" aria-label="${h(c.tip.replace(/<br>/g, ', '))}">${bar(c.v, c.cls || '')}${c.v2 != null ? bar(c.v2, 'alt') : ''}${prev}<span class="lbl ${c.today ? 'today' : ''}">${h(c.label)}</span><span class="tip">${c.tip}</span></button>`;
  }).join('');
  return `<div class="chart ${opt.pair ? 'pair' : ''} ${opt.m7 ? 'm7' : ''}">${lines}${body}</div>`;
}

function rango(p) {
  const T = U.today();
  if (p === 'hoy') return [T, T];
  if (p === 'semana') return [U.addDays(T, -((U.dow(T) + 6) % 7)), T];
  if (p === 'mes') return [T.slice(0, 8) + '01', T];
  if (p === 'mes-anterior') { const d = U.parse(T); d.setDate(0); const fin = U.ymd(d); return [fin.slice(0, 8) + '01', fin]; }
  return ['2000-01-01', T];
}
function rangoPrevio(p) {
  const T = U.today();
  if (p === 'hoy') return [U.addDays(T, -7), U.addDays(T, -7)];
  if (p === 'semana') { const [a] = rango('semana'); return [U.addDays(a, -7), U.addDays(T, -7)]; }
  if (p === 'mes') { const d = U.parse(T); const day = d.getDate(); d.setDate(0); const last = d.getDate(); d.setDate(Math.min(day, last)); const fin = U.ymd(d); return [fin.slice(0, 8) + '01', fin]; }
  if (p === 'mes-anterior') { const d = U.parse(T); d.setDate(0); d.setDate(0); const fin = U.ymd(d); return [fin.slice(0, 8) + '01', fin]; }
  return rango(p);
}
const PERIODO_TXT = { hoy: 'el mismo día de la semana pasada', semana: 'la semana pasada a esta altura', mes: 'el mes pasado a esta fecha', 'mes-anterior': 'el mes previo' };

function seg(name, value, options, act) {
  return `<div class="seg" role="group" aria-label="${h(name)}">${options.map(([v, l]) => `<button type="button" data-act="${act}" data-v="${v}" aria-pressed="${v === value}">${h(l)}</button>`).join('')}</div>`;
}
function selectHTML(id, opts, value, attrs = '') {
  return `<select class="select" id="${id}" name="${id}" ${attrs}>${opts.map(o => typeof o === 'string' ? `<option ${o === value ? 'selected' : ''}>${h(o)}</option>` : o.group ? `<optgroup label="${h(o.group)}">${o.items.map(i => `<option value="${h(i.v)}" ${i.v === value ? 'selected' : ''}>${h(i.l)}</option>`).join('')}</optgroup>` : `<option value="${h(o.v)}" ${o.v === value ? 'selected' : ''} ${o.disabled ? 'disabled' : ''}>${h(o.l)}</option>`).join('')}</select>`;
}
function servOptions(value, withEmpty = true) {
  const groups = S.categorias.map(c => ({ group: c.nombre, items: S.servicios.filter(s => s.catId === c.id).flatMap(s => s.opciones.map(o => ({ v: s.id + '|' + o.id, l: `${s.nombre} · ${o.nombre} — ${U.money0(o.precio)} · ${o.duracion} min` }))) }));
  return (withEmpty ? [{ v: '', l: 'Elige un servicio' }] : []).concat(groups);
}

/* ---------- Avisos ---------- */
function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = ic('check') + '<span>' + h(msg) + '</span><i class="toast-bar"></i>';
  $('#toast').appendChild(t); setTimeout(() => t.remove(), 3600);
  try { if (navigator.vibrate && matchMedia('(pointer: coarse)').matches) navigator.vibrate(12); } catch (e) { }
}

/* ---------- Hoja lateral ---------- */
let sheet = null;
function openSheet(o) {
  closeSheet(true);
  const root = $('#sheet-root');
  sheet = { opener: document.activeElement, ...o };
  const inner = `<div class="sheet-body" id="sheet-body">${o.body}</div>${o.foot ? `<div class="sheet-foot" id="sheet-foot">${o.foot}</div>` : ''}`;
  root.innerHTML = `<div class="scrim" data-act="sheet-close"></div><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title"><div class="sheet-head"><h2 id="sheet-title">${o.title}</h2><button type="button" class="btn btn-ghost btn-icon" data-act="sheet-close" aria-label="Cerrar">${ic('x')}</button></div>${o.form ? `<form class="sheet-form" data-form="${o.form}" ${o.formData || ''} novalidate>${inner}</form>` : inner}</div>`;
  document.body.style.overflow = 'hidden';
  const f = root.querySelector('.sheet-body input:not([type=hidden]), .sheet-body select, .sheet-body textarea') || root.querySelector('.sheet-foot .btn, .sheet-head .btn');
  f && f.focus({ preventScroll: true });
}
function setSheet(body, foot, title) {
  if (!sheet) return;
  if (title) $('#sheet-title').innerHTML = title;
  $('#sheet-body').innerHTML = body;
  const ft = $('#sheet-foot'); if (ft && foot != null) ft.innerHTML = foot;
}
function closeSheet(silent) {
  const root = $('#sheet-root'); if (!root.innerHTML) return;
  if (typeof REDUCED !== 'undefined' && !REDUCED) { // la hoja se va deslizando en vez de desaparecer de golpe
    const g = document.createElement('div'); g.className = 'sheet-ghost'; g.setAttribute('aria-hidden', 'true'); g.innerHTML = root.innerHTML;
    g.querySelectorAll('[id]').forEach(x => x.removeAttribute('id')); document.body.appendChild(g); setTimeout(() => g.remove(), 300);
  }
  root.innerHTML = ''; document.body.style.overflow = '';
  if (!silent && sheet && sheet.opener && document.contains(sheet.opener)) sheet.opener.focus({ preventScroll: true });
  sheet = null;
}
document.addEventListener('keydown', e => {
  if (!sheet) return;
  if (e.key === 'Escape') { e.preventDefault(); closeSheet(); return; }
  if (e.key === 'Tab') {
    const f = $$('.sheet button, .sheet input, .sheet select, .sheet textarea, .sheet a[href]').filter(x => !x.disabled && x.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});

/* ---------- Errores de formulario ---------- */
function clearErrs(form) { $$('.error', form).forEach(e => e.remove()); $$('[aria-invalid]', form).forEach(e => e.removeAttribute('aria-invalid')); }
function err(form, name, msg) {
  const el = form.querySelector(`[name="${name}"]`) || form.querySelector('#' + name);
  const p = document.createElement('p'); p.className = 'error'; p.id = 'err-' + name; p.textContent = msg;
  if (el) { el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', p.id); (el.closest('.field') || el.parentElement).appendChild(p); }
  else form.prepend(p);
  return false;
}
function focusFirstErr(form) { const el = form.querySelector('[aria-invalid="true"]'); el && el.focus(); }
const val = (form, n) => (form.elements[n] ? String(form.elements[n].value).trim() : '');
const telOk = t => /^9\d{8}$/.test(t.replace(/\D/g, ''));

/* ---------- Mensajes de WhatsApp (simulados) ---------- */
function enviar(cid, tipo, texto) {
  const c = Q.cli(cid); if (!c) return false;
  const promo = tipo === 'Promoción' || tipo === 'Cumpleaños';
  if (promo && !c.promos) return false;
  if (!promo && !c.avisos) return false;
  S.mensajes.unshift({ id: U.uid('w'), fecha: U.today(), hora: U.nowHM(), clienteId: cid, tipo, texto, estado: window.NUBE && NUBE.activo ? 'Por enviar' : 'Enviado' });
  return true;
}
const nombre1 = c => (c && c.nombre ? c.nombre.split(' ')[0] : '');
// Mensaje de una cita a partir de la plantilla editable en Ajustes
function msgCita(k, c, ct) { return llenar(SALON.plantilla(k), { nombre: nombre1(c), servicio: ct.servicioTxt || Q.itemName(ct), fecha: U.flong(ct.fecha), hora: ct.hora }); }

/* ---------- Navegación ---------- */
const NAV = [
  ['Operación', [['inicio', 'Inicio', 'grid'], ['agenda', 'Agenda', 'calendar'], ['ventas', 'Ventas', 'receipt'], ['clientes', 'Clientes', 'users']]],
  ['Negocio', [['servicios', 'Servicios', 'scissors'], ['inventario', 'Inventario', 'package'], ['empleados', 'Empleados', 'badge'], ['finanzas', 'Finanzas', 'wallet']]],
  ['Crecimiento', [['reportes', 'Reportes', 'chart'], ['fidelizacion', 'Fidelización', 'gift'], ['whatsapp', 'WhatsApp', 'message'], ['ajustes', 'Ajustes', 'gear']]],
];
const brandHTML = (href = '#inicio', sub = '') => `<a class="logo" href="${href}" aria-label="Mi Salón, inicio"><span class="full">Yo</span><span class="amp">&amp;</span><span class="full">Es</span>${sub ? `<small>${sub}</small>` : ''}</a>`;
// Menú según los permisos del usuario
function navVisible() { return NAV.map(([g, links]) => [g, links.filter(([r]) => puedeRuta(r))]).filter(([, l]) => l.length); }
function navCounts() {
  const T = U.today();
  return { agenda: S.citas.filter(c => c.estado === 'Pendiente' && c.fecha >= T).length, inventario: Q.stockBajo().length, whatsapp: S.mensajes.filter(m => m.estado === 'Por enviar').length };
}
function adminShell() {
  const cnt = navCounts();
  return `<div class="admin">
  <header class="adm-head">
    <div class="hd-row">
      ${brandHTML('#inicio', 'Panel')}
      <button type="button" class="hd-search" data-act="palette" aria-label="Buscar o hacer algo">${ic('search', 'ico-sm')}<span class="txt">Buscar o hacer algo</span><kbd class="txt">Ctrl K</kbd></button>
      <div class="hd-actions">
        ${window.NUBE && NUBE.activo ? '<span class="sync-ind" data-st="ok" role="status" aria-live="polite"><i></i><span>Guardado</span></span>' : ''}
        <a class="btn btn-primary btn-sm" href="#nueva-venta">${ic('plus', 'ico-sm')}<span class="txt">Venta</span></a>
        <button type="button" class="btn btn-sm" data-act="cita-nueva">${ic('calendar', 'ico-sm')}<span class="txt">Cita</span></button>
        <a class="btn btn-sm btn-icon" href="#portal" aria-label="Ver portal del cliente" title="Ver portal del cliente">${ic('eye', 'ico-sm')}</a>
        <button type="button" class="who" data-act="cuenta" aria-label="Cuenta, PIN y sesión">${avatar(Q.dueno() ? Q.dueno().nombre : 'Administración')}<div class="txt"><b>${h(Q.dueno() ? nombre1(Q.dueno()) : 'Administración')}</b><span>${h(Q.dueno() ? (Q.dueno().rol || 'Dueña') : 'PIN y sesión')}</span></div></button>
      </div>
    </div>
    <nav class="hd-tabs" aria-label="Menú principal"><div class="hd-track"><span class="nav-pill" aria-hidden="true"></span>${navVisible().map(([g, links], gi) => `${gi ? '<span class="hd-sep" aria-hidden="true"></span>' : ''}${links.map(([r, l, i]) => `<a class="nav-link" href="#${r}" data-route="${r}" title="${g} · ${l}">${ic(i)}<span>${l}</span>${cnt[r] ? `<span class="count" aria-label="${cnt[r]} pendientes">${cnt[r]}</span>` : ''}</a>`).join('')}`).join('')}</div></nav>
  </header>
  <header class="topbar">${brandHTML('#inicio')}<span class="row" style="gap:8px;flex-wrap:nowrap">${window.NUBE && NUBE.activo ? '<span class="sync-ind sm" data-st="ok" aria-hidden="true"><i></i><span>Guardado</span></span>' : ''}<button type="button" class="btn btn-sm btn-icon" data-act="palette" aria-label="Buscar">${ic('search', 'ico-sm')}</button><a class="btn btn-sm" href="#portal">${ic('eye', 'ico-sm')}Portal</a></span></header>
  <main class="main" id="main" tabindex="-1"></main>
  <nav class="bottomnav" aria-label="Menú rápido"><span class="tab-pill" aria-hidden="true"></span>
    <a href="#inicio" data-route="inicio">${ic('grid')}Inicio</a>
    <a href="#agenda" data-route="agenda">${ic('calendar')}Agenda</a>
    <a href="#clientes" data-route="clientes">${ic('users')}Clientes</a>
    <button type="button" data-act="more">${ic('menu')}Más</button>
  </nav>
  <a class="fab-sell" href="#nueva-venta" data-route="nueva-venta" aria-label="Nueva venta" title="Nueva venta">${ic('plus')}</a>
</div>`;
}

const ROUTES = {
  inicio: ['Inicio', vInicio], agenda: ['Agenda', vAgenda], ventas: ['Ventas', vVentas], 'nueva-venta': ['Nueva venta', vNuevaVenta],
  clientes: ['Clientes', vClientes], servicios: ['Servicios', vServicios], inventario: ['Inventario', vInventario], empleados: ['Empleados', vEmpleados],
  finanzas: ['Finanzas', vFinanzas], ajustes: ['Ajustes', vAjustes], reportes: ['Reportes', vReportes], fidelizacion: ['Fidelización', vFidelizacion], whatsapp: ['WhatsApp', vWhatsapp],
};
const NAV_PARENT = { 'nueva-venta': 'ventas', cliente: 'clientes' };

function adminOk() { if (window.NUBE && NUBE.activo) return NUBE.adminToken(); return !!usuarioActual(); }
function render() {
  const route = location.hash.slice(1) || 'portal';
  if (window.NUBE && NUBE.activo) {
    if (NUBE.caido) { renderCaido(NUBE.motivo); return; }
    NUBE.usar(route);
  }
  if (route.startsWith('portal')) { renderPortal(route); window.MOTION && MOTION.after(); if (typeof TK !== 'undefined') TK.montar(); return; }
  if (route === 'acceso') { renderAcceso(); return; }
  if (!adminOk()) { ui.trasAcceso = route; location.replace('#acceso'); return; }
  if (window.NUBE && NUBE.activo && !NUBE.listo) {
    if (NUBE.errorPanel) { renderCaido(NUBE.errorPanel, 'panel'); return; }
    NUBE.cargarAdmin().then(render); $('#app').innerHTML = `<div class="loading-screen"><span class="spinner"></span><p>Cargando los datos del salón…</p></div>`; $('#app').dataset.shell = ''; return;
  }
  const app = $('#app');
  if (app.dataset.shell !== 'admin') { app.innerHTML = adminShell(); app.dataset.shell = 'admin'; }
  else { // refrescar contadores del menú
    const cnt = navCounts();
    $$('.hd-tabs .nav-link[data-route]').forEach(a => { const r = a.dataset.route; const c = a.querySelector('.count'); if (cnt[r]) { if (c) c.textContent = cnt[r]; else a.insertAdjacentHTML('beforeend', `<span class="count">${cnt[r]}</span>`); } else if (c) c.remove(); });
  }
  let key = route, title, view;
  if (route.startsWith('cliente-')) { key = 'cliente'; title = 'Cliente'; view = () => vCliente(route.slice(8)); }
  else if (ROUTES[route]) { [title, view] = ROUTES[route]; }
  else { key = 'inicio'; [title, view] = ROUTES.inicio; }
  if (!puedeRuta(key)) { toast('Tu usuario no tiene acceso a esa sección'); location.replace('#inicio'); return; }
  const navKey = NAV_PARENT[key] || key;
  $$('[data-route]').forEach(a => { if (a.dataset.route === navKey || a.dataset.route === key) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  { const tr = $('.hd-track'), t = tr && $('.nav-link[aria-current="page"]', tr); if (t && tr.scrollWidth > tr.clientWidth) tr.scrollLeft = t.offsetLeft - (tr.clientWidth - t.offsetWidth) / 2; }
  document.title = title + ' · Mi Salón';
  const main = $('#main');
  const active = document.activeElement && document.activeElement.id;
  main.innerHTML = view();
  // Antetítulo con el grupo del menú (Operación, Negocio, Crecimiento) sobre el título de cada sección
  { const ph = main.querySelector(':scope > .page-head > div:first-child'), grp = NAV.find(([, l]) => l.some(([r]) => r === navKey)); if (ph && grp) ph.insertAdjacentHTML('afterbegin', `<span class="ph-eyebrow">${grp[0]}</span>`); }
  if (ui.lastRoute !== route) { window.scrollTo(0, 0); main.focus({ preventScroll: true }); ui.lastRoute = route; animarEntrada(main); }
  else if (active) { const el = document.getElementById(active); el && el.focus({ preventScroll: true }); }
  afterRender(key);
  window.MOTION && MOTION.after();
  window.NUBE && NUBE.activo && NUBE.estadoGuardado();
}
const REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
function animarEntrada(root) {
  if (REDUCED) return;
  root.classList.remove('enter'); void root.offsetWidth; root.classList.add('enter');
  clearTimeout(root._t); root._t = setTimeout(() => root.classList.remove('enter'), 900);
  $$('[data-count]', root).forEach(el => {
    const txt = el.textContent; const m = txt.match(/-?[\d,]+(\.\d+)?/); if (!m) return;
    const target = parseFloat(m[0].replace(/,/g, '')); if (!isFinite(target) || Math.abs(target) < 2) return;
    const dec = m[1] ? m[1].length - 1 : 0; const pre = txt.slice(0, m.index), post = txt.slice(m.index + m[0].length);
    const t0 = performance.now(), dur = 900;
    const step = now => { const p = Math.min(1, (now - t0) / dur); const e = 1 - Math.pow(1 - p, 4); el.textContent = pre + (target * e).toLocaleString('es-PE', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + post; if (p < 1) requestAnimationFrame(step); else el.textContent = txt; };
    requestAnimationFrame(step);
  });
}
function afterRender(key) {
  if (key === 'agenda') { const w = $('.day-grid-wrap'); const n = $('.now-line'); if (w && n && !w.dataset.scrolled) { w.scrollTop = Math.max(0, n.offsetTop - 160); w.dataset.scrolled = '1'; } }
  if (key === 'inicio') pedirPendientes();
}
function commit(msg) { save(); render(); if (msg) toast(msg); }
function go(hash) { if (location.hash === '#' + hash) render(); else location.hash = hash; }

/* ================= INICIO ================= */
function diaLinea(citasHoy, nowM, T) {
  if (SALON.cerrado.includes(U.dow(T))) return `<div class="hb-day"><div class="hb-day-head"><span>Tu día</span><span>Hoy el salón descansa</span></div></div>`;
  const ini = U.toMin(SALON.abre), fin = U.toMin(SALON.cierra), span = fin - ini;
  const lanes = Q.atienden().map(e => e.id);
  const pos = m => Math.max(0, Math.min(100, (m - ini) / span * 100)).toFixed(2);
  const done = citasHoy.filter(c => c.estado === 'Completada' || U.toMin(c.hora) + c.dur <= nowM).length;
  const prox = citasHoy.length - done;
  const marks = [...citasHoy].sort((a, b) => a.hora.localeCompare(b.hora)).map((c, i) => {
    const m = U.toMin(c.hora); const lane = Math.max(0, lanes.indexOf(c.empId)); const cl = Q.cli(c.clienteId);
    const st = c.estado === 'Pendiente' ? 'pend' : (c.estado === 'Completada' || m + c.dur <= nowM) ? 'done' : m <= nowM ? 'now' : 'next';
    return `<button type="button" class="hb-mark st-${st}" style="left:${pos(m)}%;width:${(c.dur / span * 100).toFixed(2)}%;top:${lane * 9 + 4}px;--i:${i}" data-act="cita-ver" data-id="${c.id}" aria-label="${c.hora}, ${h(cl ? cl.nombre : '')}, ${h(Q.itemName(c))}" title="${c.hora} · ${h(cl ? cl.nombre : '')} · ${h(Q.itemName(c))}"></button>`;
  }).join('');
  const hrs = []; for (let m = ini; m <= fin; m += 120) hrs.push(`<span style="left:${pos(m)}%">${U.toHM(m).replace(':00', '')}</span>`);
  const now = nowM > ini && nowM < fin ? `<span class="hb-now" style="left:${pos(nowM)}%"></span>` : '';
  return `<div class="hb-day"><div class="hb-day-head"><span>Tu día</span><span>${pl(done, 'cita lista', 'citas listas')} · ${pl(prox, 'por atender', 'por atender')}</span></div>
    <div class="hb-track" style="height:${lanes.length * 9 + 8}px">${marks}${now}</div><div class="hb-hours">${hrs.join('')}</div></div>`;
}
function vInicio() {
  const p = ui.periodo;
  const [a, b] = rango(p), [pa, pb] = rangoPrevio(p);
  const st = stats(a, b), pv = stats(pa, pb);
  const T = U.today();
  const hr = new Date().getHours();
  const saludo = hr < 12 ? 'Buenos días' : hr < 19 ? 'Buenas tardes' : 'Buenas noches';
  const cmp = 'Comparado con ' + PERIODO_TXT[p];
  const cols = [];
  for (let i = 13; i >= 0; i--) {
    const f = U.addDays(T, -i), fp = U.addDays(f, -14);
    const v = U.sum(S.ventas.filter(x => x.fecha === f), Q.pagado);
    const pvv = U.sum(S.ventas.filter(x => x.fecha === fp), Q.pagado);
    const closed = SALON.cerrado.includes(U.dow(f));
    cols.push({ label: U.DIAS[U.dow(f)].slice(0, 2) + ' ' + U.parse(f).getDate(), v, prev: pvv, today: f === T, cls: closed ? 'dim' : '', tip: `<b>${U.fdate(f)}</b><br>${closed ? 'Cerrado' : U.money0(v)}<br>2 semanas antes: ${U.money0(pvv)}` });
  }
  const tot14 = U.sum(cols, c => c.v), prev14 = U.sum(cols, c => c.prev);
  const nowM = U.toMin(U.nowHM());
  const futuras = S.citas.filter(c => c.estado !== 'Cancelada' && c.estado !== 'Completada' && (c.fecha > T || (c.fecha === T && U.toMin(c.hora) + c.dur > nowM))).sort((x, y) => (x.fecha + x.hora).localeCompare(y.fecha + y.hora));
  const proximas = futuras.slice(0, 6);
  const citasHoy = S.citas.filter(c => c.fecha === T && c.estado !== 'Cancelada');
  const cobradoHoy = U.sum(S.ventas, v => U.sum(Q.pagos(v).filter(p => (p.fecha || v.fecha) === T), p => +p.monto || 0));
  const topServ = Object.entries(st.porServ).sort((x, y) => y[1] - x[1]).slice(0, 5);
  const maxServ = topServ.length ? topServ[0][1] : 1;
  const metodos = Object.entries(st.porMetodo).sort((x, y) => y[1] - x[1]);
  const bajos = Q.stockBajo();
  const porCobrar = S.ventas.filter(v => Q.saldo(v) > 0);
  const sinConfirmar = S.citas.filter(c => c.estado === 'Pendiente' && c.fecha >= T && c.fecha <= U.addDays(T, 2));
  const md = T.slice(5);
  const cumpleHoy = S.clientes.filter(c => c.cumple === md);
  const cumpleEquipo = S.empleados.filter(e => diasHasta(e.cumple) <= 10).sort((x, y) => diasHasta(x.cumple) - diasHasta(y.cumple));
  const porEnviar = S.mensajes.filter(m => m.estado === 'Por enviar');
  const alertas = [
    (ui.pendientes || []).length ? { ic: 'user', tone: 'brand', t: `${pl(ui.pendientes.length, 'cuenta del portal', 'cuentas del portal')} por confirmar`, s: 'Se registraron con el celular de una clienta del salón', href: '#inicio', act: 'pend-ver' } : null,
    (!SALON.datos.telefono || !SALON.datos.direccion) ? { ic: 'pin', tone: 'brand', t: 'Completa los datos del salón', s: 'Celular y dirección para que tus clientes te encuentren', href: '#ajustes' } : null,
    !S.empleados.length ? { ic: 'badge', tone: 'brand', t: 'Agrega a tu equipo', s: 'Sin empleados, los clientes no pueden reservar en el portal', href: '#empleados' } : null,
    porEnviar.length ? { ic: 'wa', tone: 'ok', t: `${pl(porEnviar.length, 'aviso', 'avisos')} de WhatsApp por enviar`, s: 'Reservas y cambios hechos desde el portal', href: '#whatsapp' } : null,
    ...cumpleEquipo.map(e => { const d = diasHasta(e.cumple); return { ic: 'cake', tone: 'rose', t: `Cumpleaños de ${e.nombre}`, s: d === 0 ? '¡Es hoy!' : d === 1 ? 'Mañana' : `En ${d} días · ${cumpleTxt(e.cumple)}`, href: '#empleados' }; }),
    sinConfirmar.length ? { ic: 'calendar', tone: 'brand', t: `${pl(sinConfirmar.length, 'cita', 'citas')} por confirmar`, s: 'Entre hoy y pasado mañana', href: '#agenda' } : null,
    ...bajos.map(pd => ({ ic: 'package', tone: 'bad', t: pd.nombre, s: `Quedan ${qty(pd.stock, pd.unidad)}, el mínimo es ${qty(pd.minimo, pd.unidad)}`, href: '#inventario' })),
    (() => { if (!puede('whatsapp')) return null; const n = recordatoriosPorEnviar().length; return n ? { ic: 'wa', tone: 'teal', t: `${pl(n, 'recordatorio', 'recordatorios')} por enviar`, s: 'Citas de mañana por WhatsApp', href: '#whatsapp' } : null; })(),
    porCobrar.length ? { ic: 'cash', tone: 'gold', t: `${pl(porCobrar.length, 'venta', 'ventas')} por cobrar`, s: U.money(U.sum(porCobrar, Q.saldo)) + ' pendientes', href: '#ventas', act: 'ventas-pend' } : null,
    ...cumpleHoy.map(c => ({ ic: 'cake', tone: 'rose', t: `Cumpleaños de ${c.nombre}`, s: c.promos ? 'Acepta promociones: salúdala por WhatsApp' : 'Hoy es su día', href: '#cliente-' + c.id })),
  ].filter(Boolean);
  const nx = futuras[0];
  const nxCard = nx ? (() => { const cl = Q.cli(nx.clienteId), e = Q.emp(nx.empId), s = Q.serv(nx.servId); const mins = nx.fecha === T ? U.toMin(nx.hora) - nowM : null; return `<button type="button" class="hb-next" data-act="cita-ver" data-id="${nx.id}">${servImg(s, Q.opt(nx.servId, nx.opId)?.nombre, 'hb-img')}<span class="hb-next-t"><span class="hb-k">${mins != null && mins > 0 ? `Próxima cita en ${mins < 60 ? mins + ' min' : Math.floor(mins / 60) + ' h ' + (mins % 60 ? mins % 60 + ' min' : '')}` : nx.fecha === T ? 'En curso' : 'Próxima cita · ' + U.fdate(nx.fecha)}</span><b>${nx.hora} · ${h(cl.nombre)}</b><span>${h(Q.itemName(nx))} con ${h(nombre1(e))}</span></span>${ic('right')}</button>`; })() : `<div class="hb-next"><span class="hb-next-t"><span class="hb-k">Agenda libre</span><b>No hay más citas</b><span>Comparte el portal para recibir reservas</span></span></div>`;
  const fin = puede('finanzas');
  // Tendencia de los últimos 14 días para cada indicador
  const d14 = cols.map((c, i) => U.addDays(T, i - 13)), sd = d14.map(f => stats(f, f)), sv = k => sd.map(x => x[k]);
  const tiles = [
    kpi('receipt', 'Promedio por venta', U.money(st.ticket), `${delta(st.ticket, pv.ticket, false, cmp)}<span>ticket promedio</span>`, 'gold', sv('ticket')),
    kpi('scissors', 'Ventas realizadas', st.nVentas, `${delta(st.nVentas, pv.nVentas, false, cmp)}<span>${pl(st.servicios, 'servicio', 'servicios')}</span>`, 'teal', sv('nVentas')),
    kpi('users', 'Clientes registrados', S.clientes.length, `<span>${st.nuevos} nuevos · ${st.clientes + st.ocasionales} atendidos en el periodo</span>`, 'rose', d14.map(f => S.clientes.filter(c => (c.alta || '') <= f).length)),
  ];
  // Tarjeta principal: ingresos, lo que se fue en gastos y lo que queda
  const lead = `<div class="kpi kpi-lead"><span class="kpi-ic tone-brand" aria-hidden="true">${ic('wallet')}</span><div class="kpi-label">Ingresos</div><div class="kpi-value" data-count>${U.money0(st.ingresos)}</div><div class="kpi-sub">${delta(st.ingresos, pv.ingresos, false, cmp)}${st.pendiente ? `<span>+ ${U.money0(st.pendiente)} por cobrar</span>` : '<span>cobrados</span>'}</div>
    <dl class="kl-split"><div><dt>Gastos y personal</dt><dd class="num">${U.money0(st.gastos + st.personal)}</dd><span>Gastos ${U.money0(st.gastos)} · Personal ${U.money0(st.personal)}</span></div><div><dt>Utilidad estimada</dt><dd class="num">${U.money0(st.utilidad)}</dd><span>${delta(st.utilidad, pv.utilidad, false, cmp)} margen ${pctTxt(st.margen)}</span></div></dl>${spark(sv('ingresos'), 'brand')}</div>`;
  const u = usuarioActual(), quien = nombre1(u && u.nombre && !/^(dueña|administración)$/i.test(u.nombre) ? u : Q.dueno());
  const cerradoHoy = SALON.cerrado.includes(U.dow(T));
  const listas = citasHoy.filter(c => c.estado === 'Completada' || U.toMin(c.hora) + c.dur <= nowM).length;
  const porConfHoy = sinConfirmar.filter(c => c.fecha === T).length;
  const equipoHoy = Q.atienden().filter(e => Q.trabaja(e, T)).length;
  const manana = S.citas.filter(c => c.fecha === U.addDays(T, 1) && c.estado !== 'Cancelada').length;
  const linea = cerradoHoy ? `Hoy el salón descansa. Mañana ${manana ? `tienes <b>${pl(manana, 'cita', 'citas')}</b> en agenda` : 'la agenda está libre'}.`
    : `El salón atiende de <b>${SALON.abre}</b> a <b>${SALON.cierra}</b> con ${pl(equipoHoy, 'persona', 'personas')} del equipo.`;
  const hbStat = (href, k, v, s, tone) => `<a class="hb-stat${tone ? ' hs-' + tone : ''}" href="${href}"><span class="hb-k">${k}</span><b class="num" data-count>${v}</b><span>${s}</span></a>`;
  const arte = typeof logoCabeza === 'function' ? `<div class="hb-art" aria-hidden="true">${logoCabeza()}</div>` : '';
  return `
  <section class="hero-band hb2${cerradoHoy ? ' is-closed' : ''}" aria-labelledby="t-hola">
    ${arte}
    <div class="hb-copy">
      <span class="hb-date"><i class="hb-dot" aria-hidden="true"></i>${h(U.flongC(T))}<span class="hb-state">${cerradoHoy ? 'Cerrado hoy' : 'Abierto hoy'}</span></span>
      <h1 id="t-hola">${saludo}${quien ? `,<br><em>${h(quien)}</em>` : ''}</h1>
      <p>${linea}</p>
      <div class="hb-actions"><a class="btn btn-light" href="#nueva-venta">${ic('plus')}Nueva venta</a><button type="button" class="btn btn-glass" data-act="cita-nueva">${ic('calendar')}Nueva cita</button></div>
    </div>
    <div class="hb-side">
      <div class="hb-stats">
        ${hbStat('#agenda', 'Citas hoy', citasHoy.length, citasHoy.length ? `${listas} ${listas === 1 ? 'lista' : 'listas'}` : 'sin reservas', '')}
        ${hbStat('#agenda', 'Por confirmar', porConfHoy, porConfHoy ? 'escríbeles hoy' : 'todo confirmado', porConfHoy ? 'warn' : '')}
        ${fin ? hbStat('#ventas', 'Cobrado hoy', U.money0(cobradoHoy), 'todos los métodos de pago', 'ok') : hbStat('#agenda', 'Mañana', manana, pl(manana, 'cita', 'citas'), '')}
      </div>
      ${nxCard}
    </div>
    ${diaLinea(citasHoy, nowM, T)}
  </section>
  <div class="section-head section"><div><h2>Resumen del negocio</h2><p>${cmp}. La línea de cada tarjeta muestra los últimos 14 días.</p></div>${seg('Periodo', p, [['hoy', 'Hoy'], ['semana', 'Semana'], ['mes', 'Mes']], 'periodo')}</div>
  <section class="kpis${fin ? ' k-lead' : ''}" aria-label="Indicadores del periodo">${(fin ? [lead, ...tiles] : [tiles[1], tiles[2]]).join('')}</section>
  ${(() => { const cs = S.citas.filter(c => c.fecha >= a && c.fecha <= b); const n = k => cs.filter(c => c.estado === k).length; const est = [['Pendiente', 'Pendientes', 'warn', 'clock'], ['Confirmada', 'Confirmadas', 'brand', 'check'], ['Completada', 'Atendidas', 'ok', 'scissors'], ['Cancelada', 'Canceladas', 'bad', 'x']]; return `<section class="cita-states" aria-label="Citas del periodo"><div class="cs-head"><b>Citas del periodo</b><span>${cs.length} en total · ${S.clientes.length} clientes registrados</span></div><div class="cs-bar" aria-hidden="true">${cs.length ? est.map(([k, , t]) => n(k) ? `<i class="cs-${t}" style="flex:${n(k)}"></i>` : '').join('') : '<i></i>'}</div>${est.map(([k, l, t, i], j) => `<a class="cs cs-${t}" href="#agenda" style="--i:${j}">${ic(i, 'ico-sm')}<b class="num" data-count>${n(k)}</b><span>Citas ${l.toLowerCase()}</span></a>`).join('')}</section>`; })()}
  <div class="cols cols-2 section m-flat">
    <section class="panel chart-panel m-order-3" aria-labelledby="t-ventas14" ${fin ? '' : 'hidden'}>
      <div class="panel-head"><div><h2 id="t-ventas14">Ventas de los últimos 14 días</h2><p>${U.money0(tot14)} cobrados ${delta(tot14, prev14, false, 'contra las 2 semanas anteriores')} frente a las 2 semanas anteriores</p></div>
      <div class="legend"><span><i></i>Este periodo</span><span><i class="line"></i>2 semanas antes</span></div></div>
      ${barChart(cols, { m7: true })}
    </section>
    <section class="panel m-order-1" aria-labelledby="t-prox">
      <div class="panel-head"><h2 id="t-prox">Próximas citas</h2><a class="btn btn-sm" href="#agenda">Ver agenda</a></div>
      ${proximas.length ? `<ul class="list appt-list">${proximas.map(c => { const cl = Q.cli(c.clienteId), e = Q.emp(c.empId), s = Q.serv(c.servId); return `<li><button type="button" class="appt-li" data-act="cita-ver" data-id="${c.id}">${servImg(s, Q.opt(c.servId, c.opId)?.nombre, 'thumb')}<span class="t"><b>${c.hora} · ${h(cl.nombre)}</b><span>${h(Q.itemName(c))} · ${h(nombre1(e))}${c.fecha !== T ? ' · ' + U.fdate(c.fecha) : ''}</span></span>${pillCita(c.estado)}</button></li>`; }).join('')}</ul>` : `<div class="empty"><b>No hay más citas</b>Agenda una o comparte el portal para recibir reservas.</div>`}
    </section>
  </div>
  <div class="cols cols-3 section m-flat">
    <section class="panel m-order-4" aria-labelledby="t-top">
      <div class="panel-head"><div><h2 id="t-top">Servicios más pedidos</h2><p>${topServ.length ? h(Q.serv(topServ[0][0]).nombre) + ' es el más solicitado' : 'Sin ventas en el periodo'}</p></div></div>
      <ol class="rank rank-img">${topServ.map(([sid, n], i) => `<li style="--i:${i}">${servImg(Q.serv(sid), '', 'thumb sm')}<span class="name">${h(Q.serv(sid).nombre)}</span><span class="val num">${n}</span><span class="meter"><i style="--w:${n / maxServ * 100}%"></i></span></li>`).join('')}</ol>
    </section>
    <section class="panel m-order-5" aria-labelledby="t-met" ${fin ? '' : 'hidden'}>
      <div class="panel-head"><div><h2 id="t-met">Pagos por método</h2><p>${metodos.length ? h(metodos[0][0]) + ' es el método más usado' : 'Sin cobros en el periodo'}</p></div></div>
      ${metodos.length ? donut(metodos, U.money0(st.ingresos), 'cobrados') : '<div class="empty">Sin cobros todavía</div>'}
    </section>
    <section class="panel m-order-2" aria-labelledby="t-att">
      <div class="panel-head"><h2 id="t-att">Requiere atención</h2>${alertas.length ? `<span class="count-badge">${alertas.length}</span>` : ''}</div>
      ${alertas.length ? `<ul class="list">${alertas.slice(0, 6).map(x => `<li><span class="li-ic tone-${x.tone}">${ic(x.ic, 'ico-sm')}</span><span class="t"><b><a href="${x.href}" ${x.act ? `data-act="${x.act}"` : ''}>${h(x.t)}</a></b><span>${h(x.s)}</span></span></li>`).join('')}</ul>` : `<div class="empty"><b>Todo en orden</b>Sin stock bajo ni pagos pendientes.</div>`}
    </section>
  </div>`;
}
/* ================= VENTAS ================= */
function ventasFiltradas() {
  const f = ui.ventas;
  const [a, b] = rango(f.rango === '7d' ? 'x' : f.rango);
  const desde = f.rango === '7d' ? U.addDays(U.today(), -6) : f.rango === 'todo' ? '2000-01-01' : a;
  const q = f.q.toLowerCase().replace(/\s/g, '');
  return S.ventas.filter(v => {
    if (v.fecha < desde || v.fecha > b) return false;
    if (f.metodo && !Q.pagos(v).some(p => p.metodo === f.metodo)) return false;
    if (f.estado === 'Pendiente' && !(Q.saldo(v) > 0)) return false;
    if (f.estado === 'Pagado' && Q.saldo(v) > 0) return false;
    if (f.estado === 'Ocasional' && v.clienteId !== OCASIONAL) return false;
    if (q) { const c = Q.cli(v.clienteId); if (!(c.nombre.toLowerCase().replace(/\s/g, '').includes(q) || c.telefono.includes(q))) return false; }
    return true;
  }).sort((x, y) => (y.fecha + y.hora).localeCompare(x.fecha + x.hora));
}
function ventasResultados() {
  const vs = ventasFiltradas();
  const tot = U.sum(vs, Q.pagado), sal = U.sum(vs, Q.saldo);
  const shown = vs.slice(0, ui.ventas.limite);
  if (!vs.length) return `<div class="table-wrap"><div class="empty"><b>No hay ventas con esos filtros</b>Prueba con otro rango de fechas o borra la búsqueda.</div></div>`;
  return `<div class="table-wrap"><table class="data stack-sm"><thead><tr><th>Cliente</th><th>Fecha</th><th>Servicios</th><th>Atendió</th><th>Pago</th><th>Estado</th><th class="r">Total</th></tr></thead><tbody>
  ${shown.map(v => { const c = Q.cli(v.clienteId); const emps = [...new Set(v.items.map(i => Q.emp(i.empId)?.nombre.split(' ')[0]))].join(', '); return `<tr class="link" data-act="venta-ver" data-id="${v.id}" tabindex="0">${td('Cliente', `<span class="strong">${h(c.nombre)}</span><span class="sub">${c.ocasional ? 'Sin registrar' : telVisible(c.telefono)}</span>`, 'main-cell')}${td('Fecha', `${U.fdate(v.fecha)} <span class="muted">${v.hora}</span>`)}${td('Servicios', h(v.items.map(Q.itemName).join(', ')), 'm-full')}${td('Atendió', h(emps), 'm-hide')}${td('Pago', h([...new Set(Q.pagos(v).map(p => p.metodo))].join(' + ') || '—'))}${td('Estado', Q.saldo(v) > 0 && Q.pagado(v) > 0 ? `<span class="pill warn">Saldo ${U.money0(Q.saldo(v))}</span>` : pillVenta(Q.saldo(v) > 0 ? 'Pendiente' : 'Pagado'))}${td('Total', `<span class="strong">${U.money(Q.ventaTotal(v))}</span>`, 'r m-end')}</tr>`; }).join('')}
  </tbody></table><div class="table-foot"><span>${vs.length} ventas · ${U.money(tot)} cobrados${sal ? ' · ' + U.money(sal) + ' por cobrar' : ''}</span>${vs.length > shown.length ? `<button type="button" class="btn btn-sm" data-act="ventas-mas">Mostrar ${Math.min(40, vs.length - shown.length)} más</button>` : ''}</div></div>`;
}
function vVentas() {
  const f = ui.ventas;
  return `<div class="page-head"><div><h1>Ventas</h1><p>Cada venta suma a ingresos, comisiones e inventario.</p></div>
  <div class="actions"><a class="btn btn-primary" href="#nueva-venta">${ic('plus')}Nueva venta</a></div></div>
  <div class="toolbar">
    <div class="search grow">${ic('search')}<label class="sr" for="ventas-q">Buscar por cliente o teléfono</label><input class="input" id="ventas-q" type="search" placeholder="Buscar por cliente o teléfono" value="${h(f.q)}" data-in="ventas-q" autocomplete="off"></div>
    ${seg('Rango', f.rango, [['hoy', 'Hoy'], ['7d', '7 días'], ['mes', 'Este mes'], ['todo', 'Todo']], 'ventas-rango')}
    <label class="sr" for="ventas-metodo">Método de pago</label>${selectHTML('ventas-metodo', [{ v: '', l: 'Todos los métodos' }, ...METODOS.map(m => ({ v: m, l: m }))], f.metodo, 'data-ch="ventas-filtro" style="width:auto"')}
    <label class="sr" for="ventas-estado">Estado del pago</label>${selectHTML('ventas-estado', [{ v: '', l: 'Pagadas y por cobrar' }, { v: 'Pagado', l: 'Pagadas' }, { v: 'Pendiente', l: 'Por cobrar o con saldo' }, { v: 'Ocasional', l: 'Clientes ocasionales' }], f.estado, 'data-ch="ventas-filtro" style="width:auto"')}
  </div>
  <div id="ventas-results">${ventasResultados()}</div>`;
}
function verVenta(id) {
  const v = S.ventas.find(x => x.id === id); if (!v) return;
  const c = Q.cli(v.clienteId);
  const saldo = Q.saldo(v), pagos = Q.pagos(v);
  const body = `<dl class="kv"><dt>Cliente</dt><dd>${c.ocasional ? 'Cliente ocasional (sin registrar)' : `<a href="#cliente-${c.id}" data-act="sheet-close-go" data-go="cliente-${c.id}">${h(c.nombre)}</a>`}</dd>${c.ocasional ? '' : `<dt>Teléfono</dt><dd>${telVisible(c.telefono)}</dd>`}<dt>Fecha</dt><dd>${U.fdate(v.fecha)}, ${v.hora}</dd><dt>Estado</dt><dd>${saldo > 0 ? (pagos.length ? `<span class="pill warn">Saldo ${U.money(saldo)}</span>` : pillVenta('Pendiente')) : pillVenta('Pagado')}</dd></dl>
  <div class="hr"></div><h3 style="margin-bottom:8px">Servicios</h3>
  <ul class="list">${v.items.map(i => `<li><span class="t"><b>${h(Q.itemName(i))}</b><span>${h(Q.emp(i.empId)?.nombre || '')}${i.descuento ? ' · descuento ' + U.money(i.descuento) : ''}${Q.comision(i) ? ` · comisión ${U.money(Q.comision(i))}${i.adelanto ? ` (terminó ${i.adelanto} min antes)` : ''}` : ''}</span></span><b class="num">${U.money(i.precio - i.descuento)}</b></li>`).join('')}</ul>
  <div class="sum-row total"><span>Total</span><span class="num">${U.money(Q.ventaTotal(v))}</span></div>
  <div class="hr"></div><h3 style="margin-bottom:8px">Pagos</h3>
  ${pagos.length ? `<ul class="list">${pagos.map(p => `<li><span class="t"><b>${h(p.metodo)}</b><span>${U.fdate(p.fecha || v.fecha)}</span></span><b class="num">${U.money(p.monto)}</b></li>`).join('')}</ul>` : '<p class="small muted">Todavía no hay pagos.</p>'}
  ${saldo > 0 ? `<div class="sum-row saldo"><span>Saldo pendiente</span><span class="num">${U.money(saldo)}</span></div>
  <div class="abono"><h3>Registrar pago</h3><div class="grid-2"><div class="field"><label for="ab-metodo">Método</label>${selectHTML('ab-metodo', METODOS, 'Efectivo')}</div><div class="field"><label for="ab-monto">Monto (S/)</label><input class="input num" id="ab-monto" type="number" min="0" step="0.5" value="${saldo}"></div></div></div>` : ''}
  ${v.obs ? `<div class="hr"></div><p class="small"><b>Observaciones:</b> ${h(v.obs)}</p>` : ''}`;
  const anular = `<button type="button" class="btn btn-ghost btn-danger-text" data-act="venta-anular" data-id="${v.id}">${ic('trash', 'ico-sm')}Anular venta</button>`;
  const foot = saldo > 0 ? `${anular}<button type="button" class="btn" data-act="sheet-close">Cerrar</button><button type="button" class="btn btn-primary" data-act="venta-abono" data-id="${v.id}">${ic('check')}Registrar pago</button>` : `${anular}<button type="button" class="btn" data-act="sheet-close">Cerrar</button>`;
  openSheet({ title: 'Venta del ' + U.fshort(v.fecha), body, foot });
}

/* ================= NUEVA VENTA ================= */
const newItem = () => ({ catId: '', servId: '', opId: '', empId: '', precio: 0, descuento: 0 });
function nuevaVentaDraft(pre = {}) {
  const m = U.toMin(U.nowHM());
  return { clienteId: null, ocasional: false, nombre: '', telefono: '', items: [newItem()], fecha: U.today(), hora: U.toHM(Math.floor(m / 15) * 15), metodo: 'Yape', pagoModo: 'completo', pagos: [{ metodo: 'Yape', monto: '' }, { metodo: 'Efectivo', monto: '' }], promoId: '', estado: 'Pagado', obs: '', citaId: null, ...pre };
}
function ventaTotales(d) {
  const sub = U.sum(d.items, i => +i.precio || 0), desc = U.sum(d.items, i => +i.descuento || 0);
  return { sub, desc, total: Math.max(0, sub - desc) };
}
function ventaResumen() {
  const d = ui.venta, t = ventaTotales(d);
  const c = d.clienteId && Q.cli(d.clienteId);
  const pagos = pagosDelDraft(d), pagado = U.sum(pagos, p => p.monto), saldo = Math.max(0, t.total - pagado);
  const promos = S.promociones.filter(p => promoVigente(p) && +p.descuento > 0);
  return `<h2 style="margin-bottom:12px">Resumen</h2>
  ${d.items.filter(i => i.opId).map(i => `<div class="sum-row small"><span>${h(Q.itemName(i))}</span><span class="num">${U.money((+i.precio || 0) - (+i.descuento || 0))}</span></div>`).join('') || '<p class="muted small">Agrega al menos un servicio.</p>'}
  ${promos.length ? `<div class="field" style="margin-top:10px"><label for="v-promo">Promoción</label>${selectHTML('v-promo', [{ v: '', l: 'Sin promoción' }, ...promos.map(p => ({ v: p.id, l: `${p.titulo} (−${p.descuento}%)` }))], d.promoId, 'data-ch="v-promo"')}</div>` : ''}
  <div class="hr" style="margin:10px 0"></div>
  <div class="sum-row"><span class="muted">Subtotal</span><span class="num">${U.money(t.sub)}</span></div>
  <div class="sum-row"><span class="muted">Descuentos</span><span class="num">− ${U.money(t.desc)}</span></div>
  <div class="sum-row total"><span>Total</span><span class="num">${U.money(t.total)}</span></div>
  ${d.pagoModo !== 'completo' ? `<div class="sum-row"><span class="muted">Pagado ahora</span><span class="num">${U.money(pagado)}</span></div><div class="sum-row ${saldo > 0 ? 'saldo' : ''}"><span>Saldo pendiente</span><span class="num">${U.money(saldo)}</span></div>` : ''}
  <p class="small muted" style="margin:6px 0 16px">${d.pagoModo === 'despues' ? 'Quedará como venta por cobrar.' : d.pagoModo === 'dividido' ? (saldo > 0 ? 'El saldo queda pendiente y se cobra después desde Ventas.' : `Pagado con ${pagos.map(p => p.metodo).join(' + ')}.`) : `Se registra como cobrada con ${h(d.metodo)}${c && !c.ocasional ? ' para ' + h(nombre1(c)) : ''}.`}${d.ocasional ? ' Cliente ocasional: no se guardan sus datos.' : ''}</p>
  <button type="submit" class="btn btn-primary btn-block">${ic('check')}Guardar venta</button>
  <a class="btn btn-ghost btn-block" href="#ventas" style="margin-top:8px">Cancelar</a>`;
}
// Pagos tal como quedarán en la venta
function pagosDelDraft(d) {
  const t = ventaTotales(d).total;
  if (d.pagoModo === 'despues') return [];
  if (d.pagoModo === 'completo') return t > 0 ? [{ metodo: d.metodo, monto: t, fecha: d.fecha }] : [];
  return d.pagos.filter(p => +p.monto > 0).map(p => ({ metodo: p.metodo, monto: Math.round(+p.monto * 100) / 100, fecha: d.fecha }));
}
function pagoLineas(d) {
  const t = ventaTotales(d).total, suma = U.sum(d.pagos, p => +p.monto || 0), falta = Math.round((t - suma) * 100) / 100;
  return `<div class="pay-lines">${d.pagos.map((p, i) => `<div class="pay-line"><label class="sr" for="vp-m-${i}">Método ${i + 1}</label>${selectHTML('vp-m-' + i, METODOS, p.metodo, `data-ch="vp-metodo" data-i="${i}"`)}<span class="money-in"><span>S/</span><input class="input num" id="vp-x-${i}" type="number" min="0" step="0.5" inputmode="decimal" value="${p.monto}" placeholder="0.00" data-in="vp-monto" data-i="${i}" aria-label="Monto ${i + 1}"></span>${d.pagos.length > 1 ? `<button type="button" class="btn btn-ghost btn-icon" data-act="vp-del" data-i="${i}" aria-label="Quitar pago ${i + 1}">${ic('x', 'ico-sm')}</button>` : ''}</div>`).join('')}
  </div><div class="row" style="justify-content:space-between;margin-top:8px"><button type="button" class="btn btn-sm" data-act="vp-add">${ic('plus', 'ico-sm')}Otro método</button><span class="small ${falta > 0 ? 'warn-txt' : falta < 0 ? 'error' : 'muted'}" id="vp-falta">${falta > 0 ? `Faltan ${U.money(falta)}: quedará como saldo` : falta < 0 ? `Sobran ${U.money(-falta)}` : 'Cuadra con el total'}</span></div>`;
}
function lineItemHTML(it, i, n) {
  const cats = [{ v: '', l: 'Categoría' }, ...S.categorias.map(c => ({ v: c.id, l: c.nombre }))];
  const servs = [{ v: '', l: it.catId ? 'Servicio' : 'Elige categoría' }, ...S.servicios.filter(s => s.catId === it.catId).map(s => ({ v: s.id, l: s.nombre }))];
  const s = Q.serv(it.servId);
  const opts = [{ v: '', l: s ? 'Opción' : 'Elige servicio' }, ...(s ? s.opciones.map(o => ({ v: o.id, l: `${o.nombre} — ${U.money0(o.precio)}` })) : [])];
  const quals = it.servId && Q.empsServicio(it.servId).length ? Q.empsServicio(it.servId) : it.catId ? Q.empsPara(it.catId) : S.empleados;
  const emps = [{ v: '', l: 'Empleado' }, ...quals.map(e => ({ v: e.id, l: e.nombre })), ...S.empleados.filter(e => !quals.includes(e)).map(e => ({ v: e.id, l: e.nombre + ' (otra especialidad)' }))];
  const id = k => `li-${k}-${i}`;
  return `<div class="line-item" data-i="${i}">
    <div class="field f-cat"><label for="${id('cat')}">Categoría</label>${selectHTML(id('cat'), cats, it.catId, `data-ch="li" data-k="catId" data-i="${i}"`)}</div>
    <div class="field f-serv"><label for="${id('serv')}">Servicio</label>${selectHTML(id('serv'), servs, it.servId, `data-ch="li" data-k="servId" data-i="${i}" ${it.catId ? '' : 'disabled'}`)}</div>
    <div class="field f-opt"><label for="${id('opt')}">Opción</label>${selectHTML(id('opt'), opts, it.opId, `data-ch="li" data-k="opId" data-i="${i}" ${s ? '' : 'disabled'}`)}</div>
    <div class="field f-emp"><label for="${id('emp')}">Empleado</label>${selectHTML(id('emp'), emps, it.empId, `data-ch="li" data-k="empId" data-i="${i}"`)}</div>
    <div class="field f-precio"><label for="${id('precio')}">Precio (S/)</label><input class="input num" id="${id('precio')}" name="${id('precio')}" type="number" min="0" step="0.5" inputmode="decimal" value="${it.precio || ''}" data-in="li-num" data-k="precio" data-i="${i}"></div>
    <div class="field f-desc"><label for="${id('desc')}">Descuento (S/)</label><input class="input num" id="${id('desc')}" name="${id('desc')}" type="number" min="0" step="0.5" inputmode="decimal" value="${it.descuento || ''}" placeholder="0" data-in="li-num" data-k="descuento" data-i="${i}"></div>
    <div class="f-del">${n > 1 ? `<button type="button" class="btn btn-ghost btn-icon" data-act="li-del" data-i="${i}" aria-label="Quitar servicio ${i + 1}">${ic('trash')}</button>` : ''}</div>
  </div>`;
}
function vNuevaVenta() {
  if (!ui.venta) ui.venta = nuevaVentaDraft();
  const d = ui.venta;
  const c = d.clienteId && Q.cli(d.clienteId);
  const rc = c && Q.resumenCliente(c.id);
  return `<a class="back" href="#ventas">${ic('left', 'ico-sm')}Ventas</a>
  <div class="page-head"><div><h1>Nueva venta</h1><p>${d.citaId ? 'Cobro de una cita de la agenda.' : 'Registra uno o varios servicios en la misma venta.'}</p></div></div>
  <form class="sale" data-form="venta" novalidate>
    <div class="stack">
      <section class="panel" aria-labelledby="t-cli">
        <div class="panel-head"><h2 id="t-cli">Cliente</h2>${c && !d.ocasional ? `<button type="button" class="btn btn-sm btn-ghost" data-act="v-cli-clear">Cambiar cliente</button>` : ''}</div>
        ${d.citaId ? '' : `<div style="margin-bottom:12px">${seg('Tipo de cliente', d.ocasional ? 'ocasional' : 'registrado', [['registrado', 'Con sus datos'], ['ocasional', 'Ocasional, sin registrar']], 'v-tipo-cli')}</div>`}
        ${d.ocasional ? `<p class="note note-soft">${ic('users')}<span>Se registra la venta sin pedir nombre ni teléfono. Cuenta en ingresos, caja y reportes como <b>cliente ocasional</b>.</span></p>` : `<div class="grid-2">
          <div class="field suggest"><label for="v-nombre">Nombre</label><input class="input" id="v-nombre" name="v-nombre" value="${h(d.nombre)}" placeholder="Escribe para buscar" autocomplete="off" data-in="v-nombre" ${c ? 'readonly' : ''}><div id="v-sug"></div></div>
          <div class="field"><label for="v-tel">Teléfono</label><input class="input num" id="v-tel" name="v-tel" type="tel" inputmode="numeric" value="${h(d.telefono)}" placeholder="9 dígitos" data-in="v-tel" ${c ? 'readonly' : ''}></div>
        </div>`}
        ${c && !d.ocasional ? `<p class="small with-ic" style="margin-top:12px">${ic('star', 'ico-sm')}<span>${pl(rc.visitas, 'visita', 'visitas')} · última ${hace(rc.ultima || U.today())}${c.preferencias ? ' · ' + h(c.preferencias) : ''}</span></p>` : d.ocasional ? '' : `<p class="small muted" style="margin-top:10px">Si no está registrado, se crea al guardar.</p>`}
      </section>
      <section class="panel" aria-labelledby="t-items">
        <div class="panel-head"><h2 id="t-items">Servicios</h2></div>
        <div id="v-items">${d.items.map((it, i) => lineItemHTML(it, i, d.items.length)).join('')}</div>
        <button type="button" class="btn btn-sm" data-act="li-add" style="margin-top:14px">${ic('plus', 'ico-sm')}Agregar otro servicio</button>
      </section>
      <section class="panel" aria-labelledby="t-pago">
        <div class="panel-head"><h2 id="t-pago">Pago</h2></div>
        <div class="stack">
          <div class="grid-2">
            <div class="field"><label for="v-fecha">Fecha</label><input class="input" id="v-fecha" name="v-fecha" type="date" value="${d.fecha}" max="${U.today()}" data-in="v-campo" data-k="fecha"></div>
            <div class="field"><label for="v-hora">Hora</label><input class="input" id="v-hora" name="v-hora" type="time" value="${d.hora}" data-in="v-campo" data-k="hora"></div>
          </div>
          <div class="field"><span class="label">Forma de pago</span><div>${seg('Forma de pago', d.pagoModo, [['completo', 'Pago completo'], ['dividido', 'Dividido o adelanto'], ['despues', 'Cobrar después']], 'v-pagomodo')}</div></div>
          ${d.pagoModo === 'completo' ? `<div class="field"><span class="label" id="l-metodo">Método de pago</span><div class="methods" role="radiogroup" aria-labelledby="l-metodo">${METODOS.map(m => `<button type="button" class="chip" role="radio" aria-checked="${d.metodo === m}" data-act="v-metodo" data-v="${m}">${h(m)}</button>`).join('')}</div></div>`
          : d.pagoModo === 'dividido' ? `<div class="field"><span class="label">Pagos</span><div id="vp-box">${pagoLineas(d)}</div><span class="hint">Usa dos métodos (por ejemplo Yape y efectivo) o registra solo un adelanto: lo que falte queda como saldo por cobrar.</span></div>`
          : `<p class="note note-soft">${ic('clock')}<span>La venta queda por cobrar. Cuando paguen, ábrela en Ventas y toca <b>Registrar pago</b>.</span></p>`}
          <div class="field"><label for="v-obs">Observaciones</label><textarea class="textarea" id="v-obs" name="v-obs" rows="2" placeholder="Opcional" data-in="v-campo" data-k="obs">${h(d.obs)}</textarea></div>
        </div>
      </section>
    </div>
    <aside class="panel sale-summary" id="v-sum" aria-live="polite">${ventaResumen()}</aside>
  </form>`;
}
function ventaSugerencias() {
  const d = ui.venta, box = $('#v-sug'); if (!box) return;
  const q = d.nombre.toLowerCase().trim(), qt = d.telefono.replace(/\D/g, '');
  if (d.clienteId || (q.length < 2 && qt.length < 3)) { box.innerHTML = ''; return; }
  const res = S.clientes.filter(c => (q.length >= 2 && c.nombre.toLowerCase().includes(q)) || (qt.length >= 3 && c.telefono.includes(qt))).slice(0, 6);
  box.innerHTML = res.length ? `<ul class="suggest-list" role="listbox" aria-label="Clientes encontrados">${res.map(c => `<li><button type="button" data-act="v-pick" data-id="${c.id}"><b>${h(c.nombre)}</b><span>${U.phone(c.telefono)}</span></button></li>`).join('')}</ul>` : '';
}
function guardarVenta(form) {
  clearErrs(form);
  const d = ui.venta;
  let ok = true;
  if (!d.clienteId && !d.ocasional) {
    if (!d.nombre.trim()) ok = err(form, 'v-nombre', 'Escribe el nombre del cliente o elige “Ocasional, sin registrar”.');
    if (!telOk(d.telefono)) ok = err(form, 'v-tel', 'El teléfono debe tener 9 dígitos y empezar con 9.');
  }
  const total = ventaTotales(d).total, pagos = pagosDelDraft(d), pagado = U.sum(pagos, p => p.monto);
  if (d.pagoModo === 'dividido' && pagado <= 0) { ok = false; toast('Escribe cuánto pagaron (aunque sea un adelanto) o elige “Cobrar después”'); }
  if (pagado - total > 0.009) { ok = false; toast(`Los pagos suman ${U.money(pagado)} y el total es ${U.money(total)}. Revisa los montos.`); }
  d.items.forEach((it, i) => {
    if (!it.opId) ok = err(form, `li-opt-${i}`, 'Elige el servicio y su opción.');
    if (!it.empId) ok = err(form, `li-emp-${i}`, 'Indica quién atendió.');
    if (!(+it.precio > 0)) ok = err(form, `li-precio-${i}`, 'El precio debe ser mayor a 0.');
    if ((+it.descuento || 0) > (+it.precio || 0)) ok = err(form, `li-desc-${i}`, 'El descuento no puede superar el precio.');
  });
  if (!d.fecha) ok = err(form, 'v-fecha', 'Indica la fecha.');
  if (!ok) { focusFirstErr(form); return; }
  let cid = d.ocasional ? OCASIONAL : d.clienteId;
  if (!cid) {
    const tel = d.telefono.replace(/\D/g, '');
    const ex = S.clientes.find(c => c.telefono === tel);
    if (ex) cid = ex.id;
    else { cid = U.uid('k'); S.clientes.push({ id: cid, nombre: d.nombre.trim(), telefono: tel, email: '', cumple: '', alta: d.fecha, preferencias: '', avisos: true, promos: false, promosFecha: '', origen: 'Salón' }); }
  }
  const venta = { id: U.uid('v'), clienteId: cid, fecha: d.fecha, hora: d.hora || '12:00', items: d.items.map(i => { const ct = i.citaId && S.citas.find(c => c.id === i.citaId); return { servId: i.servId, opId: i.opId, empId: i.empId, precio: +i.precio, descuento: +i.descuento || 0, adelanto: ct && ct.servId === i.servId && ct.empId === i.empId ? (+ct.adelanto || 0) : 0, ...(ct ? { citaId: ct.id } : {}) }; }), metodo: (pagos[0] || {}).metodo || d.metodo, pagos, estado: pagado + 0.009 >= total ? 'Pagado' : 'Pendiente', obs: d.obs.trim() };
  S.ventas.push(venta);
  registrar('Registró una venta', `${Q.cli(cid).nombre} · ${U.money(total)}${pagado < total ? ' · saldo ' + U.money(total - pagado) : ''}`);
  descontarInsumos(venta);
  (d.citaIds || (d.citaId ? [d.citaId] : [])).forEach(id => { const ct = S.citas.find(x => x.id === id); if (ct) Object.assign(ct, { estado: 'Completada', cobrada: true, ventaId: venta.id }); });
  ui.venta = null;
  ui.ventas = { q: '', rango: 'mes', metodo: '', estado: '', limite: 40 };
  save();
  go('ventas');
  toast(`Venta guardada: ${U.money(Q.ventaTotal(venta))}`);
}
function descontarInsumos(v) {
  const c = Q.cli(v.clienteId);
  for (const it of v.items) {
    const o = Q.opt(it.servId, it.opId); if (!o || !o.usa) continue;
    for (const [pid, q] of o.usa) {
      const p = Q.prod(pid); if (!p) continue;
      p.stock = Math.max(0, +(p.stock - q).toFixed(3));
      S.movimientos.unshift({ id: U.uid('m'), prodId: pid, fecha: v.fecha, tipo: 'Salida', cantidad: q, motivo: Q.itemName(it) + ' · ' + c.nombre, ventaId: v.id });
    }
  }
}

/* ================= AGENDA ================= */
const SLOT_MIN = 15, ROW_PX = 24;
function vAgenda() {
  const a = ui.agenda;
  const label = a.vista === 'dia' ? U.flongC(a.fecha) : a.vista === 'semana' ? (() => { const s = semanaDe(a.fecha); return U.fshort(s[0]) + ' – ' + U.fshort(s[6]); })() : U.cap(U.MESES_L[U.parse(a.fecha).getMonth()]) + ' ' + U.parse(a.fecha).getFullYear();
  const empOpts = [{ v: '', l: 'Todo el equipo' }, ...Q.atienden().map(e => ({ v: e.id, l: e.nombre }))];
  const T = U.today();
  const pend = S.citas.filter(c => c.estado === 'Pendiente' && c.fecha >= T).length;
  return `<div class="page-head"><div><h1>Agenda</h1><p>${pend ? `${pl(pend, 'cita espera', 'citas esperan')} confirmación. Al confirmar se avisa por WhatsApp.` : 'Todas las citas próximas están confirmadas.'}</p></div>
  <div class="actions"><button type="button" class="btn btn-primary" data-act="cita-nueva">${ic('plus')}Nueva cita</button></div></div>
  <div class="agenda-bar">
    ${seg('Vista', a.vista, [['dia', 'Día'], ['semana', 'Semana'], ['mes', 'Mes']], 'ag-vista')}
    <div class="row" style="gap:6px"><button type="button" class="btn btn-icon" data-act="ag-mover" data-v="-1" aria-label="Anterior">${ic('left')}</button><button type="button" class="btn" data-act="ag-hoy">Hoy</button><button type="button" class="btn btn-icon" data-act="ag-mover" data-v="1" aria-label="Siguiente">${ic('right')}</button></div>
    <span class="date-label" aria-live="polite">${h(label)}</span>
    <span style="margin-left:auto" class="row"><label class="sr" for="ag-emp">Empleado</label>${selectHTML('ag-emp', empOpts, a.emp, 'data-ch="ag-emp" style="width:auto"')}</span>
  </div>
  ${a.vista === 'dia' ? `<div class="date-strip" role="group" aria-label="Días de la semana">${semanaDe(a.fecha).map(f => { const closed = SALON.cerrado.includes(U.dow(f)); const n = citasDe(f).filter(c => c.estado !== 'Cancelada').length; return `<button type="button" class="date-chip ${f === T ? 'is-today' : ''}" aria-pressed="${f === a.fecha}" data-act="ag-ir" data-f="${f}" aria-label="${h(U.flong(f))}: ${closed ? 'cerrado' : pl(n, 'cita', 'citas')}"><span>${U.DIAS[U.dow(f)]}</span><b class="num">${U.parse(f).getDate()}</b><span>${closed ? '—' : n}</span></button>`; }).join('')}</div>` : ''}
  ${a.vista === 'dia' ? agendaDia() : a.vista === 'semana' ? agendaSemana() : agendaMes()}
  ${agendaCanceladas()}
  <div class="legend-states" style="margin-top:12px">${['Confirmada', 'Pendiente', 'Completada', 'Cancelada'].map(pillCita).join('')}</div>`;
}
function semanaDe(f) { const mon = U.addDays(f, -((U.dow(f) + 6) % 7)); return [0, 1, 2, 3, 4, 5, 6].map(i => U.addDays(mon, i)); }
const apptCls = e => ({ Pendiente: 'pend', Completada: 'done', Cancelada: 'cancel' }[e] || '');
function citasDe(f) { return S.citas.filter(c => c.fecha === f && (!ui.agenda.emp || c.empId === ui.agenda.emp)).sort((x, y) => x.hora.localeCompare(y.hora)); }
function agendaDia() {
  const f = ui.agenda.fecha;
  const emps = Q.atienden().filter(e => !ui.agenda.emp || e.id === ui.agenda.emp);
  const ini = U.toMin(SALON.abre), fin = U.toMin(SALON.cierra);
  const rows = (fin - ini) / SLOT_MIN;
  const closed = SALON.cerrado.includes(U.dow(f));
  const citas = citasDe(f).filter(c => c.estado !== 'Cancelada');
  let html = closed ? '' : agendaDisponibilidad(f, emps);
  html += `<div class="day-grid-wrap"><div class="day-grid" style="grid-template-columns:56px repeat(${emps.length},minmax(150px,1fr));grid-template-rows:60px repeat(${rows},${ROW_PX}px);min-width:${56 + emps.length * 150}px">`;
  html += `<div class="hcell corner" style="grid-column:1;grid-row:1"></div>`;
  emps.forEach((e, c) => { const st = turnoTxt(e, f); html += `<div class="hcell ${st.on ? '' : 'is-off'}" style="grid-column:${c + 2};grid-row:1">${avatar(e.nombre)}<span class="hc-t"><b>${h(e.nombre.split(' ')[0])}</b><span class="hc-h" title="${h(st.txt)}">${h(st.txt)}</span></span></div>`; });
  for (let m = ini; m < fin; m += 60) { const r = (m - ini) / SLOT_MIN + 2; html += `<div class="hour num" style="grid-column:1;grid-row:${r} / span ${60 / SLOT_MIN}">${U.toHM(m)}</div>`; }
  emps.forEach((e, c) => {
    const works = Q.trabaja(e, f);
    for (let m = ini; m < fin; m += 30) {
      const off = !works || m < U.toMin(e.inicio) || m >= U.toMin(e.fin);
      const r = (m - ini) / SLOT_MIN + 2;
      html += `<div class="slot ${off ? 'off' : ''} ${works ? '' : 'nowork'} ${m % 60 === 30 ? 'half' : ''}" style="grid-column:${c + 2};grid-row:${r} / span 2"></div>`;
    }
    if (!works && !closed) html += `<div class="lane-off" style="grid-column:${c + 2};grid-row:2 / span ${rows}"><span>${h(nombre1(e))} no trabaja este día</span></div>`;
  });
  citas.forEach(ct => {
    const c = emps.findIndex(e => e.id === ct.empId); if (c < 0) return;
    const r = (U.toMin(ct.hora) - ini) / SLOT_MIN + 2, span = Math.max(1, Math.round(ct.dur / SLOT_MIN));
    const cl = Q.cli(ct.clienteId);
    html += `<button type="button" class="appt ${apptCls(ct.estado)} ${span <= 1 ? 'xs' : span === 2 ? 'sm' : ''}" style="grid-column:${c + 2};grid-row:${r} / span ${span}" data-act="cita-ver" data-id="${ct.id}" aria-label="${h(ct.hora + ', ' + cl.nombre + ', ' + Q.itemName(ct) + ', ' + ct.estado)}"><span class="appt-time num">${ct.hora}–${U.toHM(U.toMin(ct.hora) + ct.dur)}</span><b>${h(cl.nombre)}</b><span>${h(Q.itemName(ct))}</span>${span >= 4 ? `<span class="appt-st">${ct.estado}${ct.origen === 'Portal' ? ' · portal' : ''}</span>` : ''}</button>`;
  });
  const nowM = U.toMin(U.nowHM());
  if (f === U.today() && nowM > ini && nowM < fin) html += `<div class="now-line" style="top:${52 + (nowM - ini) / SLOT_MIN * ROW_PX}px" aria-hidden="true"></div>`;
  html += `</div></div>`;
  // lista para celular
  html += `<div class="day-list">${closed ? `<div class="panel empty"><b>El salón no abre este día</b>Puedes cambiar los días y horarios en Ajustes.</div>` : citas.length ? `<ul class="m-appts">${citas.map(ct => { const cl = Q.cli(ct.clienteId), e = Q.emp(ct.empId); return `<li><button type="button" class="m-appt ${apptCls(ct.estado)}" data-act="cita-ver" data-id="${ct.id}"><span class="m-time num"><b>${ct.hora}</b><span>${U.toHM(U.toMin(ct.hora) + ct.dur)}</span></span><span class="t"><b>${h(cl.nombre)}</b><span>${h(Q.itemName(ct))}</span><span>${h(e.nombre.split(' ')[0])}${ct.origen === 'Portal' ? ' · reservó en el portal' : ''}</span></span>${pillCita(ct.estado)}</button></li>`; }).join('')}</ul>` : `<div class="panel empty"><b>Sin citas este día</b>Toca “Nueva cita” para agendar.</div>`}</div>`;
  if (closed) html = html.replace('<div class="day-grid-wrap">', '<div class="note warn" style="margin-bottom:12px">' + ic('alert') + '<span>Este día el salón está cerrado (según el horario de Ajustes). No se pueden agendar citas.</span></div><div class="day-grid-wrap">');
  return html;
}
// Horario de una persona en una fecha (días habituales + cambios de turno)
function turnoTxt(e, f) {
  if (!SALON.abierto(f)) return { on: false, txt: 'Salón cerrado' };
  const on = Q.trabaja(e, f), t = (S.turnos || []).some(x => x.empId === e.id && x.fecha === f);
  if (!on) return { on, txt: t ? 'Día libre' : 'No trabaja' };
  return { on, txt: e.inicio + '–' + e.fin + (t ? ' · turno extra' : '') };
}
function agendaDisponibilidad(f, emps) {
  const T = U.today(), nowM = U.toMin(U.nowHM());
  return `<ul class="dispo" aria-label="Disponibilidad del equipo">${emps.map(e => {
    const st = turnoTxt(e, f);
    if (!st.on) return `<li class="dp is-off">${avatar(e.nombre)}<span class="t"><b>${h(nombre1(e))}</b><span>${h(st.txt)}</span></span></li>`;
    const cs = S.citas.filter(c => c.empId === e.id && c.fecha === f && c.estado !== 'Cancelada');
    const ini = U.toMin(e.inicio), fin = U.toMin(e.fin), jornada = Math.max(0, fin - ini);
    const ocupado = Math.min(jornada, U.sum(cs, c => c.dur)), pct = jornada ? Math.round(ocupado / jornada * 100) : 0;
    let ahora = '';
    if (f === T) ahora = nowM < ini ? 'Entra ' + e.inicio : nowM >= fin ? 'Terminó' : cs.some(c => U.toMin(c.hora) <= nowM && nowM < U.toMin(c.hora) + c.dur) ? 'Atendiendo' : 'Libre ahora';
    return `<li class="dp ${ahora === 'Libre ahora' ? 'is-free' : ahora === 'Atendiendo' ? 'is-busy' : ''}">${avatar(e.nombre)}<span class="t"><b>${h(nombre1(e))}</b><span class="num" title="${h(st.txt)}">${h(st.txt)}</span></span><span class="dp-meter" role="img" aria-label="Ocupada el ${pct}% de su jornada"><i style="width:${pct}%"></i></span><span class="dp-foot">${ahora ? `<span class="dp-now">${ahora}</span>` : '<span></span>'}<span class="num">${pl(cs.length, 'cita', 'citas')} · ${horasTxt((jornada - ocupado) / 60)} libres</span></span></li>`;
  }).join('')}</ul>`;
}
function agendaSemana() {
  const T = U.today();
  return `<div class="week">${semanaDe(ui.agenda.fecha).map(f => {
    const closed = SALON.cerrado.includes(U.dow(f));
    const cs = citasDe(f).filter(c => c.estado !== 'Cancelada');
    return `<section class="week-day ${closed ? 'closed' : ''} ${f === T ? 'is-today' : ''}" aria-label="${h(U.flong(f))}"><h3><button type="button" data-act="ag-ir" data-f="${f}">${U.DIAS[U.dow(f)]} ${U.parse(f).getDate()}</button><span class="muted small">${closed ? 'Cerrado' : pl(cs.filter(c => c.estado !== 'Cancelada').length, 'cita', 'citas')}</span></h3>
    ${cs.map(ct => { const cl = Q.cli(ct.clienteId), e = Q.emp(ct.empId); return `<button type="button" class="appt ${apptCls(ct.estado)}" data-act="cita-ver" data-id="${ct.id}"><b>${ct.hora} ${h(cl.nombre.split(' ')[0])}</b><span>${h(Q.serv(ct.servId).nombre)} · ${h(U.initials(e.nombre))}</span></button>`; }).join('')}</section>`;
  }).join('')}</div>`;
}
function agendaMes() {
  const f = ui.agenda.fecha, d = U.parse(f);
  const first = U.ymd(new Date(d.getFullYear(), d.getMonth(), 1));
  const start = U.addDays(first, -((U.dow(first) + 6) % 7));
  const T = U.today();
  let html = `<div class="month" role="grid">${['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(x => `<div class="dow" role="columnheader">${x}</div>`).join('')}`;
  for (let i = 0; i < 42; i++) {
    const day = U.addDays(start, i);
    const out = U.parse(day).getMonth() !== d.getMonth();
    if (i >= 35 && out) break;
    const cs = citasDe(day).filter(c => c.estado !== 'Cancelada');
    html += `<button type="button" class="mday ${out ? 'out' : ''} ${day === T ? 'is-today' : ''}" data-act="ag-ir" data-f="${day}" aria-label="${h(U.flong(day))}: ${cs.length} citas"><span class="d num">${U.parse(day).getDate()}</span>${cs.length ? `<span class="dots">${cs.slice(0, 10).map(c => `<i class="${c.estado === 'Pendiente' ? 'pend' : ''}"></i>`).join('')}</span><span class="cnt">${pl(cs.length, 'cita', 'citas')}</span>` : ''}</button>`;
  }
  return html + '</div>';
}
function agendaCanceladas() {
  const cs = S.citas.filter(c => c.estado === 'Cancelada').sort((a, b) => (b.fecha + b.hora).localeCompare(a.fecha + a.hora));
  if (!cs.length) return '';
  return `<details class="cancel-bin"><summary><span><b>Historial de citas canceladas</b><small>Fuera de la agenda activa</small></span><span class="cancel-count">${cs.length}</span></summary><div class="cancel-list">${cs.map(ct => { const cl = Q.cli(ct.clienteId); return `<article class="cancel-row"><span class="cancel-date num">${U.fshort(ct.fecha)} · ${ct.hora}</span><span class="cancel-person"><b>${h(cl.nombre)}</b><small>${h(Q.itemName(ct))} · ${h(nombre1(Q.emp(ct.empId)))}</small></span><button type="button" class="btn btn-sm btn-danger-text" data-act="cita-eliminar" data-id="${ct.id}" aria-label="Eliminar cita cancelada de ${h(cl.nombre)}">${ic('trash', 'ico-sm')}Eliminar</button></article>`; }).join('')}</div></details>`;
}
function citaBody(ct) {
  const cl = Q.cli(ct.clienteId), e = Q.emp(ct.empId);
  const fin = U.toHM(U.toMin(ct.hora) + ct.dur);
  const rec = S.ajustes.recordatorio24 && cl.avisos ? (ct.estado === 'Cancelada' ? 'No aplica' : 'WhatsApp 24 h antes') : cl.avisos ? 'Desactivado' : 'El cliente no recibe avisos';
  const g = grupoCita(ct), otros = g.filter(x => x.id !== ct.id);
  const abierta = ct.estado === 'Pendiente' || ct.estado === 'Confirmada';
  const durInfo = ct.terminada ? `${ct.dur} min · terminó a las ${ct.terminada}${ct.adelanto ? ` (${ct.adelanto} min antes${e.comision && ct.adelanto >= umbralComision(e) ? ', gana comisión' : ''})` : ''}` : `${ct.dur} min${ct.extra ? ` · incluye +${ct.extra} por evaluación` : ''}`;
  const fotos = (ct.fotos || []).map((f, i) => /^data:/.test(f) ? `<a class="foto-th" href="${f}" target="_blank" rel="noopener"><img src="${f}" alt="Foto de referencia ${i + 1}"></a>` : `<span class="foto-th is-loading" data-foto="${h(f)}" aria-label="Foto de referencia ${i + 1}"></span>`).join('');
  return `<div class="row" style="margin-bottom:16px;flex-wrap:nowrap">${avatar(cl.nombre)}<div style="min-width:0"><b>${h(cl.nombre)}</b><div class="small muted">${telVisible(cl.telefono)}${cl.preferencias ? ' · ' + h(cl.preferencias) : ''}</div></div><span style="margin-left:auto" class="row">${pillCita(ct.estado)}${waBtn(cl.telefono, `Hola ${nombre1(cl)}, te escribimos de Mi Salón por tu cita de ${Q.itemName(ct)} del ${U.flong(ct.fecha)} a las ${ct.hora}.`, { cid: cl.id, tipo: 'Chat', iconOnly: true, label: 'Escribir a ' + nombre1(cl) + ' por WhatsApp' })}</span></div>
  ${otros.length ? `<div class="note note-soft" style="margin-bottom:14px">${ic('calendar')}<span>Reserva con ${g.length} servicios: ${g.map(x => `<b>${x.hora}</b> ${h(Q.itemName(x))}${x.id === ct.id ? ' (esta)' : ` con ${h(nombre1(Q.emp(x.empId)))}`}`).join(' · ')}</span></div>` : ''}
  <dl class="kv"><dt>Servicio</dt><dd>${h(Q.itemName(ct))}</dd><dt>Precio</dt><dd>${U.money(Q.opt(ct.servId, ct.opId)?.precio || 0)}</dd><dt>Profesional</dt><dd>${h(e.nombre)}</dd><dt>Fecha</dt><dd>${U.flongC(ct.fecha)}</dd><dt>Hora</dt><dd>${ct.hora} a ${fin}</dd><dt>Duración</dt><dd>${durInfo}</dd>${ct.eval ? `<dt>Evaluación</dt><dd>${h(evalTexto(ct.eval))}</dd>` : ''}<dt>Reservó</dt><dd>${ct.origen === 'Portal' ? 'En el portal del cliente' : 'En el salón'}</dd><dt>Recordatorio</dt><dd>${rec}</dd></dl>
  ${fotos ? `<div class="hr"></div><p class="small" style="margin-bottom:8px"><b>Fotos de referencia</b></p><div class="foto-list">${fotos}</div>` : ''}
  ${abierta ? `<div class="hr"></div><div class="dur-adj"><span><b>Ajustar duración</b><span class="small muted">Tras evaluar al cliente en persona</span></span><span class="dur-ctl"><button type="button" class="btn btn-sm btn-icon" data-act="cita-dur" data-id="${ct.id}" data-v="-15" aria-label="Restar 15 minutos" ${ct.dur <= 15 ? 'disabled' : ''}>−15</button><b class="num" aria-live="polite">${ct.dur} min</b><button type="button" class="btn btn-sm btn-icon" data-act="cita-dur" data-id="${ct.id}" data-v="15" aria-label="Sumar 15 minutos">+15</button></span></div>` : ''}
  ${ct.nota ? `<div class="hr"></div><p class="small"><b>Nota:</b> ${h(ct.nota)}</p>` : ''}
  <div id="cita-extra"></div>`;
}
function grupoCita(ct) { return ct.grupo ? S.citas.filter(x => x.grupo === ct.grupo && x.estado !== 'Cancelada').sort((a, b) => a.hora.localeCompare(b.hora)) : [ct]; }
function cargarFotosCita() {
  if (!window.NUBE || !NUBE.activo) return;
  $$('[data-foto]').forEach(el => NUBE.foto(el.dataset.foto).then(d => { if (!el.isConnected) return; const a = document.createElement('a'); a.className = 'foto-th'; a.href = d; a.target = '_blank'; a.rel = 'noopener'; const im = new Image(); im.src = d; im.alt = el.getAttribute('aria-label') || 'Foto'; a.appendChild(im); el.replaceWith(a); }).catch(() => { el.classList.remove('is-loading'); el.textContent = 'No disponible'; }));
}
function citaFoot(ct) {
  const T = U.today();
  if (ct.estado === 'Cancelada') return `<button type="button" class="btn btn-danger-text" data-act="cita-eliminar" data-id="${ct.id}">${ic('trash', 'ico-sm')}Eliminar del historial</button><button type="button" class="btn" data-act="sheet-close">Cerrar</button>`;
  if (ct.estado === 'Completada') return `<a class="btn" href="#cliente-${ct.clienteId}" data-act="sheet-close-go" data-go="cliente-${ct.clienteId}">Ver cliente</a>${ct.terminada && !ct.cobrada ? `<button type="button" class="btn btn-primary" data-act="cita-cobrar" data-id="${ct.id}">${ic('cash')}Cobrar</button>` : `<button type="button" class="btn" data-act="sheet-close">Cerrar</button>`}`;
  const yaEmpezo = ct.fecha < T || (ct.fecha === T && U.toMin(ct.hora) <= U.toMin(U.nowHM()));
  return `<button type="button" class="btn btn-danger" data-act="cita-cancelar" data-id="${ct.id}">Cancelar cita</button>
  <button type="button" class="btn" data-act="cita-reprog" data-id="${ct.id}">Reprogramar</button>
  ${ct.estado === 'Pendiente' ? `<button type="button" class="btn ${yaEmpezo ? '' : 'btn-primary'}" data-act="cita-confirmar" data-id="${ct.id}">${ic('check')}Confirmar</button>` : ''}
  ${ct.fecha === T && yaEmpezo ? `<button type="button" class="btn btn-primary" data-act="cita-terminar" data-id="${ct.id}">${ic('okc')}Servicio terminado</button>` : ct.fecha < T ? `<button type="button" class="btn btn-primary" data-act="cita-cobrar" data-id="${ct.id}">${ic('cash')}Cobrar</button>` : ''}`;
}
function verCita(id) { const ct = S.citas.find(x => x.id === id); if (!ct) return; openSheet({ title: 'Cita', body: citaBody(ct), foot: citaFoot(ct) }); cargarFotosCita(); }
function refrescarCita(ct) { setSheet(citaBody(ct), citaFoot(ct)); cargarFotosCita(); }

function citaFormHTML(ct) {
  // ct: cita existente (reprogramar) o null (nueva)
  const T = U.today();
  const cliOpts = [{ v: '', l: 'Elige un cliente' }, { v: '__nuevo', l: '+ Cliente nuevo' }, ...[...S.clientes].sort((a, b) => a.nombre.localeCompare(b.nombre)).map(c => ({ v: c.id, l: `${c.nombre} · ${U.phone(c.telefono)}` }))];
  return `${ct ? '' : `<div class="field"><label for="nc-cli">Cliente</label>${selectHTML('nc-cli', cliOpts, '', 'data-ch="nc-cli"')}</div>
  <div id="nc-nuevo" hidden class="grid-2" style="margin-top:12px"><div class="field"><label for="nc-nombre">Nombre</label><input class="input" id="nc-nombre" name="nc-nombre" autocomplete="off"></div><div class="field"><label for="nc-tel">Teléfono</label><input class="input" id="nc-tel" name="nc-tel" type="tel" inputmode="numeric" placeholder="9 dígitos"></div></div>
  <div class="field" style="margin-top:14px"><label for="nc-serv">Servicio</label>${selectHTML('nc-serv', servOptions(''), '', 'data-ch="nc-slots"')}</div>`}
  <div class="grid-2" style="margin-top:14px">
    <div class="field"><label for="nc-emp">Profesional</label>${selectHTML('nc-emp', [{ v: '', l: 'Quien esté disponible' }, ...Q.atienden().map(e => ({ v: e.id, l: e.nombre }))], ct ? ct.empId : '', 'data-ch="nc-slots"')}</div>
    <div class="field"><label for="nc-fecha">Fecha</label><input class="input" id="nc-fecha" name="nc-fecha" type="date" min="${T}" value="${ct ? (ct.fecha < T ? T : ct.fecha) : ui.agenda.fecha < T ? T : ui.agenda.fecha}" data-ch="nc-slots"></div>
  </div>
  <div class="field" style="margin-top:14px"><label for="nc-hora">Hora disponible</label><div id="nc-hora-box"></div></div>
  ${ct ? '' : `<div class="field" style="margin-top:14px"><label for="nc-nota">Nota para el equipo</label><textarea class="textarea" id="nc-nota" name="nc-nota" rows="2" placeholder="Opcional"></textarea></div>`}
  <p class="small muted with-ic" style="margin-top:14px">${ic('message', 'ico-sm')}<span>${ct ? 'Se avisará del cambio por WhatsApp.' : 'Se enviará la confirmación por WhatsApp.'}</span></p>`;
}
function ncSlots(form, ignoreId, fixed) {
  const box = $('#nc-hora-box', form); if (!box) return;
  let sid, oid;
  if (fixed) { sid = fixed.servId; oid = fixed.opId; }
  else { const v = val(form, 'nc-serv'); if (!v) { box.innerHTML = `<p class="small muted">Elige primero el servicio.</p>`; return; } [sid, oid] = v.split('|'); }
  const s = Q.serv(sid), o = Q.opt(sid, oid);
  const fecha = val(form, 'nc-fecha'), emp = val(form, 'nc-emp');
  if (!fecha) { box.innerHTML = `<p class="small muted">Elige la fecha.</p>`; return; }
  if (!SALON.abierto(fecha)) { box.innerHTML = `<p class="error">Ese día el salón está cerrado (puedes cambiarlo en Ajustes). Elige otra fecha.</p>`; return; }
  const ids = emp ? [emp] : Q.empsServicio(sid).map(e => e.id);
  const dur = fixed && fixed.dur ? fixed.dur : o.duracion;
  const sl = Q.slots(ids, fecha, dur, ignoreId);
  box.innerHTML = sl.length ? selectHTML('nc-hora', sl.map(x => ({ v: x.hora + '|' + x.emps[0], l: x.hora + (emp ? '' : ' · ' + x.emps.map(id => Q.emp(id).nombre.split(' ')[0]).join(', ')) })), fixed && fixed.hora ? '' : '') + `<p class="hint small muted" style="margin-top:6px">${sl.length} horarios libres para ${h(s.nombre.toLowerCase())} (${dur} min, cada 15 min).</p>` : `<p class="error">No hay horarios libres ese día${emp ? ' con ' + h(Q.emp(emp).nombre.split(' ')[0]) : ''}. Prueba otra fecha${emp ? ' u otra profesional' : ''}.</p>`;
}
function nuevaCita(pre) {
  openSheet({ title: 'Nueva cita', form: 'cita', body: citaFormHTML(null), foot: `<button type="button" class="btn" data-act="sheet-close">Cancelar</button><button type="submit" class="btn btn-primary">${ic('check')}Agendar cita</button>` });
  const form = $('.sheet-form');
  if (pre && pre.clienteId) { form.elements['nc-cli'].value = pre.clienteId; }
  ncSlots(form);
}
function guardarCita(form) {
  clearErrs(form);
  let ok = true;
  let cid = val(form, 'nc-cli');
  if (!cid) ok = err(form, 'nc-cli', 'Elige un cliente o crea uno nuevo.');
  if (cid === '__nuevo') {
    if (!val(form, 'nc-nombre')) ok = err(form, 'nc-nombre', 'Escribe el nombre.');
    if (!telOk(val(form, 'nc-tel'))) ok = err(form, 'nc-tel', 'Debe tener 9 dígitos y empezar con 9.');
  }
  if (!val(form, 'nc-serv')) ok = err(form, 'nc-serv', 'Elige el servicio.');
  const hv = val(form, 'nc-hora');
  if (val(form, 'nc-serv') && !hv) ok = err(form, 'nc-fecha', 'Elige una fecha con horarios libres.');
  if (!ok) { focusFirstErr(form); return; }
  if (cid === '__nuevo') {
    const tel = val(form, 'nc-tel').replace(/\D/g, '');
    const ex = S.clientes.find(c => c.telefono === tel);
    if (ex) cid = ex.id; else { cid = U.uid('k'); S.clientes.push({ id: cid, nombre: val(form, 'nc-nombre'), telefono: tel, email: '', cumple: '', alta: U.today(), preferencias: '', avisos: true, promos: false, promosFecha: '', origen: 'Salón' }); }
  }
  const [sid, oid] = val(form, 'nc-serv').split('|');
  const [hora, empId] = hv.split('|');
  const o = Q.opt(sid, oid);
  const ct = { id: U.uid('a'), clienteId: cid, servId: sid, opId: oid, empId, fecha: val(form, 'nc-fecha'), hora, dur: o.duracion, estado: 'Confirmada', origen: 'Salón', nota: val(form, 'nc-nota') };
  S.citas.push(ct);
  const c = Q.cli(cid);
  const sent = enviar(cid, 'Confirmación', msgCita('confirmada', c, ct));
  closeSheet(true);
  ui.agenda.fecha = ct.fecha;
  commit(sent ? 'Cita agendada y confirmación enviada' : 'Cita agendada');
}

/* ================= CLIENTES ================= */
function clientesBase() {
  const T = U.today();
  return S.clientes.map(c => ({ c, r: Q.resumenCliente(c.id), v90: Q.ventasCliente(c.id).filter(v => v.fecha >= U.addDays(T, -90)).length }));
}
function filtroCli(filtro, { c, r, v90 }) {
  const T = U.today();
  if (filtro === 'frecuentes') return v90 >= 3;
  if (filtro === 'inactivos') return r.ultima && U.diffDays(r.ultima, T) >= 60;
  if (filtro === 'promos') return c.promos;
  if (filtro === 'cumple') return c.cumple && c.cumple.slice(0, 2) === T.slice(5, 7);
  return true;
}
function clientesFiltrados() {
  const f = ui.clientes, q = f.q.toLowerCase().replace(/\s/g, '');
  return clientesBase().filter(x => (!q || x.c.nombre.toLowerCase().replace(/\s/g, '').includes(q) || x.c.telefono.includes(q)) && filtroCli(f.filtro, x))
    .sort((a, b) => (b.r.ultima || '').localeCompare(a.r.ultima || ''));
}
function proximaCitaDe() {
  const T = U.today(), m = {};
  S.citas.filter(x => x.fecha >= T && x.estado !== 'Cancelada' && x.estado !== 'Completada').sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora)).forEach(x => { m[x.clienteId] = m[x.clienteId] || x; });
  return m;
}
function clientesResultados() {
  const rows = clientesFiltrados(), prox = proximaCitaDe();
  if (!rows.length) return `<div class="table-wrap"><div class="empty"><b>No hay clientes que coincidan</b>Revisa la búsqueda o cambia el filtro.</div></div>`;
  return `<div class="table-wrap"><table class="data stack-sm"><thead><tr><th>Cliente</th><th class="r">Visitas</th><th class="r">Total gastado</th><th>Última visita</th><th>Próxima cita</th><th>Promociones</th><th><span class="sr">WhatsApp</span></th></tr></thead><tbody>
  ${rows.map(({ c, r, v90 }) => { const px = prox[c.id]; return `<tr class="link" data-act="go" data-go="cliente-${c.id}" tabindex="0">${td('Cliente', `<span class="row" style="gap:10px;flex-wrap:nowrap">${avatar(c.nombre)}<span style="min-width:0"><span class="strong">${h(c.nombre)}${v90 >= 3 ? ' <span class="tag">Frecuente</span>' : ''}</span><span class="sub">${telVisible(c.telefono)}</span></span></span>`, 'main-cell')}${td('Visitas', r.visitas, 'r num m-lab')}${td('Total gastado', U.money(r.total), 'r num m-end')}${td('Última visita', r.ultima ? `${U.fshort(r.ultima)} <span class="muted">· ${hace(r.ultima)}</span>` : '<span class="muted">Aún no viene</span>', 'm-lab')}${td('Próxima cita', px ? `<span class="num">${U.fshort(px.fecha)} · ${px.hora}</span>` : '<span class="muted">—</span>', px ? 'm-lab' : 'm-hide')}${td('Promociones', c.promos ? '<span class="pill ok">Acepta promos</span>' : '<span class="pill">Sin promos</span>')}${td('WhatsApp', waBtn(c.telefono, `Hola ${nombre1(c)}, te saludamos de Mi Salón.`, { cid: c.id, iconOnly: true, label: 'Escribir a ' + nombre1(c) + ' por WhatsApp' }), 'r m-act')}</tr>`; }).join('')}
  </tbody></table><div class="table-foot"><span>${rows.length} de ${S.clientes.length} clientes</span></div></div>`;
}
function vClientes() {
  const f = ui.clientes, base = clientesBase();
  const chips = [['todos', 'Todos'], ['frecuentes', 'Frecuentes'], ['inactivos', 'Sin venir 60+ días'], ['promos', 'Aceptan promociones'], ['cumple', 'Cumplen este mes']].map(([v, l]) => [v, `${l} <span class="chip-n num">${base.filter(x => filtroCli(v, x)).length}</span>`]);
  return `<div class="page-head"><div><h1>Clientes</h1><p>${S.clientes.length} registrados · ${S.clientes.filter(c => c.promos).length} aceptan promociones por WhatsApp</p></div>
  <div class="actions"><button type="button" class="btn btn-primary" data-act="cli-nuevo">${ic('plus')}Nuevo cliente</button></div></div>
  <div class="toolbar"><div class="search grow">${ic('search')}<label class="sr" for="cli-q">Buscar por nombre o teléfono</label><input class="input" id="cli-q" type="search" placeholder="Buscar por nombre o teléfono" value="${h(f.q)}" data-in="cli-q" autocomplete="off"></div>
  <div class="chips" role="group" aria-label="Filtrar clientes">${chips.map(([v, l]) => `<button type="button" class="chip" aria-pressed="${f.filtro === v}" data-act="cli-filtro" data-v="${v}">${l}</button>`).join('')}</div></div>
  <div id="cli-results">${clientesResultados()}</div>`;
}
function vCliente(id) {
  const c = Q.cli(id);
  if (!c) return `<a class="back" href="#clientes">${ic('left', 'ico-sm')}Clientes</a><div class="panel empty"><b>No encontramos a este cliente</b>Puede que se haya borrado.</div>`;
  const r = Q.resumenCliente(id);
  const vs = Q.ventasCliente(id).sort((a, b) => (b.fecha + b.hora).localeCompare(a.fecha + a.hora));
  const T = U.today();
  const prox = S.citas.filter(x => x.clienteId === id && x.fecha >= T && x.estado !== 'Cancelada' && x.estado !== 'Completada').sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
  const [cm, cd] = (c.cumple || '').split('-');
  const saludo = llenar(SALON.plantilla('saludo'), { nombre: nombre1(c) });
  // Lo que suele pedir y con quién: sale de su historial de ventas
  const cuenta = (arr) => Object.entries(arr.reduce((m, k) => (k && (m[k] = (m[k] || 0) + 1), m), {})).sort((x, y) => y[1] - x[1]);
  const favServ = cuenta(vs.flatMap(v => v.items.map(i => i.servId))).slice(0, 3).map(([sid, n]) => Q.serv(sid) ? `<span class="tag">${h(Q.serv(sid).nombre)} <span class="muted num">×${n}</span></span>` : '').join('');
  const favEmp = cuenta(vs.flatMap(v => v.items.map(i => i.empId)))[0];
  const v90 = vs.filter(v => v.fecha >= U.addDays(T, -90)).length;
  const tags = [v90 >= 3 ? '<span class="pill brand plain">Frecuente</span>' : '', r.ultima && U.diffDays(r.ultima, T) >= 60 ? '<span class="pill warn plain">Sin venir 60+ días</span>' : '', c.promos ? '<span class="pill ok plain">Acepta promos</span>' : '', c.cumple && diasHasta(c.cumple) <= 15 ? `<span class="pill plain">${ic('cake', 'ico-sm')}Cumple ${diasHasta(c.cumple) === 0 ? 'hoy' : 'el ' + cumpleTxt(c.cumple)}</span>` : ''].join('');
  return `<a class="back" href="#clientes">${ic('left', 'ico-sm')}Clientes</a>
  <div class="page-head cli-head"><div class="row" style="gap:14px;flex-wrap:nowrap">${avatar(c.nombre, 'style="width:56px;height:56px;font-size:1.05rem"')}<div style="min-width:0"><h1>${h(c.nombre)}</h1><p>${telVisible(c.telefono)} · cliente desde el ${U.fyear(c.alta)}</p>${tags ? `<div class="cli-tags">${tags}</div>` : ''}</div></div>
  <div class="actions">${waBtn(c.telefono, saludo, { cid: id, big: true, label: 'WhatsApp' })}<button type="button" class="btn" data-act="cita-nueva" data-cli="${id}">${ic('calendar')}Agendar</button><button type="button" class="btn btn-primary" data-act="venta-cliente" data-id="${id}">${ic('plus')}Venta</button>${puedeClaveTemporal() ? `<button type="button" class="btn" data-act="cli-clave" data-id="${id}">${ic('lock', 'ico-sm')}Contraseña temporal</button>` : ''}</div></div>
  <section class="kpis k4" aria-label="Resumen del cliente">
    <div class="kpi"><div class="kpi-label">Total gastado</div><div class="kpi-value" data-count>${U.money0(r.total)}</div><div class="kpi-sub">Ticket promedio ${U.money0(r.ticket)}</div></div>
    <div class="kpi"><div class="kpi-label">Visitas</div><div class="kpi-value" data-count>${r.visitas}</div><div class="kpi-sub">${pl(v90, 'visita', 'visitas')} en los últimos 90 días</div></div>
    <div class="kpi"><div class="kpi-label">Última visita</div><div class="kpi-value kv-sm">${r.ultima ? U.fdate(r.ultima) : 'Aún no viene'}</div><div class="kpi-sub">${r.ultima ? U.cap(hace(r.ultima)) : 'Sin ventas registradas'}</div></div>
    <div class="kpi"><div class="kpi-label">Próxima cita</div><div class="kpi-value kv-sm">${prox[0] ? U.fdate(prox[0].fecha) + ', ' + prox[0].hora : 'Sin cita'}</div><div class="kpi-sub">${prox[0] ? h(Q.itemName(prox[0])) : 'Puedes invitarle por WhatsApp'}</div></div>
  </section>
  <div class="cols cols-2 section">
    <div class="stack">
      <section class="panel" aria-labelledby="t-cprox"><div class="panel-head"><h2 id="t-cprox">Próximas citas</h2><button type="button" class="btn btn-sm" data-act="cita-nueva" data-cli="${id}">${ic('plus', 'ico-sm')}Agendar</button></div>${prox.length ? `<ul class="list">${prox.map(ct => `<li><span class="date-box"><b class="num">${U.parse(ct.fecha).getDate()}</b><span>${U.MESES_L[U.parse(ct.fecha).getMonth()].slice(0, 3)}</span></span><span class="t"><b>${U.cap(U.DIAS[U.dow(ct.fecha)])} · ${ct.hora}</b><span>${h(Q.itemName(ct))} · ${h(Q.emp(ct.empId).nombre)}</span></span>${pillCita(ct.estado)}<button type="button" class="btn btn-sm" data-act="cita-ver" data-id="${ct.id}">Ver</button></li>`).join('')}</ul>` : `<div class="empty"><b>Sin citas próximas</b>Agéndale una o invítale por WhatsApp.</div>`}</section>
      <section class="table-wrap" aria-labelledby="t-hist"><div class="panel-head" style="padding:16px 16px 0"><h2 id="t-hist">Historial de servicios</h2><p>${pl(vs.length, 'venta', 'ventas')}</p></div>
      ${vs.length ? `<table class="data stack-sm"><thead><tr><th>Fecha</th><th>Servicios</th><th>Atendió</th><th>Pago</th><th class="r">Total</th></tr></thead><tbody>${vs.slice(0, 25).map(v => `<tr class="link" data-act="venta-ver" data-id="${v.id}" tabindex="0">${td('Fecha', `<span class="strong">${U.fyear(v.fecha)}</span>`, 'main-cell')}${td('Servicios', h(v.items.map(Q.itemName).join(', ')), 'm-full')}${td('Atendió', h([...new Set(v.items.map(i => Q.emp(i.empId)?.nombre.split(' ')[0]))].join(', ')))}${td('Pago', h(v.metodo) + (v.estado === 'Pendiente' ? ' ' + pillVenta(v.estado) : ''))}${td('Total', U.money(Q.ventaTotal(v)), 'r num m-end')}</tr>`).join('')}</tbody></table>` : `<div class="empty"><b>Sin ventas todavía</b>Su primera venta aparecerá aquí.</div>`}</section>
    </div>
    <div class="stack">
      <section class="panel" aria-labelledby="t-datos"><div class="panel-head"><h2 id="t-datos">Ficha del cliente</h2><button type="button" class="btn btn-sm btn-ghost" data-act="cli-editar" data-id="${id}">${ic('edit', 'ico-sm')}Editar</button></div>
        <dl class="kv"><dt>Celular</dt><dd>${telVisible(c.telefono)}</dd><dt>Correo</dt><dd style="overflow-wrap:anywhere">${h(c.email || '—')}</dd><dt>Cumpleaños</dt><dd>${c.cumple ? +cd + ' de ' + U.MESES_L[+cm - 1] : '—'}</dd>${favEmp && Q.emp(favEmp[0]) ? `<dt>Suele atenderle</dt><dd>${h(Q.emp(favEmp[0]).nombre)}</dd>` : ''}</dl>
        ${favServ ? `<div class="fav"><span class="label">Suele pedir</span><div class="cli-tags">${favServ}</div></div>` : ''}
        <form data-form="cli-pref" data-id="${id}" class="pref-form"><div class="field"><label for="cp-pref">Preferencias y notas</label><textarea class="textarea" id="cp-pref" name="cp-pref" rows="3" placeholder="Por ejemplo: alergias, profesional preferida, horario">${h(c.preferencias)}</textarea></div><div><button type="submit" class="btn btn-sm">Guardar preferencias</button></div></form></section>
      <section class="panel" aria-labelledby="t-com"><div class="panel-head"><h2 id="t-com">WhatsApp</h2></div>
        <div class="stack">
          <div class="wa-quick">${[['Recordarle que vuelva', `Hola ${nombre1(c)}, ¡te extrañamos en Mi Salón! ¿Te agendamos una cita esta semana?`, 'Chat'], ['Enviar su próxima cita', prox[0] ? `Hola ${nombre1(c)}, te recordamos tu cita de ${Q.itemName(prox[0])} el ${U.flong(prox[0].fecha)} a las ${prox[0].hora}. ¡Te esperamos!` : '', 'Recordatorio'], ['Agradecer la visita', `Gracias por visitarnos, ${nombre1(c)}. Fue un gusto atenderte en Mi Salón.`, 'Chat']].filter(x => x[1]).map(([l, t, tipo]) => `<a class="wa-row" href="${U.wa(c.telefono, t)}" target="_blank" rel="noopener" data-wa="${id}" data-tipo="${tipo}" data-texto="${h(t)}">${ic('wa')}<span><b>${l}</b><span>${h(t)}</span></span>${ic('right', 'ico-sm')}</a>`).join('')}</div>
          <label class="switch"><input type="checkbox" ${c.avisos ? 'checked' : ''} data-ch="cli-avisos" data-id="${id}"><span class="track"></span><span>Confirmaciones y recordatorios de citas</span></label>
          <label class="switch"><input type="checkbox" ${c.promos ? 'checked' : ''} data-ch="cli-promos" data-id="${id}"><span class="track"></span><span>Promociones y descuentos</span></label>
          <p class="small muted">${c.promos ? `Autorizó recibir promociones el ${U.fyear(c.promosFecha || c.alta)}.` : c.promosFecha ? `No recibe promociones desde el ${U.fyear(c.promosFecha)}.` : 'No ha autorizado promociones.'} Registra aquí solo lo que el cliente pidió.</p>
        </div>
        ${(() => { const ms = S.mensajes.filter(m => m.clienteId === id).slice(0, 12); return `<h3 class="small" style="margin:16px 0 8px;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)">Historial de mensajes</h3>${ms.length ? `<ul class="msg-hist">${ms.map(m => `<li><span class="bubble">${h(m.texto)}</span><span class="small muted">${U.fdate(m.fecha)} ${m.hora} · ${h(m.tipo)} · ${h(m.estado)}</span></li>`).join('')}</ul>` : '<p class="small muted">Aún no hay mensajes con este cliente.</p>'}`; })()}
        </section>
    </div>
  </div>`;
}
function clienteForm(c) {
  const v = k => h(c ? c[k] : '');
  const cum = c && c.cumple ? '2000-' + c.cumple : '';
  return `<div class="stack">
    <div class="field"><label for="cf-nombre">Nombre completo</label><input class="input" id="cf-nombre" name="cf-nombre" value="${v('nombre')}" autocomplete="off"></div>
    <div class="grid-2"><div class="field"><label for="cf-tel">Teléfono</label><input class="input num" id="cf-tel" name="cf-tel" type="tel" inputmode="numeric" value="${v('telefono')}" placeholder="9 dígitos"></div>
    <div class="field"><label for="cf-cumple">Cumpleaños</label><input class="input" id="cf-cumple" name="cf-cumple" type="date" value="${cum}"><span class="hint">Solo usamos el día y el mes.</span></div></div>
    <div class="field"><label for="cf-email">Correo</label><input class="input" id="cf-email" name="cf-email" type="email" value="${v('email')}" placeholder="Opcional"></div>
    ${c ? '' : `<div class="field"><label for="cf-pref">Preferencias</label><textarea class="textarea" id="cf-pref" name="cf-pref" rows="2" placeholder="Opcional"></textarea></div>
    <label class="check"><input type="checkbox" name="cf-promos"><span>Acepta recibir promociones por WhatsApp<small>Márcalo solo si el cliente lo autoriza expresamente. Puede retirarlo cuando quiera.</small></span></label>`}
  </div>`;
}
function guardarCliente(form, id) {
  clearErrs(form);
  let ok = true;
  const nombre = val(form, 'cf-nombre'), tel = val(form, 'cf-tel').replace(/\D/g, ''), email = val(form, 'cf-email');
  if (!nombre) ok = err(form, 'cf-nombre', 'Escribe el nombre.');
  if (!telOk(tel)) ok = err(form, 'cf-tel', 'Debe tener 9 dígitos y empezar con 9.');
  else if (S.clientes.some(c => c.telefono === tel && c.id !== id)) ok = err(form, 'cf-tel', 'Ya hay un cliente con este teléfono.');
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) ok = err(form, 'cf-email', 'Revisa el correo, falta el @ o el dominio.');
  if (!ok) { focusFirstErr(form); return; }
  const cum = val(form, 'cf-cumple');
  if (id) { const c = Q.cli(id); Object.assign(c, { nombre, telefono: tel, email, cumple: cum ? cum.slice(5) : '' }); closeSheet(true); commit('Datos actualizados'); return; }
  const nid = U.uid('k');
  const promos = form.elements['cf-promos'].checked;
  S.clientes.push({ id: nid, nombre, telefono: tel, email, cumple: cum ? cum.slice(5) : '', alta: U.today(), preferencias: val(form, 'cf-pref'), avisos: true, promos, promosFecha: promos ? U.today() : '', origen: 'Salón' });
  closeSheet(true); save(); go('cliente-' + nid); toast('Cliente registrado');
}

/* ================= SERVICIOS ================= */
function vServicios() {
  const [a, b] = rango('mes'); const st = stats(a, b);
  return `<div class="page-head"><div><h1>Servicios y precios</h1><p>${S.servicios.length} servicios en ${S.categorias.length} categorías. Lo que cambies aquí se ve en ventas, agenda y en el portal del cliente.</p></div>
  <div class="actions"><button type="button" class="btn" data-act="cat-nueva">${ic('plus')}Nueva categoría</button><button type="button" class="btn btn-primary" data-act="serv-editar">${ic('plus')}Nuevo servicio</button></div></div>
  <div class="chip-scroll" style="margin-bottom:16px">${S.categorias.map(c => `<a class="chip" href="#cat-${c.id}" data-act="scroll-to" data-to="cat-${c.id}">${h(c.nombre)} <span class="muted">${S.servicios.filter(s => s.catId === c.id).length}</span></a>`).join('')}</div>
  <div class="stack">${S.categorias.map(cat => { const ss = S.servicios.filter(s => s.catId === cat.id); return `<section class="panel" aria-labelledby="cat-${cat.id}" id="sec-cat-${cat.id}"><div class="panel-head"><h2 id="cat-${cat.id}">${h(cat.nombre)}</h2><p>${pl(ss.length, 'servicio', 'servicios')}</p></div>
    ${ss.length ? `<div class="svc-grid">${ss.map(s => { const gal = galeriaDe(s); return `<article class="svc-card"><button type="button" class="svc-media" data-act="serv-editar" data-id="${s.id}" aria-label="Editar ${h(s.nombre)} y sus fotos">${servImg(s)}<span class="svc-badge">${gal.length ? ic('camera', 'ico-sm') + pl(gal.length, 'foto', 'fotos') : ic('sparkle', 'ico-sm') + 'Ilustración'}</span></button>
      ${gal.length > 1 ? `<div class="svc-thumbs" aria-hidden="true">${gal.slice(1, 6).map(u => `<img src="${h(u)}" alt="" loading="lazy">`).join('')}</div>` : ''}
      <div class="svc-body"><div class="spread"><h3>${h(s.nombre)}</h3>${st.porServ[s.id] ? `<span class="pill brand plain">${st.porServ[s.id]} este mes</span>` : ''}</div><p>${h(s.descripcion)}</p>
      <ul class="opt-mini">${s.opciones.map(o => `<li><span>${h(o.nombre)}<small>${o.duracion} min</small></span><b class="num">${U.money0(o.precio)}</b></li>`).join('')}</ul>
      <button type="button" class="btn btn-sm" data-act="serv-editar" data-id="${s.id}">${ic('edit', 'ico-sm')}Editar precios y fotos</button></div></article>`; }).join('')}</div>` : `<div class="empty"><b>Esta categoría no tiene servicios</b><button type="button" class="btn btn-sm" data-act="serv-editar" data-cat="${cat.id}" style="margin-top:8px">Agregar servicio</button></div>`}</section>`; }).join('')}</div>`;
}
function optRow(o, i) {
  return `<div class="grid-3 opt-row" data-i="${i}" style="grid-template-columns:minmax(0,1.6fr) 90px 90px 40px;align-items:end;margin-bottom:10px">
    <div class="field"><label for="so-n-${i}">Opción</label><input class="input" id="so-n-${i}" name="so-n-${i}" value="${h(o.nombre)}" placeholder="Ej. Cabello largo"></div>
    <div class="field"><label for="so-p-${i}">Precio</label><input class="input num" id="so-p-${i}" name="so-p-${i}" type="number" min="0" step="1" value="${o.precio || ''}"></div>
    <div class="field"><label for="so-d-${i}">Minutos</label><input class="input num" id="so-d-${i}" name="so-d-${i}" type="number" min="5" step="5" value="${o.duracion || ''}"></div>
    <button type="button" class="btn btn-ghost btn-icon" data-act="so-del" aria-label="Quitar opción">${ic('trash')}</button></div>`;
}
function editarServicio(id, catId) {
  const s = id ? Q.serv(id) : { nombre: '', descripcion: '', catId: catId || S.categorias[0].id, opciones: [{ nombre: '', precio: '', duracion: 30 }] };
  ui.svGal = galeriaDe(s).slice(0, GAL_MAX); ui.svGalCambio = false;
  openSheet({
    title: id ? 'Editar servicio' : 'Nuevo servicio', form: 'serv', body: `<input type="hidden" name="sid" value="${id || ''}"><div class="stack">
    <div class="gal-field"><div class="spread"><span class="label">Fotos del servicio</span><span class="small muted num" id="sv-gal-n">${ui.svGal.length}/${GAL_MAX}</span></div>
      <span class="hint">Fotos reales de tu trabajo. La primera es la portada que ven tus clientes en el portal; las demás se muestran en su galería. Se comprimen solas al subirlas. Sin fotos se muestra la ilustración.</span>
      <div id="sv-gal">${galeriaHTML()}</div></div>
    <div class="field"><label for="sv-nombre">Nombre</label><input class="input" id="sv-nombre" name="sv-nombre" value="${h(s.nombre)}"></div>
    <div class="field"><label for="sv-cat">Categoría</label>${selectHTML('sv-cat', S.categorias.map(c => ({ v: c.id, l: c.nombre })), s.catId)}</div>
    <div class="field"><label for="sv-desc">Descripción</label><textarea class="textarea" id="sv-desc" name="sv-desc" rows="2">${h(s.descripcion)}</textarea><span class="hint">Se muestra a tus clientes en el portal.</span></div>
    <label class="switch" style="align-items:flex-start"><input type="checkbox" name="sv-eval" ${evaluable(s) ? 'checked' : ''}><span class="track"></span><span><b style="font-weight:600">Pedir evaluación del cabello al reservar</b><span class="small muted" style="display:block">El cliente indica largo, tipo de cabello y si tiene color o tratamientos previos; la duración se ajusta sola (hasta +60 min) y puede subir fotos de referencia.</span></span></label>
    <div><span class="label">Opciones, precios y duración</span><div id="so-list" style="margin-top:8px">${s.opciones.map(optRow).join('')}</div><button type="button" class="btn btn-sm" data-act="so-add">${ic('plus', 'ico-sm')}Agregar opción</button></div></div>`,
    foot: `${id ? `<button type="button" class="btn btn-ghost btn-danger-text" data-act="serv-borrar" data-id="${id}">${ic('trash', 'ico-sm')}Eliminar</button>` : ''}<button type="button" class="btn" data-act="sheet-close">Cancelar</button><button type="submit" class="btn btn-primary">${ic('check')}Guardar</button>`,
  });
}
// Galería del servicio: servicio.galeria (portada primero) y servicio.foto = galeria[0] para el código anterior
const GAL_MAX = 6;
const galeriaDe = s => { const g = (Array.isArray(s.galeria) ? s.galeria : []).filter(x => typeof x === 'string' && x); return g.length ? g : s.foto ? [s.foto] : []; };
function galeriaHTML() {
  const g = ui.svGal, n = g.length;
  return `<div class="gal-grid">${g.map((u, i) => `<figure class="gal-item ${i ? '' : 'is-cover'}"><img src="${h(u)}" alt="Foto ${i + 1}${i ? '' : ', portada'}">${i ? '' : '<span class="gal-cover">Portada</span>'}<figcaption class="gal-ctl">
    <button type="button" class="btn btn-sm btn-icon" data-act="sv-gal-mover" data-i="${i}" data-v="-1" aria-label="Mover la foto ${i + 1} a la izquierda" ${i ? '' : 'disabled'}>${ic('left', 'ico-sm')}</button>
    ${i ? `<button type="button" class="btn btn-sm btn-icon" data-act="sv-gal-portada" data-i="${i}" aria-label="Usar la foto ${i + 1} como portada" title="Usar como portada">${ic('star', 'ico-sm')}</button>` : ''}
    <button type="button" class="btn btn-sm btn-icon" data-act="sv-gal-mover" data-i="${i}" data-v="1" aria-label="Mover la foto ${i + 1} a la derecha" ${i < n - 1 ? '' : 'disabled'}>${ic('right', 'ico-sm')}</button>
    <button type="button" class="btn btn-sm btn-icon gal-del" data-act="sv-gal-quitar" data-i="${i}" aria-label="Quitar la foto ${i + 1}" title="Quitar">${ic('trash', 'ico-sm')}</button></figcaption></figure>`).join('')}
  ${n < GAL_MAX ? `<label class="gal-add">${ic('plus')}<b>${n ? 'Agregar más' : 'Subir fotos'}</b><small>Puedes elegir varias · quedan ${GAL_MAX - n}</small><input type="file" accept="image/*" multiple data-ch="sv-galeria" class="sr"></label>` : ''}</div>`;
}
function pintarGaleria(focusSel) {
  const box = $('#sv-gal'); if (!box) return;
  box.innerHTML = galeriaHTML(); const n = $('#sv-gal-n'); if (n) n.textContent = ui.svGal.length + '/' + GAL_MAX;
  const f = (focusSel && $(focusSel, box)) || $('button:not([disabled]), input', box); f && f.focus({ preventScroll: true });
}
// o.max: lado mayor en px · o.kb: peso máximo aproximado (baja calidad y luego tamaño hasta caber)
function leerFoto(file, o = {}) {
  const max = o.max || 720, lim = o.kb ? o.kb * 1366 + 30 : Infinity;
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onerror = () => rej(new Error('No se pudo leer la foto'));
    fr.onload = () => { const img = new Image(); img.onerror = () => rej(new Error('Ese archivo no es una imagen')); img.onload = () => {
      const c = document.createElement('canvas'); let k = Math.min(1, max / Math.max(img.width, img.height)), q = 0.8, url;
      do {
        c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
        const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
        url = c.toDataURL('image/jpeg', q);
        if (q > 0.61) q -= 0.1; else k *= 0.85;
      } while (url.length > lim && c.width > 240);
      res(url); }; img.src = fr.result; };
    fr.readAsDataURL(file);
  });
}
function guardarServicio(form) {
  clearErrs(form);
  let ok = true;
  const nombre = val(form, 'sv-nombre');
  if (!nombre) ok = err(form, 'sv-nombre', 'Escribe el nombre del servicio.');
  const rows = $$('.opt-row', form).map(r => { const i = r.dataset.i; return { i, nombre: val(form, 'so-n-' + i), precio: +val(form, 'so-p-' + i), duracion: +val(form, 'so-d-' + i) }; });
  if (!rows.length) { ok = false; form.querySelector('#so-list').insertAdjacentHTML('afterend', '<p class="error">Agrega al menos una opción.</p>'); }
  rows.forEach(r => { if (!r.nombre) ok = err(form, 'so-n-' + r.i, 'Nombre de la opción.'); if (!(r.precio > 0)) ok = err(form, 'so-p-' + r.i, 'Mayor a 0.'); if (!(r.duracion >= 5)) ok = err(form, 'so-d-' + r.i, 'Mínimo 5.'); });
  if (!ok) { focusFirstErr(form); return; }
  const sid = val(form, 'sid');
  const data = { nombre, catId: val(form, 'sv-cat'), descripcion: val(form, 'sv-desc'), evaluar: !!form.elements['sv-eval'].checked };
  if (ui.svGalCambio) { data.galeria = ui.svGal.slice(0, GAL_MAX); data.foto = data.galeria[0] || ''; }
  if (sid) {
    const s = Q.serv(sid); Object.assign(s, data);
    s.opciones = rows.map((r, k) => { const prev = s.opciones[k]; return { id: prev ? prev.id : U.uid('o'), nombre: r.nombre, precio: r.precio, duracion: r.duracion, usa: prev ? prev.usa : [] }; });
  } else {
    S.servicios.push({ id: U.uid('s'), ...data, opciones: rows.map(r => ({ id: U.uid('o'), nombre: r.nombre, precio: r.precio, duracion: r.duracion, usa: [] })) });
  }
  closeSheet(true); const ok2 = save(); render(); toast(ok2 ? (sid ? 'Servicio actualizado' : 'Servicio creado') : 'Guardado, pero las fotos no caben en este navegador: usa menos fotos');
}

/* ================= INVENTARIO ================= */
const provNombres = () => [...new Set(S.productos.map(p => p.proveedor).filter(Boolean))].sort();
function pedidoTexto(p) { return `Hola${p.proveedor ? ' ' + p.proveedor : ''}, somos el Mi Salón. Queremos pedir ${p.nombre}. Nos quedan ${qty(p.stock, p.unidad)}. ¿Nos confirma precio y fecha de entrega?`; }
function vInventario() {
  const bajos = Q.stockBajo();
  const valor = U.sum(S.productos, p => p.stock * p.costo);
  const T = U.today(); const mesIni = T.slice(0, 8) + '01';
  const movMes = S.movimientos.filter(m => m.fecha >= mesIni).length;
  const tab = ['movimientos', 'proveedores', 'conteos'].includes(ui.inv.tab) ? ui.inv.tab : 'productos';
  const conteo = typeof INV !== 'undefined' ? INV.activo() : null;
  let content = '';
  if (tab === 'conteos') content = typeof INV !== 'undefined' ? INV.vista() : '';
  else if (tab === 'proveedores') {
    const desde = U.addDays(T, -90);
    const provs = provNombres().map(n => {
      const prods = S.productos.filter(p => p.proveedor === n), tel = (prods.find(p => p.provTel) || {}).provTel || '';
      const compras = S.movimientos.filter(m => m.tipo === 'Entrada' && (m.proveedor === n || (!m.proveedor && prods.some(p => p.id === m.prodId) && /^Compra/.test(m.motivo || ''))));
      const gasto = U.sum(compras.filter(m => m.fecha >= desde), m => +m.costo || 0) + U.sum(S.gastos.filter(g => !g.movId && g.fecha >= desde && (g.proveedor === n || (!g.proveedor && g.categoria === 'Productos' && prods.some(p => (g.concepto || '').includes(p.nombre))))), g => +g.monto || 0);
      const ult = compras.map(m => m.fecha).sort().pop() || '';
      return { n, tel, prods, compras: compras.filter(m => m.fecha >= desde).length, gasto, ult, bajos: prods.filter(p => p.stock < p.minimo) };
    });
    content = provs.length ? `<div class="table-wrap"><table class="data stack-sm"><thead><tr><th>Proveedor</th><th>Productos</th><th class="r">Compras (90 días)</th><th class="r">Gastado (90 días)</th><th>Última compra</th><th class="r"><span class="sr">Pedir</span></th></tr></thead><tbody>
    ${provs.map(x => `<tr>${td('Proveedor', `<span class="strong">${h(x.n)}</span><span class="sub">${x.tel ? U.phone(x.tel) : 'Sin celular'}</span>`, 'main-cell')}${td('Productos', `${h(x.prods.map(p => p.nombre).join(', '))}${x.bajos.length ? ` <span class="pill bad">${x.bajos.length} por reponer</span>` : ''}`, 'm-full')}${td('Compras', x.compras, 'r num m-lab')}${td('Gastado', U.money0(x.gasto), 'r num m-lab')}${td('Última compra', x.ult ? U.fshort(x.ult) : '<span class="muted">—</span>', 'm-lab')}${td('Pedir', x.tel ? waBtn(x.tel, x.bajos.length ? pedidoTexto(x.bajos[0]) : `Hola ${x.n}, somos el Mi Salón.`, { label: 'Pedir', iconOnly: false }) : '', 'r m-act')}</tr>`).join('')}
    </tbody></table></div><p class="small muted" style="margin-top:12px">Los proveedores salen de tus productos. Cada compra registrada suma aquí y, si la marcas como gasto, en Finanzas.</p>` : `<div class="panel empty"><b>Aún no tienes proveedores</b>Agrega el proveedor al editar un producto o al registrar una compra.</div>`;
  } else if (tab === 'productos') {
    content = `<div class="table-wrap"><table class="data stack-sm inv-product-table"><thead><tr><th>Producto</th><th>Existencias</th><th class="r">Mínimo</th><th class="r">Costo unitario</th><th>Estado</th><th class="r"><span class="sr">Acciones</span></th></tr></thead><tbody>
    ${S.productos.map(p => { const low = p.stock < p.minimo; const w = Math.min(100, p.stock / (p.minimo * 2) * 100); return `<tr class="link" data-act="prod-editar" data-id="${p.id}" tabindex="0">${td('Producto', `<span class="strong">${h(p.nombre)}</span><span class="sub">${p.proveedor ? 'Proveedor: ' + h(p.proveedor) : '<span class="muted">Sin proveedor: toca para agregarlo</span>'}${p.codigo ? ` · <span class="num">${h(p.codigo)}</span>` : ''}</span>`, 'main-cell')}${td('Existencias', `<span class="stock-bar" aria-hidden="true"><i class="${low ? 'low' : ''}" style="--w:${w}%"></i></span><span class="num strong">${qty(p.stock, p.unidad)}</span>`)}${td('Mínimo', qty(p.minimo, p.unidad), 'r num m-lab')}${td('Costo unitario', U.money(p.costo), 'r num m-hide')}${td('Estado', low ? '<span class="pill bad">Reponer</span>' : '<span class="pill ok">Suficiente</span>', 'm-end')}${td('Acciones', low && p.provTel ? waBtn(p.provTel, pedidoTexto(p), { label: 'Pedir' }) : `<button type="button" class="btn btn-sm btn-ghost" data-act="prod-editar" data-id="${p.id}">${ic('edit', 'ico-sm')}Editar</button>`, 'r m-act')}</tr>`; }).join('')}
    </tbody></table></div>
    <p class="small muted with-ic" style="margin-top:12px">${ic('sparkle', 'ico-sm')}<span>Toca un producto para editar su nombre, su proveedor o el celular del proveedor. Al vender tinte, mechas, balayage, keratina, depilación de piernas o servicios de podología, los insumos se descuentan solos.</span></p>`;
  } else {
    const ms = [...S.movimientos].sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 60);
    content = `<div class="table-wrap"><table class="data stack-sm"><thead><tr><th>Producto</th><th>Tipo</th><th class="r">Cantidad</th><th>Motivo</th><th class="r"><span class="sr">Eliminar</span></th></tr></thead><tbody>
    ${ms.map(m => { const p = Q.prod(m.prodId); return `<tr>${td('Producto', `<span class="strong">${h(p?.nombre || '')}</span><span class="sub">${U.fdate(m.fecha)}</span>`, 'main-cell')}${td('Tipo', m.tipo === 'Entrada' ? '<span class="pill ok">Entrada</span>' : '<span class="pill">Salida</span>')}${td('Cantidad', (m.tipo === 'Entrada' ? '+' : '−') + qty(m.cantidad, p?.unidad || ''), 'r num m-end')}${td('Motivo', h(m.motivo), 'm-full')}${td('Eliminar', `<button type="button" class="btn btn-ghost btn-icon btn-sm" data-act="mov-borrar" data-id="${m.id}" aria-label="Eliminar movimiento">${ic('trash', 'ico-sm')}</button>`, 'r m-act')}</tr>`; }).join('')}
    </tbody></table></div>`;
  }
  return `<div class="page-head inv-page-head"><div><h1>Inventario</h1><p>Productos e insumos del salón, con su proveedor y alertas de stock.</p></div>
  <div class="actions inv-actions"><div class="inv-primary-actions" role="group" aria-label="Acciones principales"><button type="button" class="btn btn-primary" data-act="inv-registrar">${ic('barcode')}Registrar con escáner</button><button type="button" class="btn" data-act="prod-editar">${ic('plus')}Nuevo producto</button></div><div class="inv-utility-actions" role="group" aria-label="Más acciones de inventario"><button type="button" class="btn" data-act="inv-escanear">${ic('barcode')}Escanear stock</button><button type="button" class="btn" data-act="cnt-iniciar">${ic('list')}${conteo ? 'Continuar conteo' : 'Iniciar conteo'}</button><button type="button" class="btn" data-act="mov" data-tipo="Salida">Registrar uso</button><button type="button" class="btn" data-act="mov" data-tipo="Entrada">${ic('truck')}Registrar compra</button></div></div></div>
  ${conteo && tab !== 'conteos' ? `<div class="note" style="margin-bottom:16px">${ic('list')}<span><b>Hay un conteo físico ${conteo.estado === 'Finalizado' ? 'esperando autorización' : conteo.estado === 'Pausado' ? 'pausado' : 'en curso'}</b> desde el ${U.fdate(conteo.fecha)}. El stock no cambia hasta que se autoricen los ajustes. <button type="button" class="btn btn-sm" data-act="cnt-iniciar">Abrir conteo</button></span></div>` : ''}
  ${bajos.length ? `<div class="note warn" style="margin-bottom:16px">${ic('alert')}<span><b>${pl(bajos.length, 'producto está', 'productos están')} por debajo del mínimo:</b> ${bajos.map(p => h(p.nombre)).join(', ')}. Usa “Pedir” para escribirle al proveedor.</span></div>` : ''}
  <section class="kpis k4" aria-label="Resumen de inventario" style="margin-bottom:22px">
    ${kpi('package', 'Productos', S.productos.length, '', 'brand')}
    ${kpi('alert', 'Por reponer', bajos.length, bajos.length ? 'debajo del mínimo' : 'todo en orden', bajos.length ? 'bad' : 'ok')}
    ${kpi('wallet', 'Valor en almacén', U.money0(valor), 'a precio de costo', 'gold', valor)}
    ${kpi('refresh', 'Movimientos del mes', movMes, 'entradas y salidas', 'teal')}
  </section>
  <div class="tabs" role="tablist">${[['productos', 'Productos'], ['movimientos', 'Movimientos'], ['proveedores', 'Proveedores'], ['conteos', 'Conteos']].map(([v, l]) => `<button type="button" role="tab" aria-selected="${tab === v}" data-act="inv-tab" data-v="${v}">${l}</button>`).join('')}</div>
  ${content}`;
}
const provDatalist = () => `<datalist id="dl-prov">${provNombres().map(n => `<option value="${h(n)}"></option>`).join('')}</datalist>`;
const prodImg = p => `<span class="simg">${p && p.foto ? `<img src="${h(p.foto)}" alt="" loading="lazy">` : `<span class="photo-empty">${ic('package')}</span>`}</span>`;
// Único lugar que mueve el stock y deja su movimiento (compras, usos y ajustes por conteo físico)
function aplicarMov(p, tipo, cant, motivo, extra = {}) {
  p.stock = +(p.stock + (tipo === 'Entrada' ? cant : -cant)).toFixed(3);
  const m = { id: U.uid('m'), prodId: p.id, fecha: U.today(), tipo, cantidad: cant, motivo, ...extra };
  S.movimientos.unshift(m);
  return m;
}
function movSheet(tipo, pid) {
  const compra = tipo === 'Entrada';
  const p = pid && Q.prod(pid);
  openSheet({
    title: compra ? 'Registrar compra' : 'Registrar uso', form: 'mov', body: `<input type="hidden" name="tipo" value="${tipo}"><div class="stack">
    <div class="field"><label for="mv-prod">Producto</label>${selectHTML('mv-prod', [{ v: '', l: 'Elige un producto' }, ...S.productos.map(x => ({ v: x.id, l: `${x.nombre} · quedan ${qty(x.stock, x.unidad)}` }))], pid || '', 'data-ch="mv-prod"')}</div>
    <div class="field"><label for="mv-cant">Cantidad</label><input class="input num" id="mv-cant" name="mv-cant" type="number" min="0" step="0.01" inputmode="decimal"><span class="hint" id="mv-unidad">${p ? 'En ' + p.unidad : ''}</span></div>
    ${compra ? `<div class="field"><label for="mv-prov">Proveedor</label><input class="input" id="mv-prov" name="mv-prov" list="dl-prov" value="${h(p ? p.proveedor : '')}" placeholder="Escribe el nombre del proveedor" autocomplete="off">${provDatalist()}<span class="hint">Se guarda en el producto para la próxima compra.</span></div>
    <div class="field"><label for="mv-costo">Costo total (S/)</label><input class="input num" id="mv-costo" name="mv-costo" type="number" min="0" step="0.5" inputmode="decimal" placeholder="Opcional"></div>
    <label class="check"><input type="checkbox" name="mv-gasto" checked><span>Registrar también como gasto<small>Aparecerá en Finanzas, categoría Productos.</small></span></label>` : `<div class="field"><label for="mv-motivo">Motivo</label><input class="input" id="mv-motivo" name="mv-motivo" placeholder="Ej. Uso diario, producto vencido"></div>`}
    </div>`,
    foot: `<button type="button" class="btn" data-act="sheet-close">Cancelar</button><button type="submit" class="btn btn-primary">${ic('check')}Guardar</button>`,
  });
}
function guardarMov(form) {
  clearErrs(form);
  let ok = true;
  const tipo = val(form, 'tipo'), pid = val(form, 'mv-prod'), cant = +val(form, 'mv-cant');
  if (!pid) ok = err(form, 'mv-prod', 'Elige el producto.');
  if (!(cant > 0)) ok = err(form, 'mv-cant', 'La cantidad debe ser mayor a 0.');
  const p = pid && Q.prod(pid);
  if (p && tipo === 'Salida' && cant > p.stock) ok = err(form, 'mv-cant', `Solo quedan ${qty(p.stock, p.unidad)}.`);
  if (!ok) { focusFirstErr(form); return; }
  const prov = tipo === 'Entrada' ? val(form, 'mv-prov') : '';
  if (prov && prov !== p.proveedor) { const otro = S.productos.find(x => x.proveedor === prov && x.provTel); p.proveedor = prov; if (otro) p.provTel = otro.provTel; }
  const costo = +val(form, 'mv-costo');
  const movId = aplicarMov(p, tipo, cant, tipo === 'Entrada' ? 'Compra' + (prov ? ' a ' + prov : '') : (val(form, 'mv-motivo') || 'Uso interno'), tipo === 'Entrada' ? { proveedor: prov, costo: costo > 0 ? costo : 0 } : {}).id;
  if (tipo === 'Entrada' && costo > 0 && form.elements['mv-gasto'].checked) S.gastos.push({ id: U.uid('g'), fecha: U.today(), concepto: 'Compra de ' + p.nombre + (prov ? ' · ' + prov : ''), categoria: 'Productos', monto: costo, metodo: 'Transferencia', proveedor: prov, movId });
  registrar(tipo === 'Entrada' ? 'Registró una compra' : 'Registró un uso de producto', `${p.nombre} · ${qty(cant, p.unidad)}${prov ? ' · ' + prov : ''}${costo > 0 ? ' · ' + U.money(costo) : ''}`);
  closeSheet(true); commit(tipo === 'Entrada' ? 'Compra registrada' : 'Uso registrado');
}
function prodSheet(id, pre = {}) {
  ui.pdFoto = undefined;
  const p = id ? Q.prod(id) : { nombre: '', unidad: 'unidades', stock: '', minimo: '', costo: '', proveedor: '', provTel: '', ...pre };
  const cats = [...new Set(S.productos.map(x => x.categoria).filter(Boolean))].sort();
  openSheet({
    title: id ? 'Editar producto' : 'Nuevo producto', form: 'prod', body: `<input type="hidden" name="pid" value="${id || ''}"><div class="stack">
    <div class="photo-field"><div class="photo-prev" id="pd-prev">${prodImg(p)}</div>
      <div class="stack" style="gap:8px"><span class="label">Imagen del producto</span><span class="hint">Ayuda a reconocerlo al escanear.</span>
      <div class="row"><label class="btn btn-sm btn-primary file-btn">${ic('camera', 'ico-sm')}Subir foto<input type="file" accept="image/*" data-ch="pd-foto"></label>${p.foto ? `<button type="button" class="btn btn-sm btn-ghost" data-act="pd-foto-quitar">Quitar foto</button>` : ''}</div></div></div>
    <div class="field"><label for="pd-nombre">Nombre del producto</label><input class="input" id="pd-nombre" name="pd-nombre" value="${h(p.nombre)}"></div>
    <div class="field"><label for="pd-codigo">Código de barras</label><input class="input num" id="pd-codigo" name="pd-codigo" value="${h(p.codigo || '')}" placeholder="Opcional" autocomplete="off" spellcheck="false"><span class="hint">EAN-13, EAN-8, UPC o Code 128. Cada código pertenece a un solo producto.</span>
      <button type="button" class="btn btn-sm" data-act="pd-buscar-codigo" style="justify-self:start">${ic('search', 'ico-sm')}Buscar nombre e imagen</button><div id="pd-sug" aria-live="polite"></div></div>
    <div class="grid-2"><div class="field"><label for="pd-cat">Categoría</label><input class="input" id="pd-cat" name="pd-cat" list="dl-pcat" value="${h(p.categoria || '')}" placeholder="Ej. Coloración" autocomplete="off"><datalist id="dl-pcat">${cats.map(c => `<option value="${h(c)}"></option>`).join('')}</datalist></div>
    <div class="field"><label for="pd-precio">Precio de venta (S/)</label><input class="input num" id="pd-precio" name="pd-precio" type="number" min="0" step="0.5" inputmode="decimal" value="${p.precio || ''}" placeholder="Opcional"></div></div>
    <div class="grid-2"><div class="field"><label for="pd-prov">Nombre del proveedor</label><input class="input" id="pd-prov" name="pd-prov" list="dl-prov" value="${h(p.proveedor)}" placeholder="Ej. Distribuidora Belleza Total" autocomplete="off">${provDatalist()}</div>
    <div class="field"><label for="pd-ptel">Celular del proveedor</label><input class="input num" id="pd-ptel" name="pd-ptel" type="tel" inputmode="numeric" value="${h(p.provTel)}" placeholder="Opcional, para pedir por WhatsApp"></div></div>
    <div class="grid-2"><div class="field"><label for="pd-unidad">Unidad</label>${selectHTML('pd-unidad', ['unidades', 'tubos', 'frascos', 'cajas', 'L', 'kg'], p.unidad)}</div>
    <div class="field"><label for="pd-costo">Costo unitario (S/)</label><input class="input num" id="pd-costo" name="pd-costo" type="number" min="0" step="0.5" value="${p.costo}"></div>
    ${id ? `<div class="field"><span class="label">Existencias</span><p class="num" style="font-weight:700;padding:9px 0">${qty(p.stock, p.unidad)}</p><span class="hint">Cámbialas con “Registrar compra” o “Registrar uso”.</span></div>` : `<div class="field"><label for="pd-stock">Existencias actuales</label><input class="input num" id="pd-stock" name="pd-stock" type="number" min="0" step="0.01"></div>`}
    <div class="field"><label for="pd-min">Mínimo para alertar</label><input class="input num" id="pd-min" name="pd-min" type="number" min="0" step="0.01" value="${p.minimo}"></div></div></div>`,
    foot: `${id ? `<button type="button" class="btn btn-ghost btn-danger-text" data-act="prod-borrar" data-id="${id}">${ic('trash', 'ico-sm')}Eliminar</button>` : ''}<button type="button" class="btn" data-act="sheet-close">Cancelar</button><button type="submit" class="btn btn-primary">${ic('check')}Guardar</button>`,
  });
}
function guardarProd(form) {
  clearErrs(form); let ok = true;
  const id = val(form, 'pid');
  const nombre = val(form, 'pd-nombre'), min = +val(form, 'pd-min'), costo = +val(form, 'pd-costo'), tel = val(form, 'pd-ptel').replace(/\D/g, '');
  if (!nombre) ok = err(form, 'pd-nombre', 'Escribe el nombre.');
  if (!id && (val(form, 'pd-stock') === '' || +val(form, 'pd-stock') < 0)) ok = err(form, 'pd-stock', 'Indica cuánto hay.');
  if (val(form, 'pd-min') === '' || min < 0) ok = err(form, 'pd-min', 'Indica el mínimo.');
  if (val(form, 'pd-costo') === '' || !(costo >= 0)) ok = err(form, 'pd-costo', 'Indica el costo.');
  if (tel && !telOk(tel)) ok = err(form, 'pd-ptel', 'El celular debe tener 9 dígitos y empezar con 9.');
  const codigo = val(form, 'pd-codigo').replace(/\s+/g, ''), precio = val(form, 'pd-precio');
  const dueno = codigo && S.productos.find(x => x.codigo === codigo && x.id !== id);
  if (codigo && !/^[\x21-\x7E]{1,64}$/.test(codigo)) ok = err(form, 'pd-codigo', 'Usa solo números, letras sin tilde o guiones.');
  else if (dueno) ok = err(form, 'pd-codigo', `Ese código ya pertenece a “${dueno.nombre}”.`);
  if (!id && nombre && S.productos.some(x => x.nombre.trim().toLowerCase() === nombre.toLowerCase())) ok = err(form, 'pd-nombre', 'Ya existe un producto con ese nombre.');
  if (precio !== '' && !(+precio >= 0)) ok = err(form, 'pd-precio', 'Indica un precio válido.');
  if (!ok) { focusFirstErr(form); return; }
  const data = { nombre, proveedor: val(form, 'pd-prov'), provTel: tel, unidad: val(form, 'pd-unidad'), minimo: min, costo, codigo, categoria: val(form, 'pd-cat'), precio: precio === '' ? 0 : +precio };
  if (ui.pdFoto !== undefined) data.foto = ui.pdFoto;
  const listo = msg => { closeSheet(true); const ok2 = save(); render(); toast(ok2 ? msg : 'Guardado, pero la foto no cabe en este navegador: usa una más liviana'); };
  if (id) { Object.assign(Q.prod(id), data); listo('Producto actualizado'); return; }
  const nid = U.uid('p'), stock = +val(form, 'pd-stock');
  S.productos.push({ id: nid, stock, ...data });
  if (stock > 0) S.movimientos.unshift({ id: U.uid('m'), prodId: nid, fecha: U.today(), tipo: 'Entrada', cantidad: stock, motivo: 'Inventario inicial' });
  listo('Producto agregado');
}

/* ================= EMPLEADOS ================= */
function rangoNomina(p) {
  const T = U.today();
  if (p === 'quincena') { const d = +T.slice(8); return d <= 15 ? [T.slice(0, 8) + '01', T] : [T.slice(0, 8) + '16', T]; }
  return rango(p);
}
const ASIS = { 'Asistió': ['ok', 'okc', 'Vino'], 'Tardanza': ['warn', 'late', 'Tarde'], 'Faltó': ['bad', 'noc', 'Faltó'] };
function vEmpleados() {
  const tab = ui.emp.tab;
  const tabs = `<div class="tabs" role="tablist">${[['equipo', 'Equipo'], ['asistencia', 'Asistencia'], ['sueldos', 'Sueldos']].map(([v, l]) => `<button type="button" role="tab" aria-selected="${tab === v}" data-act="emp-tab" data-v="${v}">${l}</button>`).join('')}</div>`;
  const body = tab === 'asistencia' ? empAsistencia() : tab === 'sueldos' ? empSueldos() : empEquipo();
  return `<div class="page-head"><div><h1>Empleados</h1><p>Días que vienen, asistencia, sueldo y comisiones.</p></div>
  <div class="actions"><button type="button" class="btn btn-primary" data-act="emp-editar">${ic('plus')}Nuevo empleado</button></div></div>${tabs}${body}`;
}
function empEquipo() {
  const [a, b] = rango('mes'); const st = stats(a, b); const pl0 = planilla(a, b);
  const DOW = [1, 2, 3, 4, 5, 6, 0];
  const cumples = [...S.empleados].filter(e => e.cumple).sort((x, y) => diasHasta(x.cumple) - diasHasta(y.cumple));
  return `${cumples.length ? `<section class="bday-strip" aria-labelledby="t-bday"><h2 id="t-bday" class="sr">Cumpleaños del equipo</h2>${cumples.map(e => { const d = diasHasta(e.cumple); return `<div class="bday ${d <= 10 ? 'soon' : ''}">${avatar(e.nombre)}<span><b>${h(nombre1(e))}</b><span>${ic('cake', 'ico-sm')}${cumpleTxt(e.cumple)}</span></span><span class="bday-d">${d === 0 ? '¡Hoy!' : d === 1 ? 'Mañana' : 'en ' + d + ' días'}</span></div>`; }).join('')}</section>` : ''}
  <div class="owner-row">${duenoCard()}${adminCard()}</div>
  <section aria-labelledby="t-disp"><div class="section-head"><div><h2 id="t-disp">Hoy en el salón</h2><p>Quién trabaja hoy, qué está haciendo y cuánto tiempo libre le queda.</p></div><a class="btn btn-sm" href="#agenda">${ic('calendar', 'ico-sm')}Ver agenda</a></div>
  ${SALON.abierto(U.today()) ? agendaDisponibilidad(U.today(), Q.atienden()) : `<div class="panel empty"><b>Hoy el salón está cerrado</b>Nadie tiene turno.</div>`}</section>
  ${empHorario()}
  <div class="section-head section"><h2>Equipo</h2><p>${Q.equipo().length ? pl(Q.equipo().length, 'persona', 'personas') : 'Aún no agregas a tu equipo'}</p></div>
  ${Q.equipo().length ? '' : `<div class="empty panel"><b>Agrega a quienes trabajan contigo</b>Con sus días y horario, los clientes podrán reservar con ellos.<button type="button" class="btn btn-primary" style="margin-top:12px" data-act="emp-editar">${ic('plus')}Nuevo empleado</button></div>`}
  <div class="people">${Q.equipo().map(e => { const p = st.porEmp[e.id] || { servicios: 0, ventas: 0, comision: 0 }; const n = pl0.find(x => x.e.id === e.id); const d = diasHasta(e.cumple); return `<button type="button" class="person" data-act="emp-editar" data-id="${e.id}" aria-label="Editar a ${h(e.nombre)}">
    <span class="person-top">${avatar(e.nombre)}<span><b>${h(e.nombre)}</b><span>${h(e.rol)} · ${e.atiende === false ? 'No atiende clientes' : (() => { if (!(e.servs || []).length && !(e.cats || []).length) return 'Cualquier servicio (se decide en el salón)'; const n = S.servicios.filter(x => haceServ(e, x)).length; return n ? `${n} ${n === 1 ? 'servicio' : 'servicios'} (${[...new Set(S.servicios.filter(x => haceServ(e, x)).map(x => Q.cat(x.catId)?.nombre).filter(Boolean))].join(', ')})` : 'Sin servicios asignados'; })()}</span><span class="pill pay-pill pay-${tipoPago(e)}">${TIPOS_PAGO[tipoPago(e)]}</span></span></span>
    ${e.cumple ? `<span class="person-bday ${d <= 10 ? 'soon' : ''}">${ic('cake', 'ico-sm')}Cumple el ${cumpleTxt(e.cumple)}${d <= 10 ? ` · ${d === 0 ? '¡hoy!' : d === 1 ? 'mañana' : 'en ' + d + ' días'}` : ''}</span>` : `<span class="person-bday muted">${ic('cake', 'ico-sm')}Agrega su cumpleaños</span>`}
    <span class="spread"><span class="days" aria-label="Días habituales">${DOW.map(d => `<i class="${e.dias.includes(d) ? 'on' : ''}">${DIAS_INI[d]}</i>`).join('')}</span><span class="small muted num">${e.inicio}–${e.fin}</span></span>
    <span class="mini-stats"><span><b class="num">${n.vino}</b><span>días que vino</span></span><span><b class="num">${p.servicios}</b><span>servicios</span></span><span><b class="num">${U.money0(n.sueldo + p.comision)}</b><span>a pagar en el mes</span></span></span>
  </button>`; }).join('')}</div>
  <section class="section"><div class="section-head"><h2>Rendimiento del mes</h2><p>La comisión solo cuenta en los servicios que terminaron antes de lo previsto (30 min o lo que diga su ficha).</p></div>
  <div class="table-wrap"><table class="data stack-sm"><thead><tr><th>Empleado</th><th class="r">Servicios</th><th class="r">Ventas</th><th class="r">Ticket por servicio</th><th class="r">Comisión</th></tr></thead><tbody>
  ${[...S.empleados].sort((x, y) => (st.porEmp[y.id]?.ventas || 0) - (st.porEmp[x.id]?.ventas || 0)).map(e => { const p = st.porEmp[e.id] || { servicios: 0, ventas: 0, comision: 0 }; return `<tr>${td('Empleado', `<span class="strong">${h(e.nombre)}</span>`, 'main-cell')}${td('Servicios', p.servicios, 'r num m-lab')}${td('Ventas', U.money(p.ventas), 'r num m-lab')}${td('Ticket por servicio', U.money(p.servicios ? p.ventas / p.servicios : 0), 'r num m-hide')}${td('Comisión', U.money(p.comision), 'r num m-end')}</tr>`; }).join('')}
  </tbody></table></div></section>`;
}
const DIAS_INI = { 0: 'D', 1: 'L', 2: 'M', 3: 'M', 4: 'J', 5: 'V', 6: 'S' };
// Horario semanal: filas = personas, columnas = días; cada casilla abre el turno de ese día
function empHorario() {
  const T = U.today(), dias = semanaDe(ui.emp.semana);
  const gente = S.empleados.filter(e => !esDueno(e) || e.atiende !== false);
  if (!gente.length) return '';
  const cell = (e, f) => {
    if (!SALON.abierto(f)) return `<td class="${f === T ? 'is-today' : ''}"><span class="sc sc-closed">Cerrado</span></td>`;
    const st = turnoTxt(e, f);
    return `<td class="${f === T ? 'is-today' : ''}"><button type="button" class="sc ${st.on ? 'sc-on' : 'sc-off'} ${/extra/.test(st.txt) || st.txt === 'Día libre' ? 'sc-cambio' : ''}" data-act="asis-dia" data-e="${e.id}" data-f="${f}" aria-label="${h(e.nombre)}, ${h(U.flong(f))}: ${h(st.on ? st.txt : 'libre')}"><b class="num">${st.on ? e.inicio + '–' + e.fin : 'Libre'}</b>${/extra/.test(st.txt) ? '<small>Turno extra</small>' : st.txt === 'Día libre' ? '<small>Día libre</small>' : ''}</button></td>`;
  };
  return `<section class="section" aria-labelledby="t-hor"><div class="section-head"><div><h2 id="t-hor">Horario de la semana</h2><p>Del ${U.fshort(dias[0])} al ${U.fshort(dias[6])}. Toca una casilla para pedir que venga o darle el día libre.</p></div>
  <span class="row" style="gap:6px;flex-wrap:nowrap"><button type="button" class="btn btn-icon" data-act="asis-semana" data-v="-7" aria-label="Semana anterior">${ic('left')}</button><button type="button" class="btn" data-act="asis-semana" data-v="0">Hoy</button><button type="button" class="btn btn-icon" data-act="asis-semana" data-v="7" aria-label="Semana siguiente">${ic('right')}</button></span></div>
  <div class="sched-wrap"><table class="sched"><thead><tr><th scope="col">Persona</th>${dias.map(f => `<th scope="col" class="${f === T ? 'is-today' : ''}">${U.DIAS[U.dow(f)].slice(0, 3)} <b class="num">${U.parse(f).getDate()}</b>${f === T ? '<span class="sr"> (hoy)</span>' : ''}</th>`).join('')}</tr></thead>
  <tbody>${gente.map(e => `<tr><th scope="row"><span class="sched-who">${avatar(e.nombre)}<span><b>${h(nombre1(e))}</b><span>${h(e.rol || '')}</span></span></span></th>${dias.map(f => cell(e, f)).join('')}</tr>`).join('')}</tbody>
  <tfoot><tr><th scope="row">Trabajan</th>${dias.map(f => `<td class="${f === T ? 'is-today' : ''} num">${SALON.abierto(f) ? gente.filter(e => Q.trabaja(e, f)).length : '—'}</td>`).join('')}</tr></tfoot></table></div></section>`;
}
// Tarjeta de la dueña o el dueño en Empleados
function duenoCard() {
  const d = Q.dueno();
  if (!d) return `<button type="button" class="owner-cta" data-act="emp-dueno">${ic('crown')}<span><b>Agrega tus datos de dueña o dueño</b><span>Tu nombre y celular aparecen en el panel. Si atiendes clientes, también podrán reservar contigo.</span></span>${ic('right', 'ico-sm')}</button>`;
  return `<button type="button" class="owner-card" data-act="emp-editar" data-id="${d.id}" aria-label="Editar tus datos">
    <span class="owner-crown">${ic('crown')}</span>${avatar(d.nombre, 'style="width:56px;height:56px;font-size:1.1rem"')}
    <span class="owner-info"><span class="owner-k">${h(d.rol || 'Dueña')}</span><b>${h(d.nombre)}</b><span>${d.telefono ? U.phone(d.telefono) : 'Agrega tu celular'}${d.email ? ' · ' + h(d.email) : ''}${d.cumple ? ' · cumple el ' + cumpleTxt(d.cumple) : ''}</span></span>
    <span class="owner-side">${d.atiende !== false ? `<span class="pill ok">Atiende clientes</span><span class="small">${d.inicio}–${d.fin}</span>` : '<span class="pill">Solo administra</span>'}<span class="btn btn-sm">${ic('edit', 'ico-sm')}Editar</span></span>
  </button>`;
}
function adminCard() {
  const ad = Q.admins();
  if (!ad.length) return `<button type="button" class="owner-cta admin-cta" data-act="emp-admin">${ic('lock')}<span><b>Agrega al administrador(a)</b><span>Si alguien administra el salón, registra sus datos y su sueldo. Luego créale su usuario para el panel.</span></span>${ic('right', 'ico-sm')}</button>`;
  return `<div class="admin-card">${ad.map(x => `<button type="button" class="admin-item" data-act="emp-editar" data-id="${x.id}" aria-label="Editar datos de ${h(x.nombre)}">${avatar(x.nombre)}<span class="t"><span class="owner-k">${h(x.rol || 'Administrador(a)')}</span><b>${h(x.nombre)}</b><span>${x.telefono ? U.phone(x.telefono) : 'Agrega su celular'} · ${x.atiende !== false ? 'también atiende' : 'solo administra'}</span></span>${ic('edit', 'ico-sm')}</button>`).join('')}<button type="button" class="btn btn-sm btn-ghost" data-act="emp-admin">${ic('plus', 'ico-sm')}Otro administrador(a)</button></div>`;
}
function asisCell(e, f) {
  const T = U.today();
  if (SALON.cerrado.includes(U.dow(f))) return `<span class="ac ac-off">Cerrado</span>`;
  const on = Q.trabaja(e, f), a = Q.asistencia(e.id, f);
  let cls = 'ac-free', txt = 'Libre', icn = '';
  if (a) { const [c, i, t] = ASIS[a.estado]; cls = 'ac-' + c; txt = t + (a.hora ? ' ' + a.hora + (a.salida ? '–' + a.salida : '') : ''); icn = ic(i, 'ico-sm'); }
  else if (on && f < T) { cls = 'ac-miss'; txt = 'Por marcar'; }
  else if (on && f === T) { cls = 'ac-today'; txt = 'Viene hoy'; }
  else if (on) { cls = 'ac-on'; txt = 'Viene'; }
  return `<button type="button" class="ac ${cls}" data-act="asis-dia" data-e="${e.id}" data-f="${f}" aria-label="${h(e.nombre)}, ${h(U.flong(f))}: ${h(txt)}">${icn}<span>${h(txt)}</span></button>`;
}
function empAsistencia() {
  const T = U.today();
  const dias = semanaDe(ui.emp.semana);
  const hoy = Q.equipo().map(e => ({ e, on: Q.trabaja(e, T), a: Q.asistencia(e.id, T) }));
  const vienen = hoy.filter(x => x.on), noVienen = hoy.filter(x => !x.on);
  const quick = SALON.cerrado.includes(U.dow(T)) ? `<div class="empty"><b>Hoy el salón está cerrado</b>No hay asistencia que marcar.</div>` : `<ul class="list">${vienen.map(({ e, a }) => `<li>${avatar(e.nombre)}<span class="t"><b>${h(e.nombre)}</b><span>Entra ${e.inicio}${a && a.hora ? ' · marcó ' + a.hora : ''}</span></span><span class="seg seg-sm" role="group" aria-label="Asistencia de ${h(nombre1(e))}">${['Asistió', 'Tardanza', 'Faltó'].map(st => `<button type="button" data-act="asis-marcar" data-e="${e.id}" data-v="${st}" aria-pressed="${a && a.estado === st}" class="as-${ASIS[st][0]}">${ASIS[st][2]}</button>`).join('')}</span>${a && a.estado !== 'Faltó' ? (a.salida ? `<span class="pill ok salida-pill">${ic('logout', 'ico-sm')}Salió ${a.salida} · ${horasTxt(horasDia(e, a))}</span>` : `<button type="button" class="btn btn-sm salida-btn" data-act="asis-salida" data-e="${e.id}">${ic('logout', 'ico-sm')}Marcar salida</button>`) : ''}</li>`).join('')}
    ${noVienen.map(({ e }) => `<li class="muted">${avatar(e.nombre)}<span class="t"><b>${h(e.nombre)}</b><span>No viene hoy</span></span><button type="button" class="btn btn-sm" data-act="asis-pedir" data-e="${e.id}" data-f="${T}">Pedir que venga</button></li>`).join('')}</ul>`;
  return `<div class="cols cols-2" style="align-items:start">
  <section class="panel" aria-labelledby="t-hoy"><div class="panel-head"><div><h2 id="t-hoy">Hoy, ${U.flong(T)}</h2><p>Marca quién llegó. La hora se guarda sola.</p></div></div>${quick}</section>
  <section class="panel" aria-labelledby="t-como"><div class="panel-head"><h2 id="t-como">Cómo se calcula el sueldo</h2></div>
    <p class="small">Cada empleado tiene sus días habituales. Puedes pedirle que venga un día extra o darle libre un día; tocando la casilla de la semana.</p>
    <ul class="calc-list small">
      <li><b>Tiempo completo y medio tiempo:</b> su sueldo mensual ÷ 30 por cada día que vino. Con el sueldo mínimo son ${U.money(S.ajustes.rmv / 30)} por día.</li>
      <li><b>Por horas:</b> las horas entre su llegada y su salida × su pago por hora (por ley, al menos ${U.money(tarifaHoraBase())}). Marca la salida para que salga exacto; si no, se cuenta hasta su hora habitual.</li>
      <li><b>Dueña o dueño:</b> sin sueldo ni asistencia.</li>
    </ul>
    <p class="small" style="margin-top:8px">A todos se les suman sus comisiones por terminar servicios antes de lo previsto. Las faltas no se pagan; las tardanzas sí, y quedan registradas.</p>
    <div class="legend-states" style="margin-top:12px"><span class="ac ac-ok">${ic('okc', 'ico-sm')}<span>Vino</span></span><span class="ac ac-warn">${ic('late', 'ico-sm')}<span>Tarde</span></span><span class="ac ac-bad">${ic('noc', 'ico-sm')}<span>Faltó</span></span><span class="ac ac-on"><span>Viene</span></span><span class="ac ac-miss"><span>Por marcar</span></span></div></section>
  </div>
  <section class="section" aria-labelledby="t-sem"><div class="agenda-bar"><h2 id="t-sem" style="margin-right:auto">Semana del ${U.fshort(dias[0])} al ${U.fshort(dias[6])}</h2><span class="row" style="gap:6px;flex-wrap:nowrap"><button type="button" class="btn btn-icon" data-act="asis-semana" data-v="-7" aria-label="Semana anterior">${ic('left')}</button><button type="button" class="btn" data-act="asis-semana" data-v="0">Hoy</button><button type="button" class="btn btn-icon" data-act="asis-semana" data-v="7" aria-label="Semana siguiente">${ic('right')}</button></span></div>
  <div class="asis-m panel"><div class="date-strip" role="group" aria-label="Día">${dias.map(f => `<button type="button" class="date-chip ${f === T ? 'is-today' : ''}" aria-pressed="${f === (dias.includes(ui.emp.dia) ? ui.emp.dia : dias[0])}" data-act="asis-mdia" data-f="${f}"><span>${U.DIAS[U.dow(f)]}</span><b class="num">${U.parse(f).getDate()}</b></button>`).join('')}</div>
  ${(() => { const f = dias.includes(ui.emp.dia) ? ui.emp.dia : dias[0]; return Q.equipo().map(e => `<div class="asis-row">${avatar(e.nombre)}<span class="t">${h(e.nombre)}<span>${Q.trabaja(e, f) ? e.inicio + '–' + e.fin : 'Día libre'}</span></span>${asisCell(e, f)}</div>`).join(''); })()}</div>
  <div class="asis-wrap"><table class="asis"><thead><tr><th scope="col">Empleado</th>${dias.map(f => `<th scope="col" class="${f === T ? 'is-today' : ''}">${U.DIAS[U.dow(f)]} <b class="num">${U.parse(f).getDate()}</b></th>`).join('')}</tr></thead>
  <tbody>${Q.equipo().map(e => `<tr><th scope="row"><span class="row" style="flex-wrap:nowrap;gap:8px">${avatar(e.nombre)}<span>${h(e.nombre.split(' ')[0])}</span></span></th>${dias.map(f => `<td class="${f === T ? 'is-today' : ''}">${asisCell(e, f)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
  <p class="small muted" style="margin-top:8px">Toca una casilla para pedir que venga, darle libre o corregir la asistencia.</p></section>`;
}
const horasTxt = n => { const hh = Math.floor(n), mm = Math.round((n - hh) * 60); return mm ? `${hh} h ${mm} min` : `${hh} h`; };
function asisSheet(empId, f) {
  const e = Q.emp(empId), T = U.today();
  const on = Q.trabaja(e, f), a = Q.asistencia(empId, f);
  const citas = S.citas.filter(c => c.empId === empId && c.fecha === f && c.estado !== 'Cancelada').length;
  const habitual = e.dias.includes(U.dow(f));
  openSheet({
    title: h(nombre1(e)) + ' · ' + U.fdate(f), form: 'asis', body: `<input type="hidden" name="e" value="${empId}"><input type="hidden" name="f" value="${f}"><div class="stack">
    <label class="switch" style="align-items:flex-start"><input type="checkbox" name="as-on" ${on ? 'checked' : ''} data-ch="as-on"><span class="track"></span><span><b style="font-weight:600">Viene este día</b><span class="small muted" style="display:block">${habitual ? 'Es uno de sus días habituales.' : 'No es un día habitual: se le pide que venga.'}</span></span></label>
    ${citas ? `<div class="note warn">${ic('alert')}<span>Tiene ${pl(citas, 'cita', 'citas')} ese día. Si le das libre, reasígnalas en la agenda.</span></div>` : ''}
    <fieldset id="as-box" style="border:0;padding:0;margin:0" ${on && f <= T ? '' : 'hidden'}><legend class="label" style="margin-bottom:8px">Asistencia</legend>
      <div class="methods" style="grid-template-columns:repeat(3,1fr)" role="radiogroup" aria-label="Asistencia">${['Asistió', 'Tardanza', 'Faltó'].map(st => `<label class="chip ${'as-' + ASIS[st][0]}" style="justify-content:center;border-radius:var(--r);height:44px"><input type="radio" name="as-est" value="${st}" ${a && a.estado === st ? 'checked' : ''} class="sr">${ic(ASIS[st][1], 'ico-sm')}${ASIS[st][2]}</label>`).join('')}</div>
      <div class="grid-2" style="margin-top:12px"><div class="field"><label for="as-hora">Hora de llegada</label><input class="input" id="as-hora" name="as-hora" type="time" value="${a && a.hora ? a.hora : e.inicio}"><span class="hint">Entra a las ${e.inicio}.</span></div>
      <div class="field"><label for="as-salida">Hora de salida</label><input class="input" id="as-salida" name="as-salida" type="time" value="${a && a.salida ? a.salida : ''}"><span class="hint">Sale a las ${e.fin}. ${tipoPago(e) === 'horas' ? 'Se paga por horas: márcala para que salga exacto.' : 'Opcional.'}</span></div></div>
    </fieldset>
    ${f > T ? `<p class="small muted">La asistencia se marca el mismo día.</p>` : ''}</div>`,
    foot: `${a ? `<button type="button" class="btn btn-ghost" data-act="asis-borrar" data-e="${empId}" data-f="${f}">Quitar marca</button>` : ''}<button type="button" class="btn" data-act="sheet-close">Cancelar</button><button type="submit" class="btn btn-primary">${ic('check')}Guardar</button>`,
  });
}
function setTurno(empId, f, on) {
  const e = Q.emp(empId);
  const def = e.dias.includes(U.dow(f)) && !SALON.cerrado.includes(U.dow(f));
  S.turnos = S.turnos.filter(x => !(x.empId === empId && x.fecha === f));
  if (on !== def) S.turnos.push({ empId, fecha: f, on });
  if (!on) S.asistencias = S.asistencias.filter(x => !(x.empId === empId && x.fecha === f));
}
function marcar(empId, f, estado, hora, salida) {
  if (!Q.trabaja(empId, f)) setTurno(empId, f, true);
  const prev = Q.asistencia(empId, f);
  S.asistencias = S.asistencias.filter(x => !(x.empId === empId && x.fecha === f));
  const sal = estado === 'Faltó' ? '' : (salida !== undefined ? salida : (prev && prev.salida) || '');
  S.asistencias.push({ empId, fecha: f, estado, hora: estado === 'Faltó' ? '' : (hora || U.nowHM()), ...(sal ? { salida: sal } : {}) });
}
function empSueldos() {
  const p = ui.emp.periodo;
  const [a, b] = rangoNomina(p);
  const st = stats(a, b);
  const rows = planilla(a, b).filter(n => n.tipo !== 'dueno').map(n => ({ ...n, com: st.porEmp[n.e.id]?.comision || 0 }));
  const tot = U.sum(rows, r => r.sueldo + r.com);
  const pend = U.sum(rows, r => r.porMarcar);
  const pagado = id => S.pagos.find(x => x.empId === id && x.desde === a && x.hasta === b);
  return `<div class="agenda-bar">${seg('Periodo', p, [['quincena', 'Quincena'], ['mes', 'Este mes'], ['mes-anterior', 'Mes anterior']], 'emp-periodo')}<span class="muted small">Del ${U.fshort(a)} al ${U.fshort(b)}</span></div>
  ${pend ? `<div class="note warn" style="margin-bottom:14px">${ic('alert')}<span>Hay ${pl(pend, 'día', 'días')} sin marcar asistencia en este periodo. <a href="#empleados" data-act="emp-tab" data-v="asistencia">Márcalos en Asistencia</a> para que el sueldo salga exacto.</span></div>` : ''}
  <section class="kpis k4" aria-label="Resumen de sueldos" style="margin-bottom:18px">
    <div class="kpi"><div class="kpi-label">Total a pagar</div><div class="kpi-value" data-count>${U.money0(tot)}</div><div class="kpi-sub">sueldo + comisiones</div></div>
    <div class="kpi"><div class="kpi-label">Sueldos</div><div class="kpi-value" data-count>${U.money0(U.sum(rows, r => r.sueldo))}</div><div class="kpi-sub">${U.sum(rows, r => r.vino)} días trabajados</div></div>
    <div class="kpi"><div class="kpi-label">Comisiones</div><div class="kpi-value" data-count>${U.money0(U.sum(rows, r => r.com))}</div></div>
    <div class="kpi"><div class="kpi-label">Horas trabajadas</div><div class="kpi-value" data-count>${Math.round(U.sum(rows, r => r.horas))} h</div><div class="kpi-sub">referencia por hora ${U.money(tarifaHoraBase())}</div></div>
  </section>
  <div class="table-wrap"><table class="data stack-sm"><thead><tr><th>Empleado</th><th class="r">Días pedidos</th><th class="r">Vino</th><th class="r">Tardanzas</th><th class="r">Faltas</th><th class="r">Horas</th><th class="r">Sueldo</th><th class="r">Comisiones</th><th class="r">Total</th><th class="r"><span class="sr">Pago</span></th></tr></thead><tbody>
  ${rows.map(r => { const pg = pagado(r.e.id); return `<tr>${td('Empleado', `<span class="strong">${h(r.e.nombre)}</span><span class="sub">${h(pagoTxt(r.e))}</span>`, 'main-cell')}${td('Días pedidos', r.solicitados, 'r num m-lab')}${td('Vino', r.vino, 'r num m-lab')}${td('Tardanzas', r.tardanzas, 'r num m-lab')}${td('Faltas', r.faltas, 'r num m-lab')}${td('Horas', `${horasTxt(r.horas)}${r.tipo === 'horas' && r.sinSalida ? `<span class="sub warn-txt">${pl(r.sinSalida, 'día', 'días')} sin salida</span>` : ''}`, 'r num m-lab')}${td('Sueldo', `${U.money(r.sueldo)}<span class="sub">${r.tipo === 'horas' ? horasTxt(r.horas) + ' × ' + U.money(r.tarifa) : r.vino + ' días × ' + U.money(r.pagoDia)}</span>`, 'r num m-lab')}${td('Comisiones', U.money(r.com), 'r num m-lab')}${td('Total', `<span class="strong">${U.money(r.sueldo + r.com)}</span>`, 'r num m-end')}${td('Pago', pg ? `<span class="pill ok">Pagado ${U.fshort(pg.fecha)}</span>` : `<button type="button" class="btn btn-sm" data-act="pagar" data-e="${r.e.id}" data-m="${(r.sueldo + r.com).toFixed(2)}" data-a="${a}" data-b="${b}" ${r.sueldo + r.com > 0 ? '' : 'disabled'}>Registrar pago</button>`, 'r m-full')}</tr>`; }).join('')}
  </tbody></table><div class="table-foot"><span>Total del periodo</span><b class="num" style="color:var(--ink)">${U.money(tot)}</b></div></div>
  <p class="small muted with-ic" style="margin-top:12px">${ic('alert', 'ico-sm')}<span>Cálculo de referencia con el sueldo mínimo vigente desde el ${U.fyear(S.ajustes.rmvDesde)}. Confirma con tu contador los beneficios de ley (CTS, gratificaciones, EsSalud), que no están incluidos.</span></p>`;
}
function editarEmpleado(id, modo) {
  const nuevoDueno = !id && modo === 'dueno', nuevoAdmin = !id && modo === 'admin';
  const base = { nombre: '', rol: nuevoDueno ? 'Dueña' : nuevoAdmin ? 'Administradora' : '', cats: [], servs: [], comisionMin: 30, dias: [], inicio: '09:00', fin: '18:00', comision: nuevoDueno || nuevoAdmin ? 0 : 12, telefono: '', email: '', sueldoBase: S.ajustes.rmv, tarifaHora: '', cumple: '', pago: nuevoDueno ? 'dueno' : nuevoAdmin ? 'admin' : 'completo', atiende: !nuevoAdmin };
  const e = id ? Q.emp(id) : base;
  const t = id ? tipoPago(e) : base.pago, dueno = t === 'dueno';
  const DOW = [[1, 'Lun'], [2, 'Mar'], [3, 'Mié'], [4, 'Jue'], [5, 'Vie'], [6, 'Sáb'], [0, 'Dom']];
  const tipos = [['completo', 'Tiempo completo', 'Sueldo mensual'], ['medio', 'Medio tiempo', 'Sueldo mensual menor'], ['horas', 'Por horas', 'Según las horas que trabaja'], ['admin', 'Administrador(a)', 'Sueldo mensual · administra'], ['dueno', 'Dueña o dueño', 'Sin sueldo']];
  openSheet({
    title: id ? h(e.nombre) : nuevoDueno ? 'Tus datos de dueña o dueño' : nuevoAdmin ? 'Datos del administrador(a)' : 'Nuevo empleado', form: 'emp', body: `<input type="hidden" name="eid" value="${id || ''}"><div class="stack">
    <fieldset class="field" style="border:0;padding:0;margin:0"><legend class="label" style="margin-bottom:8px">Tipo</legend>
      <div class="pay-types" role="radiogroup">${tipos.map(([v, l, s]) => `<label class="pay-type"><input type="radio" name="ep-pago" value="${v}" ${t === v ? 'checked' : ''} data-ch="ep-pago"><span>${ic(v === 'dueno' ? 'crown' : v === 'admin' ? 'lock' : v === 'horas' ? 'clock' : 'badge', 'ico-sm')}<b>${l}</b><small>${s}</small></span></label>`).join('')}</div></fieldset>
    <div class="grid-2"><div class="field"><label for="ep-nombre">Nombre completo</label><input class="input" id="ep-nombre" name="ep-nombre" value="${h(e.nombre)}" autocomplete="name"></div>
    <div class="field"><label for="ep-rol">${dueno ? 'Cómo te presentas' : 'Puesto'}</label><input class="input" id="ep-rol" name="ep-rol" value="${h(e.rol)}" placeholder="${dueno ? 'Dueña, Dueño, Gerente…' : 'Ej. Colorista'}"></div></div>
    <div class="grid-2"><div class="field"><label for="ep-tel">Celular</label><input class="input num" id="ep-tel" name="ep-tel" type="tel" inputmode="numeric" value="${h(e.telefono)}"></div>
    <div class="field"><label for="ep-email">Correo</label><input class="input" id="ep-email" name="ep-email" type="email" value="${h(e.email || '')}" placeholder="Opcional"></div></div>
    <div class="grid-2"><div class="field"><label for="ep-cumple">Fecha de cumpleaños</label><input class="input" id="ep-cumple" name="ep-cumple" type="date" value="${e.cumple ? '2000-' + e.cumple : ''}"><span class="hint">Te avisaremos unos días antes.</span></div>
    <div class="field" data-pago="completo medio horas admin"><label for="ep-com">Comisión por terminar antes (%)</label><input class="input num" id="ep-com" name="ep-com" type="number" min="0" max="60" step="1" value="${e.comision || 0}"></div></div>
    <div class="field com-regla" data-pago="completo medio horas admin"><label for="ep-commin">Se gana la comisión cuando termina el servicio</label>${selectHTML('ep-commin', [15, 30, 45, 60].map(m => ({ v: String(m), l: `${m} min o más antes de lo previsto` })), String(umbralComision(e)))}<span class="hint">Se cuenta al tocar “Servicio terminado” en la cita y luego cobrarla. Si termina a tiempo o tarde, ese servicio no suma comisión.</span></div>
    <div class="pay-box" data-pago="completo medio admin"><div class="field"><label for="ep-sueldo">Sueldo mensual (S/)</label><input class="input num" id="ep-sueldo" name="ep-sueldo" type="number" min="0" step="10" value="${e.sueldoBase || S.ajustes.rmv}" data-in="ep-pay"><span class="hint" id="ep-dia"></span></div></div>
    <div class="pay-box" data-pago="horas"><div class="field"><label for="ep-tarifa">Pago por hora (S/)</label><input class="input num" id="ep-tarifa" name="ep-tarifa" type="number" min="0" step="0.1" value="${(+e.tarifaHora || tarifaHoraBase()).toFixed(2)}" data-in="ep-pay"><span class="hint" id="ep-hora"></span></div></div>
    <div class="note note-soft" data-pago="dueno">${ic('crown')}<span>No se le calcula sueldo ni asistencia. Si atiendes clientes, aparecerás en la agenda y en las reservas.</span></div>
    <div class="note note-soft" data-pago="admin">${ic('lock')}<span>Se le paga sueldo y se marca su asistencia como al resto. Para que entre al panel con su propio PIN, créale un usuario con rol <b>Administrador(a)</b> en Ajustes → Usuarios y permisos.${puede('usuarios') ? ` <a href="#ajustes" data-act="emp-ir-usuarios">Ir a usuarios</a>` : ''}</span></div>
    <label class="switch" style="align-items:flex-start"><input type="checkbox" name="ep-atiende" ${e.atiende !== false ? 'checked' : ''} data-ch="ep-atiende"><span class="track"></span><span><b style="font-weight:600">Atiende clientes</b><span class="small muted" style="display:block">Aparece en la agenda y los clientes pueden reservar con esta persona.</span></span></label>
    <div id="ep-atiende-box" ${e.atiende !== false ? '' : 'hidden'} class="stack">
    <fieldset class="field serv-asig" style="border:0;padding:0;margin:0"><legend class="label" style="margin-bottom:4px">Servicios que realiza <span class="muted" style="font-weight:500">(opcional)</span></legend><p class="small muted" style="margin-bottom:10px">Si no marcas ninguno, puede atender cualquier servicio y se decide en el salón. Si marcas algunos, en el portal solo podrán reservarle esos.</p>
      ${S.categorias.filter(c => S.servicios.some(s => s.catId === c.id)).map(c => { const ss = S.servicios.filter(s => s.catId === c.id), marc = ss.filter(s => marcadoServ(e, s)).length; return `<div class="sa-cat"><label class="check sa-head"><input type="checkbox" data-ch="ep-cat-all" data-cat="${c.id}" ${marc === ss.length ? 'checked' : ''} ${marc && marc < ss.length ? 'data-mixed="1"' : ''}><span><b>${h(c.nombre)}</b> <span class="muted small" data-sa-n="${c.id}">${marc}/${ss.length}</span></span></label>
        <div class="sa-list">${ss.map(s => `<label class="check"><input type="checkbox" name="ep-serv" value="${s.id}" data-cat="${c.id}" data-ch="ep-serv" ${marcadoServ(e, s) ? 'checked' : ''}><span>${h(s.nombre)}</span></label>`).join('')}</div></div>`; }).join('')}
    </fieldset>
    </div>
    <fieldset class="field dias-box" style="border:0;padding:0;margin:0"><legend class="label" style="margin-bottom:6px">Días que trabaja</legend>
      <div class="dias-pick" role="group" aria-label="Días que trabaja">${DOW.map(([d, l]) => `<label class="dia-opt"><input type="checkbox" name="ep-dia" value="${d}" ${(e.dias || []).includes(d) ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div>
      <div class="dias-rapido"><button type="button" class="chip" data-act="ep-dias" data-v="1,2,3,4,5,6,0">Lunes a domingo</button><button type="button" class="chip" data-act="ep-dias" data-v="1,2,3,4,5,6">Lunes a sábado</button><button type="button" class="chip" data-act="ep-dias" data-v="1,2,3,4,5">Lunes a viernes</button><button type="button" class="chip" data-act="ep-dias" data-v="">Ninguno</button></div>
      <span class="hint">Marca los días que viene. Con esto se controla su asistencia y se calcula su pago.</span></fieldset>
    <div class="grid-2"><div class="field"><label for="ep-ini">Entrada</label><input class="input" id="ep-ini" name="ep-ini" type="time" value="${e.inicio}" step="900" data-in="ep-pay"></div><div class="field"><label for="ep-fin">Salida</label><input class="input" id="ep-fin" name="ep-fin" type="time" value="${e.fin}" step="900" data-in="ep-pay"></div></div>
    ${id && e.telefono ? `<div>${waBtn(e.telefono, llenar('Hola {nombre}, te escribimos de {salon}.', { nombre: nombre1(e) }), { label: 'Escribir por WhatsApp' })}</div>` : ''}
    </div>`,
    foot: `${id ? `<button type="button" class="btn btn-ghost btn-danger-text" data-act="emp-borrar" data-id="${id}">${ic('trash', 'ico-sm')}Eliminar</button>` : ''}<button type="button" class="btn" data-act="sheet-close">Cancelar</button><button type="submit" class="btn btn-primary">${ic('check')}Guardar</button>`,
  });
  empPagoUI(); $$('[data-ch=ep-cat-all][data-mixed]').forEach(x => { x.indeterminate = true; });
}
// En el formulario: marcado solo lo que se eligió (sin marcar nada = puede atender cualquiera)
function marcadoServ(e, s) { if (Array.isArray(e.servs) && e.servs.length) return e.servs.includes(s.id); if (Array.isArray(e.cats) && e.cats.length) return e.cats.includes(s.catId); return false; }
function epCatEstado(f, cat) {
  const xs = $$(`input[name=ep-serv][data-cat="${cat}"]`, f), n = xs.filter(x => x.checked).length, all = $(`[data-ch=ep-cat-all][data-cat="${cat}"]`, f);
  if (all) { all.checked = n === xs.length; all.indeterminate = n > 0 && n < xs.length; }
  const lbl = $(`[data-sa-n="${cat}"]`, f); if (lbl) lbl.textContent = `${n}/${xs.length}`;
}
// Muestra los campos según el tipo de pago y explica cuánto sale
function empPagoUI() {
  const f = $('#sheet-root form[data-form="emp"]'); if (!f) return;
  const t = (f.querySelector('input[name=ep-pago]:checked') || {}).value || 'completo';
  $$('[data-pago]', f).forEach(x => { x.hidden = !x.dataset.pago.split(' ').includes(t); });
  const horas = Math.max(0, (U.toMin(f.elements['ep-fin'].value || '18:00') - U.toMin(f.elements['ep-ini'].value || '09:00')) / 60);
  const sueldo = +f.elements['ep-sueldo'].value || 0, tarifa = +f.elements['ep-tarifa'].value || 0;
  const dia = $('#ep-dia', f), hr = $('#ep-hora', f);
  if (dia) dia.textContent = `Se paga ${U.money(sueldo / 30)} por cada día que viene${t === 'medio' ? ' (medio tiempo)' : ''}.`;
  if (hr) hr.textContent = `Un turno de ${horas.toLocaleString('es-PE', { maximumFractionDigits: 2 })} h son ${U.money(horas * tarifa)}. Referencia por ley: ${U.money(tarifaHoraBase())} por hora (sueldo mínimo ÷ 240).`;
}
function guardarEmpleado(form) {
  clearErrs(form); let ok = true;
  const nombre = val(form, 'ep-nombre');
  const pago = (form.querySelector('input[name=ep-pago]:checked') || {}).value || 'completo';
  const atiende = form.elements['ep-atiende'].checked;
  let servs = $$('input[name=ep-serv]:checked', form).map(x => x.value);
  if (servs.length === $$('input[name=ep-serv]', form).length) servs = []; // todos marcados = cualquiera (incluye los servicios nuevos)
  const cats = [...new Set(servs.map(id => Q.serv(id)?.catId).filter(Boolean))], dias = $$('input[name=ep-dia]:checked', form).map(x => +x.value);
  if (!nombre) ok = err(form, 'ep-nombre', 'Escribe el nombre.');
  if ((atiende || pago !== 'dueno') && !dias.length) { ok = false; form.querySelector('.dias-box').insertAdjacentHTML('beforeend', '<p class="error">Elige al menos un día que trabaja.</p>'); }
  if (val(form, 'ep-ini') >= val(form, 'ep-fin')) ok = err(form, 'ep-fin', 'La salida debe ser después de la entrada.');
  const sueldo = +val(form, 'ep-sueldo'), tarifa = +val(form, 'ep-tarifa');
  if ((pago === 'completo' || pago === 'medio') && !(sueldo > 0)) ok = err(form, 'ep-sueldo', 'Escribe el sueldo mensual.');
  if (pago === 'horas' && !(tarifa > 0)) ok = err(form, 'ep-tarifa', 'Escribe cuánto se paga por hora.');
  const tel = val(form, 'ep-tel').replace(/\D/g, ''), email = val(form, 'ep-email');
  if (tel && !/^9\d{8}$/.test(tel)) ok = err(form, 'ep-tel', 'El celular debe tener 9 dígitos y empezar con 9.');
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) ok = err(form, 'ep-email', 'Revisa el correo.');
  if (pago === 'dueno' && Q.dueno() && Q.dueno().id !== val(form, 'eid')) ok = err(form, 'ep-nombre', `${Q.dueno().nombre} ya está registrada como dueña o dueño. Cámbiala primero a otro tipo.`);
  if (!ok) { focusFirstErr(form); return; }
  const data = { nombre, rol: val(form, 'ep-rol') || (pago === 'dueno' ? 'Dueña' : pago === 'admin' ? 'Administradora' : 'Estilista'), telefono: tel, email, comision: pago === 'dueno' ? 0 : (+val(form, 'ep-com') || 0), comisionMin: +val(form, 'ep-commin') || 30, pago, dueno: pago === 'dueno', admin: pago === 'admin', atiende, sueldoBase: pago === 'completo' || pago === 'medio' ? sueldo : 0, tarifaHora: pago === 'horas' ? tarifa : 0, cats, servs, dias, inicio: val(form, 'ep-ini'), fin: val(form, 'ep-fin'), cumple: val(form, 'ep-cumple') ? val(form, 'ep-cumple').slice(5) : '' };
  const id = val(form, 'eid');
  if (id) Object.assign(Q.emp(id), data); else S.empleados.push({ id: U.uid('e'), ...data });
  $('#app').dataset.shell = ''; // vuelve a dibujar la barra lateral con el nombre de la dueña
  closeSheet(true); commit(pago === 'dueno' ? 'Tus datos quedaron guardados' : id ? 'Empleado actualizado' : 'Empleado agregado');
}
/* ================= FINANZAS ================= */
function vFinanzas() {
  const p = ui.fin.periodo;
  const [a, b] = rango(p), [pa, pb] = rangoPrevio(p);
  const st = stats(a, b), pv = stats(pa, pb);
  const T = U.today();
  // meses
  const meses = [];
  for (let m = 4; m >= 0; m--) {
    const d = U.parse(T); d.setDate(1); d.setMonth(d.getMonth() - m);
    const ini = U.ymd(d); const e = new Date(d); e.setMonth(e.getMonth() + 1); e.setDate(0); const fin = U.ymd(e) > T ? T : U.ymd(e);
    const s = stats(ini, fin);
    meses.push({ label: U.MESES[d.getMonth()], v: s.ingresos, v2: s.gastos + s.personal, today: m === 0, tip: `<b>${U.MESES_L[d.getMonth()]}${m === 0 ? ' (en curso)' : ''}</b><br>Ingresos ${U.money0(s.ingresos)}<br>Gastos y personal ${U.money0(s.gastos + s.personal)}<br>Utilidad ${U.money0(s.utilidad)}` });
  }
  const metodos = METODOS.map(m => [m, st.porMetodo[m] || 0]).sort((x, y) => y[1] - x[1]);
  const maxM = metodos[0][1] || 1;
  const insumos = U.sum(st.vs, v => U.sum(v.items, it => { const o = Q.opt(it.servId, it.opId); return o && o.usa ? U.sum(o.usa, ([pid, q]) => (Q.prod(pid)?.costo || 0) * q) : 0; }));
  const gastos = Q.gastosEn(a, b).sort((x, y) => y.fecha.localeCompare(x.fecha));
  const porCat = {}; gastos.forEach(g => porCat[g.categoria] = (porCat[g.categoria] || 0) + g.monto);
  const cmp = 'Comparado con ' + PERIODO_TXT[p];
  return `<div class="page-head"><div><h1>Finanzas</h1><p>Ingresos, gastos, comisiones y utilidad estimada.</p></div>
  <div class="actions">${seg('Periodo', p, [['semana', 'Semana'], ['mes', 'Este mes'], ['mes-anterior', 'Mes anterior']], 'fin-periodo')}<button type="button" class="btn btn-primary" data-act="gasto-nuevo">${ic('plus')}Registrar gasto</button></div></div>
  <section class="kpis k4" aria-label="Resumen financiero">
    <div class="kpi"><div class="kpi-label">Ingresos cobrados</div><div class="kpi-value" data-count>${U.money0(st.ingresos)}</div><div class="kpi-sub">${delta(st.ingresos, pv.ingresos, false, cmp)}${st.pendiente ? `<span>+ ${U.money0(st.pendiente)} por cobrar</span>` : ''}</div></div>
    <div class="kpi"><div class="kpi-label">Gastos</div><div class="kpi-value" data-count>${U.money0(st.gastos)}</div><div class="kpi-sub">${delta(st.gastos, pv.gastos, true, cmp)}</div></div>
    <div class="kpi"><div class="kpi-label">Personal</div><div class="kpi-value" data-count>${U.money0(st.personal)}</div><div class="kpi-sub"><span>Sueldos ${U.money0(st.sueldos)} · Comisiones ${U.money0(st.comisiones)}</span></div></div>
    <div class="kpi"><div class="kpi-label">Utilidad estimada</div><div class="kpi-value" data-count>${U.money0(st.utilidad)}</div><div class="kpi-sub">${delta(st.utilidad, pv.utilidad, false, cmp)}<span>margen ${pctTxt(st.margen)}</span></div></div>
  </section>
  <div class="cols cols-2 section">
    <section class="panel chart-panel" aria-labelledby="t-meses"><div class="panel-head"><div><h2 id="t-meses">Ingresos y gastos por mes</h2><p>Gastos incluye sueldos y comisiones.</p></div><div class="legend"><span><i></i>Ingresos</span><span><i class="alt"></i>Gastos y personal</span></div></div>
    ${barChart(meses, { pair: true })}</section>
    ${cierreCaja()}
  </div>
  <div class="cols cols-3 section">
    <section class="panel" aria-labelledby="t-fmet"><div class="panel-head"><h2 id="t-fmet">Ingresos por método</h2></div>
      <ol class="rank">${metodos.map(([m, v]) => `<li><span class="name">${m}</span><span class="val num">${U.money0(v)}</span><span class="meter"><i style="width:${v / maxM * 100}%"></i></span></li>`).join('')}</ol></section>
    <section class="panel" aria-labelledby="t-fcom"><div class="panel-head"><h2 id="t-fcom">Personal</h2></div>
      <ul class="list">${planilla(a, b).map(n => { const x = st.porEmp[n.e.id] || { comision: 0, ventas: 0 }; return `<li><span class="t"><b>${h(n.e.nombre)}</b><span>${pl(n.vino, 'día', 'días')} · ${U.money0(n.sueldo)} + comisión ${U.money0(x.comision)}</span></span><b class="num">${U.money(n.sueldo + x.comision)}</b></li>`; }).join('')}</ul>
      <a class="btn btn-sm" href="#empleados" data-act="emp-tab" data-v="sueldos" style="margin-top:12px">Ver sueldos</a></section>
    <section class="panel" aria-labelledby="t-frent"><div class="panel-head"><h2 id="t-frent">Rentabilidad</h2></div>
      <dl class="kv"><dt>Ingresos</dt><dd class="num">${U.money(st.ingresos)}</dd><dt>Insumos usados (estimado)</dt><dd class="num">− ${U.money(insumos)}</dd><dt>Sueldos por días</dt><dd class="num">− ${U.money(st.sueldos)}</dd><dt>Comisiones</dt><dd class="num">− ${U.money(st.comisiones)}</dd>
      ${Object.entries(porCat).filter(([c]) => c !== 'Productos' && c !== 'Personal').map(([c, v]) => `<dt>${h(c)}</dt><dd class="num">− ${U.money(v)}</dd>`).join('')}</dl>
      <div class="sum-row total" style="font-size:1rem"><span>Utilidad después de insumos</span><span class="num">${U.money(st.ingresos - insumos - st.personal - U.sum(Object.entries(porCat).filter(([c]) => c !== 'Productos' && c !== 'Personal'), x => x[1]))}</span></div>
      <p class="small muted">Usa el costo real de los insumos que gastó cada servicio, en lugar de las compras del periodo.</p></section>
  </div>
  <section class="section" aria-labelledby="t-gastos"><div class="section-head"><h2 id="t-gastos">Gastos del periodo</h2><p>${gastos.length} registros · ${U.money(st.gastos)}</p></div>
  ${gastos.length ? `<div class="table-wrap"><table class="data stack-sm"><thead><tr><th>Concepto</th><th>Fecha</th><th>Categoría</th><th>Método</th><th class="r">Monto</th><th class="r"><span class="sr">Eliminar</span></th></tr></thead><tbody>${gastos.map(g => `<tr>${td('Concepto', `<span class="strong">${h(g.concepto)}</span>`, 'main-cell')}${td('Fecha', U.fdate(g.fecha))}${td('Categoría', h(g.categoria))}${td('Método', h(g.metodo))}${td('Monto', U.money(g.monto), 'r num m-end')}${td('Eliminar', `<button type="button" class="btn btn-ghost btn-sm btn-danger-text del-btn" data-act="gasto-borrar" data-id="${g.id}" aria-label="Eliminar gasto ${h(g.concepto)} (pide código de autorización)" title="Pide el código de la dueña, el dueño o un administrador(a)">${ic('trash', 'ico-sm')}<span>Eliminar</span></button>`, 'r m-act')}</tr>`).join('')}</tbody></table></div><p class="small muted with-ic" style="margin-top:10px">${ic('lock', 'ico-sm')}<span>Para eliminar un gasto se pide el código de la dueña, el dueño o un administrador(a). Queda en el historial y se puede recuperar desde la papelera en Ajustes.</span></p>` : `<div class="table-wrap"><div class="empty"><b>Sin gastos en este periodo</b>Registra alquiler, servicios o compras con “Registrar gasto”.</div></div>`}</section>
  ${S.cierres.length ? `<section class="section"><div class="section-head"><h2>Cierres de caja</h2></div><div class="table-wrap"><table class="data stack-sm"><thead><tr><th>Fecha</th><th class="r">Ventas del día</th><th class="r">Efectivo esperado</th><th class="r">Contado</th><th class="r">Diferencia</th></tr></thead><tbody>${[...S.cierres].reverse().map(c => `<tr>${td('Fecha', `<span class="strong">${U.fdate(c.fecha)}</span> <span class="muted">${c.hora}</span>`, 'main-cell')}${td('Ventas del día', U.money(c.total), 'r num m-lab')}${td('Efectivo esperado', U.money(c.esperado), 'r num m-lab')}${td('Contado', U.money(c.contado), 'r num m-lab')}${td('Diferencia', `<span class="${Math.abs(c.diferencia) < 0.01 ? '' : 'strong'}" style="color:${c.diferencia < -0.009 ? 'var(--bad)' : 'inherit'}">${U.money(c.diferencia)}</span>`, 'r num m-end')}</tr>`).join('')}</tbody></table></div></section>` : ''}`;
}
function cajaHoy() {
  const T = U.today();
  const por = {}; METODOS.forEach(m => por[m] = 0); let total = 0; const vs = new Set();
  S.ventas.forEach(v => Q.pagos(v).forEach(p => { if ((p.fecha || v.fecha) !== T) return; por[p.metodo] = (por[p.metodo] || 0) + (+p.monto || 0); total += +p.monto || 0; vs.add(v.id); }));
  const gastosEf = U.sum(S.gastos.filter(g => g.fecha === T && g.metodo === 'Efectivo'), g => g.monto);
  return { por, gastosEf, total, esperado: SALON.fondoCaja + (por.Efectivo || 0) - gastosEf, n: vs.size };
}
function cierreCaja() {
  const T = U.today();
  const c = cajaHoy();
  const hecho = S.cierres.find(x => x.fecha === T);
  return `<section class="panel" aria-labelledby="t-caja"><div class="panel-head"><div><h2 id="t-caja">Cierre de caja de hoy</h2><p>${pl(c.n, 'venta cobrada', 'ventas cobradas')} · ${U.money(c.total)}</p></div></div>
  <dl class="kv">${METODOS.map(m => `<dt>${m}</dt><dd class="num">${U.money(c.por[m])}</dd>`).join('')}</dl>
  <div class="hr"></div>
  <dl class="kv"><dt>Fondo inicial</dt><dd class="num">${U.money(SALON.fondoCaja)}</dd><dt>Gastos pagados en efectivo</dt><dd class="num">− ${U.money(c.gastosEf)}</dd><dt>Efectivo esperado en caja</dt><dd class="num" style="font-size:1.1rem">${U.money(c.esperado)}</dd></dl>
  ${hecho ? `<div class="note" style="margin-top:14px">${ic('check')}<span>Caja cerrada a las ${hecho.hora}. Contado ${U.money(hecho.contado)}, diferencia ${U.money(hecho.diferencia)}.</span></div>` : `<form data-form="caja" class="stack" style="margin-top:14px"><div class="field"><label for="cj-contado">Efectivo contado</label><input class="input num" id="cj-contado" name="cj-contado" type="number" min="0" step="0.1" inputmode="decimal" data-in="caja" placeholder="${c.esperado.toFixed(2)}"><span class="hint" id="cj-dif" aria-live="polite">Cuenta el efectivo y escribe el total.</span></div><button type="submit" class="btn btn-dark">Cerrar caja</button></form>`}
  </section>`;
}
function gastoSheet() {
  openSheet({
    title: 'Registrar gasto', form: 'gasto', body: `<div class="stack">
    <div class="field"><label for="gs-concepto">Concepto</label><input class="input" id="gs-concepto" name="gs-concepto" placeholder="Ej. Recibo de luz de noviembre"></div>
    <div class="grid-2"><div class="field"><label for="gs-monto">Monto (S/)</label><input class="input num" id="gs-monto" name="gs-monto" type="number" min="0" step="0.1" inputmode="decimal"></div>
    <div class="field"><label for="gs-fecha">Fecha</label><input class="input" id="gs-fecha" name="gs-fecha" type="date" value="${U.today()}" max="${U.today()}"></div>
    <div class="field"><label for="gs-cat">Categoría</label>${selectHTML('gs-cat', ['Local', 'Servicios', 'Productos', 'Operación', 'Marketing', 'Personal', 'Otros'], 'Servicios')}</div>
    <div class="field"><label for="gs-met">Pagado con</label>${selectHTML('gs-met', METODOS, 'Efectivo')}</div></div></div>`,
    foot: `<button type="button" class="btn" data-act="sheet-close">Cancelar</button><button type="submit" class="btn btn-primary">${ic('check')}Guardar gasto</button>`,
  });
}
function guardarGasto(form) {
  clearErrs(form); let ok = true;
  const concepto = val(form, 'gs-concepto'), monto = +val(form, 'gs-monto');
  if (!concepto) ok = err(form, 'gs-concepto', 'Describe el gasto.');
  if (!(monto > 0)) ok = err(form, 'gs-monto', 'El monto debe ser mayor a 0.');
  if (!val(form, 'gs-fecha')) ok = err(form, 'gs-fecha', 'Indica la fecha.');
  if (!ok) { focusFirstErr(form); return; }
  S.gastos.push({ id: U.uid('g'), fecha: val(form, 'gs-fecha'), concepto, categoria: val(form, 'gs-cat'), monto, metodo: val(form, 'gs-met') });
  closeSheet(true); commit('Gasto registrado');
}

/* ================= REPORTES ================= */
function repData() {
  if (!ui.rep) { const [a, b] = rango('mes'); ui.rep = { desde: a, hasta: b, emp: '', serv: '' }; }
  const r = ui.rep;
  const match = it => (!r.emp || it.empId === r.emp) && (!r.serv || it.servId === r.serv);
  const vs = Q.ventasEn(r.desde, r.hasta).filter(v => v.items.some(match));
  const pag = vs.filter(v => Q.pagado(v) > 0);
  const ingresos = U.sum(pag, v => U.sum(v.items.filter(match), i => i.precio - i.descuento) * Math.min(1, Q.pagado(v) / (Q.ventaTotal(v) || 1)));
  const serv = {}, emp = {}, cli = {};
  for (const v of vs) {
    for (const it of v.items.filter(match)) {
      const k = it.servId; (serv[k] = serv[k] || { n: 0, monto: 0 }); serv[k].n++; serv[k].monto += it.precio - it.descuento;
      const e = (emp[it.empId] = emp[it.empId] || { n: 0, monto: 0, com: 0 }); e.n++; e.monto += it.precio - it.descuento; e.com += Q.comision(it);
    }
    const c = (cli[v.clienteId] = cli[v.clienteId] || { n: 0, monto: 0 }); c.n++; c.monto += U.sum(v.items.filter(match), i => i.precio - i.descuento);
  }
  const gastos = Q.gastosEn(r.desde, r.hasta);
  const porCat = {}; gastos.forEach(g => porCat[g.categoria] = (porCat[g.categoria] || 0) + g.monto);
  const comisiones = U.sum(Object.values(emp), e => e.com);
  delete porCat.Personal;
  const tot = U.sum(Object.values(porCat), v => v);
  const sueldos = U.sum(planilla(r.desde, r.hasta).filter(n => !r.emp || n.e.id === r.emp), n => n.sueldo);
  return { r, vs, ingresos, ticket: pag.length ? ingresos / pag.length : 0, serv, emp, cli, porCat, comisiones, sueldos, gastos: tot, utilidad: ingresos - tot - comisiones - sueldos, filtrado: !!(r.emp || r.serv) };
}
function vReportes() {
  const d = repData(), r = d.r;
  const servRows = Object.entries(d.serv).sort((a, b) => b[1].n - a[1].n);
  const empRows = Object.entries(d.emp).sort((a, b) => b[1].monto - a[1].monto);
  const cliRows = Object.entries(d.cli).sort((a, b) => b[1].n - a[1].n || b[1].monto - a[1].monto).slice(0, 10);
  const days = U.diffDays(r.desde, r.hasta) + 1;
  let chart = '';
  if (days <= 45 && days > 1) {
    const cols = [];
    for (let i = 0; i < days; i++) { const f = U.addDays(r.desde, i); const v = U.sum(d.vs.filter(x => x.fecha === f && Q.pagado(x) > 0), x => U.sum(x.items.filter(it => (!r.emp || it.empId === r.emp) && (!r.serv || it.servId === r.serv)), it => it.precio - it.descuento)); cols.push({ label: String(U.parse(f).getDate()), v, today: f === U.today(), tip: `<b>${U.fdate(f)}</b><br>${U.money0(v)}` }); }
    chart = `<section class="panel section chart-panel" aria-labelledby="t-rdia"><div class="panel-head"><h2 id="t-rdia">Ingresos por día</h2></div>${barChart(cols)}</section>`;
  }
  return `<div class="page-head"><div><h1>Reportes</h1><p>Filtra por fecha, empleado o servicio.</p></div>
  <div class="actions"><button type="button" class="btn" data-act="rep-copiar">${ic('copy')}Copiar</button><button type="button" class="btn" data-act="rep-pdf">${ic('receipt')}PDF</button><button type="button" class="btn btn-primary" data-act="rep-excel">${ic('chart')}Excel</button></div></div>
  <section class="panel" aria-label="Filtros"><div class="grid-3 rep-filtros">
    <div class="field"><label for="rp-desde">Desde</label><input class="input" id="rp-desde" type="date" value="${r.desde}" max="${r.hasta}" data-ch="rep" data-k="desde"></div>
    <div class="field"><label for="rp-hasta">Hasta</label><input class="input" id="rp-hasta" type="date" value="${r.hasta}" min="${r.desde}" max="${U.today()}" data-ch="rep" data-k="hasta"></div>
    <div class="field"><label for="rp-emp">Empleado</label>${selectHTML('rp-emp', [{ v: '', l: 'Todos' }, ...S.empleados.map(e => ({ v: e.id, l: e.nombre }))], r.emp, 'data-ch="rep" data-k="emp"')}</div>
    <div class="field"><label for="rp-serv">Servicio</label>${selectHTML('rp-serv', [{ v: '', l: 'Todos' }, ...S.servicios.map(s => ({ v: s.id, l: s.nombre }))], r.serv, 'data-ch="rep" data-k="serv"')}</div>
  </div><div class="chips" style="margin-top:14px">${[['mes', 'Este mes'], ['mes-anterior', 'Mes anterior'], ['90', 'Últimos 90 días']].map(([v, l]) => `<button type="button" class="chip" data-act="rep-rango" data-v="${v}">${l}</button>`).join('')}</div></section>
  <section class="kpis k4 section" aria-label="Resumen del reporte">
    <div class="kpi"><div class="kpi-label">Ventas</div><div class="kpi-value" data-count>${d.vs.length}</div><div class="kpi-sub">${days} días</div></div>
    <div class="kpi"><div class="kpi-label">Ingresos</div><div class="kpi-value" data-count>${U.money0(d.ingresos)}</div></div>
    <div class="kpi"><div class="kpi-label">Ticket promedio</div><div class="kpi-value" data-count>${U.money(d.ticket)}</div></div>
    <div class="kpi"><div class="kpi-label">${d.filtrado ? 'Comisiones' : 'Utilidad estimada'}</div><div class="kpi-value" data-count>${U.money0(d.filtrado ? d.comisiones : d.utilidad)}</div></div>
  </section>
  ${chart}
  <div class="cols cols-even section">
    ${repTabla('Servicios más vendidos', ['Servicio', 'Cantidad', 'Ingresos'], servRows.map(([k, x]) => [Q.serv(k).nombre, x.n, U.money(x.monto)]))}
    ${repTabla('Rendimiento por empleado', ['Empleado', 'Servicios', 'Ventas', 'Comisión'], empRows.map(([k, x]) => [Q.emp(k).nombre, x.n, U.money(x.monto), U.money(x.com)]))}
    ${repTabla('Clientes frecuentes', ['Cliente', 'Visitas', 'Gastado'], cliRows.map(([k, x]) => [Q.cli(k).nombre, x.n, U.money(x.monto)]))}
    ${repTabla('Gastos y utilidad', ['Concepto', 'Monto'], [['Ingresos cobrados', U.money(d.ingresos)], ...Object.entries(d.porCat).map(([c, v]) => ['Gastos: ' + c, '− ' + U.money(v)]), ['Sueldos por días', '− ' + U.money(d.sueldos)], ['Comisiones', '− ' + U.money(d.comisiones)], ['Utilidad estimada', U.money(d.utilidad)]])}
  </div>
  <p class="small muted with-ic" style="margin-top:16px">${ic('sparkle', 'ico-sm')}<span><b>Excel</b> descarga un archivo .xlsx con hojas de resumen, ventas, pagos, servicios, empleados, clientes, citas, gastos e inventario. <b>PDF</b> abre la vista de impresión: elige “Guardar como PDF”. Ambos usan los filtros de arriba y comparan con el periodo anterior.</span></p>`;
}
function repTabla(title, heads, rows) {
  const id = 't-' + title.replace(/\W/g, '').toLowerCase();
  return `<section class="table-wrap" aria-labelledby="${id}" data-rep="${h(title)}"><div class="panel-head" style="padding:16px 16px 0"><h2 id="${id}">${h(title)}</h2></div>
  ${rows.length ? `<table class="data stack-sm"><thead><tr>${heads.map((x, i) => `<th class="${i ? 'r' : ''}">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => td(heads[i], i ? `<span class="num">${h(c)}</span>` : `<span class="strong">${h(c)}</span>`, i ? (i === r.length - 1 ? 'r m-end' : 'r m-lab') : 'main-cell')).join('')}</tr>`).join('')}</tbody></table>` : `<div class="empty"><b>Sin datos</b>No hay movimientos con esos filtros.</div>`}</section>`;
}
function repTSV() {
  const r = ui.rep;
  let out = `Reporte Mi Salón\t${r.desde} a ${r.hasta}\n`;
  $$('[data-rep]').forEach(sec => {
    out += '\n' + sec.dataset.rep + '\n';
    $$('tr', sec).forEach(tr => { out += $$('th,td', tr).map(c => c.textContent.trim().replace(/\s+/g, ' ')).join('\t') + '\n'; });
  });
  return out;
}

/* ================= FIDELIZACIÓN ================= */
function vFidelizacion() {
  const T = U.today(), mes = T.slice(5, 7);
  const datos = S.clientes.map(c => {
    const vs = Q.ventasCliente(c.id).map(v => v.fecha).sort();
    const v90 = vs.filter(f => f >= U.addDays(T, -90)).length;
    const gaps = []; for (let i = 1; i < vs.length; i++) { const g = U.diffDays(vs[i - 1], vs[i]); if (g > 0) gaps.push(g); }
    return { c, r: Q.resumenCliente(c.id), v90, freq: gaps.length ? U.sum(gaps, x => x) / gaps.length : 0 };
  });
  const frecuentes = datos.filter(x => x.v90 >= 3).sort((a, b) => b.v90 - a.v90);
  const inactivos = datos.filter(x => x.r.ultima && U.diffDays(x.r.ultima, T) >= 60).sort((a, b) => a.r.ultima.localeCompare(b.r.ultima));
  const hoyMD = T.slice(5);
  const cumples = datos.filter(x => x.c.cumple && x.c.cumple.slice(0, 2) === mes).sort((a, b) => ((a.c.cumple < hoyMD) - (b.c.cumple < hoyMD)) || a.c.cumple.localeCompare(b.c.cumple));
  const conFreq = datos.filter(x => x.freq);
  const freqProm = conFreq.length ? U.sum(conFreq, x => x.freq) / conFreq.length : 0;
  const inactAut = inactivos.filter(x => x.c.promos).length;
  const pTe = promoPara('60+'), pCum = promoPara('Cumple');
  return `<div class="page-head"><div><h1>Fidelización</h1><p>Quién vuelve, quién se está alejando y cómo escribirles por WhatsApp.</p></div>
  <div class="actions"><button type="button" class="btn btn-primary" data-act="promo-nueva">${ic('plus')}Nueva promoción</button></div></div>
  <section class="kpis k4" aria-label="Indicadores de fidelización">
    <div class="kpi"><div class="kpi-label">Clientes frecuentes</div><div class="kpi-value" data-count>${frecuentes.length}</div><div class="kpi-sub">3 o más visitas en 90 días</div></div>
    <div class="kpi"><div class="kpi-label">Vuelven cada</div><div class="kpi-value" data-count>${Math.round(freqProm)} días</div><div class="kpi-sub">promedio entre visitas</div></div>
    <div class="kpi"><div class="kpi-label">Sin venir 60+ días</div><div class="kpi-value" data-count>${inactivos.length}</div><div class="kpi-sub">${inactAut} aceptan promociones</div></div>
    <div class="kpi"><div class="kpi-label">Cumplen este mes</div><div class="kpi-value" data-count>${cumples.length}</div><div class="kpi-sub">${U.MESES_L[+mes - 1]}</div></div>
  </section>
  <div class="cols cols-even section">
    <section class="panel" aria-labelledby="t-inact"><div class="panel-head"><div><h2 id="t-inact">Llevan tiempo sin venir</h2><p>${pTe ? `Con la promoción “${h(pTe.titulo)}”, solo a quienes aceptaron promociones.` : 'Invítalos por WhatsApp con el mensaje “Te extrañamos” (editable en Ajustes).'}</p></div></div>
      ${inactivos.length ? `<ul class="list">${inactivos.slice(0, 10).map(x => { const txt = pTe ? promoTexto(pTe, x.c) : llenar(SALON.plantilla('extranamos'), { nombre: nombre1(x.c) }); return `<li>${avatar(x.c.nombre)}<span class="t"><b><a href="#cliente-${x.c.id}">${h(x.c.nombre)}</a></b><span>Última visita ${hace(x.r.ultima)} · ${U.money0(x.r.total)} gastados</span></span>${x.c.promos || !pTe ? waBtn(x.c.telefono, txt, { cid: x.c.id, tipo: pTe ? 'Promoción' : 'Chat', label: 'Invitar' }) : '<span class="pill">Sin autorización</span>'}</li>`; }).join('')}</ul>` : `<div class="empty"><b>Nadie se está alejando</b>Todos tus clientes vinieron en los últimos 60 días.</div>`}</section>
    <section class="panel" aria-labelledby="t-cumple"><div class="panel-head"><div><h2 id="t-cumple">Cumpleaños de ${U.MESES_L[+mes - 1]}</h2><p>${pCum ? `A quienes lo autorizaron se les envía la promoción “${h(pCum.titulo)}”.` : 'Se envía el saludo. Para incluir un descuento, activa una promoción para “Cumpleañeros del mes”.'}</p></div></div>
      ${cumples.length ? `<ul class="list">${cumples.slice(0, 10).map(x => { const [m, d] = x.c.cumple.split('-'); const txt = x.c.promos && pCum ? promoTexto(pCum, x.c) : llenar(SALON.plantilla('cumpleanos'), { nombre: nombre1(x.c) }); return `<li class="${x.c.cumple < hoyMD ? 'is-past' : ''}"><span class="time num">${x.c.cumple === hoyMD ? 'Hoy' : +d + ' ' + U.MESES[+m - 1]}</span><span class="t"><b><a href="#cliente-${x.c.id}">${h(x.c.nombre)}</a></b><span>${x.c.cumple < hoyMD ? 'Ya pasó · ' : ''}${pl(x.r.visitas, 'visita', 'visitas')}${x.c.promos && pCum ? ' · con promoción' : ' · solo saludo'}</span></span>${waBtn(x.c.telefono, txt, { cid: x.c.id, tipo: x.c.promos ? 'Cumpleaños' : 'Chat', label: 'Saludar' })}</li>`; }).join('')}</ul>` : `<div class="empty"><b>Nadie cumple años este mes</b></div>`}</section>
  </div>
  <section class="panel section" aria-labelledby="t-promos"><div class="panel-head"><div><h2 id="t-promos">Promociones</h2><p>Las activas se ven en el portal del cliente. “Enviar” te muestra a quién escribir.</p></div></div>
    ${S.promociones.length ? `<ul class="list promo-admin">${S.promociones.map(p => { const st = promoEstado(p); return `<li class="${p.activa ? '' : 'is-off'}"><button type="button" class="t t-btn" data-act="promo-editar" data-id="${p.id}"><b>${h(p.titulo)} <span class="pill ${st[1]}">${st[0]}</span></b><span>${h(p.detalle)}</span><span class="small muted">${h(p.publico)} · del ${U.fshort(p.desde)} al ${U.fshort(p.hasta)}${p.descuento ? ' · ' + p.descuento + '%' : ''}</span></button><span class="row promo-acts"><label class="switch"><input type="checkbox" ${p.activa ? 'checked' : ''} data-ch="promo-activa" data-id="${p.id}" aria-label="Promoción ${h(p.titulo)} activa"><span class="track"></span></label><button type="button" class="btn btn-sm btn-icon" data-act="promo-editar" data-id="${p.id}" aria-label="Editar ${h(p.titulo)}">${ic('edit', 'ico-sm')}</button><button type="button" class="btn btn-sm" data-act="promo-enviar" data-id="${p.id}" ${p.activa ? '' : 'disabled'}>${ic('wa', 'ico-sm')}Enviar</button></span></li>`; }).join('')}</ul>` : `<div class="empty"><b>Aún no tienes promociones</b>Crea una con “Nueva promoción”.</div>`}</section>
  <section class="section" aria-labelledby="t-frec"><div class="section-head"><h2 id="t-frec">Clientes frecuentes</h2><p>Un mensaje de agradecimiento las hace sentir especiales.</p></div>
  <div class="table-wrap"><table class="data stack-sm"><thead><tr><th>Cliente</th><th class="r">Visitas en 90 días</th><th class="r">Vuelve cada</th><th class="r">Total gastado</th><th class="r"><span class="sr">WhatsApp</span></th></tr></thead><tbody>
  ${frecuentes.slice(0, 12).map(x => `<tr class="link" data-act="go" data-go="cliente-${x.c.id}" tabindex="0">${td('Cliente', `<span class="strong">${h(x.c.nombre)}</span>`, 'main-cell')}${td('Visitas en 90 días', x.v90, 'r num m-lab')}${td('Vuelve cada', x.freq ? Math.round(x.freq) + ' días' : '—', 'r num m-lab')}${td('Total gastado', U.money(x.r.total), 'r num m-end')}${td('WhatsApp', waBtn(x.c.telefono, llenar(SALON.plantilla('agradecimiento'), { nombre: nombre1(x.c) }), { cid: x.c.id, label: 'Agradecer' }), 'r m-act')}</tr>`).join('')}
  </tbody></table></div></section>`;
}
function destinatarios(p) {
  const T = U.today(), mes = T.slice(5, 7);
  return S.clientes.filter(c => {
    if (p.publico.startsWith('Cumple')) return c.cumple && c.cumple.slice(0, 2) === mes;
    if (p.publico.includes('60+')) { const r = Q.resumenCliente(c.id); return r.ultima && U.diffDays(r.ultima, T) >= 60; }
    if (p.publico.startsWith('Frecuentes')) return Q.ventasCliente(c.id).filter(v => v.fecha >= U.addDays(T, -90)).length >= 3;
    return true;
  });
}
function promoTexto(p, c) { return llenar(p.mensaje && p.mensaje.trim() ? p.mensaje : SALON.plantilla('promocion'), { nombre: nombre1(c), titulo: p.titulo, detalle: p.detalle, descuento: (p.descuento || 0) + '%', hasta: U.fshort(p.hasta), desde: U.fshort(p.desde) }); }
function promoVigente(p) { const T = U.today(); return p.activa && p.desde <= T && p.hasta >= T; }
function promoPara(grupo) { return S.promociones.find(p => promoVigente(p) && (p.publico || '').includes(grupo)); }
function promoEstado(p) { const T = U.today(); if (!p.activa) return ['Apagada', '']; if (p.hasta < T) return ['Vencida', 'bad']; if (p.desde > T) return ['Programada', 'warn']; return ['Vigente', 'ok']; }
const PROMO_PUBLICOS = ['Todos los clientes', 'Clientes sin visitar 60+ días', 'Cumpleañeros del mes', 'Frecuentes'];
const PROMO_VARS = ['nombre', 'titulo', 'detalle', 'descuento', 'hasta', 'salon'];
// Chips que insertan {variable} en el texto donde está el cursor
function varChips(target, vars) { return `<div class="var-chips" role="group" aria-label="Insertar dato">${vars.map(v => `<button type="button" class="var-chip" data-act="var-insert" data-target="${target}" data-v="${v}">{${v}}</button>`).join('')}</div>`; }
function promoEnviarSheet(id) {
  const p = S.promociones.find(x => x.id === id); if (!p) return;
  const todos = destinatarios(p), aut = todos.filter(c => c.promos);
  openSheet({
    title: 'Enviar promoción', body: `<h3>${h(p.titulo)}</h3><p class="muted small" style="margin:4px 0 14px">${h(p.publico)} · ${h(p.detalle)}</p>
    <div class="note">${ic('wa')}<span><b>${aut.length}</b> de ${todos.length} clientes de este grupo aceptaron promociones. Toca “Enviar” en cada uno: se abre su chat de WhatsApp con el mensaje listo.</span></div>
    ${aut.length ? `<ul class="list" style="margin-top:8px">${aut.map(c => `<li>${avatar(c.nombre)}<span class="t"><b>${h(c.nombre)}</b><span>${U.phone(c.telefono)}</span></span>${waBtn(c.telefono, promoTexto(p, c), { cid: c.id, tipo: 'Promoción', label: 'Enviar' })}</li>`).join('')}</ul>` : `<div class="empty"><b>Nadie de este grupo aceptó promociones</b>No se le puede enviar publicidad.</div>`}
    <p class="small muted" style="margin-top:12px">En la versión final, con WhatsApp Business Platform, se enviará a todos de una vez.</p>`,
    foot: `<button type="button" class="btn" data-act="sheet-close">Listo</button>`,
  });
}
function promoSheet(id) {
  const T = U.today(), p = id ? S.promociones.find(x => x.id === id) : null;
  const v = p || { titulo: '', detalle: '', descuento: 10, publico: 'Todos los clientes', desde: T, hasta: U.addDays(T, 30), mensaje: '', activa: true };
  openSheet({
    title: p ? 'Editar promoción' : 'Nueva promoción', form: 'promo', formData: p ? `data-id="${p.id}"` : '', body: `<div class="stack">
    <div class="field"><label for="pm-titulo">Título</label><input class="input" id="pm-titulo" name="pm-titulo" value="${h(v.titulo)}" placeholder="Ej. Viernes de color" data-in="promo-prev"></div>
    <div class="field"><label for="pm-detalle">Qué incluye</label><textarea class="textarea" id="pm-detalle" name="pm-detalle" rows="2" placeholder="Ej. 20% en tintes y mechas los viernes." data-in="promo-prev">${h(v.detalle)}</textarea><span class="hint">Así aparece en el portal del cliente.</span></div>
    <div class="grid-2"><div class="field"><label for="pm-desc">Descuento (%)</label><input class="input num" id="pm-desc" name="pm-desc" type="number" min="0" max="100" step="1" value="${+v.descuento || 0}" data-in="promo-prev"></div>
    <div class="field"><label for="pm-pub">Para quién</label>${selectHTML('pm-pub', PROMO_PUBLICOS, v.publico)}</div>
    <div class="field"><label for="pm-desde">Desde</label><input class="input" id="pm-desde" name="pm-desde" type="date" value="${v.desde}" data-in="promo-prev"></div>
    <div class="field"><label for="pm-hasta">Hasta</label><input class="input" id="pm-hasta" name="pm-hasta" type="date" value="${v.hasta}" data-in="promo-prev"></div></div>
    <div class="field"><label for="pm-msg">Mensaje de WhatsApp</label><textarea class="textarea" id="pm-msg" name="pm-msg" rows="3" placeholder="${h(SALON.plantilla('promocion'))}" data-in="promo-prev">${h(v.mensaje || '')}</textarea>
      ${varChips('pm-msg', PROMO_VARS)}<span class="hint">Déjalo vacío para usar el mensaje de promoción por defecto (se edita en Ajustes).</span></div>
    <div class="msg-preview" id="pm-prev" aria-live="polite"></div>
    <label class="switch"><input type="checkbox" name="pm-activa" ${v.activa ? 'checked' : ''}><span class="track"></span><span>Activa (se ve en el portal entre esas fechas)</span></label>
    <p class="small muted">Por WhatsApp solo llega a quienes autorizaron recibir promociones.</p></div>`,
    foot: `${p ? `<button type="button" class="btn btn-ghost btn-danger-text" data-act="promo-borrar" data-id="${p.id}">${ic('trash', 'ico-sm')}Eliminar</button>` : ''}<button type="button" class="btn" data-act="sheet-close">Cancelar</button><button type="submit" class="btn btn-primary">${ic('check')}${p ? 'Guardar cambios' : 'Crear promoción'}</button>`,
  });
  promoPreview();
}
function promoPreview() {
  const f = $('#sheet-root form'), box = $('#pm-prev'); if (!f || !box) return;
  const p = { titulo: val(f, 'pm-titulo') || 'Tu promoción', detalle: val(f, 'pm-detalle') || '…', descuento: +val(f, 'pm-desc') || 0, desde: val(f, 'pm-desde'), hasta: val(f, 'pm-hasta') || U.today(), mensaje: val(f, 'pm-msg') };
  box.innerHTML = `<span class="msg-preview-k">${ic('wa', 'ico-sm')}Vista previa</span><p class="bubble">${h(promoTexto(p, { nombre: 'María Pérez' }))}</p>`;
}
function guardarPromo(form) {
  clearErrs(form); let ok = true;
  const titulo = val(form, 'pm-titulo'), detalle = val(form, 'pm-detalle');
  if (!titulo) ok = err(form, 'pm-titulo', 'Ponle un título.');
  if (!detalle) ok = err(form, 'pm-detalle', 'Cuenta qué incluye.');
  if (val(form, 'pm-hasta') < val(form, 'pm-desde')) ok = err(form, 'pm-hasta', 'Debe terminar después de empezar.');
  if (!ok) { focusFirstErr(form); return; }
  const datos = { titulo, detalle, descuento: +val(form, 'pm-desc') || 0, desde: val(form, 'pm-desde'), hasta: val(form, 'pm-hasta'), publico: val(form, 'pm-pub'), mensaje: val(form, 'pm-msg'), activa: form.elements['pm-activa'].checked };
  const id = form.dataset.id, p = id && S.promociones.find(x => x.id === id);
  if (p) Object.assign(p, datos); else S.promociones.unshift({ id: U.uid('pr'), ...datos });
  closeSheet(true); commit(p ? 'Promoción guardada' : 'Promoción creada');
}

/* ---------- Eliminar con confirmación (dos toques) ---------- */
function pedirConfirmacion(el, txt) {
  if (el.classList.contains('confirm')) return true;
  const orig = el.innerHTML; el.classList.add('confirm'); el.innerHTML = `${ic('trash', 'ico-sm')}${h(txt)}`;
  setTimeout(() => { if (document.contains(el)) { el.classList.remove('confirm'); el.innerHTML = orig; } }, 4500);
  return false;
}
function avisoBorrado(el, txt) {
  const foot = el.closest('.sheet-foot'); const box = document.createElement('p');
  box.className = 'alert-box sheet-alert'; box.innerHTML = `${ic('alert')}<span>${h(txt)}</span>`;
  const prev = foot && foot.parentElement.querySelector('.sheet-alert'); if (prev) prev.remove();
  if (foot) foot.before(box); else toast(txt);
}
// Guarda solo el nombre de lo eliminado para que el historial (ventas, citas pasadas) se siga leyendo bien
function archivar(tipo, id, nombre) { S.ajustes.archivo = S.ajustes.archivo || {}; (S.ajustes.archivo[tipo] = S.ajustes.archivo[tipo] || {})[id] = nombre; }

/* ================= USUARIOS, PERMISOS Y SEGURIDAD ================= */
const ROL_TXT = { dueno: 'Dueña o dueño', admin: 'Administrador(a)', empleado: 'Empleado(a)' };
const PERMISOS = [
  ['finanzas', 'Finanzas y caja', 'Ingresos, gastos, caja y el resumen de dinero del inicio'],
  ['reportes', 'Reportes y exportar', 'Reportes, Excel y PDF'],
  ['inventario', 'Inventario', 'Productos, compras y movimientos'],
  ['empleados', 'Empleados', 'Equipo, asistencia y sueldos'],
  ['servicios', 'Editar servicios', 'Precios, fotos y servicios nuevos'],
  ['clientes_borrar', 'Eliminar clientes', 'Borrar fichas de clientes'],
  ['clientes_contacto', 'Ver celular de clientes', 'Si no, el número aparece oculto'],
  ['fidelizacion', 'Fidelización y promociones', 'Crear y enviar promociones'],
  ['whatsapp', 'WhatsApp', 'Mensajes y avisos a clientes'],
  ['ajustes', 'Ajustes del salón', 'Datos, horario y mensajes'],
  ['usuarios', 'Usuarios', 'Crear usuarios de empleados'],
  ['historial', 'Historial y papelera', 'Ver acciones y recuperar lo borrado'],
];
const PERMISOS_BASE = { admin: Object.fromEntries(PERMISOS.map(([k]) => [k, true])), empleado: { clientes_contacto: true, whatsapp: true } };
const RUTA_PERMISO = { finanzas: 'finanzas', reportes: 'reportes', inventario: 'inventario', empleados: 'empleados', fidelizacion: 'fidelizacion', whatsapp: 'whatsapp', ajustes: ['ajustes', 'usuarios', 'historial'] };
const enNubeAdmin = () => window.NUBE && NUBE.activo;
function permisosRol(rol) { if (rol === 'dueno') return Object.fromEntries(PERMISOS.map(([k]) => [k, true])); return { ...(PERMISOS_BASE[rol] || {}), ...(((S.ajustes || {}).permisos || {})[rol] || {}) }; }
function demoUsuarios() {
  const l = S.ajustes && S.ajustes.usuarios;
  if (Array.isArray(l) && l.length) return l;
  return [{ id: 'u-dueno', nombre: (Q.dueno() && Q.dueno().nombre) || 'Dueña', rol: 'dueno', pin: (S.ajustes && S.ajustes.pin) || '1234', activo: true }];
}
function usuarioActual() {
  if (enNubeAdmin()) return NUBE.usuario() || (NUBE.adminToken() ? { id: 'u-dueno', nombre: 'Dueña', rol: 'dueno' } : null);
  let id = null; try { id = sessionStorage.getItem('salon-admin'); } catch (e) { id = ui.adminDemo ? 'u-dueno' : null; }
  if (!id) return null; if (id === '1') id = 'u-dueno';
  const u = demoUsuarios().find(x => x.id === id); return u ? { id: u.id, nombre: u.nombre, rol: u.rol, empId: u.empId } : null;
}
function puede(k) { const u = usuarioActual(); return !!u && (u.rol === 'dueno' || !!permisosRol(u.rol)[k]); }
function puedeRuta(r) { const p = RUTA_PERMISO[r]; if (!p) return true; return Array.isArray(p) ? p.some(puede) : puede(p); }
const telVisible = tel => puede('clientes_contacto') ? U.phone(tel) : (tel ? '••• ••• ' + String(tel).slice(-3) : '');
const AUTH = {
  async acceso() { if (enNubeAdmin()) return NUBE.usuariosAcceso(); return demoUsuarios().filter(u => u.activo !== false).map(({ pin, ...u }) => u); },
  async entrar(uid, pin) {
    if (enNubeAdmin()) return NUBE.entrarAdmin(pin, uid);
    const u = demoUsuarios().find(x => x.id === uid && x.activo !== false);
    if (!u || u.pin !== pin) throw new Error('PIN incorrecto. Revisa e inténtalo de nuevo.');
    try { sessionStorage.setItem('salon-admin', u.id); } catch (e) { ui.adminDemo = true; }
  },
  salir() { if (enNubeAdmin()) NUBE.salirAdmin(); try { sessionStorage.removeItem('salon-admin'); } catch (e) { } ui.adminDemo = false; },
  async lista() { if (enNubeAdmin()) return NUBE.listaUsuarios(); return demoUsuarios().map(({ pin, ...u }) => u); },
  async guardar(d) {
    if (enNubeAdmin()) return NUBE.guardarUsuario(d);
    const l = demoUsuarios().map(x => ({ ...x }));
    const prev = d.id && l.find(x => x.id === d.id);
    if ((!prev || d.pin) && !/^\d{4,8}$/.test(d.pin || '')) { const e = new Error('El PIN debe tener de 4 a 8 números.'); e.campo = 'us-pin'; throw e; }
    if (prev) Object.assign(prev, { nombre: d.nombre, rol: prev.rol === 'dueno' ? 'dueno' : d.rol, empId: d.empId, activo: prev.rol === 'dueno' ? true : d.activo !== false, ...(d.pin ? { pin: d.pin } : {}) });
    else l.push({ id: U.uid('u'), nombre: d.nombre, rol: d.rol, empId: d.empId, pin: d.pin, activo: d.activo !== false });
    S.ajustes.usuarios = l; if (prev && prev.rol === 'dueno' && d.pin) S.ajustes.pin = d.pin; save(); return l.map(({ pin, ...u }) => u);
  },
  async borrar(id) {
    if (enNubeAdmin()) return NUBE.borrarUsuario(id);
    const l = demoUsuarios().filter(x => x.id !== id || x.rol === 'dueno'); S.ajustes.usuarios = l; save(); return l.map(({ pin, ...u }) => u);
  },
  async autorizar(uid, pin) {
    if (enNubeAdmin()) return NUBE.autorizar(uid, pin);
    const u = demoUsuarios().find(x => x.id === uid && (x.rol === 'dueno' || x.rol === 'admin'));
    if (!u || u.pin !== pin) { const e = new Error('Código incorrecto.'); e.campo = 'au-pin'; throw e; }
    return { nombre: u.nombre, uid: u.id };
  },
};
// Historial de acciones (quién hizo qué y quién lo autorizó)
function registrar(accion, detalle, extra = {}) {
  const u = usuarioActual() || { nombre: 'Sistema', rol: '' };
  S.bitacora = S.bitacora || [];
  S.bitacora.unshift({ id: U.uid('b'), fecha: U.today(), hora: U.nowHM(), usuario: u.nombre, uid: u.id || '', rol: u.rol || '', accion, detalle: String(detalle || '').slice(0, 300), ...extra });
  if (S.bitacora.length > 1500) S.bitacora.length = 1500;
}
// Pide el código (PIN) de la dueña/dueño o de un administrador antes de borrar algo delicado
let autorizacionPendiente = null;
async function pedirAutorizacion(motivo, o = {}) {
  let lista = [];
  try { lista = (await AUTH.acceso()).filter(u => u.rol === 'dueno' || (!o.soloDueno && u.rol === 'admin')); } catch (e) { toast(e.message); return null; }
  if (!lista.length) { toast(o.soloDueno ? 'Primero registra el usuario de la dueña o el dueño en Ajustes → Usuarios.' : 'No hay quién pueda autorizar.'); return null; }
  const yo = usuarioActual();
  return new Promise(resolve => {
    autorizacionPendiente = resolve;
    openSheet({
      title: 'Código de autorización', form: 'autorizar', body: `<div class="stack">
      <div class="note warn">${ic('lock')}<span><b>${h(motivo)}</b><br>${o.soloDueno ? 'Solo la dueña o el dueño puede autorizarlo. ' : ''}Quedará registrado en el historial quién lo autorizó.</span></div>
      <fieldset class="field" style="border:0;padding:0;margin:0"><legend class="label" style="margin-bottom:8px">¿Quién autoriza?</legend><div class="user-pick">${lista.map(u => `<label class="user-opt"><input type="radio" name="au-uid" value="${u.id}" ${(yo && yo.id === u.id) || lista.length === 1 ? 'checked' : ''}><span>${avatar(u.nombre)}<b>${h(u.nombre)}</b><small>${ROL_TXT[u.rol]}</small></span></label>`).join('')}</div></fieldset>
      <div class="field"><label for="au-pin">Su PIN</label><input class="input pin-input" id="au-pin" name="au-pin" type="password" inputmode="numeric" maxlength="8" autocomplete="off"></div></div>`,
      foot: `<button type="button" class="btn" data-act="aut-cancelar">Cancelar</button><button type="submit" class="btn btn-primary">${ic('lock')}Autorizar</button>`,
    });
  });
}
// Cierre de sesión automático por inactividad (minutos configurables en Ajustes)
let ultimoUso = Date.now();
['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(ev => document.addEventListener(ev, () => { ultimoUso = Date.now(); }, { passive: true, capture: true }));
setInterval(() => {
  const min = S && S.ajustes && S.ajustes.inactividad != null ? +S.ajustes.inactividad : 20;
  const r = location.hash.slice(1) || 'portal';
  if (!min || r.startsWith('portal') || r === 'acceso' || !usuarioActual()) return;
  if (Date.now() - ultimoUso > min * 60e3) {
    registrar('Sesión cerrada por inactividad', `Después de ${min} minutos sin uso`); save();
    AUTH.salir(); closeSheet(true); $('#app').dataset.shell = ''; ui.trasAcceso = r; location.hash = 'acceso';
    toast(`Se cerró la sesión por ${min} minutos sin uso. Ingresa tu PIN para seguir.`);
  }
}, 30000);
// Descarga un archivo generado en el navegador
function descargar(nombre, contenido, tipo) {
  const url = URL.createObjectURL(contenido instanceof Blob ? contenido : new Blob([contenido], { type: tipo }));
  const a = document.createElement('a'); a.href = url; a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/* ================= AJUSTES ================= */
const DIAS_ORDEN = [1, 2, 3, 4, 5, 6, 0];
const MUESTRA = { nombre: 'María', servicio: 'Corte · Dama', fecha: 'viernes 21 de noviembre', hora: '10:30', titulo: 'Martes de uñas', detalle: '20% en manicure y pedicure.', descuento: '20%', hasta: '27 dic', desde: '1 dic' };
function vAjustes() {
  const d = SALON.datos, hz = SALON.horario;
  const fld = (id, label, value, extra = '', hint = '') => `<div class="field"><label for="${id}">${label}</label><input class="input" id="${id}" name="${id}" value="${h(value || '')}" ${extra} data-in="aj-prev">${hint ? `<span class="hint">${hint}</span>` : ''}</div>`;
  return `<div class="page-head"><div><h1>Ajustes</h1><p>${puede('ajustes') ? 'Lo que ven tus clientes en el portal, cómo trabaja el salón, quién entra al panel y la seguridad de tus datos.' : 'Usuarios, historial y seguridad.'}</p></div></div>
  <nav class="aj-tabs" aria-label="Secciones de ajustes">${[['aj-s-datos', 'Datos y contacto', 'pin', 'ajustes'], ['aj-s-videos', 'Videos TikTok', 'tiktok', 'ajustes'], ['aj-s-horario', 'Horario', 'clock', 'ajustes'], ['aj-s-mensajes', 'Mensajes', 'wa', 'ajustes'], ['aj-s-caja', 'Caja', 'cash', 'ajustes'], ['aj-s-usuarios', 'Usuarios y permisos', 'users', 'usuarios'], ['aj-s-historial', 'Historial', 'clock', 'historial'], ['aj-s-papelera', 'Papelera', 'trash', 'historial'], ['aj-s-respaldo', 'Copia de seguridad', 'cloud', 'dueno']].filter(x => x[3] === 'dueno' ? (usuarioActual() || {}).rol === 'dueno' : puede(x[3])).map(([id, l, i]) => `<a href="#ajustes" data-act="aj-ir" data-id="${id}">${ic(i, 'ico-sm')}${l}</a>`).join('')}</nav>
  <div class="aj-grid">${puede('ajustes') ? `
    <div class="aj-pair"><section class="panel aj-sec" id="aj-s-datos" aria-labelledby="t-aj-datos"><div class="panel-head"><div><h2 id="t-aj-datos">Datos y contacto</h2><p>Aparecen en el portal, en la confirmación de cada reserva y en los mensajes.</p></div></div>
      <form data-form="aj-datos" class="stack" novalidate>
        <div class="grid-2">${fld('aj-nombre', 'Nombre del salón', d.nombre, 'autocomplete="organization"')}${fld('aj-tel', 'Celular / WhatsApp del salón', d.telefono, 'type="tel" inputmode="numeric" placeholder="987 654 321"', 'Tus clientes te escriben a este número.')}</div>
        ${fld('aj-dir', 'Dirección', d.direccion, 'placeholder="Av. … 123, distrito"')}
        <div class="grid-2">${fld('aj-ref', 'Referencia', d.referencia, 'placeholder="Ej. frente al parque, 2.º piso"')}${fld('aj-maps', 'Enlace de Google Maps', d.maps, 'type="url" placeholder="Opcional"', 'Si lo dejas vacío, se busca la dirección.')}</div>
        <div class="grid-3">${fld('aj-ig', 'Instagram', d.instagram, 'placeholder="@tusalon (opcional)"')}${fld('aj-tt', 'TikTok', d.tiktok, 'placeholder="@tusalon (opcional)"')}${fld('aj-fb', 'Facebook', d.facebook, 'placeholder="Enlace o nombre (opcional)"')}</div>
        <div class="field"><label for="aj-bien">Mensaje de bienvenida del portal</label><textarea class="textarea" id="aj-bien" name="aj-bien" rows="2" data-in="aj-prev">${h(d.bienvenida || '')}</textarea></div>
        <div class="row form-foot"><button type="submit" class="btn btn-primary">${ic('check')}Guardar datos</button></div>
      </form></section>
    <aside class="aj-preview-wrap" aria-label="Vista previa"><div class="aj-preview" id="aj-preview">${contactoCard()}</div><div id="aj-mapa" class="aj-mapa">${mapaHTML() || `<div class="map-empty">${ic('pin')}<span>Escribe la dirección y aquí verás el mapa de Google con tu ubicación.</span></div>`}</div><p class="small muted" style="margin-top:8px;text-align:center">Vista previa: así aparece en el portal</p></aside></div>

    ${TK.ajustes()}
    <section class="panel aj-sec" id="aj-s-horario" aria-labelledby="t-aj-hor"><div class="panel-head"><div><h2 id="t-aj-hor">Horario de atención</h2><p>Abre o cierra cualquier día y elige la hora. El portal solo ofrece horarios dentro de lo que marques.</p></div></div>
      <form data-form="aj-horario" novalidate>
        <ul class="hz-list">${DIAS_ORDEN.map(i => { const x = hz[i]; return `<li class="hz-row ${x.abierto ? '' : 'is-closed'}" data-dia="${i}">
          <label class="switch"><input type="checkbox" name="hz-on-${i}" ${x.abierto ? 'checked' : ''} data-ch="hz-toggle" data-dia="${i}"><span class="track"></span><span class="hz-dia">${U.cap(U.DIAS_L[i])}</span></label>
          <span class="hz-times"><input class="input input-sm" type="time" name="hz-abre-${i}" value="${x.abre}" step="900" aria-label="${U.DIAS_L[i]}: abre" ${x.abierto ? '' : 'disabled'}><span class="muted">a</span><input class="input input-sm" type="time" name="hz-cierra-${i}" value="${x.cierra}" step="900" aria-label="${U.DIAS_L[i]}: cierra" ${x.abierto ? '' : 'disabled'}></span>
          <span class="hz-closed-txt">Cerrado</span></li>`; }).join('')}</ul>
        <div class="row form-foot" style="justify-content:space-between"><button type="button" class="btn btn-ghost btn-sm" data-act="hz-copiar">${ic('copy', 'ico-sm')}Usar el horario del martes en todos los días abiertos</button><button type="submit" class="btn btn-primary">${ic('check')}Guardar horario</button></div>
        <p class="small muted" style="margin-top:10px">Si cierras un día, las citas que ya estaban agendadas no se borran: revísalas en la Agenda.</p>
      </form></section>

    <section class="panel aj-sec" id="aj-s-caja" aria-labelledby="t-aj-caja"><div class="panel-head"><div><h2 id="t-aj-caja">Caja</h2><p>Con cuánto efectivo abres la caja cada día.</p></div></div>
      <form data-form="aj-caja" class="row" style="align-items:flex-end" novalidate><div class="field" style="flex:1"><label for="aj-fondo">Fondo inicial (S/)</label><input class="input num" id="aj-fondo" name="aj-fondo" type="number" min="0" step="1" value="${SALON.fondoCaja}"></div><button type="submit" class="btn btn-primary">${ic('check')}Guardar</button></form></section>
    <section class="panel aj-sec aj-wide" id="aj-s-mensajes" aria-labelledby="t-aj-msg"><div class="panel-head"><div><h2 id="t-aj-msg">Mensajes de WhatsApp</h2><p>Escribe cómo quieres que suenen. Toca un dato entre llaves para insertarlo; se reemplaza solo con el nombre, la fecha, etc.</p></div></div>
      <form data-form="aj-mensajes" novalidate><div class="tpl-grid">${PLANTILLAS_INFO.map(([k, t, desc, vars]) => { const own = (aj().plantillas || {})[k] || ''; return `<div class="tpl-card">
        <div class="tpl-head"><label for="tpl-${k}"><b>${t}</b><span class="small muted">${desc}</span></label>${own ? `<button type="button" class="btn btn-ghost btn-sm" data-act="tpl-restaurar" data-k="${k}">Restaurar</button>` : ''}</div>
        <textarea class="textarea" id="tpl-${k}" name="tpl-${k}" rows="3" placeholder="${h(PLANTILLAS_BASE[k])}" data-in="aj-tpl">${h(own || PLANTILLAS_BASE[k])}</textarea>
        ${varChips('tpl-' + k, vars)}
        <p class="bubble" id="prev-tpl-${k}">${h(llenar(own || PLANTILLAS_BASE[k], MUESTRA))}</p></div>`; }).join('')}</div>
        <div class="row form-foot"><button type="submit" class="btn btn-primary">${ic('check')}Guardar mensajes</button></div></form></section>

  ` : ''}${ajSeguridad()}
  </div>`;
}
// Secciones de seguridad dentro de Ajustes
function ajSeguridad() {
  const yo = usuarioActual() || {}, dueno = yo.rol === 'dueno';
  let html = '';
  if (puede('usuarios')) {
    if (!ui.usuarios) { ui.usuarios = 'cargando'; AUTH.lista().then(l => { ui.usuarios = l; if ((location.hash.slice(1)) === 'ajustes') render(); }, e => { ui.usuarios = []; toast(e.message); }); }
    const us = Array.isArray(ui.usuarios) ? ui.usuarios : [];
    const perm = rol => permisosRol(rol);
    html += `<section class="panel aj-sec aj-wide" id="aj-s-usuarios" aria-labelledby="t-aj-us"><div class="panel-head"><div><h2 id="t-aj-us">Usuarios y permisos</h2><p>Cada persona entra con su propio PIN. Lo que hace queda en el historial.</p></div><button type="button" class="btn btn-primary btn-sm" data-act="us-nuevo">${ic('plus', 'ico-sm')}Nuevo usuario</button></div>
      ${ui.usuarios === 'cargando' ? '<div class="loading-inline"><span class="spinner sm"></span>Cargando usuarios…</div>' : `<ul class="list users-list">${us.map(u => `<li class="${u.activo === false ? 'is-off' : ''}">${avatar(u.nombre)}<span class="t"><b>${h(u.nombre)}${u.id === yo.id ? ' <span class="pill">Tú</span>' : ''}</b><span>${ROL_TXT[u.rol] || ''}${u.empId && Q.emp(u.empId) ? ' · ficha de ' + h(nombre1(Q.emp(u.empId))) : ''}${u.activo === false ? ' · desactivado' : ''}</span></span>${(u.rol !== 'dueno' || u.id === yo.id) && (dueno || u.rol === 'empleado') ? `<button type="button" class="btn btn-sm" data-act="us-editar" data-id="${u.id}">${ic('edit', 'ico-sm')}Editar</button>` : ''}</li>`).join('')}</ul>`}
      <div class="perm-wrap"><h3>Permisos por cargo</h3><p class="small muted">${dueno ? 'La dueña o el dueño siempre puede todo. Marca qué puede hacer cada cargo.' : 'Solo la dueña o el dueño puede cambiar los permisos.'}</p>
      <div class="table-wrap"><table class="data perm-table"><thead><tr><th>Permiso</th><th class="c">Administrador(a)</th><th class="c">Empleado(a)</th></tr></thead><tbody>
      ${PERMISOS.map(([k, l, d]) => `<tr><td><b>${l}</b><span class="sub">${d}</span></td>${['admin', 'empleado'].map(r => `<td class="c"><label class="switch sw-only"><input type="checkbox" ${perm(r)[k] ? 'checked' : ''} ${dueno ? '' : 'disabled'} data-ch="perm" data-rol="${r}" data-k="${k}" aria-label="${l}: ${ROL_TXT[r]}"><span class="track"></span></label></td>`).join('')}</tr>`).join('')}
      </tbody></table></div></div>
      <form data-form="aj-inact" class="row inact" novalidate><div class="field" style="flex:1"><label for="aj-inact">Cerrar la sesión si no se usa durante</label>${selectHTML('aj-inact', [{ v: '10', l: '10 minutos' }, { v: '20', l: '20 minutos' }, { v: '30', l: '30 minutos' }, { v: '60', l: '1 hora' }, { v: '0', l: 'Nunca (no recomendado)' }], String(S.ajustes.inactividad != null ? S.ajustes.inactividad : 20), dueno ? '' : 'disabled')}<span class="hint">Así nadie usa el panel si alguien lo deja abierto.</span></div>${dueno ? `<button type="submit" class="btn btn-primary">${ic('check')}Guardar</button>` : ''}</form>
    </section>`;
  }
  if (puede('historial')) {
    const q = (ui.hist || {}).q || '', quien = (ui.hist || {}).u || '';
    const autores = [...new Set((S.bitacora || []).map(b => b.usuario))];
    const lista = (S.bitacora || []).filter(b => (!quien || b.usuario === quien) && (!q || (b.accion + ' ' + b.detalle + ' ' + (b.autorizadoPor || '')).toLowerCase().includes(q.toLowerCase()))).slice(0, 150);
    html += `<section class="panel aj-sec aj-wide" id="aj-s-historial" aria-labelledby="t-aj-hist"><div class="panel-head"><div><h2 id="t-aj-hist">Historial de acciones</h2><p>Quién hizo cada cambio y quién autorizó los borrados de ventas, gastos e inventario.</p></div>${(S.bitacora || []).length ? `<button type="button" class="btn btn-sm btn-ghost btn-danger-text del-btn" data-act="hist-vaciar">${ic('trash', 'ico-sm')}<span>Vaciar historial</span></button>` : ''}</div>
      <div class="toolbar"><div class="search grow">${ic('search')}<label class="sr" for="hist-q">Buscar en el historial</label><input class="input" id="hist-q" type="search" placeholder="Buscar acción o detalle" value="${h(q)}" data-in="hist-q"></div>${selectHTML('hist-u', [{ v: '', l: 'Todas las personas' }, ...autores.map(x => ({ v: x, l: x }))], quien, 'data-ch="hist-u" style="width:auto"')}</div>
      <div id="hist-box">${histLista(lista)}</div></section>`;
    html += `<section class="panel aj-sec aj-wide" id="aj-s-papelera" aria-labelledby="t-aj-pap"><div class="panel-head"><div><h2 id="t-aj-pap">Papelera</h2><p>Lo que se borró en los últimos 60 días. Puedes recuperarlo con un toque, o eliminarlo para siempre con el código de la dueña o el dueño.</p></div>${enNubeAdmin() ? `<span class="row" style="gap:8px"><button type="button" class="btn btn-sm" data-act="pap-cargar">${ic('refresh', 'ico-sm')}Ver papelera</button>${ui.papelera && ui.papelera.length ? `<button type="button" class="btn btn-sm btn-ghost btn-danger-text del-btn" data-act="pap-vaciar">${ic('trash', 'ico-sm')}<span>Vaciar papelera</span></button>` : ''}</span>` : ''}</div>
      <div id="pap-box">${enNubeAdmin() ? (ui.papelera ? papLista() : '<p class="small muted">Toca “Ver papelera” para buscar lo borrado.</p>') : '<p class="small muted">La papelera funciona en la versión publicada, donde los datos se guardan en la nube.</p>'}</div></section>`;
  }
  if (dueno) html += `<section class="panel aj-sec aj-wide" id="aj-s-respaldo" aria-labelledby="t-aj-resp"><div class="panel-head"><div><h2 id="t-aj-resp">Copia de seguridad</h2><p>Descarga todos los datos del salón en un archivo. Guárdalo en tu computadora o en Google Drive.</p></div></div>
      <div class="resp-grid"><div class="resp-card">${ic('cloud')}<b>Descargar copia</b><span>Clientes, ventas, citas, inventario, finanzas, empleados y ajustes. ${(S.ajustes.ultimoRespaldo ? 'Última: ' + U.fdate(S.ajustes.ultimoRespaldo) : 'Aún no has descargado ninguna.')}</span><button type="button" class="btn btn-primary" data-act="resp-bajar">${ic('cloud', 'ico-sm')}Descargar ahora</button></div>
      <div class="resp-card">${ic('refresh')}<b>Restaurar una copia</b><span>Reemplaza los datos actuales por los del archivo. Pide tu código para confirmar.</span><label class="btn">${ic('refresh', 'ico-sm')}Elegir archivo<input type="file" accept="application/json,.json" data-ch="resp-subir" hidden></label></div></div>
      <p class="small muted with-ic" style="margin-top:10px">${ic('check', 'ico-sm')}<span>${enNubeAdmin() ? 'Además, Cloudflare guarda automáticamente el estado de la base de datos de los últimos 7 días.' : 'En la versión de prueba los datos viven solo en este navegador: descarga copias seguido.'}</span></p></section>`;
  return html;
}
function histLista(lista) {
  if (!lista.length) return '<div class="empty"><b>Sin acciones registradas</b>Aquí aparecerá lo que haga cada usuario.</div>';
  return `<ul class="hist-list">${lista.map(b => `<li class="${b.autorizadoPor ? 'is-aut' : ''}"><span class="hist-when num">${U.fshort(b.fecha)}<br>${b.hora}</span><span class="t"><b>${h(b.accion)}</b><span>${h(b.detalle)}</span>${b.autorizadoPor ? `<span class="pill warn">${ic('lock', 'ico-sm')}Autorizó ${h(b.autorizadoPor)}</span>` : ''}</span><span class="hist-who">${avatar(b.usuario)}<small>${h(b.usuario)}</small></span></li>`).join('')}</ul>`;
}
const COL_TXT = { clientes: 'Cliente', empleados: 'Empleado', servicios: 'Servicio', productos: 'Producto', ventas: 'Venta', gastos: 'Gasto', movimientos: 'Movimiento', citas: 'Cita', promociones: 'Promoción', mensajes: 'Mensaje', categorias: 'Categoría' };
function papNombre(c, d) {
  if (c === 'ventas') return `${Q.cli(d.clienteId).nombre} · ${U.money(Q.ventaTotal(d))} · ${U.fdate(d.fecha)}`;
  if (c === 'gastos') return `${d.concepto} · ${U.money(d.monto)} · ${U.fdate(d.fecha)}`;
  if (c === 'movimientos') return `${d.tipo} de ${Q.prod(d.prodId)?.nombre || 'producto'} · ${d.cantidad} · ${U.fdate(d.fecha)}`;
  if (c === 'citas') return `${Q.cli(d.clienteId).nombre} · ${U.fdate(d.fecha)} ${d.hora}`;
  if (c === 'mensajes') return `${Q.cli(d.clienteId).nombre} · ${String(d.texto || '').slice(0, 60)}`;
  return d.nombre || d.titulo || d.id;
}
function papLista() {
  const l = ui.papelera || [];
  if (!l.length) return '<div class="empty"><b>La papelera está vacía</b>No se borró nada en los últimos 60 días.</div>';
  return `<ul class="list">${l.map(([c, id, d, t], i) => `<li><span class="pill">${COL_TXT[c] || c}</span><span class="t"><b>${h(papNombre(c, d))}</b><span>Borrado ${hace(new Date(t).toISOString().slice(0, 10))}</span></span><span class="row" style="gap:6px;flex-wrap:nowrap"><button type="button" class="btn btn-sm" data-act="pap-restaurar" data-i="${i}">${ic('refresh', 'ico-sm')}Recuperar</button><button type="button" class="btn btn-sm btn-ghost btn-icon btn-danger-text del-btn" data-act="pap-borrar" data-i="${i}" aria-label="Eliminar para siempre ${h(papNombre(c, d))}" title="Eliminar para siempre">${ic('trash', 'ico-sm')}</button></span></li>`).join('')}</ul>`;
}
function usuarioSheet(id) {
  const yo = usuarioActual() || {}, us = Array.isArray(ui.usuarios) ? ui.usuarios : [];
  const u = id ? us.find(x => x.id === id) : { nombre: '', rol: 'empleado', empId: '', activo: true };
  if (!u) return;
  const roles = u.rol === 'dueno' ? [['dueno', ROL_TXT.dueno]] : yo.rol === 'dueno' ? [['admin', ROL_TXT.admin], ['empleado', ROL_TXT.empleado]] : [['empleado', ROL_TXT.empleado]];
  openSheet({
    title: id ? 'Editar usuario' : 'Nuevo usuario', form: 'usuario', formData: id ? `data-id="${id}"` : '', body: `<div class="stack">
    <div class="field"><label for="us-nombre">Nombre</label><input class="input" id="us-nombre" name="us-nombre" value="${h(u.nombre)}" autocomplete="off"></div>
    <div class="field"><label for="us-rol">Cargo</label>${selectHTML('us-rol', roles.map(([v, l]) => ({ v, l })), u.rol)}<span class="hint">Los permisos de cada cargo se marcan en la tabla de Ajustes.</span></div>
    <div class="field"><label for="us-emp">Ficha de empleado</label>${selectHTML('us-emp', [{ v: '', l: 'Ninguna' }, ...S.empleados.map(e => ({ v: e.id, l: e.nombre }))], u.empId || '')}<span class="hint">Opcional: une el usuario con su ficha para ver sus ventas y asistencia.</span></div>
    <div class="field"><label for="us-pin">${id ? 'PIN nuevo' : 'PIN'}</label><input class="input pin-input" id="us-pin" name="us-pin" type="password" inputmode="numeric" maxlength="8" autocomplete="new-password" placeholder="${id ? 'Déjalo vacío para no cambiarlo' : ''}"><span class="hint">De ${enNubeAdmin() ? 6 : 4} a 8 números. Dáselo en persona.</span></div>
    ${u.rol !== 'dueno' ? `<label class="switch"><input type="checkbox" name="us-activo" ${u.activo !== false ? 'checked' : ''}><span class="track"></span><span>Puede entrar al panel</span></label>` : ''}</div>`,
    foot: `${id && u.rol !== 'dueno' ? `<button type="button" class="btn btn-ghost btn-danger-text" data-act="us-borrar" data-id="${id}">${ic('trash', 'ico-sm')}Eliminar</button>` : ''}<button type="button" class="btn" data-act="sheet-close">Cancelar</button><button type="submit" class="btn btn-primary">${ic('check')}Guardar</button>`,
  });
}
// Mapa de Google con la dirección del salón (no necesita clave)
function lugarMapa(d) {
  const m = (d.maps || '').match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || (d.maps || '').match(/[?&](?:q|query|ll)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/);
  if (m) return m[1] + ',' + m[2];
  if (!d.direccion) return '';
  return /per[uú]/i.test(d.direccion) ? d.direccion : d.direccion + ', Perú';
}
function enlaceMapa(d) { return d.maps || (d.direccion ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(lugarMapa(d)) : ''); }
function mapaHTML(d = SALON.datos, cls = '') {
  const q = lugarMapa(d);
  if (!q) return '';
  return `<div class="map-box ${cls}"><iframe title="Mapa de ${h(d.nombre || 'el salón')}: ${h(d.direccion || '')}" src="https://www.google.com/maps?q=${encodeURIComponent(q)}&z=16&hl=es&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
    <a class="map-open" href="${h(enlaceMapa(d))}" target="_blank" rel="noopener">${ic('pin', 'ico-sm')}Abrir en Google Maps</a></div>`;
}
// Tarjeta de contacto (portal y vista previa de Ajustes)
function contactoCard(d = SALON.datos, horario = SALON.horario) {
  const T = U.today(), est = estadoAhora();
  const maps = enlaceMapa(d);
  const ig = d.instagram ? (d.instagram.startsWith('http') ? d.instagram : 'https://instagram.com/' + d.instagram.replace(/^@/, '')) : '';
  const fb = d.facebook ? (d.facebook.startsWith('http') ? d.facebook : 'https://facebook.com/' + d.facebook) : '';
  return `<div class="contact-card">
    <div class="cc-top"><span class="logo">${h(d.nombre || 'Mi Salón').replace('&amp;', '<span class="amp">&amp;</span>')}</span><span class="live-pill ${est.abierto ? 'on' : ''}"><i></i>${h(est.txt)}</span></div>
    <ul class="cc-list">
      <li>${ic('pin', 'ico-sm')}<span>${d.direccion ? `<b>${h(d.direccion)}</b>${d.referencia ? `<small>${h(d.referencia)}</small>` : ''}` : '<span class="muted">Dirección por definir</span>'}</span></li>
      <li>${ic('phone', 'ico-sm')}<span>${d.telefono ? `<b class="num">${U.phone(d.telefono)}</b><small>WhatsApp y llamadas</small>` : '<span class="muted">Celular por definir</span>'}</span></li>
    </ul>
    <ul class="cc-hours">${DIAS_ORDEN.map(i => { const x = horario[i]; return `<li class="${U.dow(T) === i ? 'is-today' : ''} ${x.abierto ? '' : 'off'}"><span>${U.cap(U.DIAS_L[i])}</span><span class="num">${x.abierto ? `${x.abre} – ${x.cierra}` : 'Cerrado'}</span></li>`; }).join('')}</ul>
    <div class="cc-actions">${d.telefono ? `<a class="btn btn-wa" href="${U.wa(d.telefono, llenar('Hola {salon}, quisiera información.'))}" target="_blank" rel="noopener">${ic('wa', 'ico-sm')}Escribir</a>` : ''}${maps ? `<a class="btn" href="${h(maps)}" target="_blank" rel="noopener">${ic('pin', 'ico-sm')}Cómo llegar</a>` : ''}${ig ? `<a class="btn btn-icon" href="${h(ig)}" target="_blank" rel="noopener" aria-label="Instagram">${ic('camera', 'ico-sm')}</a>` : ''}${d.tiktok ? `<a class="btn btn-icon" href="${h(TK.perfil(d.tiktok))}" target="_blank" rel="noopener" aria-label="TikTok">${ic('tiktok', 'ico-sm')}</a>` : ''}${fb ? `<a class="btn btn-icon" href="${h(fb)}" target="_blank" rel="noopener" aria-label="Facebook">${ic('thumb', 'ico-sm')}</a>` : ''}</div>
  </div>`;
}
function datosDelForm(f) { return { nombre: val(f, 'aj-nombre') || 'Mi Salón', telefono: val(f, 'aj-tel').replace(/\D/g, ''), direccion: val(f, 'aj-dir'), referencia: val(f, 'aj-ref'), maps: val(f, 'aj-maps'), instagram: val(f, 'aj-ig'), tiktok: val(f, 'aj-tt'), facebook: val(f, 'aj-fb'), bienvenida: val(f, 'aj-bien') }; }
let mapaT = null, mapaQ = null;
function ajustesPreview() {
  const f = $('form[data-form="aj-datos"]'), box = $('#aj-preview'); if (!f || !box) return;
  const d = datosDelForm(f); box.innerHTML = contactoCard(d);
  clearTimeout(mapaT); mapaT = setTimeout(() => { // el mapa se actualiza cuando dejas de escribir
    const q = lugarMapa(d), m = $('#aj-mapa'); if (!m || q === mapaQ) return; mapaQ = q;
    m.innerHTML = mapaHTML(d) || `<div class="map-empty">${ic('pin')}<span>Escribe la dirección y aquí verás el mapa de Google con tu ubicación.</span></div>`;
  }, 900);
}
function guardarAjDatos(f) {
  clearErrs(f); const d = datosDelForm(f); let ok = true;
  if (d.telefono && !/^9\d{8}$/.test(d.telefono)) ok = err(f, 'aj-tel', 'El celular debe tener 9 dígitos y empezar con 9.');
  if (d.maps && !/^https?:\/\//.test(d.maps)) ok = err(f, 'aj-maps', 'Pega el enlace completo, empieza con https://');
  if (!ok) { focusFirstErr(f); return; }
  S.ajustes.salon = d; registrar('Cambió los datos del salón', [d.nombre, d.direccion, d.telefono].filter(Boolean).join(' · ')); commit('Datos del salón guardados');
}
function guardarAjHorario(f) {
  clearErrs(f); const hz = []; let ok = true;
  for (let i = 0; i < 7; i++) {
    const on = f.elements['hz-on-' + i].checked, abre = f.elements['hz-abre-' + i].value || '09:00', cierra = f.elements['hz-cierra-' + i].value || '20:00';
    if (on && U.toMin(abre) >= U.toMin(cierra)) { ok = false; const row = f.querySelector(`[data-dia="${i}"]`); row.classList.add('has-err'); }
    hz[i] = { abierto: on, abre, cierra };
  }
  if (!ok) { toast('Revisa los días marcados: la hora de cierre debe ser después de la de apertura'); sacudir(f); return; }
  if (!hz.some(x => x.abierto)) { toast('Deja al menos un día abierto'); sacudir(f); return; }
  S.ajustes.horario = hz; registrar('Cambió el horario', hz.map((x, i) => x.abierto ? `${U.DIAS[i]} ${x.abre}-${x.cierra}` : `${U.DIAS[i]} cerrado`).join(', ')); commit('Horario guardado');
}
function guardarAjMensajes(f) {
  const p = {};
  PLANTILLAS_INFO.forEach(([k]) => { const v = val(f, 'tpl-' + k); if (v && v !== PLANTILLAS_BASE[k]) p[k] = v; });
  S.ajustes.plantillas = p; registrar('Cambió los mensajes de WhatsApp', Object.keys(p).join(', ') || 'restauró los originales'); commit('Mensajes guardados');
}

/* ================= WHATSAPP ================= */
function vWhatsapp() {
  const T = U.today();
  const ms = S.mensajes.slice(0, 40);
  const hoy = S.mensajes.filter(m => m.fecha === T).length;
  const aut = S.clientes.filter(c => c.promos).length;
  const PT = { Confirmación: 'brand', Recordatorio: 'brand', Cambio: 'warn', Cancelación: 'bad', Promoción: 'ok', Cumpleaños: 'ok', Chat: '' };
  const sw = (k, label, sub, on, dis) => `<label class="switch" style="align-items:flex-start"><input type="checkbox" ${on ? 'checked' : ''} ${dis ? 'disabled' : ''} data-ch="ajuste" data-k="${k}"><span class="track"></span><span><b style="font-weight:600">${label}</b><span class="small muted" style="display:block">${sub}</span></span></label>`;
  return `<div class="page-head"><div><h1>WhatsApp</h1><p>Confirmaciones, recordatorios, cambios, promociones y saludos.</p></div></div>
  <div class="note" style="margin-bottom:20px">${ic('wa')}<span>${window.NUBE && NUBE.activo
    ? 'Los avisos de reservas, cambios y cancelaciones del portal quedan “Por enviar”: toca <b>Enviar</b> y se abre WhatsApp con el mensaje listo. Para que salgan solos hay que conectar WhatsApp Business Platform, la API oficial de Meta.'
    : 'Los botones verdes de WhatsApp en Clientes, Agenda y Fidelización abren el chat del cliente con el mensaje listo. Las confirmaciones y recordatorios automáticos se simulan aquí; en la versión final salen solos por WhatsApp Business Platform, la API oficial.'}</span></div>
  <section class="kpis k4" aria-label="Resumen de mensajes" style="margin-bottom:22px">
    <div class="kpi"><div class="kpi-label">${window.NUBE && NUBE.activo ? 'Mensajes de hoy' : 'Enviados hoy'}</div><div class="kpi-value" data-count>${hoy}</div></div>
    ${window.NUBE && NUBE.activo
    ? `<div class="kpi"><div class="kpi-label">Por enviar</div><div class="kpi-value" data-count>${S.mensajes.filter(m => m.estado === 'Por enviar').length}</div><div class="kpi-sub">toca Enviar en cada uno</div></div>`
    : `<div class="kpi"><div class="kpi-label">Leídos</div><div class="kpi-value" data-count>${pctTxt(S.mensajes.length ? S.mensajes.filter(m => m.estado === 'Leído').length / S.mensajes.length : 0)}</div><div class="kpi-sub">del total enviado</div></div>`}
    <div class="kpi"><div class="kpi-label">Aceptan promociones</div><div class="kpi-value" data-count>${aut}</div><div class="kpi-sub">de ${S.clientes.length} clientes</div></div>
    <div class="kpi"><div class="kpi-label">Reciben avisos de citas</div><div class="kpi-value" data-count>${S.clientes.filter(c => c.avisos).length}</div></div>
  </section>
  <div class="cols cols-2">
    <section class="table-wrap" aria-labelledby="t-msgs"><div class="panel-head" style="padding:16px 16px 0"><h2 id="t-msgs">Mensajes recientes</h2><button type="button" class="btn btn-sm btn-ghost" data-act="msg-limpiar">${ic('trash', 'ico-sm')}Borrar antiguos</button></div>
    <table class="data stack-sm"><thead><tr><th>Cliente</th><th>Tipo</th><th>Mensaje</th><th class="r"><span class="sr">Borrar</span></th><th>Estado</th></tr></thead><tbody>
    ${ms.map(m => { const c = Q.cli(m.clienteId); return `<tr>${td('Cliente', `<span class="strong">${h(c?.nombre || '')}</span><span class="sub">${U.fdate(m.fecha)}, ${m.hora}</span>`, 'main-cell')}${td('Tipo', `<span class="pill ${PT[m.tipo] || ''}">${h(m.tipo)}</span>`, 'm-end')}${td('Mensaje', `<span class="small">${h(m.texto)}</span>`, 'm-full')}${td('Borrar', `<button type="button" class="btn btn-ghost btn-icon btn-sm" data-act="msg-borrar" data-id="${m.id}" aria-label="Eliminar mensaje">${ic('trash', 'ico-sm')}</button>`, 'r m-act')}${td('Estado', m.estado === 'Por enviar' && c ? `<a class="btn btn-wa btn-sm" href="${U.wa(c.telefono, m.texto)}" target="_blank" rel="noopener" data-wa="" data-msg="${m.id}">${ic('wa', 'ico-sm')}Enviar</a>` : `<span class="small muted">${h(m.estado)}</span>`)}</tr>`; }).join('')}
    </tbody></table></section>
    <div class="stack">
      ${recordatoriosPanel()}
      <section class="panel" aria-labelledby="t-auto"><div class="panel-head"><h2 id="t-auto">Envíos automáticos</h2></div><div class="stack">
        ${sw('confirmacion', 'Confirmación al agendar', 'Al confirmar una cita en la agenda o el portal.', true, true)}
        ${sw('recordatorio24', 'Recordatorio 24 horas antes', 'Con opción de responder para reprogramar.', S.ajustes.recordatorio24)}
        ${sw('recordatorio2', 'Recordatorio 2 horas antes', 'Útil para servicios largos como balayage.', S.ajustes.recordatorio2)}
        ${sw('cambios', 'Avisos de cambios y cancelaciones', 'Se envía siempre que cambie una cita.', true, true)}
      </div></section>
      <section class="panel" aria-labelledby="t-tpl"><div class="panel-head"><div><h2 id="t-tpl">Mensajes</h2><p>Los textos que se envían. Puedes cambiarlos.</p></div><a class="btn btn-sm" href="#ajustes" data-act="go-aj-msg">${ic('edit', 'ico-sm')}Editar</a></div>
        <ul class="list">${PLANTILLAS_INFO.slice(0, 6).map(([k, t]) => `<li><span class="t"><b>${t}</b><span>${h(llenar(SALON.plantilla(k), MUESTRA))}</span></span></li>`).join('')}</ul></section>
    </div>
  </div>`;
}

// Recordatorios: citas de mañana (y de hoy, si está activo el de 2 horas) que aún no se recordaron
function recordatoriosPorEnviar() {
  const T = U.today(), M = U.addDays(T, 1), ahora = U.toMin(U.nowHM());
  const vivas = S.citas.filter(ct => (ct.estado === 'Pendiente' || ct.estado === 'Confirmada') && !ct.recordado && ((ct.fecha === M && S.ajustes.recordatorio24 !== false) || (ct.fecha === T && S.ajustes.recordatorio2 && U.toMin(ct.hora) > ahora)));
  const vistos = new Set(), out = [];
  vivas.sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora)).forEach(ct => {
    const k = ct.grupo || ct.id; if (vistos.has(k)) return; vistos.add(k);
    const c = Q.cli(ct.clienteId); if (!c || c.id === OCASIONAL || !c.avisos || !c.telefono) return;
    const g = ct.grupo ? vivas.filter(x => x.grupo === ct.grupo) : [ct];
    out.push({ ct, g, c, texto: ct.fecha === T ? llenar('Hola {nombre}, te recordamos tu cita de hoy a las {hora} en {salon} ({servicio}). ¡Te esperamos!', { nombre: nombre1(c), hora: ct.hora, servicio: g.map(Q.itemName).join(' y ') }) : msgCita('recordatorio', c, { ...ct, servicioTxt: g.map(Q.itemName).join(' y ') }) });
  });
  return out;
}
function recordatoriosPanel() {
  const l = recordatoriosPorEnviar(), T = U.today();
  return `<section class="panel" aria-labelledby="t-rec"><div class="panel-head"><div><h2 id="t-rec">Recordatorios por enviar${l.length ? ` <span class="pill brand">${l.length}</span>` : ''}</h2><p>${l.length ? 'Toca Enviar: se abre WhatsApp con el mensaje listo y la cita queda marcada.' : 'Nada pendiente por ahora.'}</p></div></div>
    ${l.length ? `<ul class="list">${l.slice(0, 12).map(x => `<li><span class="time num">${x.ct.fecha === T ? 'Hoy' : 'Mañana'} ${x.ct.hora}</span><span class="t"><b>${h(x.c.nombre)}</b><span>${h(x.g.map(Q.itemName).join(' + '))}</span></span>${waBtn(x.c.telefono, x.texto, { cid: x.c.id, tipo: 'Recordatorio', label: 'Enviar', citas: x.g.map(y => y.id).join(',') })}</li>`).join('')}</ul>` : `<div class="empty" style="padding:14px 0"><b>Todo al día</b>Los clientes que no aceptan avisos no aparecen aquí.</div>`}
  </section>`;
}
/* ---------- Acceso al panel ---------- */
function authArtPanel() {
  const ims = ['s4', 's9', 's13', 's10', 's2', 's6'].map(id => Q.serv(id)).filter(Boolean);
  return `<div class="auth-art"><div class="auth-collage" aria-hidden="true">${ims.map((s, i) => `<span style="--i:${i}">${servImg(s)}</span>`).join('')}</div><a class="logo" href="#portal">Yo<span class="amp">&amp;</span>Es</a><div><h1>El panel de <em>tu salón</em>.</h1><p>Agenda, ventas, clientes, inventario, empleados y finanzas en un solo lugar.</p></div><span class="small" style="color:rgba(255,255,255,.62)">Acceso solo para el equipo</span></div>`;
}
function renderCaido(motivo, donde) {
  const app = $('#app'); app.dataset.shell = 'auth';
  document.title = 'Sin conexión · Mi Salón';
  app.innerHTML = `<main id="main" tabindex="-1" class="caido"><a class="logo" href="#portal">Yo<span class="amp">&amp;</span>Es</a>
    <span class="caido-ic">${ic('wifi')}</span>
    <h1>No pudimos conectar con el salón</h1>
    <p>${h(motivo || 'Revisa tu conexión a internet.')}</p>
    <button type="button" class="btn btn-primary btn-lg" data-act="reintentar" data-donde="${donde || ''}">${ic('refresh')}Reintentar</button></main>`;
}
function renderAcceso() {
  const app = $('#app');
  const nube = enNubeAdmin();
  document.title = 'Panel del salón · Mi Salón';
  if (nube && NUBE.configurado === undefined) { app.innerHTML = `<div class="loading-screen"><span class="spinner"></span><p>Conectando…</p></div>`; NUBE.estado().then(renderAcceso, () => { NUBE.configurado = true; renderAcceso(); }); return; }
  const crear = nube && NUBE.configurado === false;
  if (!crear && !ui.accesoUsuarios) { app.innerHTML = `<div class="loading-screen"><span class="spinner"></span><p>Conectando…</p></div>`; AUTH.acceso().then(l => { ui.accesoUsuarios = l; renderAcceso(); }, e => { ui.accesoUsuarios = []; toast(e.message); renderAcceso(); }); return; }
  const users = ui.accesoUsuarios || [];
  const sel = ui.accesoUid && users.some(u => u.id === ui.accesoUid) ? ui.accesoUid : (users.length === 1 ? users[0].id : '');
  const pinIn = (id, lbl, ac) => `<div class="field"><label for="${id}">${lbl}</label><input class="input pin-input" id="${id}" name="${id}" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="8" autocomplete="${ac}" data-in="pin-dots"><span class="pin-dots" aria-hidden="true">${'<i></i>'.repeat(8)}</span></div>`;
  app.dataset.shell = 'auth';
  app.innerHTML = `<main id="main" tabindex="-1"><div class="auth">${authArtPanel()}<div class="auth-form"><form data-form="acceso" novalidate>
    <span class="lock-ic">${ic('lock')}</span>
    <div><h2 style="font-size:1.6rem">${crear ? 'Configura el panel' : 'Panel del salón'}</h2><p class="muted" style="margin-top:4px">${crear ? 'Es la primera vez que entras. Crea tu cuenta de dueña o dueño con un PIN de 6 a 8 números.' : users.length > 1 ? '¿Quién eres? Elige tu usuario y escribe tu PIN.' : 'Ingresa tu PIN para continuar.'}</p></div>
    ${crear ? `<div class="field"><label for="pa-nombre">Tu nombre</label><input class="input" id="pa-nombre" name="pa-nombre" autocomplete="name" placeholder="Ej. María Torres"></div>` : users.length > 1 ? `<div class="user-pick" role="radiogroup" aria-label="Usuario">${users.map((u, i) => `<label class="user-opt" style="--i:${i}"><input type="radio" name="pa-uid" value="${u.id}" ${sel === u.id ? 'checked' : ''} data-ch="pa-uid"><span>${avatar(u.nombre)}<b>${h(u.nombre)}</b><small>${ROL_TXT[u.rol] || ''}</small></span></label>`).join('')}</div>` : `<input type="hidden" name="pa-uid" value="${sel}">`}
    ${pinIn('pa-pin', 'PIN', crear ? 'new-password' : 'current-password')}
    ${crear ? pinIn('pa-pin2', 'Repite el PIN', 'new-password') + `<fieldset class="field" style="border:0;padding:0;margin:0"><legend class="label" style="margin-bottom:8px">¿Con qué empezamos?</legend>
      <label class="check"><input type="radio" name="pa-semilla" value="catalogo" checked><span>Empezar de verdad<small>Con los servicios y precios de ejemplo para que los ajustes. Sin empleados, clientes ni ventas: los agregas tú.</small></span></label>
      <label class="check" style="margin-top:10px"><input type="radio" name="pa-semilla" value="ejemplo"><span>Solo quiero probar<small>Carga clientes, citas y ventas inventadas. Úsalo solo para practicar: los clientes reales verían ese catálogo.</small></span></label></fieldset>` : ''}
    <button type="submit" class="btn btn-primary btn-block btn-lg">${crear ? 'Crear y entrar' : 'Entrar al panel'}</button>
    ${!nube && users.length === 1 && (demoUsuarios()[0].pin || '1234') === '1234' ? `<p class="note small">${ic('sparkle')}<span>Versión de prueba: el PIN es <b>1234</b>. Cámbialo desde “PIN y sesión”.</span></p>` : ''}
    <a class="small with-ic" href="#portal" style="font-weight:700">${ic('left', 'ico-sm')}<span>Volver al portal del cliente</span></a>
  </form></div></div></main>`;
  setTimeout(() => { const i = $('#pa-pin'); i && (sel || crear) && i.focus(); }, 60);
}
function cuentaSheet() {
  openSheet({
    title: 'PIN y sesión', form: 'pin-cambiar', body: `<div class="stack">
    <p class="small muted">El PIN protege el panel del salón. Cámbialo si alguien que ya no trabaja contigo lo conoce.</p>
    <div class="field"><label for="pc-actual">PIN actual</label><input class="input pin-input" id="pc-actual" name="pc-actual" type="password" inputmode="numeric" maxlength="8" autocomplete="current-password"></div>
    <div class="grid-2"><div class="field"><label for="pc-nuevo">PIN nuevo</label><input class="input pin-input" id="pc-nuevo" name="pc-nuevo" type="password" inputmode="numeric" maxlength="8" autocomplete="new-password"></div>
    <div class="field"><label for="pc-rep">Repite el PIN nuevo</label><input class="input pin-input" id="pc-rep" name="pc-rep" type="password" inputmode="numeric" maxlength="8" autocomplete="new-password"></div></div>
    ${window.NUBE && NUBE.activo ? `<p class="small muted with-ic">${ic('check', 'ico-sm')}<span>Conectado a la base de datos del salón.</span></p>` : `<p class="small muted with-ic">${ic('alert', 'ico-sm')}<span>Versión de prueba: los datos se guardan solo en este navegador.</span></p>`}</div>`,
    foot: `<button type="button" class="btn btn-ghost" data-act="salir-panel">${ic('logout')}Cerrar sesión</button><button type="submit" class="btn btn-primary">${ic('check')}Cambiar PIN</button>`,
  });
}
const pinOk = p => /^\d{4,8}$/.test(p);
const pinNuevoOk = p => (window.NUBE && NUBE.activo) ? /^\d{6,8}$/.test(p) : pinOk(p);
const pinReglas = () => (window.NUBE && NUBE.activo) ? 'De 6 a 8 números.' : 'De 4 a 8 números.';
function sacudir(f) { f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); }

/* ---------- Cuentas del portal por confirmar (solo con la base de datos del salón) ---------- */
// Alguien creó su cuenta con el celular de una clienta del salón: el equipo confirma que es ella antes de que vea su ficha
function pedirPendientes() {
  if (!(window.NUBE && NUBE.activo) || Date.now() - (ui.pendTs || 0) < 60000) return;
  ui.pendTs = Date.now();
  NUBE.cuentasPendientes().then(l => { const cambio = JSON.stringify(l) !== JSON.stringify(ui.pendientes || []); ui.pendientes = l; if (cambio && location.hash === '#inicio') render(); }).catch(() => { ui.pendTs = 0; });
}
function pendientesHTML() {
  const l = ui.pendientes || [];
  if (!l.length) return '<div class="empty"><b>No hay cuentas por confirmar</b>Cuando alguien cree su cuenta con el celular de una clienta del salón, aparecerá aquí.</div>';
  return `<p class="small muted" style="margin:0 0 14px">Estas personas crearon su cuenta con el celular de una clienta del salón. Aprueba solo si es ella (por ejemplo, escríbele a ese número). Si no la reconoces, rechaza: la cuenta se borra y la ficha no cambia.</p>
  <ul class="list pend-list">${l.map(p => `<li><span class="t"><b>${h(p.nombre)}</b><span>Celular ${h(telVisible(p.telefono))} · en el salón: ${h(p.nombreSalon)}${p.creado ? ' · ' + U.fdate(new Date(p.creado - 5 * 3600e3).toISOString().slice(0, 10)) : ''}</span></span><span class="pend-acc"><button type="button" class="btn btn-sm" data-act="pend-no" data-id="${h(p.clienteId)}">Rechazar</button><button type="button" class="btn btn-sm btn-primary" data-act="pend-ok" data-id="${h(p.clienteId)}">${ic('check', 'ico-sm')}Aprobar</button></span></li>`).join('')}</ul>`;
}
async function resolverPendiente(el, aprobar) {
  const id = el.dataset.id, p = (ui.pendientes || []).find(x => x.clienteId === id); if (!p) return;
  if (!aprobar && !confirm(`¿Rechazar la cuenta de ${p.nombre}? Se borra y la ficha de ${p.nombreSalon} no cambia.`)) return;
  el.disabled = true;
  try { await NUBE.resolverPendiente(id, aprobar); } catch (e) { el.disabled = false; toast(e.message); return; }
  ui.pendientes = ui.pendientes.filter(x => x.clienteId !== id);
  registrar(aprobar ? 'Aprobó una cuenta del portal' : 'Rechazó una cuenta del portal', `${p.nombre} · celular de ${p.nombreSalon}`);
  save(); setSheet(pendientesHTML()); render(); toast(aprobar ? 'Cuenta aprobada: ya ve su historial' : 'Cuenta rechazada y borrada');
}

/* ---------- Más (celular) ---------- */
function moreSheet() {
  openSheet({
    title: 'Menú', body: `<nav aria-label="Todas las secciones">${navVisible().map(([g, links]) => `<div class="nav-group"><span class="small muted" style="display:block;font-weight:700;margin:6px 0">${g}</span>${links.map(([r, l, i]) => `<a class="btn btn-ghost btn-block" style="justify-content:flex-start;color:var(--ink)" href="#${r}" data-act="sheet-close-go" data-go="${r}">${ic(i)}${l}</a>`).join('')}</div>`).join('')}</nav>
    <div class="hr"></div><a class="btn btn-block" href="#portal" data-act="sheet-close-go" data-go="portal">${ic('eye')}Ver portal del cliente</a>
    <button type="button" class="btn btn-ghost btn-block" data-act="cuenta" style="margin-top:8px">${ic('lock')}PIN y sesión</button>
    ${typeof MOVIL !== 'undefined' && !MOVIL.instalada() ? `<button type="button" class="btn btn-ghost btn-block" data-act="app-instalar" style="margin-top:8px">${ic('plus')}Instalar como app en este equipo</button>` : ''}
    ${window.NUBE && NUBE.activo ? '' : `<button type="button" class="btn btn-ghost btn-block" data-act="reset" style="margin-top:8px">${ic('refresh')}Restablecer datos de ejemplo</button>`}`,
  });
}

/* ================= ACCIONES ================= */
// Acciones que requieren un permiso del usuario
const ACT_PERM = { 'hist-vaciar': 'historial', 'pap-vaciar': 'historial', 'pap-borrar': 'historial', 'emp-admin': 'empleados', 'vid-borrar': 'ajustes', 'vid-mover': 'ajustes', 'serv-editar': 'servicios', 'cat-nueva': 'servicios', 'serv-nuevo': 'servicios', 'cli-borrar': 'clientes_borrar', 'promo-nueva': 'fidelizacion', 'promo-editar': 'fidelizacion', 'emp-editar': 'empleados', 'emp-dueno': 'empleados', 'prod-editar': 'inventario', 'gasto-borrar': 'finanzas', 'mov-borrar': 'inventario', 'us-nuevo': 'usuarios', 'us-editar': 'usuarios' };
const ACT = {
  skip: () => $('#main').focus(),
  reintentar: async el => {
    el.disabled = true; el.innerHTML = '<span class="spinner sm"></span>Conectando…';
    if (el.dataset.donde === 'panel') NUBE.errorPanel = ''; else await NUBE.iniciar();
    render();
  },
  palette: () => MOTION.open(),
  cuenta: () => cuentaSheet(),
  'us-nuevo': () => usuarioSheet(),
  'us-editar': el => usuarioSheet(el.dataset.id),
  'us-borrar': async el => {
    if (!pedirConfirmacion(el, '¿Eliminar este usuario? Toca otra vez')) return;
    const u = (ui.usuarios || []).find(x => x.id === el.dataset.id);
    try { ui.usuarios = await AUTH.borrar(el.dataset.id); registrar('Eliminó un usuario', u ? u.nombre : ''); closeSheet(true); commit('Usuario eliminado'); } catch (e) { toast(e.message); }
  },
  'pap-cargar': async el => { el.disabled = true; try { ui.papelera = await NUBE.papelera(); render(); setTimeout(() => $('#aj-s-papelera')?.scrollIntoView({ block: 'nearest' }), 50); } catch (e) { toast(e.message); el.disabled = false; } },
  'hist-vaciar': async () => {
    const n = (S.bitacora || []).length;
    const a = await pedirAutorizacion(`Vaciar el historial de acciones (${n} ${n === 1 ? 'registro' : 'registros'}). No se puede deshacer.`, { soloDueno: true }); if (!a) return;
    if (enNubeAdmin()) {
      try { await NUBE.vaciarHistorial(); await NUBE.cargarAdmin(); ui.hist = {}; render(); toast('Historial vaciado'); } catch (e) { toast(e.message); }
      return;
    }
    S.bitacora = []; ui.hist = {}; registrar('Vació el historial de acciones', `${n} registros eliminados`, { autorizadoPor: a.nombre }); commit('Historial vaciado');
  },
  'pap-vaciar': async () => {
    const l = ui.papelera || []; if (!l.length) return;
    const a = await pedirAutorizacion(`Vaciar la papelera: ${l.length} ${l.length === 1 ? 'registro se eliminará' : 'registros se eliminarán'} para siempre.`, { soloDueno: true }); if (!a) return;
    try { const r = await NUBE.vaciarPapelera(); ui.papelera = []; await NUBE.cargarAdmin(); render(); toast(`Papelera vaciada (${r.eliminados})`); } catch (e) { toast(e.message); }
  },
  'pap-borrar': async el => {
    const x = (ui.papelera || [])[+el.dataset.i]; if (!x) return;
    const [c, id, d] = x;
    const a = await pedirAutorizacion(`Eliminar para siempre: ${COL_TXT[c] || 'registro'} “${papNombre(c, d)}”. Ya no se podrá recuperar.`, { soloDueno: true }); if (!a) return;
    try { await NUBE.vaciarPapelera([[c, id]]); ui.papelera = ui.papelera.filter(y => !(y[0] === c && y[1] === id)); await NUBE.cargarAdmin(); render(); toast('Eliminado para siempre'); } catch (e) { toast(e.message); }
  },
  'pap-restaurar': el => {
    const [c, id, d] = ui.papelera[+el.dataset.i]; if (!S[c]) return;
    if (!S[c].some(x => x.id === d.id)) S[c].push(d);
    if (c === 'productos' || c === 'empleados' || c === 'clientes' || c === 'servicios') { const t = { productos: 'prod', empleados: 'emp', clientes: 'cli', servicios: 'serv' }[c]; if (S.ajustes.archivo && S.ajustes.archivo[t]) delete S.ajustes.archivo[t][d.id]; }
    registrar('Recuperó de la papelera', `${COL_TXT[c] || c}: ${papNombre(c, d)}`);
    ui.papelera.splice(+el.dataset.i, 1); commit(`${COL_TXT[c] || 'Registro'} recuperado`);
  },
  'resp-bajar': () => {
    const T = U.today(), copia = { app: 'Mi Salón', version: 3, fecha: T, hora: U.nowHM(), datos: S };
    descargar(`copia-yo-es-${T}.json`, JSON.stringify(copia), 'application/json');
    S.ajustes.ultimoRespaldo = T; registrar('Descargó una copia de seguridad', ''); save(); render(); toast('Copia descargada. Guárdala en un lugar seguro.');
  },
  'aut-cancelar': () => { const r = autorizacionPendiente; autorizacionPendiente = null; closeSheet(); r && r(null); },
  'pa-otro': () => { ui.accesoUid = ''; renderAcceso(); },
  'salir-panel': () => { registrar('Cerró sesión', ''); save(); AUTH.salir(); $('#app').dataset.shell = ''; closeSheet(true); go('portal'); toast('Cerraste la sesión del panel'); },
  'sheet-close': () => closeSheet(),
  'sheet-close-go': el => { closeSheet(true); go(el.dataset.go); },
  go: el => go(el.dataset.go),
  more: () => moreSheet(),
  'pend-ver': () => openSheet({ title: 'Cuentas por confirmar', body: pendientesHTML() }),
  'pend-ok': el => resolverPendiente(el, true),
  'pend-no': el => resolverPendiente(el, false),
  reset: () => { resetData(); closeSheet(true); ui.venta = null; ui.rep = null; render(); toast('Datos de ejemplo restablecidos'); },
  periodo: el => { ui.periodo = el.dataset.v; render(); },
  'ventas-pend': () => { ui.ventas = { q: '', rango: 'todo', metodo: '', estado: 'Pendiente', limite: 40 }; go('ventas'); },
  'ventas-rango': el => { ui.ventas.rango = el.dataset.v; ui.ventas.limite = 40; render(); },
  'ventas-mas': () => { ui.ventas.limite += 40; $('#ventas-results').innerHTML = ventasResultados(); },
  'venta-ver': el => verVenta(el.dataset.id),
  'venta-anular': async el => {
    const v = S.ventas.find(x => x.id === el.dataset.id); if (!v) return;
    const desc = `${Q.cli(v.clienteId).nombre} · ${U.money(Q.ventaTotal(v))} · ${U.fdate(v.fecha)}`;
    const a = await pedirAutorizacion(`Anular la venta de ${desc}`); if (!a) return;
    S.movimientos.filter(m => m.ventaId === v.id).forEach(m => { const p = S.productos.find(x => x.id === m.prodId); if (p) p.stock = +(p.stock + m.cantidad).toFixed(3); });
    S.movimientos = S.movimientos.filter(m => m.ventaId !== v.id);
    S.ventas = S.ventas.filter(x => x.id !== v.id);
    registrar('Anuló una venta', desc + (Q.pagado(v) ? ` · tenía ${U.money(Q.pagado(v))} cobrados` : ''), { autorizadoPor: a.nombre });
    closeSheet(true); commit('Venta anulada. Los insumos volvieron al inventario.');
  },
  'gasto-borrar': async el => {
    const g = S.gastos.find(x => x.id === el.dataset.id); if (!g) return;
    const desc = `${g.concepto} · ${U.money(g.monto)} · ${U.fdate(g.fecha)}`;
    const a = await pedirAutorizacion(`Eliminar el gasto ${desc}`); if (!a) return;
    S.gastos = S.gastos.filter(x => x.id !== g.id);
    registrar('Eliminó un gasto', desc, { autorizadoPor: a.nombre }); commit('Gasto eliminado');
  },
  'mov-borrar': async el => {
    const m = S.movimientos.find(x => x.id === el.dataset.id); if (!m) return;
    const p = S.productos.find(x => x.id === m.prodId);
    const desc = `${m.tipo} de ${p ? p.nombre : 'producto'} · ${m.cantidad} · ${U.fdate(m.fecha)}`;
    const a = await pedirAutorizacion(`Eliminar el movimiento ${desc}. El stock se corrige solo.`); if (!a) return;
    if (p) p.stock = Math.max(0, +(p.stock + (m.tipo === 'Entrada' ? -m.cantidad : m.cantidad)).toFixed(3));
    S.movimientos = S.movimientos.filter(x => x.id !== m.id);
    registrar('Eliminó un movimiento de inventario', desc, { autorizadoPor: a.nombre }); commit('Movimiento eliminado y stock corregido');
  },
  'msg-borrar': el => { S.mensajes = S.mensajes.filter(x => x.id !== el.dataset.id); registrar('Eliminó un mensaje', ''); commit('Mensaje eliminado'); },
  'msg-limpiar': el => {
    const viejos = S.mensajes.filter(m => m.estado !== 'Por enviar' && m.fecha < U.addDays(U.today(), -30));
    if (!viejos.length) { toast('No hay mensajes de hace más de 30 días'); return; }
    if (!pedirConfirmacion(el, `¿Borrar ${viejos.length} mensajes antiguos?`)) return;
    const ids = new Set(viejos.map(m => m.id)); S.mensajes = S.mensajes.filter(m => !ids.has(m.id));
    registrar('Limpió el historial de mensajes', `${viejos.length} mensajes de hace más de 30 días`); commit('Historial de mensajes limpio');
  },
  'venta-abono': el => {
    const v = S.ventas.find(x => x.id === el.dataset.id); const f = el.closest('.sheet');
    const metodo = f.querySelector('#ab-metodo').value, monto = Math.round((+f.querySelector('#ab-monto').value || 0) * 100) / 100, saldo = Q.saldo(v);
    if (!(monto > 0)) { toast('Escribe el monto que pagaron'); return; }
    if (monto - saldo > 0.009) { toast(`El saldo es ${U.money(saldo)}. No puede pagar más.`); return; }
    v.pagos = [...Q.pagos(v), { metodo, monto, fecha: U.today() }];
    registrar('Registró un pago', `${Q.cli(v.clienteId).nombre} · ${metodo} ${U.money(monto)}`);
    v.estado = Q.saldo(v) > 0 ? 'Pendiente' : 'Pagado';
    closeSheet(true); commit(Q.saldo(v) > 0 ? `Pago registrado. Queda ${U.money(Q.saldo(v))}` : 'Venta pagada por completo');
  },
  'v-tipo-cli': el => { const d = ui.venta; d.ocasional = el.dataset.v === 'ocasional'; if (d.ocasional) { d.clienteId = null; d.nombre = ''; d.telefono = ''; } render(); },
  'v-pagomodo': el => { const d = ui.venta; d.pagoModo = el.dataset.v; if (d.pagoModo === 'dividido' && !d.pagos.some(p => +p.monto > 0)) { const t = ventaTotales(d).total; d.pagos = [{ metodo: d.metodo, monto: t ? Math.round(t / 2 * 100) / 100 : '' }, { metodo: d.metodo === 'Efectivo' ? 'Yape' : 'Efectivo', monto: t ? Math.round((t - Math.round(t / 2 * 100) / 100) * 100) / 100 : '' }]; } render(); },
  'vp-add': () => { const d = ui.venta, t = ventaTotales(d).total, falta = Math.max(0, t - U.sum(d.pagos, p => +p.monto || 0)); d.pagos.push({ metodo: METODOS.find(m => !d.pagos.some(p => p.metodo === m)) || 'Otro', monto: falta ? Math.round(falta * 100) / 100 : '' }); $('#vp-box').innerHTML = pagoLineas(d); $('#v-sum').innerHTML = ventaResumen(); },
  'vp-del': el => { const d = ui.venta; d.pagos.splice(+el.dataset.i, 1); $('#vp-box').innerHTML = pagoLineas(d); $('#v-sum').innerHTML = ventaResumen(); },
  'venta-cliente': el => { const c = Q.cli(el.dataset.id); ui.venta = nuevaVentaDraft({ clienteId: c.id, nombre: c.nombre, telefono: c.telefono }); go('nueva-venta'); },
  'v-pick': el => { const c = Q.cli(el.dataset.id); Object.assign(ui.venta, { clienteId: c.id, nombre: c.nombre, telefono: c.telefono }); render(); $('#li-cat-0') && !ui.venta.items[0].catId && $('#li-cat-0').focus(); },
  'v-cli-clear': () => { Object.assign(ui.venta, { clienteId: null, nombre: '', telefono: '' }); render(); $('#v-nombre').focus(); },
  'li-add': () => { ui.venta.items.push(newItem()); render(); $('#li-cat-' + (ui.venta.items.length - 1)).focus(); },
  'li-del': el => { ui.venta.items.splice(+el.dataset.i, 1); render(); },
  'v-metodo': el => { ui.venta.metodo = el.dataset.v; $$('[data-act="v-metodo"]').forEach(b => b.setAttribute('aria-checked', b.dataset.v === el.dataset.v)); $('#v-sum').innerHTML = ventaResumen(); },
  'v-estado': el => { ui.venta.estado = el.dataset.v; $$('[data-act="v-estado"]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === el.dataset.v)); $('#v-sum').innerHTML = ventaResumen(); },
  'ag-vista': el => { ui.agenda.vista = el.dataset.v; render(); },
  'ag-mover': el => { const n = +el.dataset.v, a = ui.agenda; if (a.vista === 'dia') a.fecha = U.addDays(a.fecha, n); else if (a.vista === 'semana') a.fecha = U.addDays(a.fecha, 7 * n); else { const d = U.parse(a.fecha); d.setDate(1); d.setMonth(d.getMonth() + n); a.fecha = U.ymd(d); } render(); },
  'ag-hoy': () => { ui.agenda.fecha = U.today(); render(); },
  'ag-ir': el => { ui.agenda.fecha = el.dataset.f; ui.agenda.vista = 'dia'; render(); },
  'cita-ver': el => verCita(el.dataset.id),
  'cita-nueva': el => nuevaCita({ clienteId: el.dataset.cli }),
  'cita-confirmar': el => { const ct = S.citas.find(x => x.id === el.dataset.id), g = grupoCita(ct); g.forEach(x => { if (x.estado === 'Pendiente') x.estado = 'Confirmada'; }); const c = Q.cli(ct.clienteId); const s = enviar(c.id, 'Confirmación', msgCita('confirmada', c, { ...ct, hora: g[0].hora, servicioTxt: g.map(Q.itemName).join(' y ') })); save(); render(); refrescarCita(ct); toast(s ? 'Cita confirmada y aviso enviado' : 'Cita confirmada'); },
  'cita-cancelar': el => { const ct = S.citas.find(x => x.id === el.dataset.id); $('#cita-extra').innerHTML = `<div class="note warn" style="margin-top:16px">${ic('alert')}<span>¿Cancelar la cita de ${h(Q.cli(ct.clienteId).nombre)}? Se le avisará por WhatsApp y el horario quedará libre.</span></div>`; $('#sheet-foot').innerHTML = `<button type="button" class="btn" data-act="cita-volver" data-id="${ct.id}">No, mantener</button><button type="button" class="btn btn-danger" data-act="cita-cancelar-si" data-id="${ct.id}">Sí, cancelar cita</button>`; $('#sheet-foot .btn').focus(); },
  'cita-volver': el => { const ct = S.citas.find(x => x.id === el.dataset.id); refrescarCita(ct); },
  'cita-cancelar-si': el => { const ct = S.citas.find(x => x.id === el.dataset.id); ct.estado = 'Cancelada'; const c = Q.cli(ct.clienteId); enviar(c.id, 'Cancelación', msgCita('cancelacion', c, ct)); closeSheet(true); commit('Cita cancelada'); },
  'cita-eliminar': el => {
    const ct = S.citas.find(x => x.id === el.dataset.id); if (!ct || ct.estado !== 'Cancelada') return;
    const ids = new Set((ct.grupo ? S.citas.filter(x => x.grupo === ct.grupo && x.estado === 'Cancelada') : [ct]).map(x => x.id));
    const cantidad = ids.size;
    if (!confirm(`¿Eliminar ${cantidad > 1 ? 'estas citas canceladas' : 'esta cita cancelada'} del historial? No se podrá recuperar.`)) return;
    S.citas.splice(0, S.citas.length, ...S.citas.filter(x => !ids.has(x.id)));
    if (el.closest('.sheet')) closeSheet(true);
    commit(cantidad > 1 ? 'Citas canceladas eliminadas' : 'Cita cancelada eliminada');
  },
  'cita-reprog': el => {
    const ct = S.citas.find(x => x.id === el.dataset.id);
    setSheet(`<p class="muted" style="margin-bottom:6px">${h(Q.cli(ct.clienteId).nombre)} · ${h(Q.itemName(ct))}</p><form data-form="reprog" data-id="${ct.id}" id="reprog-form" novalidate>${citaFormHTML(ct)}</form>`, `<button type="button" class="btn" data-act="cita-volver" data-id="${ct.id}">Volver</button><button type="submit" form="reprog-form" class="btn btn-primary">${ic('check')}Guardar cambio</button>`, 'Reprogramar cita');
    const f = $('#reprog-form'); ncSlots(f, ct.id, ct); f.elements['nc-fecha'].focus();
  },
  'cita-cobrar': el => {
    const ct = S.citas.find(x => x.id === el.dataset.id); const c = Q.cli(ct.clienteId);
    const g = grupoCita(ct).filter(x => !x.cobrada); // los 2 servicios de la misma reserva van en una sola venta
    closeSheet(true);
    ui.venta = nuevaVentaDraft({ clienteId: c.id, nombre: c.nombre, telefono: c.telefono, citaId: ct.id, citaIds: g.map(x => x.id), fecha: ct.fecha < U.today() ? ct.fecha : U.today(), hora: g[0].hora, items: g.map(x => ({ catId: Q.serv(x.servId).catId, servId: x.servId, opId: x.opId, empId: x.empId, precio: Q.opt(x.servId, x.opId)?.precio || 0, descuento: 0, citaId: x.id })) });
    go('nueva-venta');
  },
  'cita-dur': el => {
    const ct = S.citas.find(x => x.id === el.dataset.id), v = +el.dataset.v, nueva = ct.dur + v, e = Q.emp(ct.empId);
    if (nueva < 15 || nueva > 600) return;
    if (v > 0) {
      const ini = U.toMin(ct.hora), dia = SALON.dia(ct.fecha);
      if (ini + nueva > Math.min(U.toMin(e.fin), U.toMin(dia.cierra))) { toast(`Pasaría la hora de salida (${U.toHM(Math.min(U.toMin(e.fin), U.toMin(dia.cierra)))}).`); return; }
      if (!Q.libre(ct.empId, ct.fecha, ini, nueva, ct.id)) { const sig = S.citas.filter(x => x.id !== ct.id && x.empId === ct.empId && x.fecha === ct.fecha && x.estado !== 'Cancelada' && U.toMin(x.hora) >= ini).sort((a, b) => a.hora.localeCompare(b.hora))[0]; toast(sig ? `Choca con la cita de ${nombre1(Q.cli(sig.clienteId))} a las ${sig.hora}. Reprográmala primero.` : 'Ese tiempo ya está ocupado.'); return; }
    }
    if (!ct.durPlan) ct.durPlan = ct.dur;
    ct.dur = nueva; save(); render(); refrescarCita(ct);
    toast(v > 0 ? `Ahora dura ${nueva} min` : `Ahora dura ${nueva} min · se liberaron 15 min`);
  },
  'cita-terminar': el => {
    const ct = S.citas.find(x => x.id === el.dataset.id), ahora = U.toMin(U.nowHM()), ini = U.toMin(ct.hora);
    const real = Math.max(15, Math.ceil(Math.max(0, ahora - ini) / 15) * 15);
    if (!ct.durPlan) ct.durPlan = ct.dur;
    const libera = Math.max(0, ct.dur - real), e = Q.emp(ct.empId);
    if (real < ct.dur) ct.dur = real; // libera el tiempo que sobró para otra reserva
    ct.estado = 'Completada'; ct.terminada = U.nowHM(); ct.adelanto = libera;
    const gana = e && e.comision && libera >= umbralComision(e);
    registrar('Marcó un servicio como terminado', `${Q.cli(ct.clienteId).nombre} · ${Q.itemName(ct)}${libera ? ' · liberó ' + libera + ' min' : ''}`);
    save(); render(); refrescarCita(ct);
    if (typeof MOVIL !== 'undefined') MOVIL.vibrar();
    toast(libera >= 15 ? `Listo. Se liberaron ${libera} min en la agenda de ${nombre1(e)}.${gana ? ` Gana su comisión del ${e.comision}%.` : ''}` : 'Servicio terminado');
  },
  'cli-filtro': el => { ui.clientes.filtro = el.dataset.v; render(); },
  'cli-nuevo': () => openSheet({ title: 'Nuevo cliente', form: 'cli', body: clienteForm(null), foot: `<button type="button" class="btn" data-act="sheet-close">Cancelar</button><button type="submit" class="btn btn-primary">${ic('check')}Guardar cliente</button>` }),
  'cli-editar': el => { const c = Q.cli(el.dataset.id); openSheet({ title: 'Editar datos', form: 'cli', body: `<input type="hidden" name="cid" value="${c.id}">` + clienteForm(c), foot: `${puede('clientes_borrar') ? '' : '<!--'}<button type="button" class="btn btn-ghost btn-danger-text" data-act="cli-borrar" data-id="${c.id}">${ic('trash', 'ico-sm')}Eliminar cliente</button>${puede('clientes_borrar') ? '' : '-->'}<button type="button" class="btn" data-act="sheet-close">Cancelar</button><button type="submit" class="btn btn-primary">${ic('check')}Guardar</button>` }); },
  'cat-nueva': () => openSheet({ title: 'Nueva categoría', form: 'cat', body: `<div class="field"><label for="ct-nombre">Nombre</label><input class="input" id="ct-nombre" name="ct-nombre" placeholder="Ej. Cejas y pestañas"></div>`, foot: `<button type="button" class="btn" data-act="sheet-close">Cancelar</button><button type="submit" class="btn btn-primary">${ic('check')}Crear</button>` }),
  'serv-editar': el => editarServicio(el.dataset.id, el.dataset.cat),
  'so-add': () => { const list = $('#so-list'); const i = Date.now() % 100000; list.insertAdjacentHTML('beforeend', optRow({ nombre: '', precio: '', duracion: 30 }, i)); $('#so-n-' + i).focus(); },
  'so-del': el => el.closest('.opt-row').remove(),
  'pd-foto-quitar': el => { ui.pdFoto = ''; $('#pd-prev').innerHTML = prodImg(null); el.remove(); toast('Foto quitada: guarda para aplicarlo'); },
  'sv-gal-mover': el => { const g = ui.svGal, i = +el.dataset.i, j = i + +el.dataset.v; if (j < 0 || j >= g.length) return; [g[i], g[j]] = [g[j], g[i]]; ui.svGalCambio = true; pintarGaleria(`[data-act="sv-gal-mover"][data-i="${j}"][data-v="${el.dataset.v}"]:not([disabled])`); },
  'sv-gal-portada': el => { const g = ui.svGal; g.unshift(g.splice(+el.dataset.i, 1)[0]); ui.svGalCambio = true; pintarGaleria(); toast('Portada cambiada: guarda para aplicarla'); },
  'sv-gal-quitar': el => { ui.svGal.splice(+el.dataset.i, 1); ui.svGalCambio = true; pintarGaleria(); },
  'scroll-to': el => { const t = document.getElementById(el.dataset.to); t && t.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' }); },
  'inv-tab': el => { ui.inv.tab = el.dataset.v; render(); },
  mov: el => movSheet(el.dataset.tipo, el.dataset.id),
  'prod-nuevo': () => prodSheet(),
  'prod-editar': el => prodSheet(el.dataset.id),
  'emp-editar': el => editarEmpleado(el.dataset.id),
  'emp-dueno': () => editarEmpleado(null, 'dueno'),
  'emp-admin': () => editarEmpleado(null, 'admin'),
  'ep-dias': el => { const f = el.closest('form'), ds = el.dataset.v ? el.dataset.v.split(',') : []; $$('input[name=ep-dia]', f).forEach(x => { x.checked = ds.includes(x.value); }); f.querySelector('.dias-box .error')?.remove(); },
  'emp-ir-usuarios': () => { closeSheet(true); go('ajustes'); setTimeout(() => ACT['aj-ir']({ dataset: { id: 'aj-s-usuarios' } }), 400); },
  'emp-tab': el => { ui.emp.tab = el.dataset.v; go('empleados'); },
  'emp-periodo': el => { ui.emp.periodo = el.dataset.v; render(); },
  'asis-semana': el => { const n = +el.dataset.v; ui.emp.semana = n ? U.addDays(ui.emp.semana, n) : U.today(); ui.emp.dia = n ? semanaDe(ui.emp.semana)[1] : U.today(); render(); },
  'asis-dia': el => asisSheet(el.dataset.e, el.dataset.f),
  'asis-mdia': el => { ui.emp.dia = el.dataset.f; render(); },
  'asis-salida': el => { const e = Q.emp(el.dataset.e), a = Q.asistencia(e.id, U.today()); if (!a) return; a.salida = U.nowHM(); commit(`${nombre1(e)} salió a las ${a.salida} · ${horasTxt(horasDia(e, a))}`); },
  'asis-marcar': el => { const e = Q.emp(el.dataset.e); const a = Q.asistencia(e.id, U.today()); if (a && a.estado === el.dataset.v) { S.asistencias = S.asistencias.filter(x => x !== a); commit('Marca quitada'); return; } marcar(e.id, U.today(), el.dataset.v, a && a.hora ? a.hora : U.nowHM()); commit(`${nombre1(e)}: ${ASIS[el.dataset.v][2].toLowerCase()}`); },
  'asis-pedir': el => { setTurno(el.dataset.e, el.dataset.f, true); commit(`Se pidió a ${nombre1(Q.emp(el.dataset.e))} que venga`); },
  'asis-borrar': el => { S.asistencias = S.asistencias.filter(x => !(x.empId === el.dataset.e && x.fecha === el.dataset.f)); closeSheet(true); commit('Marca quitada'); },
  pagar: el => { const e = Q.emp(el.dataset.e); const m = +el.dataset.m; S.pagos.push({ empId: e.id, desde: el.dataset.a, hasta: el.dataset.b, monto: m, fecha: U.today() }); S.gastos.push({ id: U.uid('g'), fecha: U.today(), concepto: `Pago a ${e.nombre} (${U.fshort(el.dataset.a)} al ${U.fshort(el.dataset.b)})`, categoria: 'Personal', monto: m, metodo: 'Transferencia' }); commit(`Pago de ${U.money(m)} a ${nombre1(e)} registrado`); },
  'fin-periodo': el => { ui.fin.periodo = el.dataset.v; render(); },
  'gasto-nuevo': () => gastoSheet(),
  'rep-rango': el => { const v = el.dataset.v; if (v === '90') ui.rep = { ...ui.rep, desde: U.addDays(U.today(), -89), hasta: U.today() }; else { const [a, b] = rango(v); ui.rep = { ...ui.rep, desde: a, hasta: b }; } render(); },
  'rep-excel': () => { try { exportarExcel(); toast('Descargando el Excel…'); } catch (e) { console.error(e); toast('No se pudo crear el Excel. Intenta de nuevo.'); } },
  'rep-pdf': () => exportarPDF(),
  'rep-copiar': async () => { const t = repTSV(); try { await navigator.clipboard.writeText(t); toast('Tablas copiadas. Pégalas en Excel con Ctrl+V'); } catch (e) { openSheet({ title: 'Copiar para Excel', body: `<p class="small muted" style="margin-bottom:8px">Tu navegador no permitió copiar. Selecciona el texto y cópialo.</p><textarea class="textarea" rows="14" readonly>${h(t)}</textarea>` }); } },
  'promo-nueva': () => promoSheet(),
  'go-aj-msg': () => { go('ajustes'); setTimeout(() => ACT['aj-ir']({ dataset: { id: 'aj-s-mensajes' } }), 350); },
  'aj-ir': el => { const s = document.getElementById(el.dataset.id); if (s) { s.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' }); s.classList.remove('flash'); void s.offsetWidth; s.classList.add('flash'); } },
  'hz-copiar': () => { const f = $('form[data-form="aj-horario"]'); const a0 = f.elements['hz-abre-2'].value, c0 = f.elements['hz-cierra-2'].value; for (let i = 0; i < 7; i++) if (f.elements['hz-on-' + i].checked) { f.elements['hz-abre-' + i].value = a0; f.elements['hz-cierra-' + i].value = c0; } toast('Horario copiado. Toca “Guardar horario”'); },
  'tpl-restaurar': el => { const t = document.getElementById('tpl-' + el.dataset.k); t.value = PLANTILLAS_BASE[el.dataset.k]; t.dispatchEvent(new Event('input', { bubbles: true })); el.remove(); toast('Mensaje restaurado. Toca “Guardar mensajes”'); },
  'promo-editar': el => promoSheet(el.dataset.id),
  'emp-borrar': el => {
    const e = Q.emp(el.dataset.id); if (!e) return;
    const T = U.today(), prox = S.citas.filter(c => c.empId === e.id && c.fecha >= T && (c.estado === 'Pendiente' || c.estado === 'Confirmada'));
    if (prox.length) { avisoBorrado(el, `${nombre1(e)} tiene ${pl(prox.length, 'cita próxima', 'citas próximas')}. Muévelas a otra persona o cancélalas en la Agenda y vuelve a intentarlo.`); return; }
    if (!pedirConfirmacion(el, `¿Eliminar a ${nombre1(e)}? Toca otra vez`)) return;
    archivar('emp', e.id, e.nombre);
    registrar('Eliminó un empleado', e.nombre);
    S.empleados = S.empleados.filter(x => x.id !== e.id);
    S.turnos = (S.turnos || []).filter(x => !(x.empId === e.id && x.fecha >= T));
    closeSheet(true); commit(`${e.nombre} ya no está en el equipo. Su historial de ventas y asistencia se conserva.`);
  },
  'cli-borrar': el => {
    const c = Q.cli(el.dataset.id); if (!c) return;
    const T = U.today(), prox = S.citas.filter(x => x.clienteId === c.id && x.fecha >= T && (x.estado === 'Pendiente' || x.estado === 'Confirmada'));
    if (!pedirConfirmacion(el, prox.length ? (prox.length === 1 ? '¿Eliminar? Se cancela su próxima cita' : `¿Eliminar? Se cancelan sus ${prox.length} citas próximas`) : '¿Eliminar cliente? Toca otra vez')) return;
    prox.forEach(x => { x.estado = 'Cancelada'; });
    archivar('cli', c.id, c.nombre);
    registrar('Eliminó un cliente', c.nombre + (prox.length ? ` · se cancelaron ${prox.length} citas` : ''));
    S.clientes = S.clientes.filter(x => x.id !== c.id);
    closeSheet(true); save(); go('clientes'); toast(`Cliente eliminado${c.origen === 'Portal' ? ' (también su cuenta del portal)' : ''}`);
  },
  'serv-borrar': el => {
    const s = Q.serv(el.dataset.id); if (!s) return;
    const T = U.today(), prox = S.citas.filter(c => c.servId === s.id && c.fecha >= T && (c.estado === 'Pendiente' || c.estado === 'Confirmada'));
    if (prox.length) { avisoBorrado(el, `Hay ${pl(prox.length, 'cita próxima', 'citas próximas')} de ${s.nombre}. Atiéndelas o cancélalas antes de eliminarlo.`); return; }
    if (!pedirConfirmacion(el, `¿Eliminar ${s.nombre}? Toca otra vez`)) return;
    archivar('serv', s.id, s.nombre);
    registrar('Eliminó un servicio', s.nombre);
    S.servicios = S.servicios.filter(x => x.id !== s.id);
    closeSheet(true); commit('Servicio eliminado. Ya no aparece en el portal.');
  },
  'prod-borrar': el => {
    const p = Q.prod(el.dataset.id); if (!p) return;
    if (!pedirConfirmacion(el, `¿Eliminar ${p.nombre}? Toca otra vez`)) return;
    archivar('prod', p.id, p.nombre);
    registrar('Eliminó un producto', p.nombre);
    S.productos = S.productos.filter(x => x.id !== p.id);
    S.servicios.forEach(s => s.opciones.forEach(o => { if (o.usa) o.usa = o.usa.filter(([pid]) => pid !== p.id); }));
    closeSheet(true); commit('Producto eliminado');
  },
  'promo-borrar': el => {
    if (!el.classList.contains('confirm')) { el.classList.add('confirm'); el.innerHTML = `${ic('trash', 'ico-sm')}¿Eliminar? Toca otra vez`; setTimeout(() => { if (document.contains(el)) { el.classList.remove('confirm'); el.innerHTML = `${ic('trash', 'ico-sm')}Eliminar`; } }, 4000); return; }
    registrar('Eliminó una promoción', (S.promociones.find(x => x.id === el.dataset.id) || {}).titulo || ''); S.promociones = S.promociones.filter(x => x.id !== el.dataset.id); closeSheet(true); commit('Promoción eliminada');
  },
  'var-insert': el => {
    const t = document.getElementById(el.dataset.target); if (!t) return;
    const s = t.selectionStart ?? t.value.length, e = t.selectionEnd ?? t.value.length, ins = '{' + el.dataset.v + '}';
    if (!t.value.trim() && t.placeholder) t.value = t.placeholder; // empieza desde el mensaje por defecto
    const pos = t.value.trim() === t.placeholder ? t.value.length : s;
    t.value = t.value.slice(0, pos) + (pos === t.value.length ? ' ' : '') + ins + t.value.slice(pos === t.value.length ? t.value.length : e);
    t.focus(); t.dispatchEvent(new Event('input', { bubbles: true }));
  },
  'promo-enviar': el => promoEnviarSheet(el.dataset.id),
  'promo-confirmar': el => { const p = S.promociones.find(x => x.id === el.dataset.id); let n = 0; destinatarios(p).forEach(c => { if (enviar(c.id, 'Promoción', promoTexto(p, c))) n++; }); closeSheet(true); commit(`Promoción enviada a ${n} clientes`); },
};
const IN = {
  'hist-q': el => { ui.hist = { ...(ui.hist || {}), q: el.value }; const quien = ui.hist.u || '', q = el.value.toLowerCase(); $('#hist-box').innerHTML = histLista((S.bitacora || []).filter(b => (!quien || b.usuario === quien) && (!q || (b.accion + ' ' + b.detalle + ' ' + (b.autorizadoPor || '')).toLowerCase().includes(q))).slice(0, 150)); },
  'vp-monto': el => { const d = ui.venta; d.pagos[+el.dataset.i].monto = el.value; const t = ventaTotales(d).total, falta = Math.round((t - U.sum(d.pagos, p => +p.monto || 0)) * 100) / 100; const fx = $('#vp-falta'); if (fx) { fx.className = 'small ' + (falta > 0 ? 'warn-txt' : falta < 0 ? 'error' : 'muted'); fx.textContent = falta > 0 ? `Faltan ${U.money(falta)}: quedará como saldo` : falta < 0 ? `Sobran ${U.money(-falta)}` : 'Cuadra con el total'; } $('#v-sum').innerHTML = ventaResumen(); },
  'ep-pay': () => empPagoUI(),
  'promo-prev': () => promoPreview(),
  'aj-prev': () => ajustesPreview(),
  'aj-tpl': el => { const box = document.getElementById('prev-' + el.name); if (box) box.textContent = llenar(el.value.trim() ? el.value : el.placeholder, MUESTRA); },
  'pin-dots': el => { const d = el.parentElement.querySelectorAll('.pin-dots i'); d.forEach((x, i) => x.classList.toggle('on', i < el.value.length)); },
  'ventas-q': el => { ui.ventas.q = el.value; ui.ventas.limite = 40; $('#ventas-results').innerHTML = ventasResultados(); },
  'cli-q': el => { ui.clientes.q = el.value; $('#cli-results').innerHTML = clientesResultados(); },
  'v-nombre': el => { ui.venta.nombre = el.value; ventaSugerencias(); },
  'v-tel': el => { ui.venta.telefono = el.value; ventaSugerencias(); },
  'v-campo': el => { ui.venta[el.dataset.k] = el.value; },
  'li-num': el => { ui.venta.items[+el.dataset.i][el.dataset.k] = el.value; $('#v-sum').innerHTML = ventaResumen(); },
  'ep-sueldo': el => { $('#ep-dia').textContent = `Se paga ${U.money((+el.value || 0) / 30)} por cada día que viene.`; },
  caja: el => { const c = cajaHoy(); const v = +el.value; const d = v - c.esperado; $('#cj-dif').textContent = el.value === '' ? 'Cuenta el efectivo y escribe el total.' : Math.abs(d) < 0.01 ? 'Cuadra exacto.' : d > 0 ? `Sobran ${U.money(d)}.` : `Faltan ${U.money(-d)}.`; },
};
const CH = {
  perm: el => { S.ajustes.permisos = S.ajustes.permisos || {}; const p = S.ajustes.permisos[el.dataset.rol] = { ...permisosRol(el.dataset.rol) }; p[el.dataset.k] = el.checked; registrar('Cambió permisos', `${ROL_TXT[el.dataset.rol]}: ${(PERMISOS.find(x => x[0] === el.dataset.k) || [])[1]} ${el.checked ? 'sí' : 'no'}`); save(); toast('Permiso guardado'); },
  'hist-u': el => { ui.hist = { ...(ui.hist || {}), u: el.value }; render(); },
  'resp-subir': async el => {
    const f = el.files[0]; if (!f) return;
    let copia; try { copia = JSON.parse(await f.text()); } catch (e) { toast('Ese archivo no es una copia válida'); return; }
    if (!copia || !copia.datos || !Array.isArray(copia.datos.clientes)) { toast('Ese archivo no es una copia del salón'); return; }
    const a = await pedirAutorizacion(`Restaurar la copia del ${U.fdate(copia.fecha)}: reemplaza todos los datos actuales`); if (!a) return;
    const d = copia.datos;
    Object.keys(S).forEach(k => { if (Array.isArray(S[k]) && Array.isArray(d[k])) S[k] = d[k]; });
    S.ajustes = { ...d.ajustes, permisos: S.ajustes.permisos };
    registrar('Restauró una copia de seguridad', `Copia del ${U.fdate(copia.fecha)}`, { autorizadoPor: a.nombre });
    commit('Copia restaurada');
  },
  'pa-uid': el => { ui.accesoUid = el.value; const i = $('#pa-pin'); i && i.focus(); },
  'vp-metodo': el => { ui.venta.pagos[+el.dataset.i].metodo = el.value; $('#v-sum').innerHTML = ventaResumen(); },
  'v-promo': el => {
    const d = ui.venta, p = S.promociones.find(x => x.id === el.value); d.promoId = el.value;
    d.items.forEach(it => { it.descuento = p ? Math.round((+it.precio || 0) * p.descuento) / 100 : 0; });
    render(); toast(p ? `Promoción aplicada: −${p.descuento}%` : 'Promoción quitada');
  },
  'ep-pago': el => {
    const f = el.form; empPagoUI();
    const sw = f.elements['ep-atiende'];
    if (el.value === 'medio' && f.elements['ep-sueldo'] && +f.elements['ep-sueldo'].value === S.ajustes.rmv) { f.elements['ep-sueldo'].value = Math.round(S.ajustes.rmv / 2); empPagoUI(); }
    if (el.value === 'completo' && f.elements['ep-sueldo'] && +f.elements['ep-sueldo'].value < S.ajustes.rmv) { f.elements['ep-sueldo'].value = S.ajustes.rmv; empPagoUI(); }
    if (sw && el.value !== 'dueno' && !sw.checked) { sw.checked = true; CH['ep-atiende'](sw); }
  },
  'ep-cat-all': el => { const f = el.closest('form'); $$(`input[name=ep-serv][data-cat="${el.dataset.cat}"]`, f).forEach(x => { x.checked = el.checked; }); epCatEstado(f, el.dataset.cat); },
  'ep-serv': el => epCatEstado(el.closest('form'), el.dataset.cat),
  'ep-atiende': el => { const b = $('#ep-atiende-box'); if (b) b.hidden = !el.checked; },
  'hz-toggle': el => { const row = el.closest('.hz-row'); row.classList.toggle('is-closed', !el.checked); row.classList.remove('has-err'); row.querySelectorAll('input[type=time]').forEach(i => { i.disabled = !el.checked; }); },
  'pd-foto': async el => { const f = el.files && el.files[0]; if (!f) return; try { const url = await leerFoto(f); ui.pdFoto = url; $('#pd-prev').innerHTML = `<span class="simg"><img src="${url}" alt="Vista previa de la foto"></span>`; toast('Foto lista: guarda para aplicarla'); } catch (e) { toast(e.message); } },
  'sv-galeria': async el => {
    const g = ui.svGal, files = [...(el.files || [])]; if (!files.length) return;
    if (files.length > GAL_MAX - g.length) toast(`Caben ${GAL_MAX - g.length} de ${files.length} fotos (máximo ${GAL_MAX})`);
    let n = 0;
    for (const f of files) { if (g.length >= GAL_MAX) break; try { g.push(await leerFoto(f, { max: 1000, kb: 180 })); n++; } catch (e) { toast(e.message); } }
    if (!n || ui.svGal !== g) return; // la hoja se cerró o es otro servicio
    ui.svGalCambio = true; pintarGaleria(); toast(n === 1 ? 'Foto agregada: guarda para aplicarla' : n + ' fotos agregadas: guarda para aplicarlas');
  },
  'ventas-filtro': el => { if (el.id === 'ventas-metodo') ui.ventas.metodo = el.value; else ui.ventas.estado = el.value; $('#ventas-results').innerHTML = ventasResultados(); },
  li: el => {
    const it = ui.venta.items[+el.dataset.i], k = el.dataset.k; it[k] = el.value;
    if (k === 'catId') { it.servId = ''; it.opId = ''; it.precio = 0; if (it.empId && !S.servicios.some(s => s.catId === it.catId && haceServ(Q.emp(it.empId), s))) it.empId = ''; }
    if (k === 'servId') { it.opId = ''; it.precio = 0; const s = Q.serv(it.servId); if (s && s.opciones.length === 1) { it.opId = s.opciones[0].id; it.precio = s.opciones[0].precio; } }
    if (k === 'opId') { const o = Q.opt(it.servId, it.opId); it.precio = o ? o.precio : 0; }
    if (!it.empId && it.catId) { const q = Q.empsPara(it.catId); if (q.length === 1) it.empId = q[0].id; }
    render();
  },
  'ag-emp': el => { ui.agenda.emp = el.value; render(); },
  'nc-cli': el => { $('#nc-nuevo').hidden = el.value !== '__nuevo'; if (el.value === '__nuevo') $('#nc-nombre').focus(); },
  'nc-slots': el => { const f = el.closest('form'); const id = f.dataset.id; ncSlots(f, id, id ? S.citas.find(x => x.id === id) : null); },
  'cli-avisos': el => { Q.cli(el.dataset.id).avisos = el.checked; save(); toast(el.checked ? 'Recibirá avisos de sus citas' : 'Ya no recibirá avisos de citas'); },
  'cli-promos': el => { const c = Q.cli(el.dataset.id); c.promos = el.checked; c.promosFecha = U.today(); commit(el.checked ? 'Autorización de promociones registrada' : 'Autorización retirada: no recibirá promociones'); },
  'mv-prod': el => { const p = Q.prod(el.value); $('#mv-unidad').textContent = p ? 'En ' + p.unidad + ' · quedan ' + qty(p.stock, p.unidad) : ''; const pv = el.form.elements['mv-prov']; if (p && pv) pv.value = p.proveedor || ''; },
  rep: el => { ui.rep[el.dataset.k] = el.value; render(); },
  'promo-activa': el => { const p = S.promociones.find(x => x.id === el.dataset.id); p.activa = el.checked; commit(el.checked ? 'Promoción activada' : 'Promoción pausada'); },
  ajuste: el => { S.ajustes[el.dataset.k] = el.checked; save(); toast('Ajuste guardado'); },
  'as-on': el => { const f = el.form.elements.f.value; $('#as-box').hidden = !(el.checked && f <= U.today()); },
};
const FORMS = {
  usuario: async f => {
    clearErrs(f); const id = f.dataset.id || '', nombre = val(f, 'us-nombre'), rol = val(f, 'us-rol'), pin = val(f, 'us-pin');
    if (!nombre) { err(f, 'us-nombre', 'Escribe el nombre.'); return; }
    const b = f.querySelector('button[type=submit]'); b.disabled = true;
    try {
      ui.usuarios = await AUTH.guardar({ id, nombre, rol, empId: val(f, 'us-emp'), pin, activo: f.elements['us-activo'] ? f.elements['us-activo'].checked : true });
      registrar(id ? 'Editó un usuario' : 'Creó un usuario', `${nombre} · ${ROL_TXT[rol]}${pin ? ' · PIN nuevo' : ''}`);
      closeSheet(true); commit(id ? 'Usuario guardado' : 'Usuario creado. Dale su PIN en persona.');
    } catch (e) { b.disabled = false; if (e.campo && f.elements[e.campo]) err(f, e.campo, e.message); else toast(e.message); }
  },
  'aj-inact': f => { S.ajustes.inactividad = +val(f, 'aj-inact'); registrar('Cambió el cierre por inactividad', val(f, 'aj-inact') === '0' ? 'Nunca' : val(f, 'aj-inact') + ' minutos'); commit('Guardado'); },
  'aj-datos': f => guardarAjDatos(f),
  'aj-horario': f => guardarAjHorario(f),
  'aj-mensajes': f => guardarAjMensajes(f),
  'aj-caja': f => { const v = val(f, 'aj-fondo'); S.ajustes.fondoCaja = Math.max(0, +v || 0); commit('Fondo de caja guardado'); },
  acceso: async f => {
    clearErrs(f);
    const pin = val(f, 'pa-pin'), uid = (f.querySelector('input[name=pa-uid]:checked') || f.querySelector('input[name=pa-uid][type=hidden]') || {}).value;
    const nube = window.NUBE && NUBE.activo, crear = nube && NUBE.configurado === false;
    if (crear ? !pinNuevoOk(pin) : !pinOk(pin)) { err(f, 'pa-pin', crear ? 'El PIN debe tener ' + pinReglas().toLowerCase() : 'El PIN tiene de 4 a 8 números.'); sacudir(f); focusFirstErr(f); return; }
    if (crear && val(f, 'pa-pin2') !== pin) { err(f, 'pa-pin2', 'Los dos PIN no coinciden.'); sacudir(f); focusFirstErr(f); return; }
    if (!crear && !uid) { toast('Elige tu usuario'); sacudir(f); return; }
    const btn = f.querySelector('button[type=submit]'); btn.disabled = true;
    try {
      if (crear) await NUBE.configurar(pin, (f.querySelector('input[name=pa-semilla]:checked') || {}).value || 'catalogo', val(f, 'pa-nombre') || 'Dueña');
      else await AUTH.entrar(uid, pin);
    } catch (e) { btn.disabled = false; err(f, 'pa-pin', e.message || 'No se pudo entrar.'); sacudir(f); f.elements['pa-pin'].value = ''; f.elements['pa-pin'].focus(); IN['pin-dots'](f.elements['pa-pin']); return; }
    const dest = ui.trasAcceso && ui.trasAcceso !== 'acceso' ? ui.trasAcceso : 'inicio'; ui.trasAcceso = null; ui.accesoUsuarios = null; ui.usuarios = null;
    $('#app').dataset.shell = ''; ultimoUso = Date.now();
    const u = usuarioActual(); if (window.NUBE && NUBE.activo && !NUBE.listo) await NUBE.cargarAdmin();
    registrar('Inició sesión', u ? `${u.nombre} · ${ROL_TXT[u.rol] || ''}` : ''); save();
    location.hash = puedeRuta(dest) ? dest : 'inicio'; toast(`Hola, ${u ? nombre1(u) : ''}`);
  },
  autorizar: async f => {
    clearErrs(f); const uid = (f.querySelector('input[name=au-uid]:checked') || {}).value, pin = val(f, 'au-pin');
    if (!uid) { toast('Elige quién autoriza'); return; }
    if (!pin) { err(f, 'au-pin', 'Escribe el PIN.'); return; }
    const b = f.querySelector('button[type=submit]'); b.disabled = true;
    try { const r = await AUTH.autorizar(uid, pin); const res = autorizacionPendiente; autorizacionPendiente = null; closeSheet(true); res && res(r); }
    catch (e) { b.disabled = false; err(f, 'au-pin', e.message); sacudir(f); f.elements['au-pin'].value = ''; }
  },
  'pin-cambiar': async f => {
    clearErrs(f);
    const a = val(f, 'pc-actual'), n = val(f, 'pc-nuevo'), r = val(f, 'pc-rep');
    let ok = true;
    if (!pinOk(a)) ok = err(f, 'pc-actual', 'Escribe tu PIN actual.');
    if (!pinNuevoOk(n)) ok = err(f, 'pc-nuevo', pinReglas());
    else if (n !== r) ok = err(f, 'pc-rep', 'No coincide con el PIN nuevo.');
    if (!ok) { focusFirstErr(f); return; }
    try {
      if (window.NUBE && NUBE.activo) await NUBE.cambiarPin(a, n);
      else {
        const yo = usuarioActual(), l = demoUsuarios().map(x => ({ ...x })), u = l.find(x => x.id === (yo && yo.id));
        if (!u || a !== u.pin) throw new Error('El PIN actual no es correcto.');
        u.pin = n; S.ajustes.usuarios = l; if (u.rol === 'dueno') S.ajustes.pin = n; save();
      }
    } catch (e) { err(f, 'pc-actual', e.message); focusFirstErr(f); return; }
    registrar('Cambió su PIN', ''); save(); closeSheet(true); toast('PIN actualizado');
  },
  venta: f => guardarVenta(f),
  cita: f => guardarCita(f),
  reprog: f => {
    clearErrs(f);
    const ct = S.citas.find(x => x.id === f.dataset.id); const hv = val(f, 'nc-hora');
    if (!hv) { err(f, 'nc-fecha', 'Elige una fecha con horarios libres.'); return; }
    const [hora, empId] = hv.split('|'); Object.assign(ct, { fecha: val(f, 'nc-fecha'), hora, empId, estado: 'Confirmada' });
    const c = Q.cli(ct.clienteId); enviar(c.id, 'Cambio', msgCita('cambio', c, ct));
    closeSheet(true); ui.agenda.fecha = ct.fecha; commit('Cita reprogramada y aviso enviado');
  },
  cli: f => guardarCliente(f, val(f, 'cid')),
  'cli-pref': f => { Q.cli(f.dataset.id).preferencias = val(f, 'cp-pref'); save(); toast('Preferencias guardadas'); },
  serv: f => guardarServicio(f),
  cat: f => { clearErrs(f); const n = val(f, 'ct-nombre'); if (!n) { err(f, 'ct-nombre', 'Escribe el nombre.'); return; } if (S.categorias.some(c => c.nombre.toLowerCase() === n.toLowerCase())) { err(f, 'ct-nombre', 'Ya existe esa categoría.'); return; } S.categorias.push({ id: U.uid('c'), nombre: n }); closeSheet(true); commit('Categoría creada'); },
  mov: f => guardarMov(f),
  prod: f => guardarProd(f),
  emp: f => guardarEmpleado(f),
  asis: f => {
    const e = val(f, 'e'), fecha = val(f, 'f'), on = f.elements['as-on'].checked;
    const est = (f.querySelector('input[name=as-est]:checked') || {}).value;
    setTurno(e, fecha, on);
    if (on && fecha <= U.today() && est) {
      const ent = val(f, 'as-hora'), sal = val(f, 'as-salida');
      if (sal && ent && sal <= ent) { err(f, 'as-salida', 'La salida debe ser después de la llegada.'); return; }
      marcar(e, fecha, est, ent, sal);
    }
    closeSheet(true); commit(on ? (est ? 'Asistencia guardada' : `${nombre1(Q.emp(e))} viene el ${U.fdate(fecha)}`) : `${nombre1(Q.emp(e))} tiene libre el ${U.fdate(fecha)}`);
  },
  gasto: f => guardarGasto(f),
  promo: f => guardarPromo(f),
  caja: f => { clearErrs(f); const v = val(f, 'cj-contado'); if (v === '') { err(f, 'cj-contado', 'Escribe cuánto efectivo contaste.'); return; } const c = cajaHoy(); S.cierres.push({ fecha: U.today(), hora: U.nowHM(), total: c.total, esperado: c.esperado, contado: +v, diferencia: +v - c.esperado }); commit('Caja cerrada'); },
};

document.addEventListener('click', e => {
  const w = e.target.closest('a[data-wa]');
  if (w) {
    if (w.dataset.msg) { const m = S.mensajes.find(x => x.id === w.dataset.msg); if (m) { m.estado = 'Enviado'; save(); setTimeout(render, 400); } }
    if (w.dataset.citas) w.dataset.citas.split(',').forEach(id => { const ct = S.citas.find(x => x.id === id); if (ct) ct.recordado = U.today(); });
    if (w.dataset.wa) { S.mensajes.unshift({ id: U.uid('w'), fecha: U.today(), hora: U.nowHM(), clienteId: w.dataset.wa, tipo: w.dataset.tipo || 'Chat', texto: w.dataset.texto || '', estado: 'Abierto en WhatsApp' }); save(); }
    if (w.dataset.citas) setTimeout(render, 500);
    w.classList.add('is-sent'); toast('Abriendo WhatsApp…');
    return;
  }
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const fn = ACT[el.dataset.act] || (window.PACT && PACT[el.dataset.act]);
  if (!fn) return;
  const reqP = ACT_PERM[el.dataset.act];
  if (reqP && usuarioActual() && !puede(reqP)) { e.preventDefault(); toast('Tu usuario no tiene permiso para esto. Pídeselo a la dueña o al dueño.'); return; }
  if (el.tagName === 'A' || el.tagName === 'TR') e.preventDefault();
  fn(el, e);
});
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('tr[data-act]')) { e.preventDefault(); e.target.click(); }
});
document.addEventListener('input', e => { const el = e.target.closest('[data-in]'); if (!el) return; const fn = IN[el.dataset.in] || (window.PIN && PIN[el.dataset.in]); fn && fn(el, e); });
document.addEventListener('change', e => { const el = e.target.closest('[data-ch]'); if (!el) return; const fn = CH[el.dataset.ch] || (window.PCH && PCH[el.dataset.ch]); fn && fn(el, e); });
document.addEventListener('submit', e => { const f = e.target.closest('form[data-form]'); if (!f) return; e.preventDefault(); const fn = FORMS[f.dataset.form] || (window.PFORMS && PFORMS[f.dataset.form]); fn && fn(f, e); });
window.addEventListener('hashchange', () => {
  closeSheet(true); window.MOTION && MOTION.close(true);
  if (document.startViewTransition && !REDUCED) { const t = document.startViewTransition(() => render()); [t.ready, t.finished, t.updateCallbackDone].forEach(p => p && p.catch(() => { })); } else render();
});

/* Recuperación de contraseña del portal: la dueña/dueño o un administrador genera una clave temporal.
   La clave no se guarda en el historial de mensajes; solo queda registro de quién la generó. */
const puedeClaveTemporal = () => ['dueno', 'admin'].includes((usuarioActual() || {}).rol);
Object.assign(ACT, {
  'cli-clave': async el => {
    const c = Q.cli(el.dataset.id); if (!c) return;
    if (!puedeClaveTemporal()) { toast('Solo la dueña, el dueño o un administrador pueden hacerlo.'); return; }
    let temporal;
    if (enNubeAdmin()) { el.disabled = true; try { temporal = await NUBE.claveTemporal(c.id); } catch (e) { toast(e.message); return; } finally { el.disabled = false; } }
    else temporal = ('demo' + Math.random().toString(36).slice(2)).slice(0, 10).padEnd(10, '7'); // versión de prueba: cualquier clave de 8+ caracteres sirve
    registrar('Generó una contraseña temporal', c.nombre); save();
    const texto = 'Hola ' + nombre1(c) + ', tu contraseña temporal de Mi Salón es: ' + temporal + '. Entra con tu celular y cámbiala en Configuración.';
    openSheet({ title: 'Contraseña temporal', body: '<p>Envíasela a ' + h(c.nombre) + ' por WhatsApp. La contraseña anterior ya no sirve.</p><p class="temp-pass num">' + h(temporal) + '</p><p class="small muted">No se guarda en ningún lado: si la pierdes, genera otra.</p>',
      foot: '<button type="button" class="btn" data-act="sheet-close">Cerrar</button>' + (c.telefono ? '<a class="btn btn-wa" href="' + U.wa(c.telefono, texto) + '" target="_blank" rel="noopener">' + ic('wa', 'ico-sm') + 'Enviar por WhatsApp</a>' : '') });
  },
});
