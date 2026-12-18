# Aldosari Legal — مكتب هلا الدوسري للمحاماة

A complete site for a Saudi law office: dark green and cream, Arabic RTL, built
from the reference layout — slim utility bar, logo lockup, nav with a
consultation button, full-bleed hero, management message block with an ornate
scales-of-justice composition, "who we are" with three vision / mission / values
cards, six practice areas with fees, the team, insights, client quotes, and a
contact section with three offices and a working request form.

**Live demo:** https://omarabdelaziz2.github.io/aldosari-legal/
(after Pages builds)

## What is real here

- Every piece of content the page shows — settings, stats, navigation, hero copy,
  management message, values, practice areas with fees and matter counts, team,
  branches with addresses and phone numbers, insights, client quotes with
  ratings — is served by a data layer (`assets/js/api.js`) that reads either the
  live API or the seeded module (`assets/js/data.js`). No template hard-codes a
  price, a name, a branch or a rating.
- The main action (request a consultation) writes a record with a reference
  number, and it appears in the admin board at `admin.html`, where its status can
  be changed. The demo customer sees their own requests at `account.html`.
- `server/` holds the real backend: Express + Mongoose models, a seed script and
  the full REST API the frontend already calls. See `server/README.md`.

## The live demo runs on seeded data

The deployed GitHub Pages build has no server behind it. `window.API_BASE` in
`assets/js/api.js` is empty, so the data layer serves the seeded module and keeps
requests in the browser's `localStorage`. The demo is complete and interactive,
but a request submitted on the live link is stored in that visitor's browser, not
in MongoDB.

To run against the API instead, set one constant:

```js
window.API_BASE = "https://your-service.example";   // assets/js/api.js
```

Every call then goes to `${API_BASE}/api/aldosari-legal/...`. If the API is
unreachable the layer falls back to the seeded module, so the site keeps working.

## Demo logins

| Role | Email | Password | Page |
| --- | --- | --- | --- |
| Admin | `admin@aldosari-legal.sa` | `Admin@2026` | `admin.html` |
| Client | `client@aldosari-legal.sa` | `Client@2026` | `account.html` |

In the static build the check is client-side (the password sits in the seeded
data, which is fine for a demo and not a security boundary). The server build
keeps bcrypt hashes and issues a signed JWT.

## Run it locally

Static build:

```bash
python3 -m http.server 8080     # then open http://127.0.0.1:8080/
```

API:

```bash
cd server
npm install
MONGODB_URI="mongodb://127.0.0.1:27017" DB_NAME=aldosari node seed.js
MONGODB_URI="mongodb://127.0.0.1:27017" DB_NAME=aldosari node server.js
```

## Layout

```
index.html            the site
admin.html            admin board (login, requests, status, content list)
account.html          client portal (the demo customer's requests)
assets/css/site.css   one stylesheet, RTL, responsive
assets/js/data.js     seeded content (single source of truth, also used by the seed script)
assets/js/api.js      data layer + window.API_BASE switch + local persistence
assets/js/app.js      renders the public site
assets/js/admin.js    admin board
assets/js/account.js  client portal
assets/img/           photography (Unsplash)
server/               Express + Mongoose API, models, seed
```

## Photography

All photographs are from Unsplash (free to use under the Unsplash License) and
are stored in `assets/img/` so the page does not depend on a hotlink.

## Notes

- Fonts: Noto Naskh Arabic (headings), IBM Plex Sans Arabic (body), Cormorant
  Garamond (the Latin wordmark), loaded from Google Fonts.
- The brand name, wordmark and mark are original to this build; the reference's
  logo and name are not reproduced.
- Asset paths are relative, so the site works from a project subpath such as
  `/aldosari-legal/`.
