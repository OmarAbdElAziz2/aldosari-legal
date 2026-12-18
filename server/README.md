# Server (Express + Mongoose)

The live site is a static build on GitHub Pages. This folder is the real backend
for the same content and the same requests, and the frontend already speaks to
it: set `window.API_BASE` in `assets/js/api.js` and every call switches from the
seeded module to this API. If the API is down or the constant is empty, the site
falls back to the seeded module, so the demo never breaks.

## Mount point

The router is exported from `routes.js` and mounted in `server.js` at:

```
/api/aldosari-legal
```

`server.js` exports `{ app, connect, disconnect }` and only calls `listen` when
it is run directly (`node server.js`). A parent service can mount it:

```js
const { app } = require("./server");
parentApp.use(app);
```

## Routes

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/api/aldosari-legal/health` | – | service + db status |
| GET | `/api/aldosari-legal/site` | – | settings, stats, navigation, hero, message, about, values |
| GET | `/api/aldosari-legal/practice-areas` | – | six practice areas with fees |
| GET | `/api/aldosari-legal/team` | – | lawyers |
| GET | `/api/aldosari-legal/branches` | – | Riyadh, Jeddah, Dammam |
| GET | `/api/aldosari-legal/insights` | – | articles |
| GET | `/api/aldosari-legal/testimonials` | – | client quotes with ratings |
| POST | `/api/aldosari-legal/auth/login` | – | `{ email, password }` → `{ token, user }` |
| GET | `/api/aldosari-legal/auth/me` | bearer | current user |
| POST | `/api/aldosari-legal/consultations` | – | the site's main action: a consultation request |
| GET | `/api/aldosari-legal/consultations` | bearer | the signed-in client's own requests |
| GET | `/api/aldosari-legal/admin/consultations` | admin | every request |
| PATCH | `/api/aldosari-legal/admin/consultations/:id` | admin | `{ status }` → `جديد` / `قيد المراجعة` / `مغلق` |

`:id` is the reference shown on the site, e.g. `REQ-2026-0114`.

## Environment

```
MONGODB_URI=mongodb://127.0.0.1:27017
DB_NAME=aldosari
JWT_SECRET=change-me
PORT=4000
```

## Run locally

```bash
cd server
npm install
MONGODB_URI="mongodb://127.0.0.1:27017" DB_NAME=aldosari node seed.js
MONGODB_URI="mongodb://127.0.0.1:27017" DB_NAME=aldosari node server.js
```

Seeded accounts (bcrypt-hashed in Mongo): `admin@aldosari-legal.sa` / `Admin@2026`
and `client@aldosari-legal.sa` / `Client@2026`.
