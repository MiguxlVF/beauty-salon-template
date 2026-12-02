/* Mi Salón · datos de ejemplo y estado
   La forma de estos datos sigue las tablas previstas para PostgreSQL:
   categorias, servicios, opciones, empleados, clientes, ventas (+ detalle), citas,
   gastos, productos, movimientos, proveedores, promociones, mensajes, cierres de caja. */
'use strict';

const U = (() => {
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
  const today = () => ymd(new Date());
  const nowHM = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  const toMin = hm => { const [h, m] = hm.split(':').map(Number); return h * 60 + m; };
  const toHM = m => pad(Math.floor(m / 60)) + ':' + pad(m % 60);
  const dow = s => parse(s).getDay();
  const diffDays = (a, b) => Math.round((parse(b) - parse(a)) / 86400000);
  const money = n => 'S/ ' + (Math.round(n * 100) / 100).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const money0 = n => 'S/ ' + Math.round(n).toLocaleString('es-PE');
  const DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  const DIAS_L = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'set', 'oct', 'nov', 'dic'];
  const MESES_L = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre'];
  const fdate = s => { const d = parse(s); return DIAS[d.getDay()] + ' ' + d.getDate() + ' ' + MESES[d.getMonth()]; };
  const flong = s => { const d = parse(s); return DIAS_L[d.getDay()] + ' ' + d.getDate() + ' de ' + MESES_L[d.getMonth()]; };
  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
  const flongC = s => cap(flong(s));
  const fshort = s => { const d = parse(s); return d.getDate() + ' ' + MESES[d.getMonth()]; };
  const fyear = s => { const d = parse(s); return d.getDate() + ' ' + MESES[d.getMonth()] + ' ' + d.getFullYear(); };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const initials = n => n.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const pct = (a, b) => b ? (a - b) / b : (a ? 1 : 0);
  const sum = (arr, f) => arr.reduce((s, x) => s + f(x), 0);
  const phone = t => { const d = String(t).replace(/\D/g, ''); return d.length === 9 ? d.slice(0, 3) + ' ' + d.slice(3, 6) + ' ' + d.slice(6) : t; };
  const wa = (tel, text) => 'https://wa.me/51' + String(tel).replace(/\D/g, '') + (text ? '?text=' + encodeURIComponent(text) : '');
  return { wa, cap, flongC, pad, ymd, parse, addDays, today, nowHM, toMin, toHM, dow, diffDays, money, money0, DIAS, DIAS_L, MESES, MESES_L, fdate, flong, fshort, fyear, esc, initials, uid, pct, sum, phone };
})();

const METODOS = ['Efectivo', 'Yape', 'Plin', 'Tarjeta', 'Transferencia', 'Otro'];
const OCASIONAL = 'ocasional'; // ventas a clientes que no se registran
const ESTADOS_CITA = ['Pendiente', 'Confirmada', 'Completada', 'Cancelada'];
/* ---------- Datos del salón (todo editable en Ajustes) ---------- */
const HORARIO_BASE = () => [0, 1, 2, 3, 4, 5, 6].map(d => ({ abierto: d !== 1, abre: '09:00', cierra: '20:00' }));
const PLANTILLAS_BASE = {
  reserva: 'Hola {nombre}, recibimos tu reserva de {servicio} para el {fecha} a las {hora}. Te confirmamos en breve. ¡Gracias por elegir {salon}!',
  confirmada: 'Hola {nombre}, tu cita de {servicio} quedó confirmada para el {fecha} a las {hora}. Te esperamos en {salon}.',
  cambio: 'Hola {nombre}, recibimos el cambio de tu cita al {fecha} a las {hora}. Te confirmamos en breve.',
  cancelacion: 'Hola {nombre}, tu cita del {fecha} a las {hora} fue cancelada. Escríbenos para elegir otra fecha. Te esperamos en {salon}.',
  saludo: 'Hola {nombre}, te saludamos de {salon}.',
  recordatorio: 'Hola {nombre}, te esperamos mañana a las {hora} en {salon}. Responde 1 para confirmar o 2 para reprogramar.',
  cumpleanos: '¡Feliz cumpleaños, {nombre}! Te desea todo el equipo de {salon}.',
  extranamos: 'Hola {nombre}, ¡te extrañamos en {salon}! ¿Te agendamos una cita?',
  agradecimiento: 'Hola {nombre}, gracias por elegirnos siempre. ¡Es un gusto atenderte en {salon}!',
  promocion: 'Hola {nombre}, {titulo} en {salon}: {detalle} Válido hasta el {hasta}.',
};
const PLANTILLAS_INFO = [
  ['reserva', 'Reserva recibida', 'Cuando un cliente reserva desde el portal.', ['nombre', 'servicio', 'fecha', 'hora', 'salon']],
  ['confirmada', 'Cita confirmada', 'Cuando confirmas una cita o la agendas desde el panel.', ['nombre', 'servicio', 'fecha', 'hora', 'salon', 'direccion']],
  ['cambio', 'Cambio de cita', 'Cuando se mueve una cita a otro día u hora.', ['nombre', 'servicio', 'fecha', 'hora', 'salon']],
  ['cancelacion', 'Cancelación', 'Cuando se cancela una cita.', ['nombre', 'servicio', 'fecha', 'hora', 'salon']],
  ['recordatorio', 'Recordatorio', 'Un día antes de la cita.', ['nombre', 'servicio', 'fecha', 'hora', 'salon', 'direccion']],
  ['cumpleanos', 'Saludo de cumpleaños', 'Si hay una promoción de cumpleaños activa, se agrega su mensaje.', ['nombre', 'salon']],
  ['extranamos', 'Te extrañamos', 'Para clientes que llevan 60+ días sin venir. Se agrega la promoción para ellos si está activa.', ['nombre', 'salon']],
  ['agradecimiento', 'Agradecimiento', 'Para clientes frecuentes.', ['nombre', 'salon']],
  ['saludo', 'Saludo general', 'El botón de WhatsApp en la ficha de cada cliente.', ['nombre', 'salon']],
  ['promocion', 'Promoción (por defecto)', 'Se usa cuando una promoción no tiene mensaje propio.', ['nombre', 'titulo', 'detalle', 'descuento', 'hasta', 'salon']],
];
const DATOS_BASE = { nombre: 'Mi Salón', telefono: '', direccion: '', referencia: '', maps: '', instagram: '', facebook: '', tiktok: '', bienvenida: 'Cabello, uñas, maquillaje, depilación y podología. Mira precios y reserva en el horario que te quede mejor.' };
const aj = () => (typeof S !== 'undefined' && S && S.ajustes) || {};
const SALON = {
  pais: '51',
  get datos() { return { ...DATOS_BASE, ...(aj().salon || {}) }; },
  get nombre() { return SALON.datos.nombre || 'Mi Salón'; },
  get horario() { const h = aj().horario; return Array.isArray(h) && h.length === 7 ? h : HORARIO_BASE(); },
  dia: fecha => SALON.horario[U.dow(fecha)],
  abierto: fecha => !!SALON.horario[U.dow(fecha)].abierto,
  get cerrado() { return SALON.horario.map((d, i) => d.abierto ? -1 : i).filter(i => i >= 0); },
  get abre() { const a = SALON.horario.filter(d => d.abierto).map(d => d.abre).sort(); return a[0] || '09:00'; },
  get cierra() { const c = SALON.horario.filter(d => d.abierto).map(d => d.cierra).sort(); return c[c.length - 1] || '20:00'; },
  get fondoCaja() { const f = aj().fondoCaja; return f == null || f === '' ? 200 : +f; },
  get videos() { const a = aj(); return a.mostrarVideos === false ? [] : (Array.isArray(a.videos) ? a.videos : []).filter(v => v && /^\d{8,25}$/.test(String(v.id))); },
  plantilla(k) { const p = aj().plantillas || {}; return (p[k] != null && String(p[k]).trim()) ? p[k] : PLANTILLAS_BASE[k] || ''; },
};
// Rellena una plantilla: "Hola {nombre}" → "Hola Ana"
function llenar(txt, v = {}) {
  const d = SALON.datos;
  const base = { salon: d.nombre || 'Mi Salón', direccion: d.direccion || '', telefono: d.telefono ? U.phone(d.telefono) : '' };
  return String(txt || '').replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : base[k] != null ? base[k] : m)).replace(/\s{2,}/g, ' ').trim();
}
// "Martes a domingo, 9:00 a 20:00" o el detalle por día
function horarioTexto() {
  const h = SALON.horario, ab = h.map((d, i) => ({ ...d, i })).filter(d => d.abierto);
  if (!ab.length) return 'Cerrado temporalmente';
  const mismo = ab.every(d => d.abre === ab[0].abre && d.cierra === ab[0].cierra);
  const orden = [1, 2, 3, 4, 5, 6, 0].filter(i => h[i].abierto);
  const seguidos = orden.length > 1 && orden.every((d, k) => k === 0 || [1, 2, 3, 4, 5, 6, 0].indexOf(d) === [1, 2, 3, 4, 5, 6, 0].indexOf(orden[k - 1]) + 1);
  const dias = orden.length === 7 ? 'Todos los días' : seguidos ? `${U.cap(U.DIAS_L[orden[0]])} a ${U.DIAS_L[orden[orden.length - 1]]}` : orden.map(i => U.DIAS[i]).join(', ');
  return mismo ? `${dias}, de ${ab[0].abre} a ${ab[0].cierra}` : `${dias} · horario según el día`;
}
// ¿Está abierto ahora mismo?
function estadoAhora() {
  const T = U.today(), d = SALON.dia(T), now = U.toMin(U.nowHM());
  if (d.abierto && now >= U.toMin(d.abre) && now < U.toMin(d.cierra)) return { abierto: true, txt: `Abierto ahora · cierra a las ${d.cierra}` };
  for (let i = 0; i < 8; i++) {
    const f = U.addDays(T, i), x = SALON.dia(f);
    if (x.abierto && (i > 0 || now < U.toMin(x.abre))) return { abierto: false, txt: `Cerrado · abre ${i === 0 ? 'hoy' : i === 1 ? 'mañana' : U.DIAS_L[U.dow(f)].toLowerCase()} a las ${x.abre}` };
  }
  return { abierto: false, txt: 'Cerrado' };
}

function seed() {
  let s = 20261117;
  const r = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const pick = a => a[Math.floor(r() * a.length)];
  const T = U.today();

  const categorias = [
    { id: 'c1', nombre: 'Cabello' }, { id: 'c2', nombre: 'Uñas' },
    { id: 'c3', nombre: 'Maquillaje y peinados' }, { id: 'c4', nombre: 'Depilación' }, { id: 'c5', nombre: 'Podología' },
  ];

  const PV = { a: ['Distribuidora Belleza Total', '987654321'], b: ['Nails Perú Import', '976543210'], c: ['Química Lima', '965432109'], d: ['Podo Insumos Perú', '954321098'] };
  const prod = (id, nombre, unidad, stock, minimo, costo, pv) => ({ id, nombre, unidad, stock, minimo, costo, proveedor: PV[pv][0], provTel: PV[pv][1] });
  const productos = [
    { ...prod('p1', 'Tinte profesional (tubo 60 g)', 'tubos', 14, 10, 22, 'a'), codigo: '7750821000149', categoria: 'Coloración' },
    prod('p2', 'Oxidante 20 vol', 'L', 3.2, 2, 35, 'a'),
    prod('p3', 'Polvo decolorante', 'kg', 0.6, 1, 120, 'a'),
    prod('p4', 'Keratina', 'L', 0.9, 0.5, 380, 'a'),
    { ...prod('p5', 'Shampoo profesional', 'L', 8, 4, 28, 'a'), codigo: '7750821000217', categoria: 'Cuidado del cabello' },
    { ...prod('p6', 'Esmalte semipermanente', 'frascos', 36, 20, 18, 'b'), codigo: '7752045000363', categoria: 'Uñas' },
    prod('p7', 'Polvo acrílico', 'frascos', 3, 4, 45, 'b'),
    prod('p8', 'Cera tibia', 'kg', 2.5, 2, 32, 'c'),
    prod('p9', 'Guantes de nitrilo', 'cajas', 2, 3, 25, 'c'),
    { ...prod('p10', 'Acetona', 'L', 4, 2, 12, 'b'), codigo: '7752045000431', categoria: 'Uñas' },
    prod('p11', 'Hojas de bisturí estériles', 'cajas', 6, 2, 30, 'd'),
    prod('p12', 'Crema podológica de urea', 'frascos', 5, 3, 38, 'd'),
  ];

  // [cat, nombre, descripción, [[opción, precio, minutos, usa]]]
  const SERV = [
    ['c1', 'Corte', 'Lavado, corte y secado con estilo.', [['Dama', 35, 45], ['Caballero', 25, 30], ['Niña o niño', 20, 30]]],
    ['c1', 'Tinte', 'Color uniforme con productos profesionales.', [['Retoque de raíz', 80, 90, [['p1', 1], ['p2', 0.06]]], ['Completo, cabello corto', 120, 120, [['p1', 2], ['p2', 0.12]]], ['Completo, cabello largo', 160, 150, [['p1', 3], ['p2', 0.18]]]]],
    ['c1', 'Mechas', 'Iluminación por mechones con papel aluminio.', [['Clásicas', 150, 150, [['p3', 0.04], ['p2', 0.08]]], ['Babylights', 220, 180, [['p3', 0.05], ['p2', 0.1]]]]],
    ['c1', 'Balayage', 'Degradado de color pintado a mano.', [['Cabello medio', 260, 180, [['p3', 0.05], ['p2', 0.1]]], ['Cabello largo', 320, 210, [['p3', 0.07], ['p2', 0.14]]]]],
    ['c1', 'Tratamientos', 'Recuperan brillo, fuerza e hidratación.', [['Hidratación profunda', 60, 45], ['Botox capilar', 180, 120], ['Keratina', 250, 150, [['p4', 0.05]]]]],
    ['c2', 'Manicure', 'Limpieza, cutícula y esmaltado.', [['Clásica', 25, 40], ['Spa con exfoliación', 40, 55]]],
    ['c2', 'Pedicure', 'Limpieza, limado y esmaltado de pies.', [['Clásica', 35, 50], ['Spa con parafina', 55, 70]]],
    ['c2', 'Acrílicas', 'Extensión y diseño de uñas.', [['Set completo', 90, 120], ['Relleno', 60, 90]]],
    ['c2', 'Semipermanente', 'Esmaltado en gel que dura hasta 3 semanas.', [['Manos', 45, 60], ['Pies', 50, 60]]],
    ['c3', 'Maquillaje', 'Maquillaje profesional para tu evento.', [['Social', 90, 60], ['Novia', 250, 120]]],
    ['c3', 'Peinado', 'Peinados para eventos y sesiones de fotos.', [['Ondas', 50, 45], ['Recogido', 80, 60]]],
    ['c4', 'Depilación', 'Con hilo o cera tibia, según la zona.', [['Cejas con hilo', 15, 15], ['Bozo', 12, 15], ['Axilas', 20, 15], ['Piernas completas', 60, 45, [['p8', 0.08]]]]],
    ['c5', 'Podología clínica', 'Cuidado profesional de tus pies con instrumental esterilizado.', [['Evaluación y corte de uñas', 50, 40], ['Uña encarnada', 80, 45, [['p11', 0.1]]], ['Callosidades y durezas', 60, 45, [['p12', 0.1]]], ['Tratamiento de hongos (sesión)', 70, 40]]],
    ['c5', 'Pedicure podológico', 'Limpieza profunda, cuidado de uñas y masaje relajante.', [['Básico', 75, 60, [['p12', 0.1]]], ['Con reflexología', 110, 90, [['p12', 0.1]]]]],
  ];
  let oi = 0;
  const servicios = SERV.map(([catId, nombre, descripcion, ops], i) => ({
    id: 's' + (i + 1), catId, nombre, descripcion,
    opciones: ops.map(([n, precio, duracion, usa]) => ({ id: 'o' + (++oi), nombre: n, precio, duracion, usa: usa || [] })),
  }));
  // popularidad relativa por servicio
  const POP = { s1: 9, s2: 5, s3: 3, s4: 3, s5: 4, s6: 8, s7: 5, s8: 3, s9: 6, s10: 2, s11: 2, s12: 6, s13: 3, s14: 3 };

  const cumpleEn = n => U.addDays(T, n).slice(5);
  const empleados = [
    { id: 'e1', nombre: 'Mariela Torres', rol: 'Colorista', cats: ['c1'], comision: 15, sueldoBase: 1230, dias: [2, 3, 4, 5, 6, 0], inicio: '09:00', fin: '18:00', telefono: '912345678', cumple: cumpleEn(9) },
    { id: 'e2', nombre: 'Diana Huamán', rol: 'Cortes y peinados', cats: ['c1', 'c3'], comision: 12, sueldoBase: 1230, dias: [2, 3, 4, 5, 6, 0], inicio: '10:00', fin: '20:00', telefono: '923456781', cumple: '03-14' },
    { id: 'e3', nombre: 'Rosa Mendoza', rol: 'Manicurista', cats: ['c2'], comision: 12, sueldoBase: 1230, dias: [2, 3, 4, 5, 6], inicio: '09:00', fin: '18:00', telefono: '934567812', cumple: '07-22' },
    { id: 'e4', nombre: 'Karla Vega', rol: 'Uñas y depilación', cats: ['c2', 'c4'], comision: 12, sueldoBase: 1230, dias: [3, 4, 5, 6, 0], inicio: '11:00', fin: '20:00', telefono: '945678123', cumple: cumpleEn(24) },
    { id: 'e5', nombre: 'Lucía Paredes', rol: 'Maquillaje y cejas', cats: ['c3', 'c4'], comision: 15, sueldoBase: 1230, dias: [4, 5, 6, 0], inicio: '10:00', fin: '19:00', telefono: '956781234', cumple: '01-30' },
    { id: 'e6', nombre: 'Patricia Salas', rol: 'Podóloga', cats: ['c5'], comision: 15, sueldoBase: 1230, dias: [2, 3, 5, 6], inicio: '09:00', fin: '17:00', telefono: '967812345', cumple: '05-09' },
  ];

  const NOM = ['Valeria', 'Camila', 'Andrea', 'Lucero', 'Milagros', 'Fiorella', 'Gabriela', 'Daniela', 'Paola', 'Sofía', 'Ximena', 'Rocío', 'Katherine', 'Melissa', 'Jimena', 'Alejandra', 'Claudia', 'Patricia', 'Carmen', 'Mónica', 'Brenda', 'Nathaly', 'Stephany', 'Diego', 'Renato', 'Luis', 'Ariana', 'Kiara', 'Yesenia', 'Pamela', 'Lorena', 'Elena', 'Rosa', 'Noemí', 'Tatiana', 'Angie', 'Fabiola', 'Liliana', 'Úrsula', 'Vanessa', 'Gianella', 'Mariana', 'Jazmín', 'Carla', 'Silvana', 'Dayana'];
  const APE = ['Ramírez', 'Flores', 'Quispe', 'Gutiérrez', 'Chávez', 'Rojas', 'Vargas', 'Castillo', 'Sánchez', 'Mamani', 'Salazar', 'Ríos', 'Cárdenas', 'Paredes', 'Espinoza', 'Medina', 'Aguilar', 'Herrera', 'Ccori', 'Benites', 'León', 'Palomino', 'Zapata', 'Valdivia'];
  const PREFS = ['', '', 'Prefiere citas por la tarde.', 'Cuero cabelludo sensible: usar tinte sin amoniaco.', 'Le gusta el esmalte nude.', 'Alérgica al látex: usar guantes de nitrilo.', 'Prefiere que la atienda Mariela.', 'Viene con su hija los sábados.', 'Cabello rizado, no usar plancha.', ''];
  const clientes = [];
  const usados = new Set();
  for (let i = 0; clientes.length < 140; i++) {
    const n = NOM[i % NOM.length];
    const ape = APE[(i * 7 + Math.floor(i / NOM.length) * 5) % APE.length];
    const nombre = n + ' ' + ape;
    if (usados.has(nombre)) continue;
    usados.add(nombre);
    const k = clientes.length;
    const tel = '9' + String(Math.floor(r() * 1e8)).padStart(8, '0');
    const desde = k < 6 ? Math.floor(r() * 12) + 1 : Math.floor(r() * 400) + 20; // días desde la primera visita
    const freq = k % 7 === 0 ? 4 : k % 3 === 0 ? 2 : 1; // peso de frecuencia
    const inactiva = k % 11 === 4 ? 65 + Math.floor(r() * 40) : 0; // dejó de venir hace N días
    const cm = (k % 12 === 0) ? new Date().getMonth() : Math.floor(r() * 12);
    const cumple = U.pad(cm + 1) + '-' + U.pad(1 + Math.floor(r() * 27));
    const email = (n + '.' + ape).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') + '@example.com';
    clientes.push({
      id: 'k' + (k + 1), nombre, telefono: tel, email, cumple,
      alta: U.addDays(T, -desde), _desde: desde, _freq: freq, _inactiva: inactiva,
      preferencias: PREFS[k % PREFS.length],
      avisos: true, promos: r() < 0.62, promosFecha: U.addDays(T, -Math.floor(r() * 200) - 5),
      origen: r() < 0.3 ? 'Portal' : 'Salón',
    });
  }

  const empFor = (catId, fecha) => empleados.filter(e => e.cats.includes(catId) && e.dias.includes(U.dow(fecha)));
  const weighted = (items, w) => { const tot = U.sum(items, w); let x = r() * tot; for (const it of items) { x -= w(it); if (x <= 0) return it; } return items[items.length - 1]; };
  const oPick = s => weighted(s.opciones, x => 1 + s.opciones.length - s.opciones.indexOf(x));
  const methodPick = () => weighted([['Yape', 34], ['Efectivo', 26], ['Tarjeta', 18], ['Plin', 15], ['Transferencia', 7]], x => x[1])[0];

  const ventas = [];
  const now = U.toMin(U.nowHM());
  for (let d = -130; d <= 0; d++) {
    const fecha = U.addDays(T, d);
    if (SALON.cerrado.includes(U.dow(fecha))) continue;
    const wd = U.dow(fecha);
    let n = 4 + Math.floor(r() * 4) + (wd === 6 || wd === 0 ? 3 : 0) + Math.floor((130 + d) / 45);
    if (d === 0) n = Math.max(0, Math.min(n, Math.floor((now - 9 * 60) / 70)));
    const pool = clientes.filter(c => -d <= c._desde && (!c._inactiva || -d >= c._inactiva));
    for (let k = 0; k < n; k++) {
      const c = weighted(pool, x => x._freq);
      const nItems = r() < 0.72 ? 1 : r() < 0.85 ? 2 : 3;
      const items = [];
      for (let j = 0; j < nItems; j++) {
        const s = weighted(servicios, x => POP[x.id]);
        const o = oPick(s);
        const emps = empFor(s.catId, fecha);
        if (!emps.length) continue;
        const e = pick(emps);
        const descuento = r() < 0.1 ? Math.round(o.precio * 0.1) : 0;
        items.push({ servId: s.id, opId: o.id, empId: e.id, precio: o.precio, descuento });
      }
      if (!items.length) continue;
      const hora = U.toHM(9 * 60 + Math.floor(r() * 18) * 30);
      if (d === 0 && U.toMin(hora) > now) continue;
      ventas.push({ id: 'v' + ventas.length, clienteId: c.id, fecha, hora, items, metodo: methodPick(), estado: (d > -4 && r() < 0.06) ? 'Pendiente' : 'Pagado', obs: '' });
    }
  }
  // alta = primera visita
  for (const c of clientes) {
    const first = ventas.find(v => v.clienteId === c.id);
    if (first) c.alta = first.fecha;
    if (c.promosFecha < c.alta) c.promosFecha = c.alta;
  }

  // Citas: hoy y los próximos 12 días, sin cruces por empleado
  const citas = [];
  const libre = (empId, fecha, ini, dur) => {
    const e = empleados.find(x => x.id === empId);
    if (!e.dias.includes(U.dow(fecha))) return false;
    if (ini < U.toMin(e.inicio) || ini + dur > U.toMin(e.fin)) return false;
    return !citas.some(ct => ct.empId === empId && ct.fecha === fecha && ct.estado !== 'Cancelada' && ini < U.toMin(ct.hora) + ct.dur && U.toMin(ct.hora) < ini + dur);
  };
  for (let d = 0; d <= 12; d++) {
    const fecha = U.addDays(T, d);
    if (SALON.cerrado.includes(U.dow(fecha))) continue;
    const n = d === 0 ? 11 : d < 4 ? 8 + Math.floor(r() * 3) : 3 + Math.floor(r() * 5);
    let tries = 0, made = 0;
    while (made < n && tries++ < 200) {
      const s = weighted(servicios, x => POP[x.id]);
      const o = pick(s.opciones);
      const emps = empFor(s.catId, fecha);
      if (!emps.length) continue;
      const e = pick(emps);
      const ini = 9 * 60 + Math.floor(r() * 21) * 30;
      if (!libre(e.id, fecha, ini, o.duracion)) continue;
      const c = pick(clientes.filter(x => !x._inactiva));
      let estado = r() < (d < 3 ? 0.78 : 0.88) ? 'Confirmada' : 'Pendiente';
      if (d === 0 && ini + o.duracion <= now) estado = 'Completada';
      if (d > 0 && r() < 0.06) estado = 'Cancelada';
      citas.push({ id: 'a' + citas.length, clienteId: c.id, servId: s.id, opId: o.id, empId: e.id, fecha, hora: U.toHM(ini), dur: o.duracion, estado, origen: r() < 0.35 ? 'Portal' : 'Salón', nota: '' });
      made++;
    }
  }

  const gastos = [];
  for (let m = 4; m >= 0; m--) {
    const base = new Date(); base.setDate(1); base.setMonth(base.getMonth() - m);
    const f1 = U.ymd(base);
    const push = (dd, concepto, categoria, monto, metodo) => { const f = U.addDays(f1, dd); if (f <= T) gastos.push({ id: 'g' + gastos.length, fecha: f, concepto, categoria, monto, metodo }); };
    push(0, 'Alquiler del local', 'Local', 2800, 'Transferencia');
    push(4, 'Luz', 'Servicios', 340 + Math.round(r() * 80), 'Transferencia');
    push(5, 'Agua', 'Servicios', 110 + Math.round(r() * 30), 'Transferencia');
    push(6, 'Internet y teléfono', 'Servicios', 99, 'Tarjeta');
    push(9, 'Compra de insumos de coloración', 'Productos', 600 + Math.round(r() * 400), 'Transferencia');
    push(16, 'Compra de esmaltes y acrílicos', 'Productos', 300 + Math.round(r() * 250), 'Yape');
    push(12, 'Limpieza y desechables', 'Operación', 120 + Math.round(r() * 60), 'Efectivo');
    push(20, 'Publicidad en redes', 'Marketing', 200, 'Tarjeta');
  }

  const movimientos = [];
  productos.forEach((p, i) => {
    movimientos.push({ id: 'm' + movimientos.length, prodId: p.id, fecha: U.addDays(T, -20 - i), tipo: 'Entrada', cantidad: +(p.minimo * 1.5).toFixed(2), motivo: 'Compra a ' + p.proveedor });
  });
  [['p1', 1, 'Tinte · Retoque de raíz'], ['p3', 0.05, 'Balayage · Cabello medio'], ['p2', 0.1, 'Mechas · Babylights'], ['p9', 1, 'Uso diario'], ['p7', 1, 'Acrílicas · Set completo'], ['p1', 2, 'Tinte · Completo, cabello corto']].forEach(([p, q, mot], i) => {
    movimientos.push({ id: 'm' + movimientos.length, prodId: p, fecha: U.addDays(T, -i), tipo: 'Salida', cantidad: q, motivo: mot });
  });

  const promociones = [
    { id: 'pr1', titulo: 'Martes de uñas', detalle: '20% en manicure y pedicure todos los martes.', descuento: 20, desde: U.addDays(T, -10), hasta: U.addDays(T, 40), publico: 'Todos los clientes', activa: true },
    { id: 'pr2', titulo: 'Mes de tu cumpleaños', detalle: '15% en cualquier servicio durante tu mes.', descuento: 15, desde: U.addDays(T, -60), hasta: U.addDays(T, 300), publico: 'Cumpleañeros del mes', activa: true },
    { id: 'pr3', titulo: 'Te extrañamos', detalle: 'Hidratación profunda gratis con tu próximo corte.', descuento: 0, desde: U.addDays(T, -5), hasta: U.addDays(T, 25), publico: 'Clientes sin visitar 60+ días', activa: true },
  ];

  const mensajes = [];
  const TPL = {
    Confirmación: c => `Hola ${c.nombre.split(' ')[0]}, tu cita en Mi Salón quedó confirmada.`,
    Recordatorio: c => `Hola ${c.nombre.split(' ')[0]}, te esperamos mañana en Mi Salón.`,
  };
  citas.filter(c => c.estado !== 'Cancelada').slice(0, 26).forEach((ct, i) => {
    const c = clientes.find(x => x.id === ct.clienteId);
    if (!c.avisos) return;
    const tipo = i % 3 === 0 ? 'Recordatorio' : 'Confirmación';
    mensajes.push({ id: 'w' + mensajes.length, fecha: U.addDays(ct.fecha, tipo === 'Recordatorio' ? -1 : -2) > T ? T : U.addDays(ct.fecha, tipo === 'Recordatorio' ? -1 : -2), hora: U.toHM(9 * 60 + (i * 37) % 600), clienteId: c.id, tipo, texto: TPL[tipo](c), estado: pick(['Entregado', 'Leído', 'Leído']) });
  });
  mensajes.sort((a, b) => (b.fecha + b.hora).localeCompare(a.fecha + a.hora));

  // Días solicitados fuera de lo habitual (turnos extra o días libres)
  const turnos = [];
  const proxDow = (dw, desde) => { for (let i = desde; i < desde + 14; i++) { const f = U.addDays(T, i); if (U.dow(f) === dw) return f; } };
  turnos.push({ empId: 'e5', fecha: proxDow(2, 1), on: true });  // Lucía viene un martes extra
  turnos.push({ empId: 'e3', fecha: proxDow(0, 1), on: true });  // Rosa viene un domingo
  const libreK = proxDow(3, 8); if (!citas.some(c => c.empId === 'e4' && c.fecha === libreK)) turnos.push({ empId: 'e4', fecha: libreK, on: false });

  // Asistencias desde el inicio del mes anterior
  const asistencias = [];
  const ini = (() => { const d = U.parse(T); d.setDate(1); d.setMonth(d.getMonth() - 1); return U.ymd(d); })();
  for (let f = ini; f <= T; f = U.addDays(f, 1)) {
    if (SALON.cerrado.includes(U.dow(f))) continue;
    for (const e of empleados) {
      if (!e.dias.includes(U.dow(f))) continue;
      if (f === T && U.toMin(e.inicio) > now) continue;
      const x = r();
      const estado = x < 0.88 ? 'Asistió' : x < 0.965 ? 'Tardanza' : 'Faltó';
      const hora = estado === 'Faltó' ? '' : U.toHM(U.toMin(e.inicio) + (estado === 'Tardanza' ? 15 + Math.floor(r() * 25) : -Math.floor(r() * 10)));
      asistencias.push({ empId: e.id, fecha: f, estado, hora });
    }
  }

  clientes.forEach(c => { delete c._desde; delete c._freq; delete c._inactiva; });
  return {
    version: 3, categorias, servicios, empleados, clientes, ventas, citas, gastos, productos, movimientos, promociones, mensajes,
    turnos, asistencias, pagos: [], cierres: [], conteos: [],
    ajustes: { recordatorio24: true, recordatorio2: false, rmv: 1230, rmvDesde: '2026-10-01', pin: '1234', fondoCaja: 200, horario: HORARIO_BASE(), salon: { ...DATOS_BASE, telefono: '987654321', direccion: 'Av. Principal 123', referencia: 'Frente al parque, segundo piso' }, plantillas: {} },
    sesion: null,
  };
}

/* ---------- Estado y persistencia (versión de prueba: en este navegador · con config.js: en la nube) ---------- */
const KEY = 'salon-borrador-v1';
let S;
function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) { const d = JSON.parse(raw); if (d && d.version === 3) { if (!Array.isArray(d.conteos)) d.conteos = []; S = d; return; } } } catch (e) { /* sin almacenamiento */ }
  S = seed();
}
function save() {
  if (window.NUBE && NUBE.activo) return NUBE.guardar(); // con la nube: se envía solo lo que cambió
  try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { return false; }
}
function resetData() { try { localStorage.removeItem(KEY); } catch (e) { } S = seed(); }

/* ---------- Consultas ---------- */
// Lo eliminado sigue teniendo nombre en el historial: "Ana (eliminada)"
function archivado(tipo, id, base) {
  if (!id) return undefined;
  const n = ((aj().archivo || {})[tipo] || {})[id];
  return n ? { ...base, id, nombre: n + (tipo === 'emp' || tipo === 'cli' ? ' (baja)' : ' (eliminado)'), eliminado: true } : undefined;
}
const Q = {
  cat: id => S.categorias.find(x => x.id === id),
  serv: id => S.servicios.find(x => x.id === id) || archivado('serv', id, { catId: '', descripcion: '', opciones: [] }),
  opt: (sid, oid) => (Q.serv(sid)?.opciones || []).find(o => o.id === oid),
  emp: id => S.empleados.find(x => x.id === id) || archivado('emp', id, { rol: '', cats: [], dias: [], inicio: '00:00', fin: '00:00', comision: 0, sueldoBase: 0, telefono: '', cumple: '' }),
  cli: id => id === OCASIONAL ? { id: OCASIONAL, nombre: 'Cliente ocasional', telefono: '', email: '', cumple: '', alta: '', preferencias: '', avisos: false, promos: false, ocasional: true } : S.clientes.find(x => x.id === id) || archivado('cli', id, { telefono: '', email: '', cumple: '', alta: '', preferencias: '', avisos: false, promos: false }),
  prod: id => S.productos.find(x => x.id === id) || archivado('prod', id, { unidad: '', stock: 0, minimo: 0, costo: 0, proveedor: '' }),
  itemName: it => { const s = Q.serv(it.servId), o = Q.opt(it.servId, it.opId); return s ? s.nombre + (o ? ' · ' + o.nombre : '') : 'Servicio'; },
  ventaTotal: v => U.sum(v.items, i => i.precio - i.descuento),
  // Pagos de una venta (puede pagarse en partes y con varios métodos)
  pagos: v => Array.isArray(v.pagos) ? v.pagos : (v.estado === 'Pagado' ? [{ metodo: v.metodo || 'Efectivo', monto: Q.ventaTotal(v), fecha: v.fecha }] : []),
  pagado: v => U.sum(Q.pagos(v), p => +p.monto || 0),
  saldo: v => Math.max(0, Math.round((Q.ventaTotal(v) - Q.pagado(v)) * 100) / 100),
  ventaBruto: v => U.sum(v.items, i => i.precio),
  inRange: (f, a, b) => f >= a && f <= b,
  ventasEn: (a, b) => S.ventas.filter(v => v.fecha >= a && v.fecha <= b),
  gastosEn: (a, b) => S.gastos.filter(g => g.fecha >= a && g.fecha <= b),
  comision: (it) => {
    const e = Q.emp(it.empId); if (!e || !e.comision) return 0;
    const base = (it.precio - it.descuento) * e.comision / 100;
    if (!('adelanto' in it)) return base; // ventas registradas antes de este cambio conservan su comisión
    return (+it.adelanto || 0) >= umbralComision(e) ? base : 0;
  },
  ventasCliente: id => S.ventas.filter(v => v.clienteId === id),
  primeraVisita: (() => { let cache = null, n = -1; return id => { if (n !== S.ventas.length) { cache = {}; for (const v of S.ventas) if (!cache[v.clienteId] || v.fecha < cache[v.clienteId]) cache[v.clienteId] = v.fecha; n = S.ventas.length; } return cache[id]; }; })(),
  resumenCliente: id => {
    const vs = Q.ventasCliente(id);
    const pagado = U.sum(vs, Q.pagado);
    const ultima = vs.reduce((m, v) => v.fecha > m ? v.fecha : m, '');
    return { visitas: vs.length, total: pagado, ultima, ticket: vs.length ? pagado / vs.length : 0 };
  },
  stockBajo: () => S.productos.filter(p => p.stock < p.minimo),
  trabaja: (e, fecha) => {
    if (typeof e === 'string') e = Q.emp(e);
    if (!e || !SALON.abierto(fecha)) return false;
    const t = (S.turnos || []).find(x => x.empId === e.id && x.fecha === fecha);
    return t ? t.on : e.dias.includes(U.dow(fecha));
  },
  asistencia: (empId, fecha) => (S.asistencias || []).find(x => x.empId === empId && x.fecha === fecha),
  libre: (empId, fecha, ini, dur, ignore) => {
    const e = Q.emp(empId); if (!e) return false;
    if (!Q.trabaja(e, fecha)) return false;
    if (ini < U.toMin(e.inicio) || ini + dur > U.toMin(e.fin)) return false;
    const ign = Array.isArray(ignore) ? ignore : [ignore];
    return !S.citas.some(ct => !ign.includes(ct.id) && ct.empId === empId && ct.fecha === fecha && ct.estado !== 'Cancelada' && ini < U.toMin(ct.hora) + ct.dur && U.toMin(ct.hora) < ini + dur);
  },
  slots: (empIds, fecha, dur, ignore) => {
    const out = [];
    const isToday = fecha === U.today();
    const nowM = U.toMin(U.nowHM());
    const dia = SALON.dia(fecha); if (!dia.abierto) return out;
    for (let m = U.toMin(dia.abre); m + dur <= U.toMin(dia.cierra); m += 15) {
      if (isToday && m <= nowM + 30) continue;
      const free = empIds.filter(id => Q.libre(id, fecha, m, dur, ignore));
      if (free.length) out.push({ hora: U.toHM(m), emps: free });
    }
    return out;
  },
  empsPara: catId => S.empleados.filter(e => e.atiende !== false && S.servicios.some(s => s.catId === catId && haceServ(e, s))),
  atienden: () => S.empleados.filter(e => e.atiende !== false),
  // Quién puede hacer un servicio: los servicios marcados en su ficha (o, en fichas antiguas, su categoría)
  empsServicio: servId => { const s = Q.serv(servId); if (!s) return []; return S.empleados.filter(e => e.atiende !== false && haceServ(e, s)); },
  admins: () => S.empleados.filter(esAdmin),
  /* Horarios para 1 a 3 servicios (cada 15 min): { hora, asign: [empId…], ini: [minuto de inicio…] }.
     modo 'seguido': uno tras otro, de preferencia con la misma persona.
     modo 'paralelo': todos empiezan a la vez con personas distintas; si a esa hora no se puede, uno tras otro (paralelo: false).
     Si cada servicio trae `off` (minutos desde el inicio, al cambiar de fecha), se respeta esa distribución.
     Cada servicio va solo a alguien que lo hace, trabaja ese día (turnos incluidos), está en su horario y libre. */
  slotsCombo: (items, fecha, ignore = [], modo = 'seguido') => {
    const out = [], dia = SALON.dia(fecha);
    if (!dia.abierto || !items.length) return out;
    const isToday = fecha === U.today(), nowM = U.toMin(U.nowHM()), cierra = U.toMin(dia.cierra);
    const carga = id => S.citas.filter(x => x.empId === id && x.fecha === fecha && x.estado !== 'Cancelada').length;
    const empsDe = items.map(i => Q.empsServicio(i.servId).map(e => e.id).sort((a, b) => carga(a) - carga(b)));
    if (empsDe.some(l => !l.length)) return out;
    const memo = {}, libre = (e, ini, dur) => { const k = e + '|' + ini + '|' + dur; return k in memo ? memo[k] : (memo[k] = Q.libre(e, fecha, ini, dur, ignore)); };
    const cruza = (ini, a, b) => ini[a] < ini[b] + items[b].dur && ini[b] < ini[a] + items[a].dur;
    const fijo = items.every(i => typeof i.off === 'number'), par = !fijo && modo === 'paralelo' && items.length > 1;
    const seguidos = m => { let t = m; return items.map(i => (t += i.dur) - i.dur); };
    const asignar = ini => {
      if (ini.some((x, k) => x + items[k].dur > cierra)) return null;
      // primero la misma persona para todo (si los servicios no se cruzan entre sí)
      if (!items.some((_, a) => items.some((_, b) => b < a && cruza(ini, a, b))))
        for (const e of empsDe[0]) if (items.every((it, k) => empsDe[k].includes(e) && libre(e, ini[k], it.dur))) return items.map(() => e);
      const a = [];
      const paso = k => {
        if (k === items.length) return true;
        const usadas = empsDe[k].filter(e => a.includes(e)), cands = [...usadas, ...empsDe[k].filter(e => !usadas.includes(e))];
        for (const e of cands) {
          if (!libre(e, ini[k], items[k].dur) || a.some((x, j) => x === e && cruza(ini, k, j))) continue;
          a[k] = e; if (paso(k + 1)) return true;
        }
        a.length = k; return false;
      };
      return paso(0) ? a : null;
    };
    for (let m = U.toMin(dia.abre); m < cierra; m += 15) {
      if (isToday && m <= nowM + 30) continue;
      let ini = fijo ? items.map(i => m + i.off) : par ? items.map(() => m) : seguidos(m), asign = asignar(ini), paralelo = par;
      if (!asign && par) { ini = seguidos(m); asign = asignar(ini); paralelo = false; }
      if (asign) out.push({ hora: U.toHM(m), asign, ini, ...(par ? { paralelo } : {}) });
    }
    return out;
  },
  equipo: () => S.empleados.filter(e => !esDueno(e)),
  dueno: () => S.empleados.find(esDueno),
};

/* ---------- Evaluación previa del cabello (ajusta la duración) ---------- */
const EVAL = {
  largo: [['corto', 'Corto', 0], ['medio', 'Medio', 0], ['largo', 'Largo', 15], ['muy-largo', 'Muy largo', 30]],
  tipo: [['liso', 'Liso', 0], ['ondulado', 'Ondulado', 0], ['rizado', 'Rizado', 15], ['afro', 'Afro', 15]],
  previo: 15, // color, mechas o tratamiento anterior
};
const evaluable = s => !!s && (s.evaluar === true || (s.evaluar !== false && s.catId === 'c1'));
function extraEval(s, ev) {
  if (!evaluable(s) || !ev) return 0;
  const f = (lista, v) => ((lista.find(x => x[0] === v) || [])[2]) || 0;
  return Math.min(60, f(EVAL.largo, ev.largo) + f(EVAL.tipo, ev.tipo) + (ev.previo ? EVAL.previo : 0));
}
function evalTexto(ev) {
  if (!ev || !ev.largo) return '';
  const n = (lista, v) => ((lista.find(x => x[0] === v) || [])[1] || '').toLowerCase();
  return `Cabello ${n(EVAL.largo, ev.largo)}${ev.tipo ? ', ' + n(EVAL.tipo, ev.tipo) : ''}${ev.previo ? ', con color o tratamiento previo' : ''}`;
}

/* ---------- Pago de empleados ---------- */
// tiempo completo / medio tiempo: sueldo mensual ÷ 30 por día trabajado · por horas: tarifa × horas · dueño(a): sin sueldo
const TIPOS_PAGO = { completo: 'Tiempo completo', medio: 'Medio tiempo', horas: 'Por horas', admin: 'Administrador(a)', dueno: 'Dueño(a)' };
const esDueno = e => !!e && (e.dueno === true || (e.dueno === undefined && /due[ñn][oa]/i.test(e.rol || '')));
const tipoPago = e => esDueno(e) ? 'dueno' : (e.pago && TIPOS_PAGO[e.pago] ? e.pago : 'completo');
const esAdmin = e => tipoPago(e) === 'admin';
// ¿Esta persona hace este servicio? Lo marcado en su ficha; si no se marcó nada, puede atender cualquiera (se decide en el salón)
function haceServ(e, s) {
  if (!e || !s) return false;
  if (Array.isArray(e.servs) && e.servs.length) return e.servs.includes(s.id);
  if (Array.isArray(e.cats) && e.cats.length) return e.cats.includes(s.catId);
  return true;
}
// Comisión: solo cuando terminó el servicio al menos N minutos antes de lo previsto (30 por defecto)
const umbralComision = e => (e && +e.comisionMin > 0 ? +e.comisionMin : 30);
const tarifaHoraBase = () => (S.ajustes.rmv || 1230) / 240; // sueldo mínimo ÷ 30 días ÷ 8 horas
const horasTurno = e => Math.max(0, (U.toMin(e.fin) - U.toMin(e.inicio)) / 60);
// Horas de un día: de la hora de llegada a la de salida (si no marcó salida, su hora de salida habitual)
function horasDia(e, a) {
  if (!a || a.estado === 'Faltó') return 0;
  const ini = U.toMin(a.hora || e.inicio), fin = U.toMin(a.salida || e.fin);
  return Math.max(0, (fin - ini) / 60);
}
function pagoTxt(e) {
  const t = tipoPago(e);
  if (t === 'dueno') return 'Dueño(a) · sin sueldo';
  if (t === 'horas') return `${U.money(e.tarifaHora || tarifaHoraBase())} por hora`;
  return `${TIPOS_PAGO[t]} · ${U.money((e.sueldoBase || S.ajustes.rmv) / 30)} por día`;
}
function planilla(a, b) {
  const T = U.today();
  return S.empleados.map(e => {
    let solicitados = 0, porMarcar = 0;
    for (let f = a; f <= b; f = U.addDays(f, 1)) {
      if (!Q.trabaja(e, f)) continue;
      solicitados++;
      if (f <= T && !Q.asistencia(e.id, f)) porMarcar++;
    }
    const as = (S.asistencias || []).filter(x => x.empId === e.id && x.fecha >= a && x.fecha <= b);
    const asistio = as.filter(x => x.estado === 'Asistió').length, tardanzas = as.filter(x => x.estado === 'Tardanza').length, faltas = as.filter(x => x.estado === 'Faltó').length;
    const t = tipoPago(e), vino = asistio + tardanzas;
    const horas = U.sum(as, x => horasDia(e, x)), sinSalida = as.filter(x => x.estado !== 'Faltó' && !x.salida).length;
    const pagoDia = t === 'dueno' || t === 'horas' ? 0 : (e.sueldoBase || S.ajustes.rmv) / 30;
    const tarifa = t === 'horas' ? (e.tarifaHora || tarifaHoraBase()) : 0;
    const sueldo = t === 'dueno' ? 0 : t === 'horas' ? horas * tarifa : vino * pagoDia;
    return { e, tipo: t, solicitados, asistio, tardanzas, faltas, porMarcar, vino, horas, sinSalida, pagoDia, tarifa, sueldo };
  });
}
function stats(a, b) {
  const vs = Q.ventasEn(a, b);
  const pag = vs.filter(v => Q.pagado(v) > 0);
  const ingresos = U.sum(vs, Q.pagado);
  const pendiente = U.sum(vs, Q.saldo);
  const servicios = U.sum(vs, v => v.items.length);
  const ocasionales = vs.filter(v => v.clienteId === OCASIONAL).length;
  const clientesSet = new Set(vs.map(v => v.clienteId).filter(id => id !== OCASIONAL));
  let nuevos = 0, recurrentes = 0;
  clientesSet.forEach(id => { (Q.primeraVisita(id) >= a) ? nuevos++ : recurrentes++; });
  const porServ = {}, porMetodo = {}, porEmp = {};
  for (const v of vs) {
    for (const it of v.items) {
      porServ[it.servId] = (porServ[it.servId] || 0) + 1;
      const e = porEmp[it.empId] || (porEmp[it.empId] = { servicios: 0, ventas: 0, comision: 0 });
      e.servicios++; e.ventas += it.precio - it.descuento; e.comision += Q.comision(it);
    }
    for (const p of Q.pagos(v)) porMetodo[p.metodo] = (porMetodo[p.metodo] || 0) + (+p.monto || 0);
  }
  // Los pagos de sueldo registrados (categoría Personal) no se restan dos veces: el sueldo se estima por días trabajados
  const gastos = U.sum(Q.gastosEn(a, b).filter(g => g.categoria !== 'Personal'), g => g.monto);
  const comisiones = U.sum(Object.values(porEmp), e => e.comision);
  const sueldos = U.sum(planilla(a, b), p => p.sueldo);
  const utilidad = ingresos - gastos - comisiones - sueldos;
  return { vs, ingresos, pendiente, ocasionales, registradas: vs.length - ocasionales, nVentas: vs.length, servicios, ticket: vs.length ? ingresos / pag.length || 0 : 0, nuevos, recurrentes, clientes: clientesSet.size, porServ, porMetodo, porEmp, gastos, comisiones, sueldos, personal: comisiones + sueldos, utilidad, margen: ingresos ? utilidad / ingresos : 0 };
}
