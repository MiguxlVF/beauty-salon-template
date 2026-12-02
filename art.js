/* Mi Salón · ilustraciones de referencia por servicio (SVG generado)
   Cada servicio y opción tiene su referencia: forma y color de uñas, tonos de cabello, pies, maquillaje.
   Si el salón sube una foto real del servicio, la foto reemplaza a la ilustración. */
'use strict';

const ART = (() => {
  let n = 0;
  const SKIN = '#efc7ad', SKIN_D = '#d9a585', SKIN_L = '#f8dcc8';

  function frame(inner, bg, defs = '', id) {
    return `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><defs>
      <linearGradient id="${id}bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg[0]}"/><stop offset="1" stop-color="${bg[1]}"/></linearGradient>
      <radialGradient id="${id}glow" cx=".8" cy=".15" r=".7"><stop offset="0" stop-color="#ffffff" stop-opacity=".75"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
      <linearGradient id="${id}skin" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${SKIN_D}"/><stop offset=".35" stop-color="${SKIN}"/><stop offset=".7" stop-color="${SKIN_L}"/><stop offset="1" stop-color="${SKIN_D}"/></linearGradient>
      ${defs}</defs>
      <rect width="400" height="300" fill="url(#${id}bg)"/><rect width="400" height="300" fill="url(#${id}glow)"/>
      <circle cx="338" cy="244" r="120" fill="#fff" opacity=".18"/><circle cx="40" cy="30" r="70" fill="#fff" opacity=".12"/>
      ${sparkles()}${inner}</svg>`;
  }
  function sparkles() {
    return [[52, 238, 5], [356, 58, 6], [312, 120, 3.5]].map(([x, y, r]) => `<path d="M${x} ${y - r * 2}Q${x} ${y} ${x + r * 2} ${y}Q${x} ${y} ${x} ${y + r * 2}Q${x} ${y} ${x - r * 2} ${y}Q${x} ${y} ${x} ${y - r * 2}Z" fill="#fff" opacity=".8"/>`).join('');
  }

  /* ---- Uñas: dedos en abanico ---- */
  function nails(o) {
    const id = 'a' + (++n);
    const fingers = [[-16, 150, 118], [-5, 178, 172], [5, 186, 228], [15, 160, 284]];
    let g = '';
    fingers.forEach(([ang, hgt, x], i) => {
      const h = hgt, top = -h;
      const pol = o.colors ? o.colors[i % o.colors.length] : o.polish;
      let nail;
      if (o.long) nail = `<path d="M-20 ${top + 52}L-20 ${top + 18}Q-20 ${top - 34} 0 ${top - 60}Q20 ${top - 34} 20 ${top + 18}L20 ${top + 52}Q0 ${top + 60} -20 ${top + 52}Z" fill="${pol}"/>`;
      else nail = `<rect x="-20" y="${top + 6}" width="40" height="${o.square ? 50 : 52}" rx="${o.square ? 9 : 20}" fill="${pol}"/>`;
      let extra = '';
      if (o.french) extra += o.long ? `<path d="M-20 ${top + 4}Q-20 ${top - 34} 0 ${top - 60}Q20 ${top - 34} 20 ${top + 4}Q0 ${top + 16} -20 ${top + 4}Z" fill="#fffaf6"/>` : `<path d="M-20 ${top + 22}Q-20 ${top + 6} 0 ${top + 6}Q20 ${top + 6} 20 ${top + 22}Q0 ${top + 30} -20 ${top + 22}Z" fill="#fffaf6"/>`;
      if (o.art && i === 2) extra += `<circle cx="0" cy="${top + (o.long ? -6 : 24)}" r="6" fill="#fff"/><circle cx="-8" cy="${top + (o.long ? 10 : 36)}" r="3" fill="#f5d27a"/><circle cx="8" cy="${top + (o.long ? 12 : 38)}" r="3" fill="#f5d27a"/>`;
      const shine = `<rect x="-13" y="${top + (o.long ? -26 : 12)}" width="6" height="${o.long ? 52 : 30}" rx="3" fill="#fff" opacity="${o.matte ? .18 : .55}"/>`;
      g += `<g transform="translate(${x} 330) rotate(${ang})"><rect x="-29" y="${top - 2}" width="58" height="${h + 40}" rx="29" fill="url(#${id}skin)"/><path d="M-22 ${top + 64}Q0 ${top + 72} 22 ${top + 64}" stroke="${SKIN_D}" stroke-width="2" fill="none" opacity=".6"/>${nail}${extra}${shine}</g>`;
    });
    let side = '';
    if (o.bottle) side = `<g transform="translate(338 150)"><rect x="-26" y="10" width="52" height="66" rx="14" fill="${o.polish}"/><rect x="-18" y="18" width="10" height="44" rx="5" fill="#fff" opacity=".45"/><rect x="-12" y="-38" width="24" height="50" rx="6" fill="#1d1622"/><rect x="-16" y="6" width="32" height="10" rx="4" fill="#1d1622"/></g>`;
    if (o.bubbles) side += [[60, 120, 14], [80, 80, 8], [340, 90, 12], [360, 140, 7], [44, 170, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".55" stroke="#fff" stroke-width="2"/>`).join('');
    return frame(`<ellipse cx="200" cy="296" rx="170" ry="18" fill="#000" opacity=".06"/>${g}${side}`, o.bg, '', id);
  }

  /* ---- Pies ---- */
  function feet(o) {
    const id = 'a' + (++n);
    const toes = [[150, 92, 26, 34], [192, 80, 19, 25], [226, 86, 17, 22], [256, 98, 15, 19], [282, 114, 13, 16]];
    let t = '';
    toes.forEach(([x, y, rx, ry]) => {
      const nailC = o.polish || '#f7e6db';
      t += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id}skin)"/><ellipse cx="${x}" cy="${y - ry * .32}" rx="${rx * .62}" ry="${ry * .5}" fill="${nailC}"/><ellipse cx="${x - rx * .22}" cy="${y - ry * .42}" rx="${rx * .14}" ry="${ry * .22}" fill="#fff" opacity="${o.polish ? .55 : .7}"/>`;
    });
    const sole = `<path d="M118 110Q110 80 150 70Q230 64 290 104Q318 130 300 190Q288 250 240 300L140 300Q120 240 118 190Q114 150 118 110Z" fill="url(#${id}skin)"/>`;
    let extra = '';
    if (o.dots) extra += [[190, 170], [220, 190], [170, 210], [210, 235], [240, 160], [180, 250]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff" opacity=".85"/><circle cx="${x}" cy="${y}" r="10" fill="none" stroke="#fff" stroke-width="1.5" opacity=".5"/>`).join('');
    if (o.care) extra += `<g transform="translate(330 86)"><circle r="32" fill="#fff" opacity=".9"/><path d="M-6 -16h12v10h10v12H6v10H-6V6h-10V-6h10z" fill="${o.care}"/></g>`;
    if (o.cream) extra += `<g transform="translate(70 120)"><path d="M0 -40Q22 -12 22 6A22 22 0 0 1 -22 6Q-22 -12 0 -40Z" fill="#fff" opacity=".9"/><path d="M-8 2A9 9 0 0 0 4 14" stroke="${o.care || '#7d4bb3'}" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
    if (o.bubbles) extra += [[70, 230, 14], [96, 196, 8], [340, 210, 12], [330, 250, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".55" stroke="#fff" stroke-width="2"/>`).join('');
    return frame(`${sole}${t}${extra}`, o.bg, '', id);
  }

  /* ---- Cabello ---- */
  function hair(o) {
    const id = 'a' + (++n);
    let defs = '';
    const strands = o.short ? 8 : 10;
    let g = '';
    const end = o.cutAt || 320;
    for (let i = 0; i < strands; i++) {
      const x0 = 70 + i * (260 / (strands - 1));
      const amp = o.waves ? 34 : 18;
      const d = o.waves
        ? `M${x0} -20C${x0 + amp} 40 ${x0 - amp} 90 ${x0} 140S${x0 + amp} 230 ${x0} ${end}`
        : `M${x0} -20C${x0 + amp} 70 ${x0 - amp} 170 ${x0 + 6} ${end}`;
      let stroke = o.c1;
      if (o.balayage) { defs += `<linearGradient id="${id}g${i}" gradientUnits="userSpaceOnUse" x1="0" y1="20" x2="0" y2="${end}"><stop offset="0" stop-color="${o.c1}"/><stop offset=".45" stop-color="${o.c1}"/><stop offset="1" stop-color="${o.c2}"/></linearGradient>`; stroke = `url(#${id}g${i})`; }
      if (o.roots) { defs += `<linearGradient id="${id}g${i}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${end}"><stop offset="0" stop-color="${o.c2}"/><stop offset=".3" stop-color="${o.c1}"/><stop offset="1" stop-color="${o.c1}"/></linearGradient>`; stroke = `url(#${id}g${i})`; }
      g += `<path d="${d}" stroke="${stroke}" stroke-width="${o.short ? 30 : 32}" fill="none" stroke-linecap="round"/>`;
      if (o.highlights && i % 2 === 0) g += `<path d="${d}" stroke="${o.c2}" stroke-width="${o.fine ? 6 : 12}" fill="none" stroke-linecap="round" transform="translate(${o.fine ? 8 : 4} 0)"/>`;
      if (o.fine && i % 2 === 1) g += `<path d="${d}" stroke="${o.c2}" stroke-width="5" fill="none" stroke-linecap="round" transform="translate(-9 0)"/>`;
    }
    g += `<path d="M90 -10C150 60 120 160 150 ${end - 30}" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity="${o.shine ? .5 : .22}"/>`;
    let extra = '';
    if (o.cutAt) extra += `<path d="M40 ${end + 2}H360" stroke="#fff" stroke-width="3" stroke-dasharray="8 8" opacity=".9"/>${scissors(320, end + 40)}`;
    if (o.swatches) extra += `<g transform="translate(352 60)">${o.swatches.map((c, i) => `<circle cy="${i * 58}" r="22" fill="${c}" stroke="#fff" stroke-width="5"/>`).join('')}</g>`;
    if (o.drops) extra += [[330, 90], [356, 150], [318, 196]].map(([x, y], i) => `<path transform="translate(${x} ${y}) scale(${1 - i * .2})" d="M0 -26Q18 -4 18 8A18 18 0 0 1 -18 8Q-18 -4 0 -26Z" fill="${o.drops}" stroke="#fff" stroke-width="3"/>`).join('');
    if (o.bun) extra = `<circle cx="200" cy="96" r="70" fill="${o.c1}"/><path d="M200 96m-46 0a46 46 0 1 0 92 0a46 46 0 1 0 -92 0M200 96m-24 0a24 24 0 1 0 48 0" stroke="#fff" stroke-width="5" fill="none" opacity=".35"/><circle cx="262" cy="52" r="9" fill="#f5d27a"/><circle cx="278" cy="72" r="6" fill="#f5d27a"/>`;
    const body = o.bun ? `<path d="M60 320C80 200 140 170 200 170S320 200 340 320Z" fill="${o.c1}"/>${[100, 140, 180, 220, 260, 300].map(x => `<path d="M${x} 320C${x + 6} 250 ${200 - (200 - x) * .4} 190 200 170" stroke="#fff" stroke-width="3" fill="none" opacity=".2"/>`).join('')}` : g;
    return frame(`${body}${extra}`, o.bg, defs, id);
  }
  function scissors(x, y) {
    return `<g transform="translate(${x} ${y}) rotate(-30)" fill="none" stroke="#1d1622" stroke-width="7" stroke-linecap="round"><circle cx="-22" cy="18" r="13" fill="#fff"/><circle cx="22" cy="18" r="13" fill="#fff"/><path d="M-14 8L18 -44M14 8L-18 -44" stroke="#3a2f45"/></g>`;
  }

  /* ---- Maquillaje ---- */
  function makeup(o) {
    const id = 'a' + (++n);
    const pal = `<g transform="translate(118 160) rotate(-8)"><rect x="-92" y="-62" width="184" height="124" rx="22" fill="#1d1622"/>${o.shades.map((c, i) => `<circle cx="${-58 + (i % 3) * 58}" cy="${-26 + Math.floor(i / 3) * 52}" r="21" fill="${c}"/><circle cx="${-64 + (i % 3) * 58}" cy="${-32 + Math.floor(i / 3) * 52}" r="6" fill="#fff" opacity=".35"/>`).join('')}</g>`;
    const lip = `<g transform="translate(292 168) rotate(18)"><rect x="-20" y="-6" width="40" height="92" rx="8" fill="#1d1622"/><rect x="-22" y="-14" width="44" height="18" rx="4" fill="#c9a24e"/><path d="M-15 -14V-58Q-15 -76 15 -84V-14Z" fill="${o.lip}"/><rect x="-10" y="10" width="6" height="60" rx="3" fill="#fff" opacity=".18"/></g>`;
    const brush = `<g transform="translate(316 70) rotate(52)"><rect x="-6" y="0" width="12" height="96" rx="6" fill="#1d1622"/><rect x="-9" y="-22" width="18" height="26" rx="3" fill="#c9a24e"/><path d="M-12 -22Q-16 -60 0 -74Q16 -60 12 -22Z" fill="#e7c3b0"/></g>`;
    let extra = o.sparkle ? [[60, 70, 8], [210, 46, 6], [240, 260, 7]].map(([x, y, r]) => `<path d="M${x} ${y - r * 2}Q${x} ${y} ${x + r * 2} ${y}Q${x} ${y} ${x} ${y + r * 2}Q${x} ${y} ${x - r * 2} ${y}Q${x} ${y} ${x} ${y - r * 2}Z" fill="#f5d27a"/>`).join('') + `<circle cx="64" cy="250" r="10" fill="#fff"/><circle cx="88" cy="262" r="7" fill="#fff"/><circle cx="108" cy="268" r="5" fill="#fff"/>` : '';
    return frame(`${pal}${lip}${brush}${extra}`, o.bg, '', id);
  }

  /* ---- Depilación ---- */
  function brow(o) {
    const id = 'a' + (++n);
    return frame(`<path d="M60 150Q160 60 300 120Q190 96 70 166Z" fill="#3b2a24"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<path d="M${90 + i * 22} ${132 - Math.sin(i / 2.6) * 26}l10 -14" stroke="#3b2a24" stroke-width="4" stroke-linecap="round"/>`).join('')}
      <path d="M70 230Q200 160 330 230" stroke="#3b2a24" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M80 226Q200 280 320 226" fill="#fff" opacity=".7"/><circle cx="200" cy="232" r="26" fill="#5b3a2e"/><circle cx="208" cy="224" r="7" fill="#fff"/>
      <path d="M30 70C120 100 260 40 380 90" stroke="#fff" stroke-width="3" fill="none" stroke-dasharray="2 0"/><path d="M30 70C120 100 260 40 380 90" stroke="${o.accent}" stroke-width="1.5" fill="none"/>`, o.bg, '', id);
  }
  function lips(o) {
    const id = 'a' + (++n);
    return frame(`<path d="M90 160Q140 110 200 138Q260 110 310 160Q260 230 200 232Q140 230 90 160Z" fill="${o.lip}"/><path d="M90 160Q200 180 310 160" stroke="#7a2b3b" stroke-width="4" fill="none"/><path d="M150 140Q190 136 196 150" stroke="#fff" stroke-width="5" opacity=".5" fill="none" stroke-linecap="round"/>${spatula(318, 90, o.wax)}`, o.bg, '', id);
  }
  function spatula(x, y, wax) {
    return `<g transform="translate(${x} ${y}) rotate(28)"><rect x="-12" y="-10" width="24" height="120" rx="12" fill="#e8d2b0"/><path d="M-12 -10H12V16Q0 30 -12 16Z" fill="${wax}"/></g>`;
  }
  function waxPot(o) {
    const id = 'a' + (++n);
    return frame(`<g transform="translate(176 180)"><ellipse cx="0" cy="70" rx="96" ry="22" fill="#000" opacity=".07"/><path d="M-86 -30V54Q-86 76 0 76Q86 76 86 54V-30Z" fill="#fff"/><path d="M-86 -2H86" stroke="${o.accent}" stroke-width="10"/><ellipse cx="0" cy="-30" rx="86" ry="26" fill="${o.wax}"/><ellipse cx="-24" cy="-36" rx="30" ry="8" fill="#fff" opacity=".4"/><path d="M-40 -16Q-38 10 -44 22Q-50 10 -46 -14Z" fill="${o.wax}"/></g>${spatula(300, 70, o.wax)}<path d="M330 220Q350 240 340 270" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>`, o.bg, '', id);
  }

  /* ---- Catálogo de referencias ---- */
  const P = { lila: ['#efe4f7', '#d9c3ec'], rosa: ['#fbe6ec', '#f1c9d6'], crema: ['#f8efe6', '#ecd8c6'], menta: ['#e3f2ee', '#c6e3da'], noche: ['#2a1f33', '#4b2f63'], durazno: ['#fde9dc', '#f4cdb4'], cielo: ['#e5eef8', '#c9dbef'] };
  const BY = {
    's1': { _: { f: hair, c1: '#4a2c20', cutAt: 210, bg: P.crema }, 'Caballero': { f: hair, c1: '#2a1d17', cutAt: 140, short: true, bg: P.cielo }, 'Niña o niño': { f: hair, c1: '#7a4a2c', cutAt: 180, bg: P.durazno } },
    's2': { _: { f: hair, c1: '#6d1f3a', swatches: ['#6d1f3a', '#8e3b2a', '#3b1d16'], shine: true, bg: P.rosa }, 'Retoque de raíz': { f: hair, c1: '#7a3b26', c2: '#2c1a14', roots: true, swatches: ['#7a3b26', '#2c1a14'], bg: P.crema } },
    's3': { _: { f: hair, c1: '#4a2c20', c2: '#e2b97a', highlights: true, bg: P.crema }, 'Babylights': { f: hair, c1: '#5a3424', c2: '#f0d39c', fine: true, highlights: true, bg: P.durazno } },
    's4': { _: { f: hair, c1: '#3d2419', c2: '#ecc98e', balayage: true, cutAt: 250, bg: P.durazno }, 'Cabello largo': { f: hair, c1: '#3d2419', c2: '#f1d6a2', balayage: true, bg: P.crema } },
    's5': { _: { f: hair, c1: '#3a2219', shine: true, drops: '#8fd0e8', bg: P.cielo }, 'Botox capilar': { f: hair, c1: '#3a2219', shine: true, drops: '#b58ad8', bg: P.lila }, 'Keratina': { f: hair, c1: '#4c2e1f', shine: true, drops: '#f0c768', bg: P.crema } },
    's6': { _: { f: nails, polish: '#e8b4a8', bg: P.rosa }, 'Spa con exfoliación': { f: nails, polish: '#f2a7b9', bubbles: true, bg: P.menta } },
    's7': { _: { f: feet, polish: '#c8283f', bg: P.rosa }, 'Spa con parafina': { f: feet, polish: '#f08a76', bubbles: true, bg: P.menta } },
    's8': { _: { f: nails, polish: '#8e3fc0', long: true, art: true, bg: P.lila }, 'Relleno': { f: nails, polish: '#f2c9bd', long: true, french: true, bg: P.rosa } },
    's9': { _: { f: nails, polish: '#7d1630', bottle: true, bg: P.rosa }, 'Pies': { f: feet, polish: '#7d1630', bg: P.rosa } },
    's10': { _: { f: makeup, shades: ['#c98b6b', '#a45a4a', '#e6b9a0', '#6b3b45', '#d9a2a8', '#8a5a3c'], lip: '#b3354f', bg: P.durazno }, 'Novia': { f: makeup, shades: ['#f2d6cc', '#e8b8b0', '#f7e7dd', '#d79fa4', '#f1cfc0', '#c98f8f'], lip: '#d16a7e', sparkle: true, bg: P.rosa } },
    's11': { _: { f: hair, c1: '#5a3424', waves: true, shine: true, bg: P.durazno }, 'Recogido': { f: hair, c1: '#3d2419', bun: true, bg: P.lila } },
    's12': { _: { f: waxPot, wax: '#e9a93c', accent: '#722f9e', bg: P.crema }, 'Cejas con hilo': { f: brow, accent: '#722f9e', bg: P.durazno }, 'Bozo': { f: lips, lip: '#c9566e', wax: '#e9a93c', bg: P.rosa } },
    's13': { _: { f: feet, care: '#2f8f83', bg: P.menta }, 'Uña encarnada': { f: feet, care: '#2f8f83', cream: true, bg: P.menta }, 'Callosidades y durezas': { f: feet, care: '#2f8f83', cream: true, bg: P.cielo } },
    's14': { _: { f: feet, care: '#722f9e', cream: true, bg: P.lila }, 'Con reflexología': { f: feet, dots: true, care: '#722f9e', bg: P.lila } },
  };
  const BY_CAT = { c1: BY.s4._, c2: BY.s8._, c3: BY.s10._, c4: BY.s12['Cejas con hilo'], c5: BY.s13._ };
  const cache = new Map();
  function svc(servId, optName) {
    const key = servId + '|' + (optName || '');
    if (cache.has(key)) return cache.get(key);
    const s = (typeof Q !== 'undefined') && Q.serv(servId);
    const conf = BY[servId] ? (BY[servId][optName] || BY[servId]._) : BY_CAT[s && s.catId] || BY.s4._;
    const out = conf.f(conf);
    cache.set(key, out);
    return out;
  }
  function cat(catId) { const conf = BY_CAT[catId] || BY.s4._; return conf.f(conf); }
  return { svc, cat };
})();
