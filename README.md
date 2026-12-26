# Interactive Digital Museum & Art Encyclopedia

A bilingual (Kinyarwanda / English) web museum. Visitors explore, zoom into, and learn about
the world's most expensive paintings alongside Rwandan and African heritage art.

- **client/**: React 18 + Vite, React Router, Tailwind CSS 3, lucide-react, react-zoom-pan-pinch
- **server/**: Node 20, Express 4, Mongoose 8, cors, helmet, dotenv, express-rate-limit, zod
- **database**: MongoDB via `MONGODB_URI`
- **curator** (optional): a local Ollama model, proxied by the server

---

## Project structure

```
museum-mvp/
  README.md
  client/
    .env.example
    index.html
    package.json
    postcss.config.js
    tailwind.config.js
    vite.config.js
    public/                     <- add images/ and audio/ here (see below)
      images/artworks/{slug}.jpg, {slug}-thumb.jpg
      audio/{slug}.{en|rw}.mp3
    src/
      main.jsx, App.jsx, index.css
      i18n/dictionary.js        <- every user-facing string (en, rw)
      lib/api.js                <- REST calls + curator stream reader
      lib/format.js             <- compact currency (EN/RW) + audio time
      context/LanguageContext.jsx
      context/CurrencyContext.jsx
      components/Navbar.jsx, Hero.jsx, GalleryGrid.jsx, ArtworkCard.jsx,
                 ArtworkImage.jsx, ZoomCanvas.jsx, HotspotDrawer.jsx,
                 DetailsPanel.jsx, ProvenanceTimeline.jsx, AudioGuide.jsx,
                 AiCuratorChat.jsx
      pages/Home.jsx, ArtworkViewer.jsx
  server/
    .env.example
    config.js
    seed.js
    server.js
    scripts/fetchImages.js    <- downloads the artwork images from Wikimedia Commons
    lib/{errors,asyncHandler}.js
    middleware/{validate,rateLimits}.js
    models/Artwork.js
    routes/{artworks,config,curator}.js
```

---

## Prerequisites

- Node.js 20 or newer (tested on Node 26)
- A running MongoDB server (default `mongodb://127.0.0.1:27017/museum`)
- Optional: [Ollama](https://ollama.com) for the AI museum curator. The app works fully without it.

---

## Install, configure, seed, run

Open two terminals: one for the server and one for the client.

### 1. Server

```bash
cd server
npm install
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
npm run seed                # clears and reinserts the 4 artworks; safe to run again
npm run dev                 # or: npm start
```

The API starts on `http://127.0.0.1:5000`. Check it with `curl http://127.0.0.1:5000/api/health`.

### 2. Client

```bash
cd client
npm install
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
npm run dev -- --host localhost
```

Open `http://localhost:5173`.

Use `localhost` (not `127.0.0.1`) for the client URL: the server allows only the origins in
`CLIENT_ORIGIN` (default `http://localhost:5173`). If you need another address, add it to
`CLIENT_ORIGIN` in `server/.env` as a comma-separated list and restart the server.

Production build of the client: `cd client && npm run build` (output in `client/dist`).

---

## Environment variables

### `server/.env`

| Name | Default | Purpose |
| --- | --- | --- |
| `NODE_ENV` | `development` | `development` or `production` |
| `PORT` | `5000` | API port. Render and Railway set it for you |
| `HOST` | `127.0.0.1` local, `0.0.0.0` production | Interface the API listens on |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/museum` | MongoDB connection. Use the Atlas string in production |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed browser origin(s) for CORS, comma-separated |
| `USD_TO_RWF` | `1450` | USD to FRW rate. **Update from the National Bank of Rwanda published rate.** |
| `USD_TO_RWF_AS_OF` | today | Date of the rate (ISO), returned by `/api/config/rates` |
| `USD_TO_RWF_SOURCE` | `National Bank of Rwanda` | Source name, returned by `/api/config/rates` |
| `CURATOR_ENABLED` | `true` in development, `false` in production | Turns the AI curator on or off. When off, the widget shows the friendly offline message |
| `OLLAMA_BASE_URL` | `http://127.0.0.1:11434` | Local Ollama address (server-side only) |
| `OLLAMA_MODEL` | `deepseek-v4-flash` | Model for the curator. Confirm the name with `ollama ls` |
| `OLLAMA_TIMEOUT_MS` | `120000` | Stop a slow model answer after this many milliseconds |

The exchange rate is read once at server start, so restart the server after you change it.
It is never hardcoded in the client. If `USD_TO_RWF` is missing or invalid, `/api/config/rates`
returns 503 and the client falls back to USD display.

### `client/.env`

| Name | Default | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | `http://127.0.0.1:5000` | Base URL of the museum API. Set it on Vercel |
| `VITE_API_BASE_URL` | (old name) | Still supported when `VITE_API_URL` is not set |

---

## API overview

All errors use `{ "error": { "code": "...", "message": "..." } }`.

| Method | Route | Notes |
| --- | --- | --- |
| GET | `/api/health` | Status, uptime, database state, curator model |
| GET | `/api/artworks` | `q`, `category=all\|world\|rwandan\|top-valued`, `sort`, `page`, `limit`. Returns `{ data, meta }` |
| GET | `/api/artworks/featured` | Featured works (`featured: true`) |
| GET | `/api/artworks/:slug` | One artwork, or 404 `ARTWORK_NOT_FOUND` |
| GET | `/api/config/rates` | `{ usdToRwf, asOf, source }` |
| POST | `/api/curator/chat` | Body `{ messages, language, artworkSlug? }`; streams server-sent events |

Notes:

- `q` searches both languages through a MongoDB text index with a regex fallback for partial words.
- `top-valued` leaves out works with no market price (null `amountUsd`) and sorts by amount descending.
- Rate limits: 300 requests per 15 minutes for `/api`, and a stricter 20 requests per 10 minutes
  for `/api/curator/chat`.

---

## AI Museum Curator (Ollama)

1. Install and start Ollama on the same machine.
2. Check which models you have: `ollama ls`. Pull the model you want if it is missing
   (for example `ollama pull <model>`).
3. Put that exact model name in `OLLAMA_MODEL` in `server/.env`, then restart the server.
4. Ask a question with the floating round button in the bottom-right corner.

How it works: the browser sends the conversation to `POST /api/curator/chat` on the museum
server. The server builds a system prompt from that artwork's database record (title, artist,
date, medium, dimensions, origin, location, valuation, the story in English and Kinyarwanda,
provenance and highlights), or from the four collection works on the home page. It forwards
to `{OLLAMA_BASE_URL}/api/chat` with `stream: true`, and re-emits each token to the browser as
a server-sent event. The browser never calls Ollama directly.

The chat widget (`client/src/components/AiCuratorChat.jsx`) is a dark-gold floating button
in the bottom-right corner. It sits above the audio bar when the audio bar is visible. When
the chat is empty, it shows three starter questions in the active language: three about the
artwork on the page, or three about the collection on the home page. Click a question to
send it. Text keys are `curator.suggest*` in `client/src/i18n/dictionary.js`.

Limits: the history is capped at 10 messages and each message at 500 characters. The curator
is instructed to answer only about art and the museum, to answer in the visitor's current
language, and to say "I'm not sure" / "Ntabwo nzi neza" instead of guessing.

If Ollama is not running or the model is missing, the server sends a friendly offline message
in the active language and the rest of the app keeps working.

`CURATOR_ENABLED` switches the curator on or off. Its default is `false` when `NODE_ENV=production`
and `true` in development. When it is off, `/api/curator/chat` sends the same friendly offline
message and never calls a model. The rest of the museum still works.

### Curator in production (options, not implemented)

The server only talks to `OLLAMA_BASE_URL` with the Ollama chat API. It does not include any
hosted-model client. These options are for later:

- **Hosted model API:** run a small adapter that accepts the Ollama `/api/chat` request and
  forwards it to a hosted model, then set `OLLAMA_BASE_URL` to that adapter. Keep the key on
  the adapter, never in the client.
- **Tunnel to a local Ollama:** expose a local Ollama through a secure tunnel (for example
  Cloudflare Tunnel or ngrok) and set `OLLAMA_BASE_URL` to the tunnel URL. Keep access
  protected, because a public Ollama URL lets anyone use your machine's model.

---

## Adding artwork images

The repository ships without image files; the app shows a dark card with the title until you
add them. You can download them with the fetch script, or save them by hand. Use only
public-domain or openly licensed files from Wikimedia Commons:

| Artwork | Full image | Thumbnail | Source (Wikimedia Commons) | License |
| --- | --- | --- | --- | --- |
| Mona Lisa | `mona-lisa.jpg` | `mona-lisa-thumb.jpg` | https://commons.wikimedia.org/wiki/File:Leonardo_da_Vinci_-_Mona_Lisa_(Louvre,_Paris).jpg | Public domain |
| Salvator Mundi | `salvator-mundi.jpg` | `salvator-mundi-thumb.jpg` | https://commons.wikimedia.org/wiki/File:Salvator_mundi_L%C3%A9onard_de_Vinci.jpg | Public domain |
| The Starry Night | `the-starry-night.jpg` | `the-starry-night-thumb.jpg` | https://commons.wikimedia.org/wiki/File:Vincent_van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg | Public domain |
| Imigongo | `imigongo.jpg` | `imigongo-thumb.jpg` | https://commons.wikimedia.org/wiki/File:Imigongo_traditional_patterns_(1).jpg | CC BY-SA 3.0, by Ji-Elle |

### Download with the fetch script

```bash
cd server
npm run fetch-images
```

`server/scripts/fetchImages.js` asks the Commons API for each file and downloads two JPEGs
into `client/public/images/artworks/`: `{slug}.jpg` (requested width 1920) and
`{slug}-thumb.jpg` (requested width 640). Commons sometimes returns a smaller file when the
original is small. The script reads the real pixel size from the downloaded file and prints
it, with the license and author. The files saved by a normal run are:

| Artwork | Full image | Thumbnail |
| --- | --- | --- |
| Mona Lisa | 1920×2851 | 960×1426 |
| Salvator Mundi | 780×1020 | 780×1020 |
| The Starry Night | 1920×1483 | 960×742 |
| Imigongo | 1920×1156 | 960×578 |

One file is not public domain: the Imigongo photo is CC BY-SA 3.0 by Ji-Elle. Keep the credit
and license in `server/seed.js` (`image.credit`, `image.license`, `image.sourceUrl`); the page
shows the credit and a "Source" link under the image. If a run prints different pixel sizes,
put the printed width and height into `image.width` and `image.height` for that artwork in
`server/seed.js`, then run `npm run seed`.

- By hand: open each Commons file page, check the license statement, and save a JPEG copy at
  the path above.
- `image.width` and `image.height` in `server/seed.js` are the image's natural pixel size.
  Keep them equal to the real file so the fit-to-canvas box and the hotspot percentage
  positions match. If you choose a different crop or resolution, update those two numbers in
  the seed and run `npm run seed`. Hotspot `x`/`y` are percentages of the image width and
  height, so they stay correct at any size as long as the aspect ratio is unchanged.
- A thumbnail can be a smaller copy of the full image; the gallery uses `thumb` and the
  viewer uses the full image, falling back to the thumbnail if needed.

### Calibrating hotspots

In development only, open `/artwork/{slug}?hotspots=debug`. Click any point on the image and
the browser console logs the exact `x/y` percentages, for example
`[hotspots:debug] mona-lisa { x: 24.9, y: 75 }`. Put those values in the hotspot's `x` and
`y` in `server/seed.js`, then run `npm run seed`.

---

## Adding audio guide files

Put MP3 files in `client/public/audio/`, named with the artwork slug and the language:

```
client/public/audio/mona-lisa.en.mp3
client/public/audio/mona-lisa.rw.mp3
client/public/audio/salvator-mundi.en.mp3
client/public/audio/salvator-mundi.rw.mp3
client/public/audio/the-starry-night.en.mp3
client/public/audio/the-starry-night.rw.mp3
client/public/audio/imigongo.en.mp3
client/public/audio/imigongo.rw.mp3
```

The paths match `audio.{en|rw}.url` in `server/seed.js` and the transcripts are already stored
there. `audio.{lang}.durationSec` is optional; the player reads the real duration from the
file.

Fallback when a file is missing (or fails to load): the browser reads the story aloud with the
SpeechSynthesis API (`window.speechSynthesis`), in the active language. It reads the audio
transcript, or the artwork description if the transcript is empty. The bar has play, pause,
resume, stop, a progress bar with time, a seek slider (restarts from the nearest word), and
speed (0.75x, 1x, 1.25x, 1.5x). It asks for an English voice (`en-US`) for English and a
Kinyarwanda voice (`rw-RW`) for Kinyarwanda. If the device has no such voice, the browser uses
its default voice. The progress time is an estimate from the word count, corrected by speech
boundary events. If the browser has no speech synthesis, the bar shows the "Audio coming soon"
notice and the transcript.

With a file present, the bar offers play/pause, −10 s / +10 s, seek bar, current/total time,
speed (0.75x, 1x, 1.25x, 1.5x), volume/mute, and a transcript toggle. It follows the active
language. To replace a file, overwrite it with the same name; the seed does not need to change.

---

## Editing the collection

All four artworks, in English and Kinyarwanda, live in `server/seed.js`. After any edit run:

```bash
cd server && npm run seed
```

The seed script validates the data (bilingual fields, 3–5 hotspots, 5–7 provenance events, no
`amountUsd` of 0) and then clears and reinserts the collection.

Works without a market price (Mona Lisa's historic insurance figure, The Starry Night, and
Imigongo) use the localized label "Priceless / Cultural heritage" / "Ntigira giciro / Umurage
w'umuco" and never render as $0.

---

## Deep zoom tiles

Mona Lisa, The Starry Night and Portrait of Elisabeth Lederer use OpenSeadragon with 512 px
JPEG tiles built by sharp from Wikimedia Commons images:

```bash
cd server
npm run build-tiles
# or one work: node scripts/buildTiles.js --only=mona-lisa
```

To keep the hosting payload small, the tile source is capped at 3840 px wide (the largest
Commons thumbnail; the originals are larger). The script downloads that capped source to the
system temp folder (then deletes it), lets sharp tile it, writes
`client/public/tiles/{slug}.dzi` and `client/public/tiles/{slug}_files/`, and prints the tile
count and size. Current output:

| Work | Tiled size | Tiles | Payload |
| --- | --- | --- | --- |
| Mona Lisa | 3840×5702 | 138 | 7.0 MB |
| The Starry Night | 3840×3041 | 74 | 5.7 MB |
| Portrait of Elisabeth Lederer | 2500×3458 | 61 | 3.6 MB |
| **Total** | | **273** | **16.3 MB** |

`image.deepZoom` in the seed points to the DZI file. Vite copies `client/public/` into
`dist/`, so the tiles ship with the client (about 40 MB in total, down from about 267 MB).
Hotspot pins stay aligned because their coordinates are percentages of the image and the
viewer moves each pin to the matching image pixel on every pan and zoom. Other works keep
the simple pan/zoom viewer.

## SEO

- `client/index.html` holds the default title, description and Open Graph / Twitter tags.
- `client/src/lib/seo.js` (`useDocumentMeta`) sets the per-artwork title, description,
  canonical URL and Open Graph / Twitter tags in `ArtworkViewer`.
- `client/public/robots.txt` allows the site and points to the sitemap.
- `client/public/sitemap.xml` lists the home page, About and all artwork pages.
  Replace `museum.example.com` in both files with the production domain before deploy.

## Deploy

The museum has three parts: the client on Vercel, the API on Render (or Railway), and the
database on MongoDB Atlas. `client/vercel.json` adds SPA rewrites for the client, and
`render.yaml` is a Render Blueprint for the API. `.env` files are ignored by git.

### 1. Database: MongoDB Atlas

1. Create a free cluster in MongoDB Atlas.
2. **Database Access**: add a database user and password.
3. **Network Access**: add `0.0.0.0/0` (Render and Railway use changing IPs), or the outbound
   IPs of your host.
4. **Connect -> Drivers**: copy the connection string and add the database name `museum`:

```
MONGODB_URI=mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/museum?retryWrites=true&w=majority
```

### 2. API: Render (or Railway)

1. Put the project in a Git repository (GitHub or GitLab). Confirm `server/.env` is not
   tracked; the root `.gitignore` and `server/.gitignore` ignore it.
2. Render Dashboard -> **New -> Blueprint** -> choose the repository. Render reads
   `render.yaml` (root `server`, build `npm ci`, start `npm start`, health check `/api/health`).
   Manual setup is the same: **New -> Web Service**, Root Directory `server`, Build Command
   `npm ci`, Start Command `npm start`, Health Check Path `/api/health`.
3. Add the environment variables from the table below in the Render dashboard. The
   Blueprint marks the secret values as `sync: false`, so fill them in after it is created.
4. After the first deploy, open the Render **Shell** and run the seed:

```bash
npm run seed
```

5. Check the health endpoint:

```bash
curl https://YOUR-API.onrender.com/api/health
# {"status":"ok",...,"database":"connected","curatorEnabled":false}
```

**Railway instead of Render:** New Project -> Deploy from GitHub repo -> set the Root
Directory to `server` -> Build `npm ci` -> Start `npm start` -> health check path
`/api/health`. Add the same variables. Railway sets `PORT`; the server listens on `0.0.0.0`
when `NODE_ENV=production`.

### 3. Client: Vercel

1. Vercel Dashboard -> **Add New -> Project** -> import the same repository.
2. Root Directory: `client`. Framework Preset: Vite. Build Command: `npm run build`.
   Output Directory: `dist`. `client/vercel.json` holds these and the SPA rewrite, so
   refreshing `/artwork/mona-lisa` loads the app instead of a 404.
3. Environment Variable (Production, Preview and Development):

```
VITE_API_URL=https://YOUR-API.onrender.com
```

4. Deploy the client.
5. Copy the Vercel production URL (for example `https://muse-museum.vercel.app`) into the
   API's `CLIENT_ORIGIN` and restart or redeploy the API. CORS rejects other origins.
6. Replace `museum.example.com` in `client/public/robots.txt` and
   `client/public/sitemap.xml` with the Vercel production domain, then redeploy the client.

### Production seed command

Run `npm run seed` in `server/` (Render Shell, Railway shell, or locally with the production
`MONGODB_URI`). It is safe to re-run: every artwork is upserted by slug (existing records are
updated in place), artwork slugs that are no longer in the seed list are removed, and the
search indexes are rebuilt. It never drops the collection, so the API stays available.

### Health check

Use `GET /api/health` as the health check for Render or Railway. It returns
`{ "status": "ok", "uptimeSec, "database": "connected"|"disconnected", "curatorModel",
"curatorEnabled" }` and needs no database write.

### Server environment variables for hosting

| Variable | Required | Example | Notes |
| --- | --- | --- | --- |
| `NODE_ENV` | Yes | `production` | Turns on the production defaults (`HOST=0.0.0.0`, curator off) |
| `PORT` | No | `5000` | Render and Railway set it |
| `HOST` | No | `0.0.0.0` | Default is `127.0.0.1` locally and `0.0.0.0` in production |
| `MONGODB_URI` | Yes | `mongodb+srv://.../museum?...` | Atlas connection string |
| `CLIENT_ORIGIN` | Yes | `https://your-app.vercel.app` | CORS allowlist. Comma-separated list for more origins |
| `USD_TO_RWF` | Yes | `1450` | National Bank of Rwanda rate |
| `USD_TO_RWF_AS_OF` | No | `2026-12-01` | Date of the rate |
| `USD_TO_RWF_SOURCE` | No | `National Bank of Rwanda` | Rate source label |
| `CURATOR_ENABLED` | No | `false` | Default is `false` in production, `true` in development |
| `OLLAMA_BASE_URL` | Only with a tunnel | `https://tunnel.example.com` | Server-side only. See the curator section |
| `OLLAMA_MODEL` | Only with a tunnel | `deepseek-v4-flash` | Model name shown in health and used for chat |
| `OLLAMA_TIMEOUT_MS` | No | `120000` | Timeout for one model answer |

### Client environment variables for hosting

| Variable | Required | Example | Notes |
| --- | --- | --- | --- |
| `VITE_API_URL` | Yes | `https://YOUR-API.onrender.com` | API base URL, no trailing slash. Read at build time, so redeploy after a change |

### Production checks

- Helmet runs on every route (`app.use(helmet())`) and sets security headers.
- Rate limits cover all `/api` routes (300 requests / 15 min) and `/api/curator/chat`
  (20 requests / 10 min).
- JSON bodies are limited to 16 KB (`express.json({ limit: '16kb' })`) on every route;
  larger bodies get `413 PAYLOAD_TOO_LARGE`.
- No secret or `.env` file is committed: `.env` and `.env.*` are ignored at the root and in
  `server/` and `client/`; only `.env.example` files are tracked.
- `CURATOR_ENABLED` is off by default in production; the widget shows the friendly offline
  message until you turn it on and configure a model.

## Final self-check (Phase 5)

- **Language switch updates every label and description**: Yes. All text comes from
  `client/src/i18n/dictionary.js` or bilingual database fields. Checked on the home page, the
  artwork viewer, the hotspot drawer, the timeline, the audio bar and the curator panel, with
  no page reload.
- **Currency switch updates every value including null-valuation works**: Yes. Values come
  from `CurrencyContext.formatValuation`; the FRW rate is fetched from `/api/config/rates`.
  Null valuations show the localized "Priceless / Cultural heritage" label in both languages
  and both currencies.
- **Zoom, pan and reset work**: Yes. Mouse wheel, pinch, drag-to-pan with bounds, double-click
  zoom, and +/−/reset buttons; 1x–8x range. Checked with wheel, buttons, double-click,
  simulated drag and reset.
- **Hotspots stay aligned at all zoom levels**: Yes. Pins sit inside the zoomed layer with
  left/top in percentages and counter-scale to a constant size. Measured offsets were 0 px at
  1x and at 2.72x zoom.
- **The drawer opens and closes with the keyboard**: Yes. Pins are focusable buttons with
  aria-labels; clicking or pressing Enter opens the drawer, focus moves to Close, Tab stays
  inside, Escape and the backdrop close it, and focus returns to the pin.
- **The audio fallback works**: Yes. With no MP3 files, the bar uses the browser voice for
  both English and Kinyarwanda, reading the transcript (or the description if there is no
  transcript), with play, pause, resume, stop, progress bar, seek and speed. The
  "Audio coming soon" notice appears only when the browser has no speech synthesis. File mode
  controls were checked with a temporary local test file.
- **The portrait, the story and the audio guide are complete**: Yes. The four artworks have
  hotspots, provenance events and bilingual descriptions and audio transcripts. The images
  are downloaded by `npm run fetch-images` and the seed pixel sizes match the downloaded
  files; their credits and licenses are shown under each image.
- **The AI curator uses the artwork data**: Yes. `POST /api/curator/chat` sends the artwork's
  title, artist, origin, valuation and story (English and Kinyarwanda) to the model as system
  context. The floating dark-gold chat widget shows starter questions in English and
  Kinyarwanda, and the history is capped at 10 messages.
- **The app runs with no Ollama and no image files**: Yes. Without Ollama, the curator shows a
  friendly offline message in the active language and the rest of the app works. Without
  image files, cards and the hero show a dark panel with the artwork title, and the viewer
  keeps hotspots, timeline, details and audio working.
- **No placeholders remain**: Yes. Media files (images, audio) are supplied by the museum as
  described above; every code path and every text key is complete, with no stubs or TODO
  markers.

## Known limits

- The AI curator is off by default in production (`CURATOR_ENABLED`); the hosted-model API
  and tunnel options are documented only, not implemented.
- The exchange rate is a static value in `server/.env` (restart after updating it from the
  National Bank of Rwanda); it is not fetched live.
- The browser SpeechSynthesis voice depends on the voices installed on the device. Many
  devices have no Kinyarwanda voice, so Kinyarwanda may be read with the default voice and
  the wrong accent. The progress bar in voice mode is an estimate.
- Image files are not included in the repository; run `npm run fetch-images` to download
  them. MP3 audio files are not included; the browser voice is the fallback.
