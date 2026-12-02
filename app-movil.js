/* Mi Salón · detalles para usarla como app en el celular
   - botón "Instalar app" (Android/Chrome) y guía para iPhone
   - deslizar hacia abajo para cerrar las hojas
   - agregar la cita al calendario del teléfono
   - vibración corta al confirmar acciones importantes */
const MOVIL = (() => {
  let aviso = null;
  const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } } };
  const instalada = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  const iOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) && !window.MSStream;
  const android = () => /Android/i.test(navigator.userAgent);
  const esCel = () => window.matchMedia && matchMedia('(max-width: 900px)').matches;
  const cerrado = () => { const t = +ls.get('salon.instalar.no') || 0; return Date.now() - t < 14 * 864e5; }; // si la cerró, no insistir por 2 semanas
  const puede = () => !instalada() && !cerrado() && (aviso || (iOS() && esCel()));

  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); aviso = e; refrescar(); });
  window.addEventListener('appinstalled', () => { aviso = null; refrescar(); typeof toast === 'function' && toast('Listo, la app quedó en tu pantalla de inicio'); });

  // Tarjeta para el inicio del portal (y opción en el menú del panel)
  function tarjeta() {
    if (!puede()) return '';
    return `<aside class="install-card" aria-label="Instalar la app"><span class="install-ic" aria-hidden="true"><img src="icons/icon-192.png" alt="" width="44" height="44"></span>
      <span class="t"><b>Instala la app</b><span>${iOS() && !aviso ? 'Toca <b>Compartir</b> y luego <b>Agregar a inicio</b>.' : 'Reserva más rápido desde tu pantalla de inicio.'}</span></span>
      ${aviso ? `<button type="button" class="btn btn-primary btn-sm" data-act="app-instalar">Instalar</button>` : `<button type="button" class="btn btn-sm" data-act="app-ios">Cómo</button>`}
      <button type="button" class="install-x" data-act="app-no" aria-label="Ahora no">${ic('x', 'ico-sm')}</button></aside>`;
  }
  function refrescar() {
    const ya = $('.install-card');
    if (ya && !puede()) { ya.remove(); return; }
    if (!ya && puede()) { const ancla = $('.quick') || $('.p-hero'); if (ancla) ancla.insertAdjacentHTML('afterend', tarjeta()); } // después de los accesos rápidos, para no romper su superposición con el hero
  }
  async function instalar() {
    if (!aviso) return guiaIOS();
    aviso.prompt();
    try { const r = await aviso.userChoice; if (r && r.outcome === 'dismissed') ls.set('salon.instalar.no', Date.now()); } catch (e) { }
    aviso = null; refrescar();
  }
  function guiaIOS() {
    openSheet({ title: 'Instalar en tu iPhone', body: `<ol class="ios-steps">
      <li><span class="n">1</span><span>Abre esta página en <b>Safari</b>.</span></li>
      <li><span class="n">2</span><span>Toca el botón <b>Compartir</b> <span class="ios-share" aria-hidden="true">⬆︎</span> (abajo, al centro).</span></li>
      <li><span class="n">3</span><span>Elige <b>Agregar a inicio</b> y luego <b>Agregar</b>.</span></li></ol>
      <p class="small muted" style="margin-top:12px">Se abrirá como una app, a pantalla completa y con el ícono de Mi Salón.</p>`, foot: `<button type="button" class="btn btn-primary" data-act="sheet-close">Entendido</button>` });
  }

  /* ---------- deslizar hacia abajo para cerrar una hoja (en el celular) ---------- */
  let arr = null;
  document.addEventListener('touchstart', e => {
    if (!esCel()) return;
    const head = e.target.closest('#sheet-root .sheet-head'); if (!head || e.target.closest('button,a,input,select,textarea')) return;
    const sh = head.closest('.sheet'); if (!sh) return;
    arr = { sh, y0: e.touches[0].clientY, dy: 0, t0: Date.now() };
    sh.style.transition = 'none';
  }, { passive: true });
  document.addEventListener('touchmove', e => {
    if (!arr) return;
    arr.dy = Math.max(0, e.touches[0].clientY - arr.y0);
    arr.sh.style.transform = `translateY(${arr.dy}px)`;
  }, { passive: true });
  document.addEventListener('touchend', () => {
    if (!arr) return;
    const { sh, dy, t0 } = arr; arr = null;
    const rapido = dy > 60 && Date.now() - t0 < 250;
    sh.style.transition = 'transform .25s var(--ease)';
    if (dy > 120 || rapido) { sh.style.transform = 'translateY(100%)'; setTimeout(() => closeSheet(true), 180); }
    else { sh.style.transform = ''; setTimeout(() => { sh.style.transition = ''; }, 260); }
  });

  /* ---------- agregar la cita al calendario del teléfono ---------- */
  const fmt = (f, hm) => f.replace(/-/g, '') + 'T' + hm.replace(':', '') + '00';
  function calendario(citas) {
    if (!citas || !citas.length) return;
    const a = citas[0], z = citas[citas.length - 1], fin = U.toHM(U.toMin(z.hora) + z.dur);
    const d = SALON.datos, titulo = `Cita en ${d.nombre || 'Mi Salón'}: ${citas.map(Q.itemName).join(' + ')}`;
    const lugar = [d.direccion, d.referencia].filter(Boolean).join(' · ');
    const detalle = `${citas.map(c => `${c.hora} ${Q.itemName(c)}${Q.emp(c.empId) ? ' con ' + nombre1(Q.emp(c.empId)) : ''}`).join('\n')}${d.telefono ? '\nWhatsApp del salón: ' + U.phone(d.telefono) : ''}`;
    if (android()) { // Android: abre Google Calendar con todo listo
      const u = new URL('https://calendar.google.com/calendar/render');
      u.search = new URLSearchParams({ action: 'TEMPLATE', text: titulo, dates: fmt(a.fecha, a.hora) + '/' + fmt(a.fecha, fin), ctz: 'America/Lima', details: detalle, location: lugar }).toString();
      window.open(u.toString(), '_blank', 'noopener'); return;
    }
    const esc = s => String(s).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/[,;]/g, m => '\\' + m);
    const ahora = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Salon Mi Salón//Reservas//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'BEGIN:VEVENT', `UID:${a.id}@salon`, `DTSTAMP:${ahora}`, `DTSTART;TZID=America/Lima:${fmt(a.fecha, a.hora)}`, `DTEND;TZID=America/Lima:${fmt(a.fecha, fin)}`,
      `SUMMARY:${esc(titulo)}`, `DESCRIPTION:${esc(detalle)}`, lugar ? `LOCATION:${esc(lugar)}` : '',
      'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:Tu cita en Mi Salón', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).join('\r\n');
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' })), el = document.createElement('a');
    el.href = url; el.download = `cita-salon-${a.fecha}.ics`; document.body.appendChild(el); el.click(); el.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
  const vibrar = (ms = 14) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { } };
  return { tarjeta, refrescar, instalar, guiaIOS, calendario, vibrar, instalada, puede };
})();

Object.assign(ACT, {
  'app-instalar': () => MOVIL.instalar(),
  'app-ios': () => MOVIL.guiaIOS(),
  'app-no': el => { try { localStorage.setItem('salon.instalar.no', Date.now()); } catch (e) { } el.closest('.install-card')?.remove(); },
});
