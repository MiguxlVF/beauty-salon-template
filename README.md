# Beauty salon template

Website, client portal and back office for hair and beauty salons. One codebase runs the public site, the installable client app and the staff panel, backed by a Cloudflare Worker and a D1 database. It already runs in production for a salon in Peru, and this repository is the base to adapt for other salons.

## What it does

Clients can:

- browse services and prices, read the FAQ and contact the salon on WhatsApp
- create an account, sign in and book up to three services in one visit, for themselves or for several people
- reschedule or cancel, see their booking history and get notifications
- install the site as an app on their phone (PWA)

Booking checks each employee's working days, hours and shifts against existing appointments. Services for different people can run in parallel when another qualified employee is free. When no slot can be confirmed, the client gets a prefilled WhatsApp message instead of an unverified booking. The server repeats every check and rejects double bookings atomically.

The staff panel covers the daily dashboard, an agenda per employee, clients, sales and payments, expenses, cash closing, staff and shifts, promotions and service galleries. Each user signs in with a PIN, and the owner sets what admins and employees may do.

Inventory works with the phone camera. It reads EAN-13, EAN-8, UPC-A, UPC-E and Code 128 barcodes, runs physical counts, compares them with registered stock and waits for an admin to approve any adjustment. Scanning an unknown product looks up its name and image on [Open Beauty Facts](https://world.openbeautyfacts.org/).

`mobile/` wraps the same code with Capacitor to build an Android APK or App Bundle and an iOS project.

## Stack

- Plain JavaScript, HTML and CSS, with no framework and no build step
- Cloudflare Pages and Workers (`_worker.js`) with a D1 (SQLite) database
- Capacitor for the native apps

## Try it locally

Without a server the app runs in demo mode and keeps its data in the browser. Remove the `window.SALON_API` line from `config.js`, then serve the folder:

```powershell
python -m http.server 8080
```

Open http://localhost:8080. The demo panel PIN is `1234`.

## Adapting it to a salon

The template uses the placeholder name "Mi Salón" and a generic logo. The owner can change the salon name, phone, address and social links from the panel settings. For the rest, replace:

- the logo in `img/logo.svg` (keep the head inside x 376-915, y 105-645 of the 1254 canvas: the 3D head on the landing page crops that area) and the app icons in `icons/`
- every "Mi Salón" left in the code (a search finds them in `index.html`, `manifest.webmanifest`, `data.js`, `app.js`, `portal.js` and a few more)
- the color palette in `theme.css` and `landing.css`
- the sample services and prices in `data.js`

After changing any file the app loads, raise the cache version in `sw.js` (`salon-v22`) so installed apps pick up the new files.

## Deploy

1. Build the folder that goes to Cloudflare Pages:

   ```powershell
   node scripts/preparar-publicacion.mjs
   ```

2. Upload `publicar/` to Cloudflare Pages and bind a D1 database as `DB`. The tables are created on first use.
3. Optional: add a secret named `SECRETO` (32 or more random characters). Sessions are then signed with it instead of a key stored in the database.
4. Open the panel and create the owner account right away. Until it exists, anyone who opens the panel can create it.

## Security

- PINs and passwords are hashed with PBKDF2-SHA-256 at 100,000 iterations, the maximum Cloudflare Workers allows.
- Wrong PINs and passwords are limited per account and per IP, and parallel requests cannot get around the limit.
- Every change sent by the panel is checked against the user's role. Protected records such as sales and payments need an owner or admin code to change or delete.
- Changing a password ends the client's other sessions.
- Signing up with a phone number the salon already has creates a pending account that staff must approve, so nobody can take over another client's history.
- Without a session, the sign-in screen gets staff names only, not their roles.

## Tests

Node 22.5 or newer. Each command prints `ALL PASS` or the failing checks.

```powershell
node --no-warnings tests/seguridad.test.mjs _worker.js
node --no-warnings tests/clave.test.mjs _worker.js
node --no-warnings tests/reservar.test.mjs _worker.js
node --no-warnings tests/codigo.test.mjs _worker.js
node tests/slots.test.js
node tests/aplicar.test.js inventario.js app.js
node tests/nube-cols.test.js nube.js
node tests/conteo.test.js "$PWD\inventario.js"
```

The server tests run `_worker.js` against a local SQLite stand-in for D1 (`tests/d1.mjs`).
