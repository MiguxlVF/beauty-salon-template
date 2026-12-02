/* Mi Salón · experiencia de app para clientes
   Onboarding, inicio compacto (modo app), notificaciones, configuración, ayuda y recuperación de contraseña.
   Las notificaciones se derivan de las citas, visitas y promociones reales del cliente (no hay datos inventados). */
'use strict';

/* ---------- Onboarding (primera vez que se abre la app) ---------- */
const ONB = [
  ['Tu salón, <em>en el bolsillo.</em>', 'Reserva en Mi Salón cuando quieras, desde tu celular.'],
  ['Solo horarios <em>libres de verdad.</em>', 'Elige servicio, día y hora en menos de un minuto.'],
  ['Te avisamos <em>por WhatsApp.</em>', 'Confirmación de tu cita y recordatorio un día antes.'],
];
function pOnboarding() {
  const i = Math.min(ui.onb || 0, ONB.length - 1), [t, d] = ONB[i], ult = i === ONB.length - 1;
  return `<section class="onb" aria-roledescription="presentación" aria-label="Bienvenida a la app">
    <div class="onb-art" data-i="${i}">${logoCabeza()}<img class="onb-logo" src="${FOTOS.logo}" alt="Mi Salón, salón de belleza" width="72" height="72"></div>
    <div class="onb-body">
      <div class="onb-dots" aria-hidden="true">${ONB.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
      <h1>${t}</h1><p>${h(d)}</p>
      ${ult ? `<div class="onb-actions"><a class="btn btn-primary btn-lg btn-block" href="#portal-registro" data-act="p-onb-fin" data-go="portal-registro">Crear mi cuenta</a><a class="btn btn-lg btn-block" href="#portal-entrar" data-act="p-onb-fin" data-go="portal-entrar">Ya tengo cuenta</a><a class="onb-skip" href="#portal" data-act="p-onb-fin" data-go="portal">Explorar sin cuenta</a></div>`
      : `<div class="onb-actions row"><a class="onb-skip" href="#portal" data-act="p-onb-fin" data-go="portal">Saltar</a><button type="button" class="btn btn-primary btn-lg" data-act="p-onb-next">Siguiente${ic('arrow')}</button></div>`}
    </div>
  </section>`;
}

/* ---------- Inicio en modo app ---------- */
function pInicioApp() {
  const c = yo(), next = c && proximaCita(c.id), hr = new Date().getHours();
  const saludo = hr < 12 ? 'Buenos días' : hr < 19 ? 'Buenas tardes' : 'Buenas noches';
  const cats = S.categorias.filter(ct => S.servicios.some(s => s.catId === ct.id));
  const pop = S.servicios.filter(s => s.activo !== false).slice(0, 6);
  const promo = promosVigentes()[0], est = estadoAhora(), d = SALON.datos, maps = enlaceMapa(d);
  const acciones = [['calendar', 'Reservar', 'href="#portal-reservar" data-act="p-reservar-nuevo"'], ['scissors', 'Servicios', 'href="#portal-servicios"'], ['clock', 'Mis citas', 'href="#portal-citas"'], ['gear', 'Ajustes', 'href="#portal-ajustes"']];
  return `<section class="app-home">
    <div class="ah-greet"><div><span>${saludo}</span><h1>${c ? h(nombre1(c)) : 'Te damos la bienvenida'}</h1></div><span class="live-pill ${est.abierto ? 'on' : ''}"><i></i>${h(est.txt)}</span></div>
    ${next ? `<a class="ah-next" href="#portal-citas"><span class="ah-k">Tu próxima cita</span><b>${U.flongC(next.fecha)} · ${next.hora}</b><span>${h(Q.itemName(next))}</span><span class="ah-st">${ic(next.estado === 'Pendiente' ? 'clock' : 'check', 'ico-sm')}${next.estado === 'Pendiente' ? 'El salón la confirmará por WhatsApp' : 'Confirmada'}</span></a>`
      : `<a class="ah-hero" href="#portal-reservar" data-act="p-reservar-nuevo">${logoCabeza()}<span class="ah-hero-t"><b>Tu momento en Mi Salón</b><span>Reserva en menos de un minuto</span><span class="btn btn-light btn-sm">${ic('calendar', 'ico-sm')}Reservar cita</span></span></a>`}
    <nav class="ah-actions" aria-label="Acciones rápidas">${acciones.map(([i, t, a]) => `<a ${a}><span>${ic(i)}</span>${t}</a>`).join('')}</nav>
    <div class="ah-sec"><h2>Categorías</h2><a href="#portal-servicios">Ver todo</a></div>
    <div class="ah-cats">${cats.map(ct => `<a href="#portal-servicios" data-act="p-cat" data-v="${ct.id}"><span class="simg">${ART.cat(ct.id)}</span>${h(ct.nombre)}</a>`).join('')}</div>
    ${promo && (!c || c.promos) ? `<a class="ah-promo" href="#portal-reservar" data-act="p-reservar-nuevo"><span><span class="ah-k">${promo.descuento ? '−' + promo.descuento + '%' : 'Promoción'}</span><b>${h(promo.titulo)}</b><small>${h(promo.detalle)}</small><span class="btn btn-sm btn-dark">Reservar</span></span>${logoCabeza()}</a>` : ''}
    <div class="ah-sec"><h2>Lo más pedido</h2><a href="#portal-servicios">Ver precios</a></div>
    <div class="ah-pop">${pop.map(s => `<button type="button" class="ah-card" data-act="p-reservar-serv" data-s="${s.id}">${servImg(s)}<b>${h(s.nombre)}</b><span>desde ${U.money0(desde(s))}</span></button>`).join('')}</div>
    <div class="ah-visit">${ic('pin', 'ico-sm')}<span><b>${h(horarioTexto())}</b>${d.direccion ? `<small>${h(d.direccion)}</small>` : ''}</span>${maps ? `<a class="btn btn-sm" href="${h(maps)}" target="_blank" rel="noopener">Cómo llegar</a>` : ''}</div>
    ${mapaHTML(d, 'ah-map')}
  </section>
  ${typeof TK !== 'undefined' ? TK.seccion() : ''}`;
}

/* ---------- Notificaciones ---------- */
function avisosLista(c) {
  const T = U.today(), out = [], vistos = new Set();
  S.citas.filter(x => x.clienteId === c.id).sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora)).forEach(x => {
    const k = x.grupo || x.id; if (vistos.has(k + x.estado)) return; vistos.add(k + x.estado);
    const cuando = `${U.flongC(x.fecha)}, ${x.hora}`;
    if (x.fecha >= T && x.estado === 'Confirmada') out.push({ id: 'cf' + k, ic: 'check', tone: 'ok', t: 'Tu cita está confirmada', s: `${Q.itemName(x)} · ${cuando}`, f: x.fecha + x.hora, href: '#portal-citas' });
    else if (x.fecha >= T && x.estado === 'Pendiente') out.push({ id: 'pe' + k, ic: 'clock', tone: 'gold', t: 'Recibimos tu reserva', s: `${Q.itemName(x)} · ${cuando}. El salón la confirmará por WhatsApp.`, f: x.fecha + x.hora, href: '#portal-citas' });
    else if (x.estado === 'Cancelada' && x.fecha >= U.addDays(T, -14)) out.push({ id: 'ca' + k, ic: 'x', tone: 'bad', t: 'Cita cancelada', s: `${Q.itemName(x)} · ${cuando}`, f: x.fecha + x.hora, href: '#portal-citas' });
  });
  Q.ventasCliente(c.id).filter(v => v.fecha >= U.addDays(T, -30)).forEach(v => out.push({ id: 'vi' + v.id, ic: 'sparkle', tone: 'brand', t: 'Gracias por tu visita', s: v.items.map(Q.itemName).join(', ') + ' · ' + U.fshort(v.fecha), f: v.fecha + (v.hora || ''), href: '#portal-citas' }));
  if (c.promos) promosVigentes().forEach(p => out.push({ id: 'pr' + p.id, ic: 'gift', tone: 'rose', t: p.titulo, s: p.detalle + ' Hasta el ' + U.fshort(p.hasta) + '.', f: p.desde, href: '#portal-reservar' }));
  return out.sort((a, b) => b.f.localeCompare(a.f));
}
const clvVistos = c => 'salon.avisos.' + c.id;
function avisosNuevos(c) { let v = []; try { v = JSON.parse(lsP.get(clvVistos(c)) || '[]'); } catch (e) { } const s = new Set(v); return avisosLista(c).filter(a => !s.has(a.id)).length; }
function pAvisos() {
  const c = yo(), lista = avisosLista(c);
  let v = []; try { v = JSON.parse(lsP.get(clvVistos(c)) || '[]'); } catch (e) { }
  const vistos = new Set(v);
  lsP.set(clvVistos(c), JSON.stringify(lista.map(a => a.id)));
  return `<div class="spread" style="margin-bottom:18px"><h1 class="p-title">Notificaciones</h1><a class="btn btn-sm" href="#portal-ajustes">${ic('gear', 'ico-sm')}Configurar</a></div>
  ${lista.length ? `<ul class="av-list">${lista.map(a => `<li class="${vistos.has(a.id) ? '' : 'is-new'}"><a href="${a.href}"><span class="li-ic tone-${a.tone}">${ic(a.ic, 'ico-sm')}</span><span class="t"><b>${h(a.t)}</b><span>${h(a.s)}</span></span>${vistos.has(a.id) ? '' : '<i class="av-dot" aria-label="Nueva"></i>'}</a></li>`).join('')}</ul>`
    : `<div class="panel empty"><b>Sin notificaciones</b>Aquí verás la confirmación de tus citas${c.promos ? ' y las promociones' : ''}.</div>`}
  <p class="small muted" style="margin-top:14px">${c.avisos ? `También te llegan por WhatsApp al ${U.phone(c.telefono)}.` : 'Los avisos por WhatsApp están apagados. Actívalos en Configuración.'}</p>`;
}

/* ---------- Configuración ---------- */
function pAjustes() {
  const c = yo(), puedeInstalar = typeof MOVIL !== 'undefined' && MOVIL.puede();
  const fila = (i, t, s, a) => `<a class="set-row" ${a}><span class="li-ic tone-brand">${ic(i, 'ico-sm')}</span><span class="t"><b>${t}</b>${s ? `<span>${s}</span>` : ''}</span>${ic('right', 'ico-sm')}</a>`;
  return `<h1 class="p-title" style="margin-bottom:18px">Configuración</h1>
  <a class="set-me" href="#portal-perfil">${avatar(c.nombre, 'style="width:52px;height:52px;font-size:1rem"')}<span><b>${h(c.nombre)}</b><span class="num">${U.phone(c.telefono)}</span></span><span class="btn btn-sm">Editar</span></a>
  <section class="set-group" aria-labelledby="t-s1"><h2 id="t-s1" class="group-label">Notificaciones</h2><div class="panel stack">
    <label class="switch" style="align-items:flex-start"><input type="checkbox" ${c.avisos ? 'checked' : ''} data-ch="p-avisos"><span class="track"></span><span><b style="font-weight:600">Avisos de mis citas por WhatsApp</b><span class="small muted" style="display:block">Confirmación, recordatorio y cambios.</span></span></label>
    <label class="switch" style="align-items:flex-start"><input type="checkbox" ${c.promos ? 'checked' : ''} data-ch="p-promos"><span class="track"></span><span><b style="font-weight:600">Promociones y descuentos</b><span class="small muted" style="display:block">Opcional. Puedes retirarlo cuando quieras.</span></span></label>
  </div></section>
  <section class="set-group" aria-labelledby="t-s2"><h2 id="t-s2" class="group-label">Cuenta</h2><div class="set-list">
    ${fila('user', 'Datos personales', 'Nombre, celular, correo y cumpleaños', 'href="#portal-perfil"')}
    ${fila('lock', 'Cambiar contraseña', '', 'href="#portal-ajustes" data-act="p-clave-cambiar"')}
    ${fila('clock', 'Historial de visitas', 'Tus servicios anteriores', 'href="#portal-citas"')}
  </div></section>
  <section class="set-group" aria-labelledby="t-s3"><h2 id="t-s3" class="group-label">App y soporte</h2><div class="set-list">
    ${puedeInstalar ? fila('phone', 'Instalar la app', 'Acceso directo en tu pantalla de inicio', 'href="#portal-ajustes" data-act="app-instalar"') : ''}
    ${fila('sparkle', 'Ver la presentación', 'La guía de bienvenida de la app', 'href="#portal" data-act="p-onb-ver"')}
    ${fila('message', 'Ayuda y soporte', 'Preguntas frecuentes y contacto', 'href="#portal-ayuda"')}
    ${fila('lock', 'Acceso del equipo', 'Solo para el personal del salón', 'href="#acceso"')}
  </div></section>
  <button type="button" class="btn btn-ghost" data-act="p-salir" style="margin-top:18px">${ic('logout')}Cerrar sesión</button>
  <p class="small muted" style="margin-top:10px">Mi Salón · ${MODO_APP ? 'App' : 'Web'} · versión 8</p>`;
}

/* ---------- Ayuda y soporte ---------- */
function pAyuda() {
  const d = SALON.datos;
  return `<h1 class="p-title">Ayuda y soporte</h1><p class="muted" style="margin:6px 0 4px">¿Tienes una duda o algo no funciona? Estamos para ayudarte.</p>
  <div class="row" style="margin:14px 0 6px">${d.telefono ? `<a class="btn btn-wa" href="${U.wa(d.telefono, llenar('Hola {salon}, necesito ayuda con la app.'))}" target="_blank" rel="noopener">${ic('wa', 'ico-sm')}Escribir al salón</a><a class="btn" href="${U.wa(d.telefono, llenar('Hola {salon}, quiero reportar un problema con la app: '))}" target="_blank" rel="noopener">${ic('alert', 'ico-sm')}Reportar un problema</a>` : ''}</div>
  ${faqSeccion()}
  <section class="section">${contactoCard()}</section>`;
}

/* ---------- Recuperar contraseña ---------- */
function pClave() {
  const d = SALON.datos, enviado = ui.claveEnviada;
  return `<div class="auth">${authArt()}<div class="auth-form"><form data-form="p-clave" novalidate>
    <div><h2 style="font-size:1.5rem">Recupera tu contraseña</h2><p class="muted" style="margin-top:4px">Escribe el celular de tu cuenta. Te ayudamos por WhatsApp y el salón te da una contraseña temporal.</p></div>
    ${enviado ? `<div class="note note-soft">${ic('check')}<span>Listo. Cuando el salón te responda, entra con la contraseña temporal y cámbiala en <b>Configuración</b>.</span></div>` : ''}
    <div class="field"><label for="pc-tel">Celular (WhatsApp)</label><input class="input num" id="pc-tel" name="pc-tel" type="tel" inputmode="numeric" autocomplete="tel" placeholder="987 654 321"></div>
    ${d.telefono ? `<button type="submit" class="btn btn-wa btn-block btn-lg">${ic('wa')}Pedir ayuda por WhatsApp</button>` : `<p class="small muted">El salón aún no registró su WhatsApp. Pide ayuda en el salón.</p>`}
    <a class="small with-ic" href="#portal-entrar" style="font-weight:600">${ic('left', 'ico-sm')}<span>Volver a entrar</span></a>
  </form></div></div>`;
}
function claveCambiarSheet() {
  openSheet({
    title: 'Cambiar contraseña', body: `<form data-form="p-clave-nueva" class="stack" novalidate id="f-clave">
      <div class="field"><label for="pn-actual">Contraseña actual</label><input class="input" id="pn-actual" name="pn-actual" type="password" autocomplete="current-password"></div>
      <div class="field"><label for="pn-nueva">Nueva contraseña</label><input class="input" id="pn-nueva" name="pn-nueva" type="password" autocomplete="new-password"><span class="hint">Mínimo 8 caracteres.</span></div>
      <div class="field"><label for="pn-rep">Repite la nueva contraseña</label><input class="input" id="pn-rep" name="pn-rep" type="password" autocomplete="new-password"></div></form>`,
    foot: `<button type="button" class="btn" data-act="sheet-close">Cancelar</button><button type="submit" class="btn btn-primary" form="f-clave">Guardar</button>`,
  });
}

Object.assign(PACT, {
  'p-onb-next': () => { ui.onb = (ui.onb || 0) + 1; render(); },
  'p-onb-fin': el => { lsP.set('salon.onboarding', '1'); ui.onb = 0; const g = el.dataset.go || 'portal'; if (location.hash === '#' + g) render(); else location.hash = g; },
  'p-onb-ver': () => { lsP.set('salon.onboarding', '0'); ui.onb = 0; if (yo()) { toast('La presentación se muestra al abrir la app sin sesión'); return; } go('portal'); },
  'p-clave-cambiar': () => claveCambiarSheet(),
});

/* Form handlers for recovery and password change (merged into the portal form handlers) */
Object.assign(PFORMS, {
  'p-clave': f => {
    clearErrs(f);
    const tel = val(f, 'pc-tel').replace(/\D/g, '');
    if (!telOk(tel)) { err(f, 'pc-tel', 'Escribe tu celular de 9 dígitos (empieza con 9).'); focusFirstErr(f); return; }
    window.open(U.wa(SALON.datos.telefono, llenar(`Hola {salon}, olvidé la contraseña de mi cuenta. Mi celular es ${U.phone(tel)}. ¿Me ayudan a recuperarla?`)), '_blank', 'noopener');
    ui.claveEnviada = true; render();
  },
  'p-clave-nueva': async f => {
    clearErrs(f);
    const actual = f.elements['pn-actual'].value, nueva = f.elements['pn-nueva'].value, rep = f.elements['pn-rep'].value;
    if (!actual) err(f, 'pn-actual', 'Escribe tu contraseña actual.');
    if (nueva.length < 8) err(f, 'pn-nueva', 'Usa al menos 8 caracteres.');
    else if (nueva !== rep) err(f, 'pn-rep', 'Las contraseñas no coinciden.');
    if (f.querySelector('[aria-invalid="true"]')) { focusFirstErr(f); return; }
    const b = document.querySelector('[form="f-clave"]'); if (b) { if (b.disabled) return; b.disabled = true; } // evita el doble envío (el botón está fuera del formulario)
    try { if (enNube()) { const ok = await enviarNube(f, () => NUBE.cClave({ actual, nueva }), 'pn-actual'); if (!ok) return; } }
    finally { if (b && document.contains(b)) b.disabled = false; }
    closeSheet(); toast('Contraseña actualizada');
  },
});
