/* Mi Salón · portal del cliente */
'use strict';

const P_NAV = [['portal', 'Inicio', 'home'], ['portal-servicios', 'Servicios', 'scissors'], ['portal-reservar', 'Reservar', 'calendar'], ['portal-citas', 'Mis citas', 'clock'], ['portal-perfil', 'Perfil', 'user']];
const P_PRIVADO = ['portal-reservar', 'portal-citas', 'portal-perfil', 'portal-avisos', 'portal-ajustes'];
const CAT_IC = { c1: 'scissors', c2: 'sparkle', c3: 'brush', c4: 'leaf' };
const yo = () => S.sesion && Q.cli(S.sesion);
const enNube = () => window.NUBE && NUBE.activo;
/* App mode: installed PWA, native Capacitor shell, or ?app=1 (preview). It changes the client UI to a
   phone-first app (onboarding, compact home, tab bar) instead of the marketing site. */
const MODO_APP = (() => {
  let forzado = false;
  try { if (/[?&]app=1/.test(location.search)) sessionStorage.setItem('salon.app', '1'); forzado = sessionStorage.getItem('salon.app') === '1'; } catch (e) { }
  const nativa = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  return forzado || nativa || (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
})();
if (MODO_APP) document.documentElement.dataset.app = '1';
const lsP = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } } };
function waSalon(texto, label = 'Escríbenos por WhatsApp') { const t = SALON.datos.telefono; return t ? `<a class="btn btn-wa btn-lg" href="${U.wa(t, llenar(texto))}" target="_blank" rel="noopener">${ic('wa')}${h(label)}</a>` : `<p class="small muted">Pronto podrás escribirnos aquí.</p>`; }
// Envía al servidor y muestra el error en el campo que corresponde (botón en espera mientras tanto)
async function enviarNube(f, fn, campo) {
  const b = f && f.querySelector('button[type=submit]'); const txt = b && b.innerHTML;
  if (b) { b.disabled = true; b.innerHTML = '<span class="spinner sm"></span>Un momento…'; }
  try { await fn(); return true; }
  catch (e) { if (f) { const c = e.campo && f.elements[e.campo] ? e.campo : campo; if (c && f.elements[c]) { err(f, c, e.message); focusFirstErr(f); } else toast(e.message); } else toast(e.message); return false; }
  finally { if (b && document.contains(b)) { b.disabled = false; b.innerHTML = txt; } }
}

function renderPortal(route) {
  const app = $('#app');
  if (P_PRIVADO.includes(route) && !yo()) { ui.despuesDeEntrar = route; location.replace('#portal-entrar'); return; }
  const onboarding = MODO_APP && route === 'portal' && !yo() && lsP.get('salon.onboarding') !== '1';
  const auth = onboarding || route === 'portal-entrar' || route === 'portal-registro' || route === 'portal-clave';
  const titles = { portal: 'Mi Salón · Salón de belleza', 'portal-servicios': 'Servicios · Mi Salón', 'portal-reservar': 'Reservar cita · Mi Salón', 'portal-citas': 'Mis citas · Mi Salón', 'portal-perfil': 'Mi perfil · Mi Salón', 'portal-entrar': 'Entrar · Mi Salón', 'portal-registro': 'Crear cuenta · Mi Salón', 'portal-clave': 'Recuperar contraseña · Mi Salón', 'portal-avisos': 'Notificaciones · Mi Salón', 'portal-ajustes': 'Configuración · Mi Salón', 'portal-ayuda': 'Ayuda · Mi Salón' };
  document.title = titles[route] || 'Mi Salón';
  const view = onboarding ? pOnboarding : { 'portal-entrar': pEntrar, 'portal-registro': pRegistro, 'portal-clave': pClave, 'portal-servicios': pServicios, 'portal-reservar': pReservar, 'portal-citas': pCitas, 'portal-perfil': pPerfil, 'portal-avisos': pAvisos, 'portal-ajustes': pAjustes, 'portal-ayuda': pAyuda }[route] || (MODO_APP ? pInicioApp : pInicio);
  const active = document.activeElement && document.activeElement.id;
  if (auth) { app.innerHTML = `<main id="main" tabindex="-1">${view()}</main>`; app.dataset.shell = 'auth'; }
  else {
    const c = yo(), pend = !!(c && c.pendiente) && P_PRIVADO.includes(route); // cuenta creada con el celular de una clienta: espera que el salón la confirme
    const cuerpo = pend && route === 'portal-reservar' ? `<h1 class="p-title">Reservar <em>cita</em></h1>${notaPendiente()}` : (pend ? notaPendiente() : '') + view(), nAv = c ? avisosNuevos(c) : 0; // la vista va antes de contar: Notificaciones marca lo leído
    const bell = c ? `<a class="p-bell" href="#portal-avisos" aria-label="Notificaciones${nAv ? ', ' + nAv + ' nuevas' : ''}">${ic('message', 'ico-sm')}${nAv ? `<i>${nAv}</i>` : ''}</a>` : '';
    app.innerHTML = `<div class="portal ${route === 'portal-reservar' ? 'has-cta' : ''}${view === pInicio ? ' is-land' : ''}">
      <header class="p-header"><div class="p-header-in">${brandHTML('#portal', 'Salón')}
        <nav class="p-nav" aria-label="Portal del cliente"><span class="nav-pill" aria-hidden="true"></span>${P_NAV.map(([r, l]) => `<a href="#${r}" ${r === route ? 'aria-current="page"' : ''}>${l}</a>`).join('')}</nav>
        <div class="p-head-end">${bell}${c ? `<a class="p-me" href="#portal-perfil" aria-label="Mi perfil">${avatar(c.nombre)}<span class="txt">${h(nombre1(c))}</span></a>` : `<a class="p-reg" href="#portal-registro">Crear cuenta</a><a class="btn btn-sm p-ghost" href="#portal-entrar">${ic('user', 'ico-sm')}<span class="txt">Entrar</span></a>`}${route === 'portal-reservar' || MODO_APP ? '' : `<a class="btn btn-sm btn-primary p-book" href="#portal-reservar">${ic('calendar', 'ico-sm')}Reservar</a>`}</div>
      </div></header>
      <main class="p-main" id="main" tabindex="-1">${cuerpo}</main>
      ${SALON.datos.telefono && route !== 'portal-reservar' ? `<a class="wa-fab" href="${U.wa(SALON.datos.telefono, llenar('Hola {salon}, quisiera información.'))}" target="_blank" rel="noopener" aria-label="Escríbenos por WhatsApp">${ic('wa')}<span>¿Dudas? Escríbenos</span></a>` : ''}
      <nav class="p-tabbar" aria-label="Portal del cliente"><span class="tab-pill" aria-hidden="true"></span>${P_NAV.map(([r, l, i]) => `<a href="#${r}" ${r === route ? 'aria-current="page"' : ''}>${ic(i)}<span>${l}</span></a>`).join('')}</nav>
    </div>`;
    app.dataset.shell = 'portal';
  }
  if (ui.lastRoute !== route) { window.scrollTo(0, 0); $('#main').focus({ preventScroll: true }); ui.lastRoute = route; animarEntrada($('#main')); }
  else if (active) { const el = document.getElementById(active); el && el.focus({ preventScroll: true }); }
}
const notaPendiente = () => `<div class="p-pend" role="status">${ic('clock')}<div><b>Estamos confirmando tu cuenta</b><span>Este celular ya estaba registrado en el salón. Para cuidar los datos de nuestras clientas, alguien del equipo confirmará que eres tú. Mientras tanto no podrás reservar ni ver tu historial desde la web.</span>${SALON.datos.telefono ? `<a class="btn btn-sm" href="${U.wa(SALON.datos.telefono, llenar('Hola {salon}, acabo de crear mi cuenta en la web. ¿Me ayudan a confirmarla?'))}" target="_blank" rel="noopener">${ic('wa', 'ico-sm')}Avisar por WhatsApp</a>` : ''}</div></div>`;
/* ---------- Inicio ---------- */
function proximaCita(cid) {
  const T = U.today(), now = U.toMin(U.nowHM());
  return S.citas.filter(c => c.clienteId === cid && (c.estado === 'Confirmada' || c.estado === 'Pendiente') && (c.fecha > T || (c.fecha === T && U.toMin(c.hora) >= now)))
    .sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora))[0];
}
function promosVigentes() { const T = U.today(); return S.promociones.filter(p => p.activa && p.desde <= T && p.hasta >= T); }
function desde(s) { return Math.min(...s.opciones.map(o => o.precio)); }
/* Galería: alterna categorías para que se vea variedad (uñas, cabello, maquillaje, podología…) */
function galeria() {
  const porCat = S.categorias.map(c => S.servicios.filter(s => s.catId === c.id && s.activo !== false).flatMap(s => s.opciones.slice(0, 2).map(o => [s, o])));
  const out = [];
  for (let i = 0; out.length < 14 && porCat.some(l => l[i]); i++) porCat.forEach(l => { if (l[i] && out.length < 14) out.push(l[i]); });
  return out;
}
function galeriaCarrusel() {
  const xs = galeria();
  const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const boton = ([s, o]) => `<button type="button" class="g-item" data-act="p-reservar-opt" data-s="${s.id}" data-o="${o.id}" aria-label="Reservar ${h(s.nombre)}, ${h(o.nombre)}">${servImg(s, o.nombre)}<span class="g-cap"><b>${h(s.nombre)}</b><span>${h(o.nombre)} · ${U.money0(o.precio)}</span></span></button>`;
  const espejo = ([s, o]) => `<div class="g-item is-copy" aria-hidden="true">${servImg(s, o.nombre)}<span class="g-cap"><b>${h(s.nombre)}</b><span>${h(o.nombre)} · ${U.money0(o.precio)}</span></span></div>`;
  return `<div class="gallery-shell${reducir ? '' : ' is-moving'}"><div class="gallery" role="region" aria-label="Carrusel de estilos"><div class="gallery-track${reducir ? ' is-paused' : ''}"><div class="gallery-set">${xs.map(boton).join('')}</div><div class="gallery-set" aria-hidden="true">${xs.map(espejo).join('')}</div></div></div></div>`;
}

/* Store links for the native apps. Leave empty until they are published: the section then offers
   installing the web app (Android / iPhone), which is what exists today. */
const APP_TIENDAS = { android: '', ios: '' };
// Only the brand logo is shown as an image: the salon photos were sent as mood references, not as site content
const FOTOS = { logo: 'img/logo.svg' };
/* The logo's head silhouette in 3D: a crop of img/logo.svg (never stretched) with a glow behind, a blurred copy for
   depth, a key light that follows the pointer (--px/--py from motion.js) and a slow light sweep. Static under reduced motion. */
const logoCabeza = (cls = '') => { const im = `<img src="${FOTOS.logo}" alt="" width="1254" height="1254" decoding="async">`; return `<span class="lh ${cls}" aria-hidden="true"><span class="lh-tilt"><span class="lh-halo"></span><span class="lh-depth">${im}</span><span class="lh-face">${im}<span class="lh-light"></span><span class="lh-sheen"></span></span></span></span>`; };
/* Service photos: galeria (data URLs, the first one is also `foto`, the cover). With 2+ photos a carousel, otherwise the
   usual cover or illustration. */
const fotosServ = s => (s && Array.isArray(s.galeria) && s.galeria.length ? s.galeria : s && s.foto ? [s.foto] : []).filter(x => typeof x === 'string' && x).slice(0, 6);
function servMedia(s, optName, cls = '') {
  const fs = fotosServ(s);
  if (fs.length > 1 && typeof CARR !== 'undefined') return CARR.html(fs, { alt: s.nombre, cls: 'simg ' + cls });
  return servImg(fs.length && !s.foto ? { ...s, foto: fs[0] } : s, optName, cls);
}
const PAGOS_SALON = METODOS.filter(m => m !== 'Otro');
const urlPortal = () => location.origin + location.pathname;
function pagosHTML() { return `<ul class="pay-list" aria-label="Formas de pago en el salón">${PAGOS_SALON.map(m => `<li>${ic(m === 'Efectivo' ? 'cash' : m === 'Tarjeta' ? 'wallet' : m === 'Transferencia' ? 'refresh' : 'phone', 'ico-sm')}<span>${h(m)}</span></li>`).join('')}</ul>`; }
/* Phone mockup: a still of the client app, drawn with the salon's own data */
function appMock() {
  const s = S.servicios.filter(x => x.activo !== false).slice(0, 3);
  return `<div class="phone" aria-hidden="true"><div class="phone-screen">
    <div class="pm-top"><span class="logo">Yo<span class="amp">&amp;</span>Es</span>${ic('user', 'ico-sm')}</div>
    <div class="pm-next"><span class="pm-k">Tu próxima cita</span><b>Viernes · 10:30</b><span>${h(s[0] ? s[0].nombre : 'Corte')}</span><span class="pm-ok">${ic('check', 'ico-sm')}Confirmada por WhatsApp</span></div>
    <span class="pm-k pm-sec">Servicios</span>
    ${s.map(x => `<div class="pm-row">${servImg(x, '', 'thumb sm')}<span><b>${h(x.nombre)}</b><small>desde ${U.money0(desde(x))}</small></span><i>${ic('plus', 'ico-sm')}</i></div>`).join('')}
    <span class="pm-btn">${ic('calendar', 'ico-sm')}Reservar cita</span>
    <div class="pm-tabs">${['home', 'scissors', 'calendar', 'clock', 'user'].map((i, k) => `<span class="${k === 0 ? 'on' : ''}">${ic(i, 'ico-sm')}</span>`).join('')}</div>
  </div></div>`;
}
function appSeccion() {
  const qr = window.QR ? QR.svg(urlPortal(), 'Código QR para abrir la app de Mi Salón') : '';
  const tienda = (k, nombre, sub) => APP_TIENDAS[k]
    ? `<a class="store-btn" href="${h(APP_TIENDAS[k])}" target="_blank" rel="noopener">${ic('phone')}<span><small>${sub}</small><b>${nombre}</b></span></a>`
    : `<button type="button" class="store-btn" data-act="${k === 'ios' ? 'app-ios' : 'app-instalar'}">${ic('phone')}<span><small>Instalar en</small><b>${nombre}</b></span></button>`;
  return `<section class="lx lx-app" id="p-app" aria-labelledby="t-app"><div class="wrap"><div class="p-app">
    <div class="p-app-copy">
      ${lxEyebrow('07 · La app de Mi Salón')}
      <h2 id="t-app" class="lx-title">${lxLines('Tu salón, <em>en el bolsillo.</em>')}</h2>
      <p class="lx-lead">Instálala en tu celular y reserva en segundos, sin buscar el enlace cada vez.</p>
      <ul class="app-perks">
        <li>${ic('calendar', 'ico-sm')}<span><b>Reserva en un minuto</b>Solo ves horarios libres de verdad.</span></li>
        <li>${ic('wa', 'ico-sm')}<span><b>Avisos por WhatsApp</b>Confirmación y recordatorio un día antes.</span></li>
        <li>${ic('clock', 'ico-sm')}<span><b>Tus citas a la mano</b>Cámbialas o cancélalas cuando quieras.</span></li>
      </ul>
      <div class="store-row">${tienda('android', 'Android', 'Disponible en Google Play')}${tienda('ios', 'iPhone', 'Descárgala en el App Store')}</div>
      ${MOVIL.instalada() ? `<p class="small muted with-ic">${ic('check', 'ico-sm')}<span>Ya la tienes instalada en este equipo.</span></p>` : ''}
    </div>
    <div class="p-app-media">${appMock()}
      ${qr ? `<div class="qr-card"><span class="qr-box">${qr}</span><span><b>Escanea con tu cámara</b><small>Abre Mi Salón en tu celular e instálala desde ahí.</small></span></div>` : ''}
    </div>
  </div></div></section>`;
}
/* Landing section labels: small uppercase eyebrow, and headings split into lines that reveal one by one
   (the plain part, then the italic accent) */
const lxEyebrow = t => `<span class="lx-eyebrow">${t}</span>`;
const lxLines = t => t.split(/(?=<em>)/).map(s => `<span class="tl"><span>${s.trim()}</span></span>`).join(' ');
const lxHead = (eb, titulo, id, extra = '') => `<div class="lx-head"><div>${lxEyebrow(eb)}<h2 id="${id}" class="lx-title">${lxLines(titulo)}</h2></div>${extra}</div>`;
const n2 = i => String(i + 1).padStart(2, '0');
/* Manifesto: the logo's own tagline plus real facts; each word brightens while scrolling */
function manifiesto() {
  const cats = S.categorias.filter(ct => S.servicios.some(s => s.catId === ct.id)).map(ct => ct.nombre.toLowerCase());
  const lista = cats.length > 1 ? cats.slice(0, -1).join(', ') + ' y ' + cats[cats.length - 1] : cats.join('');
  const texto = 'Realzamos tu *esencia* y resaltamos tu *belleza*. ' + (lista ? U.cap(lista) + ', ' : '') + 'con horarios reales y confirmación por WhatsApp.';
  const palabras = texto.split(' ').map(w => w.startsWith('*') ? '<span><em>' + h(w.replace(/\*/g, '')) + '</em></span>' : '<span>' + h(w) + '</span>');
  return '<section class="lx manifesto" aria-label="Quiénes somos"><div class="wrap mf-in">' + lxEyebrow('Nuestra esencia') + '<p class="mf">' + palabras.join(' ') + '</p></div></section>';
}
/* About the salon: the logo, the salon's own welcome text, counts from its own lists and benefits drawn
   from how the portal works (no staff numbers, no photos) */
function nosotrosSeccion() {
  const cats = S.categorias.filter(ct => S.servicios.some(s => s.catId === ct.id)).map(ct => ct.nombre);
  const beneficios = [
    ['calendar', 'Reserva cuando quieras', 'El portal está abierto todo el día y solo muestra horarios libres.'],
    ['wa', 'Todo por WhatsApp', 'Confirmación de tu cita y recordatorio un día antes.'],
    ['wallet', 'Pagas como prefieras', PAGOS_SALON.slice(0, 4).join(', ') + '.'],
    ['gift', 'Promociones solo si quieres', 'Tú decides si recibirlas y puedes retirarlas cuando quieras.'],
  ];
  const stats = [[S.servicios.length, 'Servicio', 'Servicios'], [cats.length, 'Categoría', 'Categorías']].filter(([n]) => n > 0);
  return `<section class="lx about" aria-labelledby="t-about"><div class="wrap">
    <div class="about-grid">
      <div class="about-logo"><img src="${FOTOS.logo}" alt="Logo de Mi Salón" width="1254" height="1254" loading="lazy"></div>
      <div class="about-copy">${lxEyebrow('01 · Nosotros')}
        <h2 id="t-about" class="lx-title">${lxLines('Conoce <em>Yo&nbsp;&amp;&nbsp;Es.</em>')}</h2>
        <p class="lx-lead">${h(SALON.datos.bienvenida || DATOS_BASE.bienvenida)}</p>
        ${cats.length ? `<ul class="about-cats" aria-label="Categorías">${cats.map((ct, i) => `<li><span class="num">${n2(i)}</span>${h(ct)}</li>`).join('')}</ul>` : ''}
        <dl class="about-stats">${stats.map(([n, s, p]) => `<div><dt>${n === 1 ? s : p}</dt><dd class="num">${n}</dd></div>`).join('')}<div class="st-hours"><dt>Horario</dt><dd>${h(horarioTexto())}</dd></div></dl>
      </div>
    </div>
    <ul class="benefits">${beneficios.map(([i, t, d]) => `<li>${ic(i, 'ico-sm')}<b>${t}</b><span>${h(d)}</span></li>`).join('')}</ul>
  </div></section>`;
}
/* FAQ: every answer comes from how the portal and the salon already work (no invented policies) */
function faqSeccion() {
  const d = SALON.datos;
  const qa = [
    ['¿Cómo reservo una cita?', 'Toca «Reservar cita», elige hasta tres servicios, el día y la hora. Solo ves horarios en los que tu cita entra completa.'],
    ['¿Necesito crear una cuenta?', 'Sí, con tu celular y una contraseña. Es gratis y así puedes ver, cambiar o cancelar tus citas.'],
    ['¿Cómo sé que mi cita está confirmada?', 'El salón la confirma por WhatsApp y en «Mis citas» ves su estado. Te recordamos un día antes.'],
    ['¿Puedo cambiar o cancelar mi cita?', 'Sí. En «Mis citas» tienes «Cambiar fecha» y «Cancelar». El horario queda libre para otra persona.'],
    ['¿Cómo pago?', `Pagas en el salón: ${PAGOS_SALON.join(', ')}. Al reservar puedes contarnos cuál prefieres.`],
    ['¿Cuál es el horario?', horarioTexto() + (d.direccion ? '. Nos encuentras en ' + d.direccion + '.' : '.')],
    ['Olvidé mi contraseña, ¿qué hago?', 'En «Entrar» toca «¿Olvidaste tu contraseña?». Te ayudamos por WhatsApp y el salón te da una clave temporal.'],
    ['¿Me van a enviar publicidad?', 'Solo si aceptas recibir promociones. Los avisos de tus citas llegan igual y puedes cambiarlo en tu perfil.'],
  ];
  return `<section class="lx lx-faq faq" aria-labelledby="t-faq"><div class="wrap lx-faq-in">
    <div class="lx-faq-side">${lxHead('08 · Preguntas frecuentes', 'Antes de <em>tu visita.</em>', 't-faq')}${d.telefono ? `<a class="link-arrow" href="${U.wa(d.telefono, llenar('Hola {salon}, tengo una consulta.'))}" target="_blank" rel="noopener">Otra pregunta por WhatsApp${ic('arrow', 'ico-sm')}</a>` : ''}</div>
    <div class="faq-list">${qa.map(([q, a], i) => `<details class="faq-item"${i === 0 ? ' open' : ''}><summary>${h(q)}<span class="faq-ic" aria-hidden="true">${ic('plus', 'ico-sm')}</span></summary><p>${h(a)}</p></details>`).join('')}</div>
  </div></section>`;
}
function pInicio() {
  const c = yo();
  const next = c && proximaCita(c.id);
  const [a, b] = [U.addDays(U.today(), -60), U.today()];
  const pop = (S.popular ? S.popular : Object.entries(stats(a, b).porServ).sort((x, y) => y[1] - x[1]).map(([id]) => id)).map(Q.serv).filter(Boolean).slice(0, 4);
  S.servicios.forEach(s => { if (pop.length < 4 && !pop.includes(s)) pop.push(s); });
  const cats = S.categorias.filter(ct => S.servicios.some(s => s.catId === ct.id));
  const catSvc = ct => S.servicios.filter(s => s.catId === ct.id);
  const catFotos = ct => catSvc(ct).flatMap(fotosServ).slice(0, 6);
  const catArt = ct => { const f = catFotos(ct)[0]; return f ? `<img src="${h(f)}" alt="" loading="lazy">` : ART.cat(ct.id); };
  // the floating preview of a category cycles through its service photos (decorative, no controls)
  const catPv = (ct, i) => catFotos(ct).length > 1 && typeof CARR !== 'undefined' ? CARR.html(catFotos(ct), { cls: 'svc-pv-i simg', controles: false, attrs: `data-i="${i}"` }) : `<span class="svc-pv-i simg" data-i="${i}">${catArt(ct)}</span>`;
  const d = SALON.datos, est = estadoAhora();
  const minimo = S.servicios.length ? Math.min(...S.servicios.map(desde)) : 0;
  const waInfo = d.telefono ? U.wa(d.telefono, llenar('Hola {salon}, quisiera información.')) : '';
  const quick = [
    ['Reservar cita', 'Elige servicio, día y hora', 'href="#portal-reservar" data-act="p-reservar-nuevo"', 'is-main'],
    ['Servicios y precios', S.servicios.length ? `${pl(S.servicios.length, 'servicio', 'servicios')} desde ${U.money0(minimo).replace(' ', ' ')}` : 'Muy pronto', 'href="#portal-servicios"', ''],
    [c ? 'Mis citas' : 'Mi cuenta', c ? 'Próximas citas e historial' : 'Entra o crea tu cuenta gratis', c ? 'href="#portal-citas"' : 'href="#portal-entrar"', ''],
    ['Descarga la app', 'Android y iPhone', 'href="#portal" data-act="p-ir-app"', ''],
  ];
  const lineas = c ? ['Hola,', `<em>${h(nombre1(c))}.</em>`] : ['Cabello, uñas', 'y maquillaje', '<em>en Yo&nbsp;&amp;&nbsp;Es</em>'];
  const tk = TK.seccion();
  return `<section class="p-hero lx-hero" aria-labelledby="t-hero">
    <div class="lx-bg" aria-hidden="true"></div>
    <div class="h3d" aria-hidden="true">${logoCabeza()}</div>
    <div class="wrap lx-hero-in">
      <div class="p-hero-copy">
        <div class="lx-hero-top">${lxEyebrow('Salón de belleza')}<span class="live-pill hero-live ${est.abierto ? 'on' : ''}"><i></i>${h(est.txt)}</span></div>
        <h1 id="t-hero" class="lx-h1">${lineas.map((t, i) => `<span class="ln"><span style="--i:${i}">${t}</span></span>`).join('')}</h1>
        <p class="lx-sub">${c ? 'Reserva, cambia o revisa tus citas cuando quieras. Te avisamos por WhatsApp.' : h(d.bienvenida || DATOS_BASE.bienvenida)}</p>
        <div class="hero-cta"><a class="btn btn-primary btn-lg" href="#portal-reservar" data-act="p-reservar-nuevo">Reservar cita${ic('arrow', 'ico-sm')}</a>${c ? `<a class="btn btn-lg p-ghost" href="#portal-citas">Ver mis citas</a>` : `<a class="btn btn-lg p-ghost" href="#portal-servicios">Ver servicios y precios</a>`}</div>
      </div>
      <div class="hero-foot">
        <dl class="hero-facts"><div><dt>Horario</dt><dd>${h(horarioTexto())}</dd></div><div><dt>Confirmación</dt><dd>Por WhatsApp</dd></div><div><dt>Pagos</dt><dd>${h(PAGOS_SALON.slice(0, 4).join(' · '))}</dd></div></dl>
        ${next ? `<a class="hero-next" href="#portal-citas"><span class="next-k">Tu próxima cita</span><span class="when">${U.flongC(next.fecha)} · ${next.hora}</span><span class="next-d">${h(Q.itemName(next))}</span><span class="next-s">${next.estado === 'Pendiente' ? 'El salón la confirmará por WhatsApp' : 'Confirmada'} ${ic('right', 'ico-sm')}</span></a>` : ''}
      </div>
    </div>
  </section>
  <section class="lx lx-quick" aria-label="Acceso rápido"><div class="wrap">
    <nav class="quick" aria-label="Acceso rápido">${quick.map(([t, s, attrs, cls], k) => `<a class="quick-card ${cls}" ${attrs}><span class="quick-n num">${n2(k)}</span><span class="quick-t"><b>${t}</b><span>${s}</span></span><span class="quick-go">${ic('arrow', 'ico-sm')}</span></a>`).join('')}</nav>
    ${typeof MOVIL !== 'undefined' ? MOVIL.tarjeta() : ''}
  </div></section>
  ${manifiesto()}
  ${nosotrosSeccion()}
  ${!S.servicios.length ? `<section class="lx"><div class="wrap"><div class="panel empty"><b>Muy pronto podrás reservar aquí</b>Estamos preparando la lista de servicios y precios. Vuelve en unos días.</div></div></section>` : `
  <section class="lx lx-cats" aria-labelledby="t-cats"><div class="wrap">${lxHead('02 · Servicios', '¿Qué te quieres <em>hacer hoy?</em>', 't-cats', `<a href="#portal-servicios" class="link-arrow">Ver todos los precios${ic('arrow', 'ico-sm')}</a>`)}
    <ul class="svc-list">${cats.map((ct, i) => { const l = catSvc(ct); return `<li><a class="svc-row" href="#portal-servicios" data-act="p-cat" data-v="${ct.id}" data-i="${i}"><span class="svc-n num">${n2(i)}</span><span class="svc-thumb simg">${catArt(ct)}</span><span class="svc-name">${h(ct.nombre)}</span><span class="svc-meta">${pl(l.length, 'servicio', 'servicios')}</span><span class="svc-from">desde <b class="num">${U.money0(Math.min(...l.map(desde)))}</b></span><span class="svc-go">${ic('arrow', 'ico-sm')}</span></a></li>`; }).join('')}</ul></div>
    <div class="svc-pv" aria-hidden="true">${cats.map(catPv).join('')}</div></section>
  <section class="lx lx-pop" aria-labelledby="t-pop"><div class="wrap">${lxHead('03 · Favoritos', 'Lo más <em>pedido.</em>', 't-pop', `<a href="#portal-servicios" class="link-arrow">Ver todo${ic('arrow', 'ico-sm')}</a>`)}
    <div class="pop-grid">${pop.map(s => `<article class="pop-card">${servMedia(s)}<div class="pop-body"><b>${h(s.nombre)}</b><span>${h(s.descripcion)}</span><span class="pop-foot"><span class="price num">desde ${U.money0(desde(s))}</span><button type="button" class="btn btn-sm btn-primary" data-act="p-reservar-serv" data-s="${s.id}">Reservar</button></span></div></article>`).join('')}</div></div></section>
  <section class="lx how" aria-labelledby="t-how"><div class="wrap">${lxHead('04 · Cómo funciona', 'Reserva en <em>3 pasos.</em>', 't-how')}
    <ol class="how-steps">${[['scissors', 'Elige tu servicio', 'Mira cada opción con su precio y duración.'], ['calendar', 'Escoge día y hora', 'Solo te mostramos horarios libres de verdad.'], ['wa', 'Recibe la confirmación', 'Te llega por WhatsApp, con recordatorio un día antes.']].map(([i, t, dd], k) => `<li><span class="how-n num" aria-hidden="true">${n2(k)}</span><span class="how-ic">${ic(i)}</span><b>${t}</b><span>${dd}</span></li>`).join('')}</ol></div></section>
  ${promosVigentes().length ? `<section class="lx lx-promos" aria-labelledby="t-pp"><div class="wrap">${lxHead('Solo por estos días', '<em>Promociones.</em>', 't-pp')}
    <div class="promo-list">${promosVigentes().map((p, i) => `<article class="promo promo-${i % 3}"><span class="off">${p.descuento ? '−' + p.descuento + '%' : 'Regalo'}</span><b>${h(p.titulo)}</b><p>${h(p.detalle)}</p><p class="small promo-until">Hasta el ${p.hasta.slice(0, 4) === U.today().slice(0, 4) ? U.fshort(p.hasta) : U.fyear(p.hasta)}</p></article>`).join('')}</div></div></section>` : ''}
  ${tk ? `<div class="lx lx-tk"><div class="wrap">${tk}</div></div>` : ''}
  <section class="lx lx-gal" aria-labelledby="t-ins"><div class="wrap">${lxHead('05 · Inspírate', 'Elige tu próximo <em>look.</em>', 't-ins', `<div class="gallery-tools"><span class="lx-note">Las imágenes avanzan hacia la derecha</span><button type="button" class="gallery-motion" data-act="p-gal-motion" aria-pressed="${matchMedia('(prefers-reduced-motion: reduce)').matches}" aria-label="${matchMedia('(prefers-reduced-motion: reduce)').matches ? 'Reanudar' : 'Pausar'} movimiento del carrusel">${matchMedia('(prefers-reduced-motion: reduce)').matches ? 'Reanudar' : 'Pausar'}</button></div>`)}</div>
    ${galeriaCarrusel()}</section>
  <section class="lx visit" aria-labelledby="t-visit"><div class="wrap">${lxHead('06 · Visítanos', 'Te esperamos <em>en el salón.</em>', 't-visit', `<span class="lx-note">${h(horarioTexto())}</span>`)}
    <div class="visit-grid">${contactoCard()}${mapaHTML(d, 'visit-map') || `<div class="visit-art" aria-hidden="true">${['s6', 's2', 's13'].map((id, i) => Q.serv(id) ? `<span class="va va-${i}">${servImg(Q.serv(id))}</span>` : '').join('')}</div>`}</div>
    <div class="pay-band"><span class="pay-k">${ic('wallet', 'ico-sm')}Pagas en el salón, como prefieras</span>${pagosHTML()}</div></div></section>
  ${appSeccion()}
  ${faqSeccion()}
  <section class="lx lx-cta" aria-labelledby="t-cta"><div class="wrap lx-cta-in">
    <span class="cta-orb" aria-hidden="true">${logoCabeza()}</span>
    <div class="lx-cta-copy">${lxEyebrow('Reserva en línea')}<h2 id="t-cta" class="lx-cta-h">${lxLines('¿Lista para tu <em>próximo cambio?</em>')}</h2><p>Elige servicio, día y hora en menos de un minuto.</p><a class="btn btn-primary btn-lg" href="#portal-reservar" data-act="p-reservar-nuevo">Reservar ahora${ic('arrow', 'ico-sm')}</a></div>
  </div></section>`}
  <footer class="p-foot">
    <div class="wrap pf-grid">
      <div class="pf-brand"><img class="pf-logo" src="${FOTOS.logo}" alt="Logo de Mi Salón, salón de belleza" width="96" height="96" loading="lazy"><p>${h(d.bienvenida || DATOS_BASE.bienvenida)}</p></div>
      <nav class="pf-col" aria-label="Enlaces para clientes"><b>Clientes</b><a href="#portal-servicios">Servicios y precios</a><a href="#portal-reservar">Reservar cita</a><a href="#portal-citas">Mis citas</a><a href="#portal-perfil">Mi perfil</a></nav>
      <div class="pf-col"><b>Contacto</b><span>${h(horarioTexto())}</span>${d.direccion ? `<span>${h(d.direccion)}</span>` : ''}${waInfo ? `<a href="${waInfo}" target="_blank" rel="noopener">WhatsApp ${U.phone(d.telefono)}</a>` : ''}</div>
      <div class="pf-col"><b>Equipo del salón</b><a class="pf-staff" href="#acceso">${ic('lock', 'ico-sm')}Acceso del equipo</a><span class="small">Solo para el personal, con PIN.</span></div>
    </div>
    <div class="wrap pf-mark" aria-hidden="true">${h(d.nombre || 'Mi Salón').replace('&amp;', '<em>&amp;</em>')}</div>
    <div class="wrap pf-legal"><span>© ${U.today().slice(0, 4)} ${h(d.nombre || 'Mi Salón')}</span><span>Las imágenes son ilustraciones de referencia.</span></div>
  </footer>`;
}
/* Services list on the landing: a preview card follows the mouse over the rows (pointer devices with
   motion allowed only; touch keeps the plain list with thumbnails) */
(() => {
  const fino = matchMedia('(hover: hover) and (pointer: fine)'), quieto = matchMedia('(prefers-reduced-motion: reduce)');
  let raf = 0, ev = null, actual = '', pvPrev = null;
  const ocultar = () => { const pv = $('.svc-pv'); if (pv) pv.classList.remove('on'); actual = ''; };
  function mover() {
    raf = 0;
    const pv = $('.svc-pv'), row = ev.target.closest && ev.target.closest('.svc-row');
    if (!pv) return;
    if (pv !== pvPrev) { pvPrev = pv; actual = ''; } // the landing was drawn again
    if (!row) { ocultar(); return; }
    const r = pv.parentNode.getBoundingClientRect();
    pv.style.setProperty('--mx', Math.round(ev.clientX - r.left) + 'px');
    pv.style.setProperty('--my', Math.round(ev.clientY - r.top) + 'px');
    if (actual !== row.dataset.i) { actual = row.dataset.i; pv.querySelectorAll('.svc-pv-i').forEach(x => x.classList.toggle('on', x.dataset.i === actual)); }
    if (!pv.classList.contains('on')) requestAnimationFrame(() => pv.classList.add('on')); // first place it, then let it follow
  }
  document.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || !fino.matches || quieto.matches) return;
    ev = e; if (!raf) raf = requestAnimationFrame(mover);
  }, { passive: true });
  document.addEventListener('pointerout', e => { if (!e.relatedTarget) ocultar(); });
  window.addEventListener('scroll', () => { if (actual) ocultar(); }, { passive: true });
})();
/* ---------- Servicios ---------- */
function pServicios() {
  const cat = ui.pServCat;
  const cats = S.categorias.filter(c => S.servicios.some(s => s.catId === c.id));
  return `<h1 class="p-title">Servicios y <em>precios</em></h1><p class="muted" style="margin:6px 0 16px">Toca una opción para reservarla. Precios en soles.</p>
  <div class="chip-scroll sticky-chips" role="group" aria-label="Categorías"><button type="button" class="chip" aria-pressed="${!cat}" data-act="p-cat" data-v="">Todos</button>${cats.map(c => `<button type="button" class="chip" aria-pressed="${cat === c.id}" data-act="p-cat" data-v="${c.id}">${h(c.nombre)}</button>`).join('')}</div>
  <div class="stack" style="margin-top:16px">${cats.filter(c => !cat || c.id === cat).map(c => `<section aria-labelledby="pc-${c.id}"><h2 id="pc-${c.id}" class="p-cat-title">${h(c.nombre)}</h2>
    <div class="svc-cards">${S.servicios.filter(s => s.catId === c.id).map(s => `<article class="p-svc">${servMedia(s, '', 'p-svc-img')}<div class="p-svc-body"><h3>${h(s.nombre)}</h3><p>${h(s.descripcion)}</p>
    <div class="opt-list">${s.opciones.map(o => `<button type="button" class="opt-row" data-act="p-reservar-opt" data-s="${s.id}" data-o="${o.id}" aria-label="Reservar ${h(s.nombre)}, ${h(o.nombre)}, ${U.money0(o.precio)}"><span><b>${h(o.nombre)}</b><span>${o.duracion} min</span></span><span class="price num">${U.money0(o.precio)}</span><span class="plus" aria-hidden="true">${ic('plus', 'ico-sm')}</span></button>`).join('')}</div></div></article>`).join('')}</div></section>`).join('')}</div>`;
}
/* ---------- Reservar: servicios (hasta 3) → fecha y hora → confirmar ---------- */
const MAX_SERVICIOS = 3, DIAS_RESERVA = 60;
function nuevaReserva(pre = {}) { return { step: 1, sel: [], modo: 'seguido', eval: { largo: '', tipo: '', previo: false }, fotos: [], fecha: '', hora: '', mes: '', nota: '', reprogId: null, grupoIds: [], hecha: null, error: '', pedir: {}, ...pre }; }
const durTxt = m => m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : '');
// Lo que se va a reservar, con la duración ya ajustada por la evaluación del cabello.
// Al cambiar de fecha cada servicio guarda su distancia al primero (off), así se mueve la reserva tal como estaba.
function itemsReserva(r) {
  if (r.reprogId) { const g = r.grupoIds.map(id => S.citas.find(x => x.id === id)).filter(Boolean), t0 = g.length ? U.toMin(g[0].hora) : 0; return g.map(ct => ({ servId: ct.servId, opId: ct.opId, dur: ct.dur, extra: 0, base: ct.dur, off: U.toMin(ct.hora) - t0 })); }
  return r.sel.map(x => { const s = Q.serv(x.servId), o = Q.opt(x.servId, x.opId); if (!s || !o) return null; const extra = extraEval(s, r.eval); return { servId: s.id, opId: o.id, dur: o.duracion + extra, extra, base: o.duracion, precio: o.precio }; }).filter(Boolean);
}
const necesitaEval = r => !r.reprogId && r.sel.some(x => evaluable(Q.serv(x.servId)));
const evalCompleta = r => !necesitaEval(r) || (r.eval.largo && r.eval.tipo);
const modoDe = r => !r.reprogId && r.sel.length > 1 ? r.modo : 'seguido';
// Same order as the server (hour, then duration, then booking order): the last one is the one that ends last
function grupoDe(ct) { return ct.grupo ? S.citas.filter(x => x.grupo === ct.grupo && x.clienteId === ct.clienteId && (x.estado === 'Pendiente' || x.estado === 'Confirmada')).sort((a, b) => a.hora.localeCompare(b.hora) || a.dur - b.dur || (a.orden || 0) - (b.orden || 0)) : [ct]; }
const finDe = g => U.toHM(Math.max(...g.map(x => U.toMin(x.hora) + x.dur)));
function diasDisponibles(r, items) {
  const out = {}, T = U.today();
  for (let i = 0; i <= DIAS_RESERVA; i++) { const f = U.addDays(T, i); out[f] = Q.slotsCombo(items, f, r.grupoIds, modoDe(r)); }
  return out;
}
const slotDe = (r, items) => Q.slotsCombo(items, r.fecha, r.grupoIds, modoDe(r)).find(x => x.hora === r.hora);
const finSlot = (sl, items) => Math.max(...sl.ini.map((m, k) => m + items[k].dur));
const listaY = xs => xs.length > 1 ? xs.slice(0, -1).join(', ') + ' y ' + xs[xs.length - 1] : xs.join('');
/* "Tu selección": name, option, price and time of each service, with a remove button while choosing (step 1) */
function selLista(r, items, quitar, corto) {
  if (!items.length) return '';
  const total = U.sum(items, i => i.dur), precio = U.sum(items, i => i.precio || 0), mx = Math.max(...items.map(i => i.dur));
  return `<ul class="sel-list">${items.map((it, i) => { const s = Q.serv(it.servId), o = Q.opt(it.servId, it.opId); return `<li><span class="sel-n num" aria-hidden="true">${i + 1}</span><span class="t"><b>${h(s ? s.nombre : 'Servicio')}</b><span>${o ? h(o.nombre) + ' · ' : ''}${durTxt(it.dur)}</span></span>${it.precio != null ? `<span class="price num">${U.money0(it.precio)}</span>` : ''}${quitar ? `<button type="button" class="sel-x" data-act="p-r-quitar" data-o="${it.opId}" aria-label="Quitar ${h(Q.itemName(it))}">${ic('x', 'ico-sm')}</button>` : ''}</li>`; }).join('')}</ul>
  <p class="sel-total"><span>Total</span><b class="num">${precio ? U.money0(precio) + ' · ' : ''}${modoDe(r) === 'paralelo' ? `${durTxt(mx)} a la vez${corto ? '' : ` · ${durTxt(total)} uno tras otro`}` : durTxt(total)}</b></p>`;
}

// Disponibilidad en tiempo real: mientras eliges la hora, revisamos cada 30 s si alguien reservó o si el salón liberó tiempo
function vigilarHorarios() {
  if (ui.vigia || !enNube()) return;
  const firma = () => JSON.stringify(S.citas.filter(x => x.estado !== 'Cancelada').map(x => [x.id, x.empId, x.fecha, x.hora, x.dur]));
  ui.vigia = setInterval(async () => {
    const r = ui.reserva;
    if (location.hash !== '#portal-reservar' || !r || r.hecha || r.step !== 2) { clearInterval(ui.vigia); ui.vigia = null; return; }
    if (document.hidden) return;
    const antes = firma();
    try { await NUBE.refrescarPortal(); } catch (e) { return; }
    if (firma() === antes || ui.reserva !== r || r.step !== 2) return;
    const y = scrollY, hora = r.hora;
    render(); scrollTo(0, y);
    if (hora && !r.hora) toast('El horario que elegiste se acaba de ocupar. Elige otro.');
  }, 30000);
}
function pReservar() {
  if (!ui.reserva) ui.reserva = nuevaReserva();
  const r = ui.reserva;
  if (r.hecha) return pReservaHecha();
  if (r.step === 2) vigilarHorarios();
  const steps = ['Servicios', 'Fecha y hora', 'Confirmar'];
  const items = itemsReserva(r), total = U.sum(items, i => i.dur), precio = U.sum(items, i => i.precio || 0);
  if (r.step > 1 && !items.length) r.step = 1;
  let body = '';
  if (r.step === 1) body = pasoServicios(r, items, total);
  else if (r.step === 2) body = pasoFecha(r, items, total);
  else body = pasoConfirmar(r, items, total, precio);
  const canNext = (r.step === 1 && items.length && evalCompleta(r)) || (r.step === 2 && r.fecha && r.hora);
  const s0 = items[0] && Q.serv(items[0].servId), o0 = items[0] && Q.opt(items[0].servId, items[0].opId);
  const sl = r.step >= 2 && r.hora && items.length ? slotDe(r, items) : null, dura = sl ? finSlot(sl, items) - U.toMin(r.hora) : total;
  const resumen = items.length ? `<span class="cta-sum">${servImg(s0, o0?.nombre, 'thumb sm')}<span><b>${items.length > 1 ? `${items.length} servicios` : h(Q.itemName(items[0]))}</b>${items.length > 1 ? `<span class="cta-names">${h(items.map(Q.itemName).join(' + '))}</span>` : ''}<span>${sl ? U.fdate(r.fecha) + ', ' + r.hora + ' · ' : ''}${precio ? U.money0(precio) + ' · ' : ''}${durTxt(dura)}</span></span></span>${items.length > 1 ? `<div class="cta-sel"><span class="cta-sel-k">Tu selección</span>${selLista(r, items, r.step === 1 && !r.reprogId, true)}</div>` : ''}` : `<span class="cta-sum"><span><b>Elige hasta ${MAX_SERVICIOS} servicios</b><span>Toma menos de un minuto</span></span></span>`;
  const main = r.step < 3 ? `<button type="button" class="btn btn-primary btn-lg" data-act="p-r-next" ${canNext ? '' : 'disabled'}>Continuar${ic('arrow')}</button>` : `<button type="button" class="btn btn-primary btn-lg" data-act="p-r-confirmar">${ic('check')}${r.reprogId ? 'Guardar nueva fecha' : 'Confirmar reserva'}</button>`;
  const back = r.step > 1 && !(r.reprogId && r.step === 2) ? `<button type="button" class="btn btn-lg btn-icon" data-act="p-r-back" aria-label="Paso anterior">${ic('left')}</button>` : r.reprogId ? `<a class="btn btn-lg btn-icon" href="#portal-citas" data-act="p-r-cancelar-flujo" aria-label="No cambiar">${ic('x')}</a>` : '';
  const dir = r.dir || ''; r.dir = '';
  return `<div class="spread" style="align-items:flex-end"><h1 class="p-title">${r.reprogId ? 'Cambiar <em>fecha</em>' : 'Reservar <em>cita</em>'}</h1><span class="small muted">Paso ${r.step} de 3</span></div>
  <ol class="steps" style="margin-top:14px">${steps.map((t, i) => `<li class="${i + 1 < r.step ? 'done' : i + 1 === r.step ? 'current' : ''}" ${i + 1 === r.step ? 'aria-current="step"' : ''}>${t}</li>`).join('')}</ol>
  <div class="book"><section class="panel ${dir ? 'step-' + dir : ''}">${body}</section>
  <aside class="book-cta" aria-label="Tu selección">${resumen}<span class="row" style="flex-wrap:nowrap">${back}${main}</span></aside></div>`;
}

function pasoServicios(r, items, total) {
  const cat = r.cat || '';
  const cats = S.categorias.filter(c => S.servicios.some(x => x.catId === c.id));
  const marcado = op => r.sel.some(x => x.opId === op.id);
  const evalHTML = necesitaEval(r) ? `<section class="eval-box" aria-labelledby="t-eval">
      <h3 id="t-eval" class="eval-title">${ic('scissors', 'ico-sm')}Cuéntanos de tu cabello</h3>
      <p class="small muted">Así calculamos bien el tiempo. Al verte, tu estilista lo confirma.</p>
      <div class="eval-row"><span class="eval-lbl" id="ev-l">Largo</span><div class="seg seg-wrap" role="radiogroup" aria-labelledby="ev-l">${EVAL.largo.map(([v, t, m]) => `<button type="button" role="radio" aria-checked="${r.eval.largo === v}" data-act="p-ev" data-k="largo" data-v="${v}">${t}${m ? `<small>+${m}</small>` : ''}</button>`).join('')}</div></div>
      <div class="eval-row"><span class="eval-lbl" id="ev-t">Tipo</span><div class="seg seg-wrap" role="radiogroup" aria-labelledby="ev-t">${EVAL.tipo.map(([v, t, m]) => `<button type="button" role="radio" aria-checked="${r.eval.tipo === v}" data-act="p-ev" data-k="tipo" data-v="${v}">${t}${m ? `<small>+${m}</small>` : ''}</button>`).join('')}</div></div>
      <label class="check"><input type="checkbox" data-ch="p-ev-previo" ${r.eval.previo ? 'checked' : ''}><span>Tengo color, mechas o un tratamiento anterior<small>Suma unos ${EVAL.previo} minutos para revisar y proteger tu cabello.</small></span></label>
      <div class="eval-fotos"><span class="eval-lbl">Fotos de referencia <span class="muted">(opcional)</span></span>
        <div class="foto-list">${r.fotos.map((f, i) => `<span class="foto-th"><img src="${f}" alt="Foto de referencia ${i + 1}"><button type="button" class="foto-x" data-act="p-foto-x" data-i="${i}" aria-label="Quitar foto ${i + 1}">${ic('x', 'ico-sm')}</button></span>`).join('')}
        ${r.fotos.length < 2 ? `<label class="foto-add">${ic('camera')}<span>Agregar</span><input type="file" accept="image/*" data-ch="p-foto" class="sr-only"></label>` : ''}</div>
        <span class="hint">Cómo está tu cabello hoy o el estilo que quieres. Máximo 2.</span></div>
      ${evalCompleta(r) ? `<p class="eval-est" aria-live="polite">${ic('clock', 'ico-sm')}Tiempo estimado: <b>${durTxt(total)}</b>${U.sum(items, i => i.extra) ? ` <span class="muted">(incluye ${U.sum(items, i => i.extra)} min por tu tipo de cabello)</span>` : ''}</p>` : `<p class="eval-est muted" aria-live="polite">Elige el largo y el tipo para continuar.</p>`}
    </section>` : '';
  const quien = r.sel.length > 1 ? `<div class="para-quien"><span class="eval-lbl" id="t-quien">¿Para quién son?</span><div class="seg seg-wrap" role="radiogroup" aria-labelledby="t-quien">${[['seguido', 'Para mí', 'uno tras otro'], ['paralelo', 'Para varias personas', 'al mismo tiempo si hay personal']].map(([v, t, d]) => `<button type="button" role="radio" aria-checked="${r.modo === v}" data-act="p-r-modo" data-v="${v}">${t}<small>${d}</small></button>`).join('')}</div>
      ${r.modo === 'paralelo' ? `<p class="small muted">Buscamos especialistas distintas para que empiecen a la vez. Si a esa hora no hay, te mostramos el horario uno tras otro.</p>` : ''}</div>` : '';
  return `<h2 class="step-title">¿Qué te quieres hacer?</h2><p class="small muted" style="margin:-6px 0 12px">Puedes elegir hasta ${MAX_SERVICIOS} servicios en la misma cita, de cualquier categoría (por ejemplo, corte de dama y de caballero).</p>
    ${items.length ? `<section class="sel-box" aria-labelledby="t-sel" aria-live="polite"><div class="sel-head"><h3 id="t-sel">Tu selección</h3><span class="small muted">${items.length} de ${MAX_SERVICIOS}</span></div>${selLista(r, items, true)}${quien}</section>` : ''}
    ${evalHTML}
    <div class="chip-scroll" role="group" aria-label="Categorías"><button type="button" class="chip" aria-pressed="${!cat}" data-act="p-r-cat" data-v="">Todos</button>${cats.map(c => `<button type="button" class="chip" aria-pressed="${cat === c.id}" data-act="p-r-cat" data-v="${c.id}">${h(c.nombre)}</button>`).join('')}</div>
    ${cats.filter(c => !cat || c.id === cat).map(c => `<h3 class="group-label">${h(c.nombre)}</h3><div class="choice-list" role="group" aria-label="${h(c.nombre)}">${S.servicios.filter(x => x.catId === c.id).flatMap(x => x.opciones.map(op => `<button type="button" class="choice" role="checkbox" aria-checked="${marcado(op)}" data-act="p-r-opt" data-s="${x.id}" data-o="${op.id}">${servImg(x, op.nombre, 'thumb')}<span class="t"><b>${h(x.nombre)} · ${h(op.nombre)}</b><span>${op.duracion} min${evaluable(x) ? ' · según tu cabello' : ''}</span></span><span class="price num">${U.money0(op.precio)}</span><span class="check-dot" aria-hidden="true">${ic('check', 'ico-sm')}</span></button>`)).join('')}</div>`).join('')}`;
}

function pasoFecha(r, items, total) {
  const T = U.today(), limite = U.addDays(T, DIAS_RESERVA);
  const sinEquipo = items.some(i => !Q.empsServicio(i.servId).length);
  const disp = sinEquipo ? {} : diasDisponibles(r, items);
  const conHoras = Object.keys(disp).filter(f => disp[f].length);
  if (!conHoras.length) {
    const nombres = items.map(Q.itemName).join(' y ');
    return `<div class="no-slots"><span class="no-slots-ic">${ic('calendar')}</span><h2 class="step-title">${sinEquipo ? 'Este servicio aún no tiene horarios en línea' : 'No hay horarios libres en las próximas semanas'}</h2><p class="muted">${items.length > 1 && !sinEquipo ? 'Prueba reservando un servicio a la vez, o ' : ''}Escríbenos y te buscamos un espacio.</p>${waSalon(`Hola {salon}, quisiera reservar ${nombres}. No encuentro horarios libres en la web; ¿me ayudan a confirmar la disponibilidad de alguna especialista?`, 'Reservar por WhatsApp')}</div>`;
  }
  if (!r.mes) r.mes = (r.fecha && (disp[r.fecha] || []).length ? r.fecha : conHoras[0]).slice(0, 7);
  if (!r.fecha || !(disp[r.fecha] || []).length || r.fecha.slice(0, 7) !== r.mes) { r.fecha = conHoras.find(f => f.startsWith(r.mes)) || ''; r.hora = ''; }
  const [yy, mm] = r.mes.split('-').map(Number);
  const primero = `${r.mes}-01`, nDias = new Date(yy, mm, 0).getDate(), pad = (U.dow(primero) + 6) % 7;
  const mesMin = T.slice(0, 7), mesMax = limite.slice(0, 7);
  const celdas = [];
  for (let i = 0; i < pad; i++) celdas.push('<span class="cal-pad" aria-hidden="true"></span>');
  for (let d = 1; d <= nDias; d++) {
    const f = `${r.mes}-${String(d).padStart(2, '0')}`, n = (disp[f] || []).length, fuera = f < T || f > limite, cerrado = !fuera && !SALON.abierto(f);
    const est = fuera ? 'fuera' : cerrado ? 'cerrado' : n ? (n < 6 ? 'pocos' : 'libre') : 'lleno';
    const lbl = `${U.flongC(f)}: ${fuera ? 'no disponible' : cerrado ? 'cerrado' : n ? n + ' horarios libres' : 'sin horarios libres'}`;
    celdas.push(`<button type="button" class="cal-day is-${est}${f === T ? ' is-today' : ''}" data-act="p-r-fecha" data-v="${f}" aria-pressed="${r.fecha === f}" aria-label="${lbl}" ${n ? '' : 'disabled'}><b class="num">${d}</b><i aria-hidden="true"></i></button>`);
  }
  const sl = disp[r.fecha] || [];
  if (r.hora && !sl.some(x => x.hora === r.hora)) r.hora = '';
  const groups = [['Mañana', x => U.toMin(x.hora) < 12 * 60], ['Tarde', x => U.toMin(x.hora) >= 12 * 60 && U.toMin(x.hora) < 17 * 60], ['Noche', x => U.toMin(x.hora) >= 17 * 60]];
  const elegido = sl.find(x => x.hora === r.hora), finSel = elegido ? U.toHM(finSlot(elegido, items)) : '';
  const par = modoDe(r) === 'paralelo', haySeq = par && sl.some(x => !x.paralelo);
  const chip = x => `<button type="button" class="chip num${par && !x.paralelo ? ' is-seq' : ''}" role="radio" aria-checked="${r.hora === x.hora}" data-act="p-r-hora" data-v="${x.hora}"${par ? ` aria-label="${x.hora}, ${x.paralelo ? 'al mismo tiempo' : 'uno tras otro'}"` : ''}>${x.hora}</button>`;
  return `<div class="cal-wrap">
    <div class="cal">
      <div class="cal-head"><button type="button" class="btn btn-icon btn-sm" data-act="p-r-mes" data-v="-1" aria-label="Mes anterior" ${r.mes <= mesMin ? 'disabled' : ''}>${ic('left')}</button><h2 class="cal-title" aria-live="polite">${U.cap(U.MESES_L[mm - 1])} ${yy}</h2><button type="button" class="btn btn-icon btn-sm" data-act="p-r-mes" data-v="1" aria-label="Mes siguiente" ${r.mes >= mesMax ? 'disabled' : ''}>${ic('right')}</button></div>
      <div class="cal-grid" role="group" aria-label="Días de ${U.MESES_L[mm - 1]}">${['lu', 'ma', 'mi', 'ju', 'vi', 'sá', 'do'].map(d => `<span class="cal-dow" aria-hidden="true">${d}</span>`).join('')}${celdas.join('')}</div>
      <p class="cal-legend"><span><i class="lg-libre"></i>Disponible</span><span><i class="lg-pocos"></i>Pocos horarios</span><span><i class="lg-off"></i>Cerrado o lleno</span></p>
    </div>
    <div class="cal-slots">
      ${r.fecha ? `<h2 class="step-title">${U.flongC(r.fecha)}</h2>
      <p class="small muted" style="margin:-6px 0 10px">${par ? `Al mismo tiempo duran aprox. <b>${durTxt(Math.max(...items.map(i => i.dur)))}</b>; uno tras otro, <b>${durTxt(total)}</b>.` : `Tu cita dura aprox. <b>${durTxt(total)}</b>.`} Solo ves horarios en los que ${items.length > 1 ? 'entran completos' : 'entra completa'}.</p>
      ${haySeq ? `<p class="slot-legend small"><span><i class="lg-par" aria-hidden="true"></i>Al mismo tiempo</span><span><i class="lg-seq" aria-hidden="true"></i>Uno tras otro: a esa hora no hay personal libre para hacerlo a la vez</span></p>` : ''}` : `<h2 class="step-title">Sin horarios en ${U.MESES_L[mm - 1]}</h2><p class="muted">Prueba con otro mes.</p>`}
      ${groups.map(([g, fn]) => { const xs = sl.filter(fn); return xs.length ? `<h3 class="group-label">${g}</h3><div class="slots" role="radiogroup" aria-label="${g}">${xs.map(chip).join('')}</div>` : ''; }).join('')}
      ${finSel ? `<p class="fin-est" aria-live="polite">${ic('clock', 'ico-sm')}De <b class="num">${r.hora}</b> a <b class="num">${finSel}</b> aprox.${par ? (elegido.paralelo ? ' · al mismo tiempo, con especialistas distintas' : ' · uno tras otro') : ''}</p>` : ''}
      ${r.reprogId ? '' : pedirHorario(r, items)}
    </div>
  </div>`;
}
/* "¿No encuentras el horario que quieres?": the client asks the salon on WhatsApp for a time that is not free on the web.
   Nothing is booked: the salon confirms whether someone can attend. */
function pedirHorario(r, items) {
  const T = U.today(), nowM = U.toMin(U.nowHM());
  const horas = f => { const d = SALON.dia(f), out = []; if (!d.abierto) return out; for (let m = U.toMin(d.abre); m + 15 <= U.toMin(d.cierra); m += 15) if (f !== T || m > nowM + 30) out.push(U.toHM(m)); return out; };
  const fechas = []; for (let i = 0; i <= DIAS_RESERVA; i++) { const f = U.addDays(T, i); if (horas(f).length) fechas.push(f); }
  if (!fechas.length) return '';
  const p = r.pedir;
  if (!fechas.includes(p.fecha)) { p.fecha = fechas.includes(r.fecha) ? r.fecha : fechas[0]; p.hora = ''; }
  const hs = horas(p.fecha); if (!hs.includes(p.hora)) p.hora = hs.includes(r.hora) ? r.hora : hs[0];
  const msg = `Hola {salon}, quisiera reservar ${listaY(items.map(Q.itemName))} para el ${U.flong(p.fecha)} a las ${p.hora}. Ese horario no aparece libre en la web; ¿me confirman si alguna especialista puede atenderme?${modoDe(r) === 'paralelo' ? ' Somos varias personas y nos gustaría que nos atiendan al mismo tiempo.' : ''}`;
  const tel = SALON.datos.telefono;
  return `<section class="pedir-hora" aria-labelledby="t-pedir"><h3 id="t-pedir">¿No encuentras el horario que quieres?</h3>
    <p class="small muted">Pídelo por WhatsApp. No queda reservado: el salón te confirma si alguna especialista puede atenderte.</p>
    <div class="pedir-row"><div class="field"><label for="pr-pf">Día</label><select class="select" id="pr-pf" data-ch="p-r-pf">${fechas.map(f => `<option value="${f}" ${f === p.fecha ? 'selected' : ''}>${U.flongC(f)}</option>`).join('')}</select></div>
      <div class="field"><label for="pr-ph">Hora</label><select class="select num" id="pr-ph" data-ch="p-r-ph">${hs.map(x => `<option ${x === p.hora ? 'selected' : ''}>${x}</option>`).join('')}</select></div></div>
    ${tel ? `<a class="btn btn-wa" href="${U.wa(tel, llenar(msg))}" target="_blank" rel="noopener">${ic('wa', 'ico-sm')}Pedir este horario por WhatsApp</a>` : `<p class="small muted">Pronto podrás escribirnos aquí.</p>`}
  </section>`;
}

function pasoConfirmar(r, items, total, precio) {
  const c = yo();
  const sl = slotDe(r, items) || { asign: [], ini: items.map(() => U.toMin(r.hora)) }, fin = finSlot(sl, items);
  const juntos = items.length > 1 && sl.ini.every(m => m === sl.ini[0]);
  const filas = items.map((it, i) => { const a = sl.ini[i], e = Q.emp(sl.asign[i]); return `<li class="sum-item">${servImg(Q.serv(it.servId), Q.opt(it.servId, it.opId)?.nombre, 'thumb sm')}<span class="t"><b>${h(Q.itemName(it))}</b><span class="num">${U.toHM(a)} – ${U.toHM(a + it.dur)} · ${durTxt(it.dur)}${it.extra ? ` (incluye +${it.extra} min)` : ''}${e ? ' · con ' + h(nombre1(e)) : ''}</span></span>${it.precio != null ? `<span class="price num">${U.money(it.precio)}</span>` : ''}</li>`; }).join('');
  const ev = !r.reprogId && necesitaEval(r) ? evalTexto(r.eval) : '';
  return `<h2 class="step-title">Revisa tu reserva</h2>
    <div class="confirm-card"><div class="confirm-when"><span>${U.flongC(r.fecha)}</span><b class="num">${r.hora}</b><span class="small">${juntos ? 'Al mismo tiempo, con especialistas distintas · ' : ''}${items.length > 1 ? 'Terminan' : 'Terminas'} aprox. a las <b class="num">${U.toHM(fin)}</b></span></div>
    <ul class="sum-list">${filas}</ul>
    <dl class="kv">${precio ? `<dt>Total</dt><dd class="strong num">${U.money(precio)}</dd>` : ''}<dt>Duración</dt><dd>${durTxt(fin - U.toMin(r.hora))}</dd><dt>Pago</dt><dd>En el salón</dd>${ev ? `<dt>Tu cabello</dt><dd>${h(ev)}</dd>` : ''}</dl>
    ${r.fotos.length ? `<div class="foto-list sm">${r.fotos.map((f, i) => `<span class="foto-th"><img src="${f}" alt="Foto de referencia ${i + 1}"></span>`).join('')}</div>` : ''}
    ${ev ? `<p class="small muted" style="padding:0 18px 16px">El tiempo es un estimado. Tu estilista lo confirma al evaluarte en el salón.</p>` : ''}</div>
    ${r.reprogId ? '' : `<div class="field pay-pick" style="margin-top:18px"><span class="label" id="pr-pago-l">¿Cómo prefieres pagar? <span class="muted" style="font-weight:500">(opcional, pagas en el salón)</span></span>
      <div class="chips" role="radiogroup" aria-labelledby="pr-pago-l">${PAGOS_SALON.map(m => `<button type="button" class="chip" role="radio" aria-checked="${r.pago === m}" data-act="p-r-pago" data-v="${h(m)}">${h(m)}</button>`).join('')}</div></div>`}
    ${r.reprogId ? '' : `<div class="field" style="margin-top:18px"><label for="pr-nota">¿Algo que debamos saber?</label><textarea class="textarea" id="pr-nota" rows="2" placeholder="Opcional. Ej. quiero mantener el largo" data-in="p-r-nota">${h(r.nota)}</textarea></div>`}
    ${SALON.datos.direccion ? `<div class="note note-soft" style="margin-top:16px">${ic('pin')}<span><b>${h(SALON.datos.direccion)}</b>${SALON.datos.referencia ? ' · ' + h(SALON.datos.referencia) : ''}</span></div>` : ''}
    ${r.error ? `<div class="alert-box" role="alert">${ic('alert')}<span>${h(r.error)}</span></div>` : ''}
    <div class="note" style="margin-top:16px">${ic('wa')}<span>${c.avisos ? `Te enviaremos la confirmación al WhatsApp ${U.phone(c.telefono)}.` : 'Desactivaste los avisos por WhatsApp. Revisa tu cita en “Mis citas”.'}</span></div>`;
}

function pReservaHecha() {
  const ct = S.citas.find(x => x.id === ui.reserva.hecha); const c = yo();
  if (!ct) { ui.reserva = null; return pCitas(); }
  const g = grupoDe(ct), fin = finDe(g), enOrden = [...g].sort((a, b) => a.hora.localeCompare(b.hora) || (a.orden || 0) - (b.orden || 0));
  const quienes = [...new Set(enOrden.map(x => Q.emp(x.empId)).filter(Boolean).map(nombre1))];
  return `<section class="done-card">
    <span class="confetti" aria-hidden="true">${Array.from({ length: 30 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${(i % 10) * 60}ms;--r:${(i % 2 ? 1 : -1) * (180 + i * 23)}deg;--c:${['#722f9e', '#c9a2e8', '#d4a24c', '#f08a76', '#7ddba3'][i % 5]}"></i>`).join('')}</span>
    <span class="done-burst" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => `<i style="--a:${i * 360 / 14}deg;--c:${['#722f9e', '#c9a2e8', '#d4a24c', '#f08a76'][i % 4]}"></i>`).join('')}</span>
    <span class="done-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="draw" d="M5 12.5l4.2 4.2L19 7"/></svg></span>
    ${servImg(Q.serv(ct.servId), Q.opt(ct.servId, ct.opId)?.nombre, 'done-img')}
    <h1 class="p-title">${ui.reserva.reprogId ? 'Cambiamos tu cita' : `¡Listo, ${h(nombre1(c))}!`}</h1>
    <p>Tu cita de ${h(listaY(enOrden.map(Q.itemName)))} quedó para el <b>${U.flong(ct.fecha)}</b> de <b>${g[0].hora}</b> a <b>${fin}</b> aprox.${quienes.length ? ` Te ${quienes.length > 1 ? 'atenderán' : 'atenderá'} ${h(listaY(quienes))}.` : ''}</p>
    ${SALON.datos.direccion ? `<p class="done-addr">${ic('pin', 'ico-sm')}<span>${h(SALON.datos.direccion)}${SALON.datos.referencia ? ' · ' + h(SALON.datos.referencia) : ''} · <a href="${h(enlaceMapa(SALON.datos))}" target="_blank" rel="noopener">Cómo llegar</a></span></p>` : ''}
    <p class="muted small" style="margin-top:8px">El salón la confirmará por WhatsApp. Si no puedes venir, cámbiala desde “Mis citas”.</p>
    <button type="button" class="btn btn-ghost" data-act="p-cal" data-id="${ct.id}" style="margin-top:14px">${ic('calendar')}Agregar a mi calendario</button>
    <div class="row" style="justify-content:center;margin-top:14px"><a class="btn btn-lg" href="#portal" data-act="p-r-fin" data-go="portal">Volver al inicio</a><a class="btn btn-primary btn-lg" href="#portal-citas" data-act="p-r-fin" data-go="portal-citas">Ver mis citas</a></div>
  </section>`;
}

// The note sent to the salon, with the payment preference the client chose (if any)
const notaReserva = r => [(r.nota || '').trim(), r.pago ? 'Prefiere pagar con ' + r.pago + '.' : ''].filter(Boolean).join(' · ');
function confirmarReserva() {
  const r = ui.reserva, c = yo(), items = itemsReserva(r);
  const slot = slotDe(r, items);
  if (!slot) { toast('Ese horario se acaba de ocupar. Elige otro.'); r.step = 2; r.hora = ''; render(); return; }
  const servicioTxt = listaY(items.map(Q.itemName));
  const texto = msgCita(r.reprogId ? 'cambio' : 'reserva', c, { servId: items[0].servId, opId: items[0].opId, fecha: r.fecha, hora: r.hora, servicioTxt });
  const ev = necesitaEval(r) ? { ...r.eval } : null;
  if (enNube()) {
    r.error = '';
    const b = $('[data-act="p-r-confirmar"]'); if (b) { b.disabled = true; b.innerHTML = '<span class="spinner sm"></span>Reservando…'; }
    NUBE.cReservar({ items: items.map((it, i) => ({ servId: it.servId, opId: it.opId, empId: slot.asign[i], hora: U.toHM(slot.ini[i]) })), fecha: r.fecha, hora: r.hora, nota: notaReserva(r), eval: ev, fotos: r.fotos, reprogId: r.reprogId || null, aviso: texto })
      .then(ct => { r.hecha = ct.id; MOVIL.vibrar(20); render(); })
      .catch(e => { if (e.status === 409) { r.step = 2; r.hora = ''; r.dir = 'back'; toast(e.message); } else r.error = e.message + (e.red ? '' : ' Si sigue pasando, escríbenos por WhatsApp.'); render(); });
    return;
  }
  if (r.reprogId) {
    r.grupoIds.forEach((id, i) => { const ct = S.citas.find(x => x.id === id); Object.assign(ct, { fecha: r.fecha, hora: U.toHM(slot.ini[i]), empId: slot.asign[i], estado: 'Pendiente' }); });
    enviar(c.id, 'Cambio', texto);
    r.hecha = r.grupoIds[0];
  } else {
    const grupo = items.length > 1 ? U.uid('g') : '';
    const nuevas = items.map((it, i) => ({ id: U.uid('a'), clienteId: c.id, servId: it.servId, opId: it.opId, empId: slot.asign[i], fecha: r.fecha, hora: U.toHM(slot.ini[i]), dur: it.dur, durBase: it.base, extra: it.extra, estado: 'Pendiente', origen: 'Portal', nota: i ? '' : notaReserva(r), ...(grupo ? { grupo, orden: i + 1 } : {}), ...(ev && evaluable(Q.serv(it.servId)) ? { eval: ev } : {}) }));
    if (r.fotos.length) nuevas[0].fotos = [...r.fotos];
    S.citas.push(...nuevas);
    enviar(c.id, 'Confirmación', texto);
    r.hecha = nuevas[0].id;
  }
  MOVIL.vibrar(20); save(); render();
}
// Achica la foto en el teléfono antes de enviarla (máx. 1000 px, JPEG)
function fotoReducida(file) {
  return new Promise((ok, mal) => {
    if (!file || !/^image\//.test(file.type)) return mal(new Error('Elige una imagen.'));
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1000 / Math.max(img.width, img.height)), cv = document.createElement('canvas');
      cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url);
      let q = .8, d = cv.toDataURL('image/jpeg', q);
      while (d.length > 600000 && q > .4) { q -= .15; d = cv.toDataURL('image/jpeg', q); }
      ok(d);
    };
    img.onerror = () => { URL.revokeObjectURL(url); mal(new Error('No pudimos abrir esa imagen. Prueba con otra.')); };
    img.src = url;
  });
}

/* ---------- Mis citas ---------- */
function pCitas() {
  const c = yo(), T = U.today();
  const vivas = S.citas.filter(x => x.clienteId === c.id && x.fecha >= T && (x.estado === 'Pendiente' || x.estado === 'Confirmada')).sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
  const vistos = new Set(), prox = [];
  vivas.forEach(ct => { const k = ct.grupo || ct.id; if (vistos.has(k)) return; vistos.add(k); prox.push(ct.grupo ? vivas.filter(x => x.grupo === ct.grupo) : [ct]); });
  const hist = Q.ventasCliente(c.id).sort((a, b) => (b.fecha + b.hora).localeCompare(a.fecha + a.hora));
  return `<div class="spread" style="margin-bottom:18px"><h1 class="p-title">Mis <em>citas</em></h1><a class="btn btn-primary" href="#portal-reservar" data-act="p-reservar-nuevo">${ic('plus')}Nueva cita</a></div>
  <section aria-labelledby="t-pprox"><h2 id="t-pprox" class="group-label" style="margin-top:0">Próximas</h2>
  ${prox.length ? `<div class="stack">${prox.map(g => { const ct = g[0], fin = finDe(g), quien = listaY([...new Set(g.map(x => Q.emp(x.empId)).filter(Boolean).map(nombre1))]); return `<article class="appt-card">${servImg(Q.serv(ct.servId), Q.opt(ct.servId, ct.opId)?.nombre, 'appt-img')}<div class="appt-date"><span>${U.DIAS[U.dow(ct.fecha)]}</span><b class="num">${U.parse(ct.fecha).getDate()}</b><span>${U.MESES[U.parse(ct.fecha).getMonth()]}</span></div>
    <div class="t"><b>${ct.hora} · ${h(g.map(Q.itemName).join(' + '))}</b><span>Hasta las ${fin} aprox.${quien ? ' · con ' + h(quien) : ''}</span><span>${pillCita(g.some(x => x.estado === 'Pendiente') ? 'Pendiente' : ct.estado)}</span>
    <div class="row" style="margin-top:10px" id="pca-${ct.id}"><button type="button" class="btn btn-sm" data-act="p-cambiar" data-id="${ct.id}">${ic('calendar', 'ico-sm')}Cambiar fecha</button><button type="button" class="btn btn-sm btn-danger" data-act="p-cancelar" data-id="${ct.id}">Cancelar</button><button type="button" class="btn btn-sm btn-ghost" data-act="p-cal" data-id="${ct.id}" aria-label="Agregar al calendario del teléfono">${ic('calendar', 'ico-sm')}Calendario</button></div></div></article>`; }).join('')}</div>`
    : `<div class="panel empty"><b>No tienes citas próximas</b>Reserva cuando quieras, te avisamos por WhatsApp.</div>`}</section>
  <section class="section" aria-labelledby="t-phist"><h2 id="t-phist" class="group-label">Historial</h2>
  ${hist.length ? `<div class="table-wrap"><table class="data stack-sm"><thead><tr><th>Fecha</th><th>Servicio</th><th>Te atendió</th><th class="r">Total</th></tr></thead><tbody>${hist.slice(0, 20).map(v => `<tr>${td('Fecha', `<span class="strong">${U.fyear(v.fecha)}</span>`, 'main-cell')}${td('Servicio', h(v.items.map(Q.itemName).join(', ')), 'm-full')}${td('Te atendió', h([...new Set(v.items.map(i => Q.emp(i.empId)?.nombre.split(' ')[0]))].join(', ')))}${td('Total', U.money(Q.ventaTotal(v)), 'r num m-end')}</tr>`).join('')}</tbody></table></div>` : `<div class="panel empty"><b>Aún no tienes servicios</b>Después de tu primera visita verás aquí tu historial.</div>`}</section>`;
}

/* ---------- Perfil ---------- */
function pPerfil() {
  const c = yo();
  const cum = c.cumple ? '2000-' + c.cumple : '';
  return `<div class="row" style="gap:14px;margin-bottom:20px;flex-wrap:nowrap">${avatar(c.nombre, 'style="width:52px;height:52px;font-size:1rem"')}<div><h1 class="p-title">${h(c.nombre)}</h1><p class="muted small">Cliente desde el ${U.fyear(c.alta)}</p></div></div>
  <div class="cols cols-even">
    <section class="panel" aria-labelledby="t-pcom"><h2 id="t-pcom" style="margin-bottom:14px">Mensajes por WhatsApp</h2><div class="stack">
      <label class="switch" style="align-items:flex-start"><input type="checkbox" ${c.avisos ? 'checked' : ''} data-ch="p-avisos"><span class="track"></span><span><b style="font-weight:600">Confirmaciones y recordatorios de mis citas</b><span class="small muted" style="display:block">Te avisamos cuando reservas, el día anterior y si algo cambia.</span></span></label>
      <label class="switch" style="align-items:flex-start"><input type="checkbox" ${c.promos ? 'checked' : ''} data-ch="p-promos"><span class="track"></span><span><b style="font-weight:600">Promociones y descuentos</b><span class="small muted" style="display:block">${c.promos ? `Lo autorizaste el ${U.fyear(c.promosFecha || c.alta)}. Puedes retirarlo cuando quieras.` : 'Desactivado. Actívalo si quieres recibir ofertas y tu saludo de cumpleaños con descuento.'}</span></span></label>
    </div></section>
    <section class="panel" aria-labelledby="t-pdat"><h2 id="t-pdat" style="margin-bottom:14px">Tus datos</h2>
      <form data-form="p-perfil" class="stack" novalidate>
        <div class="field"><label for="pp-nombre">Nombre completo</label><input class="input" id="pp-nombre" name="pp-nombre" value="${h(c.nombre)}" autocomplete="name"></div>
        <div class="field"><label for="pp-tel">Celular (WhatsApp)</label><input class="input num" id="pp-tel" name="pp-tel" type="tel" inputmode="numeric" value="${h(c.telefono)}" autocomplete="tel"></div>
        <div class="field"><label for="pp-email">Correo</label><input class="input" id="pp-email" name="pp-email" type="email" value="${h(c.email)}" autocomplete="email"></div>
        <div class="field"><label for="pp-cumple">Cumpleaños</label><input class="input" id="pp-cumple" name="pp-cumple" type="date" value="${cum}"></div>
        <div><button type="submit" class="btn btn-primary">Guardar cambios</button></div>
      </form></section>
  </div>
  <button type="button" class="btn btn-ghost" data-act="p-salir" style="margin-top:18px">${ic('logout')}Cerrar sesión</button>`;
}

/* ---------- Entrar y registrarse ---------- */
function authArt() {
  const ims = ['s4', 's8', 's10', 's9', 's11', 's14'].map(id => Q.serv(id)).filter(Boolean);
  return `<div class="auth-art"><div class="auth-collage" aria-hidden="true">${ims.map((s, i) => `<span style="--i:${i}">${servImg(s)}</span>`).join('')}</div><a class="logo" href="#portal">Yo<span class="amp">&amp;</span>Es</a><div><h1>Reserva tu próxima cita en <em>un minuto</em>.</h1><p>Mira precios, elige día y hora, y recibe la confirmación por WhatsApp.</p></div><span class="small" style="color:rgba(255,255,255,.62)">Salón de belleza · ${h(horarioTexto())}</span><span class="rings" aria-hidden="true"></span></div>`;
}
function pEntrar() {
  return `<div class="auth">${authArt()}<div class="auth-form"><form data-form="p-entrar" novalidate>
    <div><h2 style="font-size:1.5rem">Entrar</h2><p class="muted" style="margin-top:4px">¿Primera vez? <a href="#portal-registro">Crea tu cuenta</a></p></div>
    <div class="field"><label for="pe-user">Celular o correo</label><input class="input" id="pe-user" name="pe-user" autocomplete="username" placeholder="987 654 321"></div>
    <div class="field"><label for="pe-pass">Contraseña</label><div class="pw"><input class="input" id="pe-pass" name="pe-pass" type="password" autocomplete="current-password"><button type="button" data-act="p-pw" aria-label="Mostrar contraseña">${ic('eye')}</button></div><a class="small forgot" href="#portal-clave">¿Olvidaste tu contraseña?</a></div>
    <button type="submit" class="btn btn-primary btn-block btn-lg">Entrar</button>
    ${enNube() ? '' : `<button type="button" class="btn btn-block btn-lg" data-act="p-demo">Entrar con una cuenta de ejemplo</button>
    <p class="small muted">Versión de prueba: cualquier contraseña de 8 o más caracteres funciona con un celular registrado.</p>`}
    <a class="small with-ic" href="#portal" style="font-weight:600">${ic('left', 'ico-sm')}<span>Volver sin entrar</span></a>
  </form></div></div>`;
}
function pRegistro() {
  return `<div class="auth">${authArt()}<div class="auth-form"><form data-form="p-registro" novalidate>
    <div><h2 style="font-size:1.5rem">Crea tu cuenta</h2><p class="muted" style="margin-top:4px">¿Ya tienes una? <a href="#portal-entrar">Entra aquí</a></p></div>
    <div class="field"><label for="pg-nombre">Nombre completo</label><input class="input" id="pg-nombre" name="pg-nombre" autocomplete="name"></div>
    <div class="field"><label for="pg-tel">Celular (WhatsApp)</label><input class="input num" id="pg-tel" name="pg-tel" type="tel" inputmode="numeric" autocomplete="tel" placeholder="987 654 321"></div>
    <div class="field"><label for="pg-email">Correo</label><input class="input" id="pg-email" name="pg-email" type="email" autocomplete="email" placeholder="Opcional"></div>
    <div class="field"><label for="pg-pass">Contraseña</label><div class="pw"><input class="input" id="pg-pass" name="pg-pass" type="password" autocomplete="new-password"><button type="button" data-act="p-pw" aria-label="Mostrar contraseña">${ic('eye')}</button></div><span class="hint">Mínimo 8 caracteres.</span></div>
    <div class="field"><label for="pg-cumple">Cumpleaños</label><input class="input" id="pg-cumple" name="pg-cumple" type="date"><span class="hint">Opcional.</span></div>
    <label class="check"><input type="checkbox" name="pg-promos"><span>Quiero recibir promociones y descuentos de Mi Salón por WhatsApp<small>Opcional. Puedes retirar tu autorización cuando quieras desde tu perfil. Los avisos de tus citas te llegan igual.</small></span></label>
    <button type="submit" class="btn btn-primary btn-block btn-lg">Crear cuenta</button>
  </form></div></div>`;
}
function entrarComo(id) {
  S.sesion = id; save();
  const dest = ui.despuesDeEntrar || 'portal'; ui.despuesDeEntrar = null;
  location.hash = dest;
}

/* ---------- Acciones del portal ---------- */
window.PACT = {
  'p-cat': el => { ui.pServCat = el.dataset.v; if (location.hash !== '#portal-servicios') location.hash = 'portal-servicios'; else render(); },
  'p-gal-motion': el => {
    const shell = $('.gallery-shell'), track = $('.gallery-track'); if (!shell || !track) return;
    const reanudar = el.getAttribute('aria-pressed') === 'true';
    shell.classList.toggle('is-moving', reanudar);
    track.classList.toggle('is-paused', !reanudar);
    el.setAttribute('aria-pressed', String(!reanudar));
    el.setAttribute('aria-label', `${reanudar ? 'Pausar' : 'Reanudar'} movimiento del carrusel`);
    el.textContent = reanudar ? 'Pausar' : 'Reanudar';
  },
  'p-reservar-nuevo': () => { ui.reserva = nuevaReserva(); go('portal-reservar'); },
  'p-ir-app': () => { const s = $('#p-app'); if (s) s.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' }); },
  'p-r-pago': el => { const r = ui.reserva; r.pago = r.pago === el.dataset.v ? '' : el.dataset.v; $$('[data-act="p-r-pago"]').forEach(b => b.setAttribute('aria-checked', b.dataset.v === r.pago)); },
  'p-reservar-opt': el => { const s = Q.serv(el.dataset.s); ui.reserva = nuevaReserva({ sel: [{ servId: el.dataset.s, opId: el.dataset.o }], cat: s ? s.catId : '' }); go('portal-reservar'); },
  'p-reservar-serv': el => { const s = Q.serv(el.dataset.s); ui.reserva = nuevaReserva(s.opciones.length === 1 ? { sel: [{ servId: s.id, opId: s.opciones[0].id }], cat: s.catId } : { cat: s.catId }); go('portal-reservar'); },
  'p-r-cat': el => { ui.reserva.cat = el.dataset.v; render(); },
  // Each option is its own item: Corte · Dama and Corte · Caballero can go together (up to MAX_SERVICIOS)
  'p-r-opt': el => {
    const r = ui.reserva, sid = el.dataset.s, oid = el.dataset.o;
    const i = r.sel.findIndex(x => x.opId === oid);
    if (i >= 0) r.sel.splice(i, 1);
    else if (r.sel.length >= MAX_SERVICIOS) { toast(`Puedes elegir hasta ${MAX_SERVICIOS} servicios por cita. Quita uno para cambiarlo.`); return; }
    else r.sel.push({ servId: sid, opId: oid });
    r.fecha = ''; r.hora = ''; r.mes = ''; render();
  },
  'p-r-quitar': el => { const r = ui.reserva; r.sel = r.sel.filter(x => x.opId !== el.dataset.o); r.fecha = ''; r.hora = ''; r.mes = ''; render(); },
  'p-r-modo': el => { const r = ui.reserva; if (r.modo === el.dataset.v) return; r.modo = el.dataset.v; r.fecha = ''; r.hora = ''; r.mes = ''; render(); },
  'p-ev': el => { const r = ui.reserva; r.eval[el.dataset.k] = el.dataset.v; r.fecha = ''; r.hora = ''; render(); },
  'p-foto-x': el => { ui.reserva.fotos.splice(+el.dataset.i, 1); render(); },
  'p-r-mes': el => { const r = ui.reserva, [y, m] = r.mes.split('-').map(Number), d = new Date(y, m - 1 + (+el.dataset.v), 1); r.mes = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; r.fecha = ''; r.hora = ''; render(); },
  'p-r-fecha': el => { ui.reserva.fecha = el.dataset.v; ui.reserva.hora = ''; ui.reserva.pedir = {}; render(); const s = $('.cal-slots'); if (s && innerWidth < 900) s.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
  'p-r-hora': el => { ui.reserva.hora = el.dataset.v; render(); },
  'p-r-next': async el => {
    if (enNube() && ui.reserva.step === 1) { el.disabled = true; el.innerHTML = '<span class="spinner sm"></span>Buscando horarios…'; try { await NUBE.refrescarPortal(); } catch (e) { } }
    ui.reserva.step++; ui.reserva.dir = 'fwd'; ui.reserva.error = ''; render(); window.scrollTo(0, 0);
  },
  'p-r-back': () => { ui.reserva.step--; ui.reserva.dir = 'back'; render(); },
  'p-r-confirmar': () => confirmarReserva(),
  'p-cal': el => { const ct = S.citas.find(x => x.id === el.dataset.id); if (ct) MOVIL.calendario(grupoDe(ct)); },
  'p-r-fin': el => { ui.reserva = null; go(el.dataset.go); },
  'p-r-cancelar-flujo': () => { ui.reserva = null; go('portal-citas'); },
  'p-cambiar': el => { const ct = S.citas.find(x => x.id === el.dataset.id), g = grupoDe(ct); ui.reserva = nuevaReserva({ step: 2, reprogId: ct.id, grupoIds: g.map(x => x.id), fecha: ct.fecha }); go('portal-reservar'); },
  'p-cancelar': el => { const id = el.dataset.id; $('#pca-' + id).innerHTML = `<span class="small" style="flex-basis:100%">¿Seguro que quieres cancelar? El horario quedará libre para otra persona.</span><button type="button" class="btn btn-sm" data-act="p-no-cancelar">No, mantener</button><button type="button" class="btn btn-sm btn-danger" data-act="p-cancelar-si" data-id="${id}">Sí, cancelar</button>`; $('#pca-' + id + ' .btn').focus(); },
  'p-no-cancelar': () => render(),
  'p-cancelar-si': async el => {
    const ct = S.citas.find(x => x.id === el.dataset.id), c = yo();
    const g = grupoDe(ct), aviso = msgCita('cancelacion', c, { ...ct, servicioTxt: g.map(Q.itemName).join(' y ') });
    if (enNube()) { el.disabled = true; try { await NUBE.cCancelar(ct.id, aviso); render(); toast('Cita cancelada'); } catch (e) { el.disabled = false; toast(e.message); } return; }
    g.forEach(x => { x.estado = 'Cancelada'; }); enviar(c.id, 'Cancelación', aviso); save(); render(); toast('Cita cancelada');
  },
  'p-salir': async () => { if (enNube()) await NUBE.cSalir(); else { S.sesion = null; save(); } go('portal'); render(); toast('Cerraste sesión'); },
  'p-demo': () => { const c = S.clientes.find(x => x.promos && Q.resumenCliente(x.id).visitas >= 4) || S.clientes[0]; entrarComo(c.id); },
  'p-pw': el => { const i = el.parentElement.querySelector('input'); const show = i.type === 'password'; i.type = show ? 'text' : 'password'; el.setAttribute('aria-label', show ? 'Ocultar contraseña' : 'Mostrar contraseña'); },
};
window.PIN = { 'p-r-nota': el => { ui.reserva.nota = el.value; } };
window.PCH = {
  'p-r-pf': el => { ui.reserva.pedir = { fecha: el.value, hora: '' }; render(); },
  'p-r-ph': el => { ui.reserva.pedir.hora = el.value; render(); },
  'p-ev-previo': el => { ui.reserva.eval.previo = el.checked; ui.reserva.fecha = ''; ui.reserva.hora = ''; render(); },
  'p-foto': async el => { const f = el.files && el.files[0]; if (!f) return; try { const d = await fotoReducida(f); if (ui.reserva.fotos.length < 2) ui.reserva.fotos.push(d); render(); } catch (e) { toast(e.message); } },
  'p-avisos': async el => { if (enNube()) { try { await NUBE.cPerfil({ avisos: el.checked }); } catch (e) { el.checked = !el.checked; toast(e.message); return; } } else { yo().avisos = el.checked; save(); } toast(el.checked ? 'Recibirás los avisos de tus citas' : 'Ya no recibirás avisos de tus citas'); },
  'p-promos': async el => { if (enNube()) { try { await NUBE.cPerfil({ promos: el.checked }); } catch (e) { el.checked = !el.checked; toast(e.message); return; } } else { const c = yo(); c.promos = el.checked; c.promosFecha = U.today(); save(); } render(); toast(el.checked ? 'Gracias. Te enviaremos nuestras promociones' : 'Listo. Ya no te enviaremos promociones'); },
};
window.PFORMS = {
  'p-entrar': f => {
    clearErrs(f); let ok = true;
    const u = val(f, 'pe-user').toLowerCase(), p = val(f, 'pe-pass');
    if (!u) ok = err(f, 'pe-user', 'Escribe tu celular o correo.');
    if (p.length < 8) ok = err(f, 'pe-pass', 'La contraseña tiene al menos 8 caracteres.');
    if (!ok) { focusFirstErr(f); return; }
    if (enNube()) { enviarNube(f, async () => { await NUBE.cEntrar(u, p); entrarComo(S.sesion); }, 'pe-user'); return; }
    const tel = u.replace(/\D/g, '');
    const c = S.clientes.find(x => (tel.length === 9 && x.telefono === tel) || (x.email && x.email.toLowerCase() === u));
    if (!c) { err(f, 'pe-user', 'No encontramos una cuenta con ese celular o correo. Revisa el dato o crea tu cuenta.'); focusFirstErr(f); return; }
    entrarComo(c.id);
  },
  'p-registro': f => {
    clearErrs(f); let ok = true;
    const nombre = val(f, 'pg-nombre'), tel = val(f, 'pg-tel').replace(/\D/g, ''), email = val(f, 'pg-email'), pass = val(f, 'pg-pass');
    if (nombre.split(' ').filter(Boolean).length < 2) ok = err(f, 'pg-nombre', 'Escribe tu nombre y apellido.');
    if (!telOk(tel)) ok = err(f, 'pg-tel', 'Tu celular debe tener 9 dígitos y empezar con 9.');
    else if (!enNube() && S.clientes.some(c => c.telefono === tel)) ok = err(f, 'pg-tel', 'Este celular ya tiene cuenta. Entra con él.');
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) ok = err(f, 'pg-email', 'Revisa tu correo, falta el @ o el dominio.');
    if (pass.length < 8) ok = err(f, 'pg-pass', 'Usa al menos 8 caracteres.');
    if (!ok) { focusFirstErr(f); return; }
    const promos = f.elements['pg-promos'].checked, cum = val(f, 'pg-cumple');
    if (enNube()) { enviarNube(f, async () => { await NUBE.cRegistro({ nombre, telefono: tel, email, pass, cumple: cum, promos }); entrarComo(S.sesion); toast('Te damos la bienvenida a Mi Salón'); }, 'pg-tel'); return; }
    const id = U.uid('k');
    S.clientes.push({ id, nombre, telefono: tel, email, cumple: cum ? cum.slice(5) : '', alta: U.today(), preferencias: '', avisos: true, promos, promosFecha: promos ? U.today() : '', origen: 'Portal' });
    entrarComo(id); toast('Te damos la bienvenida a Mi Salón');
  },
  'p-perfil': f => {
    clearErrs(f); let ok = true; const c = yo();
    const nombre = val(f, 'pp-nombre'), tel = val(f, 'pp-tel').replace(/\D/g, ''), email = val(f, 'pp-email');
    if (!nombre) ok = err(f, 'pp-nombre', 'Escribe tu nombre.');
    if (!telOk(tel)) ok = err(f, 'pp-tel', 'Tu celular debe tener 9 dígitos y empezar con 9.');
    else if (!enNube() && S.clientes.some(x => x.telefono === tel && x.id !== c.id)) ok = err(f, 'pp-tel', 'Ese celular pertenece a otra cuenta.');
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) ok = err(f, 'pp-email', 'Revisa tu correo.');
    if (!ok) { focusFirstErr(f); return; }
    const cum = val(f, 'pp-cumple');
    if (enNube()) { enviarNube(f, async () => { await NUBE.cPerfil({ nombre, telefono: tel, email, cumple: cum }); render(); toast('Datos guardados'); }, 'pp-nombre'); return; }
    Object.assign(c, { nombre, telefono: tel, email, cumple: cum ? cum.slice(5) : '' }); save(); render(); toast('Datos guardados');
  },
};
