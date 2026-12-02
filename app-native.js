/* Mi Salón · puente con la app nativa (Capacitor)
   Solo actúa dentro de la app instalada desde Google Play / App Store. Si el navegador interno no puede
   leer códigos (BarcodeDetector), el escáner del inventario ofrece la cámara nativa (ML Kit) y le pasa
   cada código al mismo flujo con SCAN.feed(). En la web no hace nada. */
'use strict';
(() => {
  const C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  const plugin = () => (C.registerPlugin ? C.registerPlugin('BarcodeScanner') : C.Plugins && C.Plugins.BarcodeScanner);
  const FORMATOS = ['EAN_13', 'EAN_8', 'UPC_A', 'UPC_E', 'CODE_128'];
  let activo = false;

  async function escanear(boton) {
    const bs = plugin(); if (!bs || activo) return;
    activo = true; boton.disabled = true;
    try {
      const p = await bs.requestPermissions();
      if (p && p.camera && p.camera !== 'granted' && p.camera !== 'limited') { toast('Activa el permiso de cámara para escanear.'); return; }
      if (bs.isGoogleBarcodeScannerModuleAvailable) { // Android: el lector de Google se instala la primera vez
        const m = await bs.isGoogleBarcodeScannerModuleAvailable();
        if (m && !m.available) { toast('Preparando el lector de códigos, intenta en unos segundos.'); await bs.installGoogleBarcodeScannerModule(); return; }
      }
      // Un código por apertura; se repite hasta que la persona cierre el lector nativo
      for (;;) {
        const r = await bs.scan({ formats: FORMATOS });
        const code = r && r.barcodes && r.barcodes[0] && r.barcodes[0].rawValue;
        if (!code || !document.querySelector('.scan')) break;
        window.SCAN && SCAN.feed(code);
      }
    } catch (e) { /* la persona cerró el lector o no hay cámara: queda la entrada manual */ }
    finally { activo = false; boton.disabled = false; }
  }

  // Cuando se abre el escáner del inventario y el navegador interno no lee códigos, ofrece la cámara nativa
  new MutationObserver(() => {
    const vista = document.querySelector('.scan .scan-view');
    if (!vista || vista.querySelector('.scan-nativo') || 'BarcodeDetector' in window) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn btn-primary scan-nativo';
    b.textContent = 'Escanear con la cámara';
    b.addEventListener('click', () => escanear(b));
    vista.appendChild(b);
    const m = vista.querySelector('.scan-msg'); if (m) m.textContent = 'Toca «Escanear con la cámara». Puedes leer un producto tras otro.';
  }).observe(document.body, { childList: true });
})();
