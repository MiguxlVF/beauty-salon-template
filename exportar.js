/* Mi Salón · Exportar reportes a Excel (.xlsx) y PDF
   - Excel: archivo .xlsx real, armado aquí mismo (sin librerías ni internet)
   - PDF: vista de impresión limpia; el navegador ofrece "Guardar como PDF" */
const XLSX = (() => {
  const enc = new TextEncoder();
  const TABLA = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = b => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = TABLA[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  // ZIP sin compresión (método "store"): Excel lo abre sin problema
  function zip(archivos) {
    const partes = [], central = []; let off = 0;
    const u16 = n => [n & 255, (n >>> 8) & 255], u32 = n => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255];
    for (const [nombre, texto] of archivos) {
      const nb = enc.encode(nombre), datos = enc.encode(texto), crc = crc32(datos);
      const cab = new Uint8Array([...u32(0x04034b50), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(datos.length), ...u32(datos.length), ...u16(nb.length), ...u16(0)]);
      partes.push(cab, nb, datos);
      central.push(new Uint8Array([...u32(0x02014b50), ...u16(20), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(datos.length), ...u32(datos.length), ...u16(nb.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(off)]), nb);
      off += cab.length + nb.length + datos.length;
    }
    const tamCentral = central.reduce((s, x) => s + x.length, 0);
    const fin = new Uint8Array([...u32(0x06054b50), ...u16(0), ...u16(0), ...u16(archivos.length), ...u16(archivos.length), ...u32(tamCentral), ...u32(off), ...u16(0)]);
    return new Blob([...partes, ...central, fin], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
  const col = i => { let s = ''; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
  // Estilos: 0 normal · 1 encabezado (negrita, fondo lila) · 2 título · 3 moneda S/ · 4 negrita
  const ESTILOS = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="&quot;S/&quot; #,##0.00"/></numFmts>
<fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><b/><sz val="14"/><color rgb="FF722F9E"/><name val="Calibri"/></font></fonts>
<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF722F9E"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="5"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  // Celda: texto, número o {v, s:'moneda'|'titulo'|'negrita'}
  function celda(v, ref, enc) {
    let s = enc ? 1 : 0;
    if (v && typeof v === 'object') { s = { moneda: 3, titulo: 2, negrita: 4 }[v.s] ?? s; v = v.v; }
    if (v === null || v === undefined || v === '') return '';
    if (typeof v === 'number' && isFinite(v)) return `<c r="${ref}" s="${s}"><v>${Math.round(v * 100) / 100}</v></c>`;
    return `<c r="${ref}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${esc(v)}</t></is></c>`;
  }
  function hoja(h) {
    const anchos = h.anchos || (h.filas[h.enc || 0] || []).map((_, i) => Math.min(48, Math.max(10, ...h.filas.map(f => String(f[i] && typeof f[i] === 'object' ? f[i].v ?? '' : f[i] ?? '').length + 2))));
    const filas = h.filas.map((f, r) => `<row r="${r + 1}">${f.map((v, c) => celda(v, col(c) + (r + 1), r === (h.enc ?? -1))).join('')}</row>`).join('');
    const congelar = h.enc != null ? `<sheetViews><sheetView workbookViewId="0"><pane ySplit="${h.enc + 1}" topLeftCell="A${h.enc + 2}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>` : '';
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">${congelar}<cols>${anchos.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${filas}</sheetData></worksheet>`;
  }
  function libro(hojas) {
    const nombres = hojas.map((h, i) => (h.nombre || 'Hoja ' + (i + 1)).replace(/[\\/?*[\]:]/g, ' ').slice(0, 31));
    return zip([
      ['[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${hojas.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
      ['_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ['xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${nombres.map((n, i) => `<sheet name="${esc(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
      ['xl/_rels/workbook.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${hojas.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${hojas.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
      ['xl/styles.xml', ESTILOS],
      ...hojas.map((h, i) => [`xl/worksheets/sheet${i + 1}.xml`, hoja(h)]),
    ]);
  }
  return { libro, zip, crc32 };
})();

/* ---------- Datos del reporte (los mismos filtros de la pantalla Reportes) ---------- */
function reporteCompleto() {
  const d = repData(), r = d.r;
  const match = it => (!r.emp || it.empId === r.emp) && (!r.serv || it.servId === r.serv);
  const dias = U.diffDays(r.desde, r.hasta) + 1, pa = U.addDays(r.desde, -dias), pb = U.addDays(r.desde, -1);
  const st = stats(r.desde, r.hasta), prev = stats(pa, pb);
  const citas = S.citas.filter(c => c.fecha >= r.desde && c.fecha <= r.hasta && (!r.emp || c.empId === r.emp) && (!r.serv || c.servId === r.serv));
  const est = k => citas.filter(c => c.estado === k).length;
  const gastos = Q.gastosEn(r.desde, r.hasta);
  const filtro = [r.emp ? 'Empleado: ' + (Q.emp(r.emp)?.nombre || '') : '', r.serv ? 'Servicio: ' + (Q.serv(r.serv)?.nombre || '') : ''].filter(Boolean).join(' · ');
  const varTxt = (a, b) => b ? ((a - b) / b * 100).toFixed(0) + ' %' : '—';
  return { d, r, st, prev, citas, est, gastos, filtro, dias, match, pa, pb, varTxt,
    titulo: `Reporte ${U.fyear(r.desde)} al ${U.fyear(r.hasta)}`,
    resumen: [
      ['Ventas registradas', d.vs.length, prev.nVentas],
      ['Servicios realizados', U.sum(d.vs, v => v.items.filter(match).length), prev.servicios],
      ['Ingresos cobrados', { v: d.ingresos, s: 'moneda' }, { v: prev.ingresos, s: 'moneda' }],
      ['Por cobrar (saldos)', { v: st.pendiente, s: 'moneda' }, { v: prev.pendiente, s: 'moneda' }],
      ['Ticket promedio', { v: d.ticket, s: 'moneda' }, { v: prev.ticket, s: 'moneda' }],
      ['Ventas a clientes registrados', st.registradas, prev.registradas],
      ['Ventas a clientes ocasionales', st.ocasionales, prev.ocasionales],
      ['Clientes nuevos', st.nuevos, prev.nuevos],
      ['Citas pendientes', est('Pendiente'), ''], ['Citas confirmadas', est('Confirmada'), ''], ['Citas atendidas', est('Completada'), ''], ['Citas canceladas', est('Cancelada'), ''],
      ['Gastos', { v: d.gastos, s: 'moneda' }, { v: prev.gastos, s: 'moneda' }],
      ['Sueldos estimados', { v: d.sueldos, s: 'moneda' }, { v: prev.sueldos, s: 'moneda' }],
      ['Comisiones', { v: d.comisiones, s: 'moneda' }, { v: prev.comisiones, s: 'moneda' }],
      ['Utilidad estimada', { v: d.utilidad, s: 'moneda' }, { v: prev.utilidad, s: 'moneda' }],
    ],
  };
}
function exportarExcel() {
  const x = reporteCompleto(), { d, r, st, match } = x;
  const num = v => ({ v, s: 'moneda' });
  const ventas = [...d.vs].sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora)).map(v => {
    const its = v.items.filter(match);
    return [v.fecha, v.hora, Q.cli(v.clienteId).nombre, v.clienteId === OCASIONAL ? 'Ocasional' : 'Registrado', its.map(Q.itemName).join(', '), [...new Set(its.map(i => Q.emp(i.empId)?.nombre).filter(Boolean))].join(', '), num(U.sum(its, i => i.precio - i.descuento)), num(Q.pagado(v)), num(Q.saldo(v)), Q.pagos(v).map(p => `${p.metodo} ${U.money(+p.monto || 0)}`).join(' + ') || '—', v.estado || ''];
  });
  const hojas = [
    { nombre: 'Resumen', enc: 3, filas: [[{ v: `${SALON.nombre} · ${x.titulo}`, s: 'titulo' }], [x.filtro || 'Todo el salón'], [], ['Indicador', 'Este periodo', `Periodo anterior (${U.fshort(x.pa)} – ${U.fshort(x.pb)})`], ...x.resumen.map(([a, b, c]) => [a, b, c])], anchos: [34, 18, 34] },
    { nombre: 'Ventas', enc: 0, filas: [['Fecha', 'Hora', 'Cliente', 'Tipo de cliente', 'Servicios', 'Atendió', 'Total', 'Pagado', 'Saldo', 'Métodos de pago', 'Estado'], ...ventas] },
    { nombre: 'Métodos de pago', enc: 0, filas: [['Método', 'Monto'], ...Object.entries(st.porMetodo).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, num(v)])] },
    { nombre: 'Servicios', enc: 0, filas: [['Servicio', 'Cantidad', 'Ingresos'], ...Object.entries(d.serv).sort((a, b) => b[1].n - a[1].n).map(([k, v]) => [Q.serv(k)?.nombre || k, v.n, num(v.monto)])] },
    { nombre: 'Empleados', enc: 0, filas: [['Empleado', 'Servicios', 'Ventas', 'Comisión', 'Días que vino', 'Horas', 'Tardanzas', 'Faltas', 'Pago estimado'], ...planilla(r.desde, r.hasta).filter(p => !r.emp || p.e.id === r.emp).map(p => { const e = d.emp[p.e.id] || { n: 0, monto: 0, com: 0 }; return [p.e.nombre, e.n, num(e.monto), num(e.com), p.vino ?? p.asistio ?? '', p.horas ? +p.horas.toFixed(1) : '', p.tardanzas || 0, p.faltas || 0, num(p.sueldo || 0)]; })] },
    { nombre: 'Clientes', enc: 0, filas: [['Cliente', 'Tipo', 'Visitas', 'Gastado'], ...Object.entries(d.cli).sort((a, b) => b[1].monto - a[1].monto).map(([k, v]) => [Q.cli(k).nombre, k === OCASIONAL ? 'Ocasional' : 'Registrado', v.n, num(v.monto)])] },
    { nombre: 'Citas', enc: 0, filas: [['Fecha', 'Hora', 'Cliente', 'Servicio', 'Profesional', 'Duración (min)', 'Estado', 'Origen'], ...x.citas.sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora)).map(c => [c.fecha, c.hora, Q.cli(c.clienteId).nombre, Q.itemName(c), Q.emp(c.empId)?.nombre || '', c.dur, c.estado, c.origen || ''])] },
    { nombre: 'Gastos', enc: 0, filas: [['Fecha', 'Concepto', 'Categoría', 'Método', 'Monto'], ...x.gastos.sort((a, b) => a.fecha.localeCompare(b.fecha)).map(g => [g.fecha, g.concepto, g.categoria, g.metodo || '', num(+g.monto || 0)])] },
    { nombre: 'Inventario', enc: 0, filas: [['Producto', 'Stock', 'Unidad', 'Mínimo', 'Costo unitario', 'Proveedor', 'Estado'], ...S.productos.map(p => [p.nombre, p.stock, p.unidad, p.minimo, num(p.costo || 0), p.proveedor || '', p.stock < p.minimo ? 'Por reponer' : 'OK'])] },
  ];
  descargarBlob(`reporte-salon-${r.desde}-al-${r.hasta}.xlsx`, XLSX.libro(hojas));
  registrar('Exportó un reporte a Excel', `${U.fshort(r.desde)} – ${U.fshort(r.hasta)}`);
}
function descargarBlob(nombre, blob) {
  const url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
function exportarPDF() {
  const x = reporteCompleto(), { d, r, st } = x;
  const v = c => c && typeof c === 'object' ? (c.s === 'moneda' ? U.money(c.v) : c.v) : c;
  const tabla = (t, heads, rows) => rows.length ? `<section class="pr-sec"><h2>${h(t)}</h2><table><thead><tr>${heads.map((x, i) => `<th class="${i ? 'r' : ''}">${h(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(rw => `<tr>${rw.map((c, i) => `<td class="${i ? 'r' : ''}">${h(String(v(c) ?? ''))}</td>`).join('')}</tr>`).join('')}</tbody></table></section>` : '';
  const kpis = [['Ingresos', U.money(d.ingresos)], ['Ventas', d.vs.length], ['Ticket promedio', U.money(d.ticket)], ['Utilidad estimada', U.money(d.utilidad)]];
  let root = document.getElementById('print-root');
  if (!root) { root = document.createElement('div'); root.id = 'print-root'; document.body.appendChild(root); }
  root.innerHTML = `<header class="pr-head"><div><b class="pr-logo">Mi Salón</b><span>${h(SALON.datos.direccion || '')}${SALON.datos.telefono ? ' · ' + h(U.phone(SALON.datos.telefono)) : ''}</span></div><div class="r"><h1>${h(x.titulo)}</h1><span>${h(x.filtro || 'Todo el salón')} · generado el ${U.fyear(U.today())} ${U.nowHM()}</span></div></header>
    <div class="pr-kpis">${kpis.map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('')}</div>
    ${tabla('Resumen y comparación', ['Indicador', 'Este periodo', 'Periodo anterior', 'Variación'], x.resumen.map(([a, b, c]) => [a, b, c, typeof (b && b.v !== undefined ? b.v : b) === 'number' && c !== '' ? x.varTxt(b && b.v !== undefined ? b.v : b, c && c.v !== undefined ? c.v : c) : '']))}
    ${tabla('Métodos de pago', ['Método', 'Monto'], Object.entries(st.porMetodo).sort((a, b) => b[1] - a[1]).map(([k, m]) => [k, U.money(m)]))}
    ${tabla('Servicios más vendidos', ['Servicio', 'Cantidad', 'Ingresos'], Object.entries(d.serv).sort((a, b) => b[1].n - a[1].n).slice(0, 15).map(([k, s]) => [Q.serv(k)?.nombre || k, s.n, U.money(s.monto)]))}
    ${tabla('Rendimiento por empleado', ['Empleado', 'Servicios', 'Ventas', 'Comisión'], Object.entries(d.emp).sort((a, b) => b[1].monto - a[1].monto).map(([k, e]) => [Q.emp(k)?.nombre || k, e.n, U.money(e.monto), U.money(e.com)]))}
    ${tabla('Gastos por categoría', ['Categoría', 'Monto'], Object.entries(d.porCat).map(([k, m]) => [k, U.money(m)]))}
    ${tabla('Productos por reponer', ['Producto', 'Stock', 'Mínimo', 'Proveedor'], Q.stockBajo().map(p => [p.nombre, p.stock + ' ' + p.unidad, p.minimo, p.proveedor || '—']))}
    <footer class="pr-foot">Mi Salón · ${h(x.titulo)}</footer>`;
  document.body.classList.add('imprimiendo');
  const fin = () => { document.body.classList.remove('imprimiendo'); window.removeEventListener('afterprint', fin); };
  window.addEventListener('afterprint', fin);
  setTimeout(() => window.print(), 60);
  registrar('Exportó un reporte a PDF', `${U.fshort(r.desde)} – ${U.fshort(r.hasta)}`);
}
