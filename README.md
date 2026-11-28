# MargDrishti: Smart Roads. Safer Delhi.

AI-assisted pothole reporting, inspection and repair tracking for Delhi. Runs **locally, .

| Layer | Tech |
|---|---|
| Frontend (port 3000) | Next.js 14 (App Router) · React 18 · TypeScript · Tailwind CSS · Leaflet · Recharts |
| Backend (port 5000) | Node.js · Express.js · Mongoose · JWT + express-session (stored in MongoDB) |
| Database (port 27017) | MongoDB |
| AI service (port 8000) | Python · FastAPI · Ultralytics YOLO (`ai-service/models/best.pt`) · OpenCV |

> MargDrishti is an independent project platform, not an official Government of Delhi service.

## Honest status
- **`best.pt` is verified to load and run** (real inference on a pothole photo and 150 labelled images). **Accuracy is weak** (precision ≈ 0.50, recall ≈ 0.32). Details: [`docs/MODEL_VERIFICATION.md`](docs/MODEL_VERIFICATION.md).
- Backend: 12 automated tests pass (severity rules, ticket IDs, file sniffing, login + math challenge + session binding). Frontend: type-check and production build pass.
- **Not tested in this environment:** the backend against a live MongoDB, and the browser GPS tracking (needs a real browser + location permission). Expect small fixes on your first run, and see Troubleshooting.
- Wards are selected manually (the PDF has no coordinates). Put a ward GeoJSON at `data/delhi-wards.geojson` to enable automatic detection (see "Ward boundaries").
- Next.js usage breakdown: [`docs/NEXTJS_USAGE.md`](docs/NEXTJS_USAGE.md).

---
# Install and run locally (step by step)

## 0. Prerequisites
| Tool | Version | Check |
|---|---|---|
| Node.js | 20 or newer | `node -v` |
| Python | 3.10, 3.11 or 3.12 | `python --version` (Windows: `py --version`) |
| MongoDB Community | 6 or 7 (or a free MongoDB Atlas cluster) | `mongosh --eval "db.runCommand({ping:1})"` |
| ffmpeg (optional) | any | `ffmpeg -version`. Makes processed videos browser-playable and reads GPS tags from videos |
| Git (optional) | | |

Unzip the project; all commands below start from the project root (`margdrishti/`). You need **four terminals** (MongoDB usually runs as a background service).

## 1. MongoDB
- **Windows:** install "MongoDB Community Server" from mongodb.com/try/download/community, choose *Install as a Service*. It starts automatically.
- **macOS:** `brew tap mongodb/brew && brew install mongodb-community@7.0 && brew services start mongodb-community@7.0`
- **Ubuntu/Debian:** follow the official guide at mongodb.com/docs/manual/administration/install-on-linux, then `sudo systemctl enable --now mongod`
- **No local install?** Create a free cluster on MongoDB Atlas, add your IP to Network Access, create a database user, and copy the connection string into `MONGODB_URI` in step 3.

Check it: `mongosh --eval "db.runCommand({ping:1})"` should print `ok: 1`.

## 2. AI service (terminal A)
```bash
cd ai-service
python -m venv .venv                       # Windows: py -3.11 -m venv .venv
source .venv/bin/activate                  # Windows: .venv\Scripts\activate
pip install --upgrade pip
pip install -r requirements.txt            # downloads PyTorch (CPU build) + Ultralytics 8.3.237, ~1 GB, takes a few minutes
python tests/verify_model.py               # MUST print: RESULT: VERIFIED (model loads and detects)
uvicorn app:app --host 127.0.0.1 --port 8000
```
Open http://localhost:8000/health. It must show `"model_loaded": true`. `ai-service/models/best.pt` is already in place.
Optional tuning (environment variables before `uvicorn`): `CONF_THRESHOLD` (default 0.25), `VIDEO_SAMPLE_INTERVAL_S` (0.25), `VIDEO_MAX_SECONDS` (120), `VIDEO_MIN_HITS` (2).

## 3. Backend (terminal B)
```bash
cd backend
cp .env.example .env                       # Windows: copy .env.example .env
```
Edit `backend/.env`:

| Variable | Meaning |
|---|---|
| `MONGODB_URI` | Local development: `mongodb://127.0.0.1:27017/margdrishti`. For deployment, set your hosted MongoDB/Atlas URI in the backend host's environment. |
| `JWT_SECRET`, `SESSION_SECRET` | two different long random strings (`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`) |
| `APP_URL` / `CORS_ORIGINS` | `http://localhost:3000` (use **localhost**, not 127.0.0.1, everywhere) |
| `API_PUBLIC_URL` | `http://localhost:5000` |
| `AI_SERVICE_URL` | `http://localhost:8000` |
| `SMTP_HOST/PORT/USER/PASSWORD/FROM` | for OTP + confirmation emails. **Leave empty in development: the OTP is printed in this terminal instead.** Gmail: `smtp.gmail.com`, port `587`, an *app password* |
| `STORAGE_DRIVER` | `local` (files in `backend/uploads`) or `cloudinary` (+ 3 Cloudinary keys) |
| `COOKIE_SAMESITE` | `lax` locally; `none` only when frontend and API are on different domains over HTTPS |

Then:
```bash
npm install
npm run seed        # creates demo users; loads wards when the reference CSV is present
npm run dev         # API on http://localhost:5000  (check /api/health -> {"ok":true,"db":true})
npm test            # optional: 12 tests
```
`npm run seed` uses the same `MONGODB_URI` as the API and creates demo accounts (not your real staff list). For production, set the backend host's `MONGODB_URI` to your Atlas connection string and run the seed command once with that same URI. Never use `127.0.0.1` for a hosted database: it points to the backend host itself. Create additional staff through the admin `POST /api/admin/users` endpoint.

Demo logins (change them!): `admin@margdrishti.local` / `Admin@12345` · `inspector@margdrishti.local` and `ward@margdrishti.local` / `Staff@12345`. `SEED_ADMIN_PASSWORD` and `SEED_STAFF_PASSWORD` in `backend/.env` override these defaults. The demo ward officer covers the Rohini-zone wards when ward data is available.

## 4. Frontend (terminal C)
```bash
cd frontend
cp .env.example .env.local                 # Windows: copy .env.example .env.local   (API URL = http://localhost:5000)
npm install
npm run dev                                # http://localhost:3000
```
Production-style run instead: `npm run build && npm start`.

## 5. Try it
1. http://localhost:3000/report: upload a pothole photo → AI result → pick location/ward → enter email → code appears in terminal B (if SMTP is empty) → submit → ticket `MD-2026-XXXXXX`.
2. http://localhost:3000/login as admin: the page asks a **random maths question** (addition, subtraction, multiplication or division); answer it, then sign in. Assign the complaint to the demo inspector.
3. Inspector: Accept → Start → submit inspection (it auto-forwards to the ward officer of that ward; the demo officer covers Rohini wards, so pick a Rohini ward when reporting, or assign wards to the officer under *Staff & roles*).
4. Ward officer: open a complaint → **Start live tracking** (see below) → schedule repair → start → upload an after photo → resolve.
5. Track the ticket at `/track`.

## Security model (login)
- `GET /api/auth/challenge` creates a random question; **the answer is stored only in the server-side session**, never sent to the browser. It is single-use and expires in 5 minutes.
- `POST /api/auth/login` checks the maths answer first, then email/password (bcrypt). On success the session id is regenerated (anti-fixation) and a JWT is issued **bound to that session**. Protected routes require *both* the JWT header and the httpOnly session cookie; logout destroys the session, which immediately invalidates the token. Sessions are stored in MongoDB (`connect-mongo`).
- A maths question stops casual scripted guessing but is not a strong bot defence; login is also rate-limited (10 attempts / 15 min / IP).

## Ward officer live location
In a complaint panel (ward dashboard) press **Start live tracking**. Nothing runs until you press it and accept the browser's permission prompt. While active a red **LIVE LOCATION ON** bar with a **Stop tracking** button is shown; the map shows your position + accuracy circle, the complaint pin, a road route (public OSRM demo server, throttled) or a straight line, distance, and buttons for Google Maps / OpenStreetMap turn-by-turn directions. Your position stays in the browser tab; it is not sent to the MargDrishti server. Tracking also stops when you close the panel. Browsers allow location only on `localhost` or HTTPS.

## Ward boundaries (optional)
Put a real ward GeoJSON at `data/delhi-wards.geojson` and set `WARD_GEOJSON_NO_PROP` in `backend/.env` to the property that holds the ward number (e.g. `Ward_No`). Restart the backend. Wards are then detected by point-in-polygon and the boundary layer is available at `GET /api/ward-boundaries`.

## Troubleshooting
| Problem | Fix |
|---|---|
| `MongoDB connection failed` / `ECONNREFUSED 27017` | MongoDB isn't running. Windows: start the *MongoDB* service; macOS: `brew services start mongodb-community@7.0`; Linux: `sudo systemctl start mongod`. For Atlas: allow your IP, check the password (URL-encode special characters). |
| `npm run seed` can't find the CSV | run it from `backend/`; the file is `data/delhi-wards-reference.csv` at the project root. |
| AI `/health` says `model_loaded: false` | read the `error` field. `No module named ultralytics/torch` → activate the venv and rerun `pip install -r requirements.txt`. A checkpoint error → keep `ultralytics==8.3.237`. |
| `pip install` fails on torch | use Python 3.10–3.12 (not 3.13). Slow/failed CPU wheel: `pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu` first, then the rest. |
| Frontend `next dev` / `next build` fails with `EINVAL` in `recursiveDelete` or `readlink` on Windows | Run `npm run dev` or `npm run build` from `frontend/`; these scripts clear the generated `.next` cache safely before starting Next.js. Avoid invoking `next` directly. |
| Report page: "AI analysis is unavailable" | AI service not running or `AI_SERVICE_URL` wrong. You can still submit; an inspector verifies. |
| Video upload is slow | CPU inference; lower `VIDEO_MAX_SECONDS` or raise `VIDEO_SAMPLE_INTERVAL_S`. Processed video won't play in browser → install ffmpeg. |
| `Cannot reach the server` in the browser | backend not running, or wrong `NEXT_PUBLIC_API_URL`. Restart `npm run dev` after editing `.env.local`. |
| CORS error | `CORS_ORIGINS` must exactly match the page origin (`http://localhost:3000`, or `http://localhost:3001` if that port is used). |
| Login loops / "Session expired" | open the site as `http://localhost:3000` (not `127.0.0.1`); cookies are blocked cross-site. Clear cookies for localhost; ensure MongoDB is running (sessions live there). |
| "Incorrect or expired answer" every time | the question expires after 5 minutes. Press *New question*. Check the browser isn't blocking cookies. |
| No OTP email | with empty SMTP the code is in the backend terminal. With SMTP: check spam, use an app password, port 587. |
| Map tiles blank | internet is needed for OpenStreetMap tiles. |
| Address not filled after pin drop | reverse geocoding uses Nominatim; check backend connectivity and try again. The address fields can still be edited manually. Automatic MCD ward lookup requires `data/delhi-wards.geojson` and seeded ward records. A complaint can be submitted without a ward and will be marked unassigned for staff verification. |
| Location tracking says denied/unavailable | allow location for `localhost` in the browser's site settings; desktops without GPS give Wi-Fi-based (less accurate) positions; HTTP origins other than localhost are blocked by browsers. |
| Port already in use | change `PORT` (backend), `uvicorn --port`, or `npm run dev -- -p 3001` (then update `CORS_ORIGINS`/`APP_URL`). |
| `413` on upload | file over the limit (images 15 MB, videos 80 MB; `MAX_*_MB`). |

## Deployment (no Docker)
MongoDB Atlas for the database · backend on any Node host (set `NODE_ENV=production`, `MONGODB_URI` to the Atlas URI, strong secrets, `STORAGE_DRIVER=cloudinary`, SMTP, `CORS_ORIGINS`, and for a different frontend domain `COOKIE_SAMESITE=none` over HTTPS) · AI service on a Python host with ≥2 GB RAM (`uvicorn app:app --host 0.0.0.0 --port 8000`) · frontend on Vercel/Node (`NEXT_PUBLIC_API_URL`). A failed Atlas connection must be fixed at its source; the local URI is only for local development and is not a production fallback. Before going live: change seeded passwords and set a real contact email in `backend/src/utils/geo.js` (Nominatim policy) and `frontend/app/about`.

## Known limitations
Model recall is low; severity is a 2-D-area estimate (no depth); video counts are heuristic; road authority is the ward default unless corrected; no repair-team/authority CRUD screens (team name is free text); frontend uses plain React state rather than Shadcn/RHF/TanStack Query.

## Project layout
`frontend/` Next.js app · `backend/src/{routes,models,middleware,utils,scripts,tests}` · `ai-service/{app.py,routes,services,models/best.pt,tests}` · `data/` ward table · `docs/` verification + Next.js reports.
