# App móvil de Mi Salón (Android e iOS)

La app usa el mismo código que la web y la misma API de Cloudflare. Lo que cambia es la experiencia: al abrirse dentro de la app aparece la presentación de bienvenida, el inicio compacto y la barra inferior, y el escáner de códigos usa la cámara nativa.

Nada de esto está publicado todavía. Esta carpeta deja todo listo para generar los archivos de instalación.

## Requisitos

- Node 22 o superior.
- Android: Android Studio con el SDK de Android y Java 17.
- iOS: una Mac con Xcode y una cuenta de Apple Developer.

## Primera vez

```bash
cd mobile
npm install
npx cap add android
npx cap add ios          # solo en Mac
```

Antes de compilar, revisa el identificador de la app en `capacitor.config.json` (`com.example.salon`). Es permanente en las tiendas: cámbialo ahora si prefieres otro.

Para los íconos y la pantalla de inicio a partir del logo:

```bash
npm install -D @capacitor/assets
mkdir -p assets && cp ../img/logo.svg assets/logo.png
npx capacitor-assets generate --iconBackgroundColor "#1a0b22" --splashBackgroundColor "#1a0b22"
```

## Compilar

La app necesita saber dónde está publicada la web (su API). Pon la dirección https real:

```bash
SALON_API_URL=https://tu-dominio npm run sync
```

En PowerShell:

```powershell
$env:SALON_API_URL="https://tu-dominio"; npm run sync
```

Después:

| Qué | Comando | Resultado |
|---|---|---|
| Abrir en Android Studio | `npm run android` | Proyecto en `android/` |
| APK para instalar a mano | `npm run apk` | `android/app/build/outputs/apk/release/` |
| App Bundle para Google Play | `npm run aab` | `android/app/build/outputs/bundle/release/` |
| Abrir en Xcode | `npm run ios` | Archivar y subir desde Xcode |

Para la versión de Google Play hace falta firmar el AAB con tu propia llave (Android Studio: Build → Generate Signed Bundle). Guarda esa llave en un lugar seguro: sin ella no se pueden publicar actualizaciones.

## Permisos

- **Cámara**: para escanear códigos de barras en el inventario. Android la pide al usarla. En iOS agrega a `ios/App/App/Info.plist`:
  `NSCameraUsageDescription` = "Usamos la cámara para escanear los códigos de barras de los productos."

## Cuando la app esté en las tiendas

Pon los enlaces en `APP_TIENDAS` dentro de `portal.js` (en la raíz del proyecto). La sección de descarga de la web cambiará sola los botones de instalación por los de Google Play y App Store.
