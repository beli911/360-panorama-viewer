# 360 Panoráma Viewer — MVP

Egyetlen oldalas, kliens oldali alkalmazás equirectangular (kiterített
gömbpanoráma) képek megjelenítésére. A felhasználó behúz vagy
kiválaszt egy JPEG-et, és az **azonnal** megjelenik egy forgatható,
nagyítható 360°-os viewer-ben. **Nincs backend, nincs feltöltés** —
minden a böngészőben történik a HTML5 File API + `URL.createObjectURL`
segítségével.

A drón (pl. DJI Mavic 4 Pro) maga állítja össze a ~43 felvételből az
összefűzött, 2:1 képarányú JPEG-et, ennek a megjelenítése a portál
feladata.

## Vercel deploy és névválasztás

Ajánlott **projekt / subdomain név** (rövid, jól kereshető, következetes):

| Vercel projekt név | Példa URL | Megjegyzés |
| ------------------ | --------- | ---------- |
| `360-panorama` | `360-panorama.vercel.app` | angol, nemzetközi keresőknek jó |
| `360-panorama-viewer` | `360-panorama-viewer.vercel.app` | egyértelmű, mit csinál |
| `panorama-360` | `panorama-360.vercel.app` | alternatíva |

A `package.json` mezője: **`360-panorama-viewer`** (npm konvenció: kisbetű, kötőjel).

Telepítés a repo gyökérből (`panorama-portal` mappa = build root):

```bash
cd panorama-portal
npx vercel        # első körben linkelés + preview
npx vercel --prod # éles
```

Ha a Vercel Dashboardon **Import Project**-tel importálod: **Root Directory** = `panorama-portal` (ha a repo tartalmazza a szülő mappát is).

A repo tartalmaz egy [`vercel.json`](vercel.json) fájlt: `outputDirectory: dist`, Vite build, SPA fallback minden útvonalra `index.html`-re.

### SEO (kereső és megosztás)

Build közben automatikusan generálódik:

- **canonical**, **Open Graph**, **Twitter Card** meta címkék
- **JSON-LD** (`WebApplication`) a Google számára
- **`dist/robots.txt`** és **`dist/sitemap.xml`** (teljes URL csak akkor, ha ismert a domain)

A domain forrása build időben (első találat nyer):

1. `VERCEL_PROJECT_PRODUCTION_URL` — éles domain (saját .com esetén ez lesz a canonical)
2. `VERCEL_URL` — deployment host (pl. `*.vercel.app`)
3. `VITE_SITE_URL` — manuális felülírás (pl. lokális `npm run build` előtt tesztnek)

Éles **saját domain** csatlakoztatása után újra deploy — a canonical és a sitemap erre az URL-re áll.

**Megosztási kép (opcionális, erősen ajánlott):** tölts fel egy **1200×630 px** PNG-t `public/og-image.png` néven, majd a [`vite.config.ts`](vite.config.ts) `seoExtras()` függvényében cseréld az `ogImage` sort `favicon.svg`-ről `/og-image.png`-re (Facebook / LinkedIn így szebben mutatja a link előnézetét).

**Google Search Console:** add meg az éles URL-t, küldd be a `https://…/sitemap.xml`-t.

## Tech stack

- **React 19** + **TypeScript**
- **Vite 8** — fejlesztői szerver és build
- **Tailwind CSS v4** — a `@tailwindcss/vite` plugin-en keresztül
  (csak `@import "tailwindcss"` az `index.css`-ben, nincs külön
  PostCSS / autoprefixer config — ez a 2026-os ajánlott setup)
- **`react-photo-sphere-viewer`** + **`@photo-sphere-viewer/core`**
  — a 360° viewer
- **`@photo-sphere-viewer/autorotate-plugin`** — autorotate +
  idle-restart

## Projekt felépítés

```
panorama-portal/
├── public/                      # statikus fájlok (favicon, ikonok)
├── src/
│   ├── components/
│   │   ├── UploadZone.tsx       # drag-and-drop + click-to-pick
│   │   └── PanoramaViewer.tsx   # a 360° viewer (Photo Sphere wrapper)
│   ├── App.tsx                  # két állapotú root komponens (upload / viewer)
│   ├── main.tsx                 # belépési pont, csak StrictMode + App
│   └── index.css                # Tailwind import + globális stílus
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```

## Hogyan működik

1. **Állapot A — Upload zóna** ([`UploadZone.tsx`](src/components/UploadZone.tsx))
   A felhasználó vagy ráhúz egy fájlt a kártyás drop területre, vagy
   rákattint és a fájlválasztó dialógusban választ képet. A komponens
   ellenőrzi a MIME-típust (`image/jpeg`, `image/png`, `image/webp`,
   `image/avif`); érvénytelen fájl esetén egy figyelmeztetést mutat.
2. **`URL.createObjectURL`** ([`App.tsx`](src/App.tsx))
   A `File`-ből a böngésző saját, ideiglenes blob-URL-t készít (pl.
   `blob:http://localhost:5173/abc-123…`). Ez a kép sosem hagyja el a
   gépet — sem hálózati hívás, sem szervertárolás.
3. **Állapot B — Viewer**
   A blob-URL átkerül a `PanoramaViewer` `src` propjába. A felső
   fejlécen ott a fájlnév és egy „Új kép feltöltése" gomb, ami
   visszaviszi az 1. állapotba és felszabadítja a blob-URL-t
   (`URL.revokeObjectURL`).

## Indítás

```bash
npm install
npm run dev
```

A dev szerver alapból a `http://localhost:5173/` címen érhető el.

További parancsok:

```bash
npm run build    # produkciós build (dist/)
npm run preview  # build-elt verzió helyi kiszolgálása
npm run lint     # ESLint
```

## A 360° viewer beállításai (`PanoramaViewer.tsx`)

- **Autorotate** — `AutorotatePlugin`, ~0.4 rpm sebességgel
- **`autostartOnIdle: true`** — felhasználói interakcióra megáll, 3 mp
  tétlenség után magától újraindul
- **Egér görgős zoom** + érintőképernyős csippentés (egy ujjas drag
  forgat, két ujjas pinch zoomol)
- **Alsó navbar**: zoom in/out, mozgatás, teljes képernyő
- **Reszponzív** — a szülő flex konténer 100%-át tölti ki minden
  képernyőméreten

A részletes `react-photo-sphere-viewer` opciók itt érhetők el:
[https://photo-sphere-viewer.js.org/guide/config.html](https://photo-sphere-viewer.js.org/guide/config.html)

## Fontos tudnivaló a fájlméretről

A drónos összefűzött panoráma képek tipikusan 15–30 MB-osak. Mivel
itt minden a böngészőben fut, ekkora kép simán megnyitható — csak
mobilon számíts pár másodperces betöltésre, mert a Three.js a teljes
JPEG-et betölti GPU textúrába.

## Hova tovább (lehetséges következő lépések)

- **Code-splitting** — a Three.js / Photo Sphere Viewer ~820 KB-os
  bundle dinamikus importtal lazy-load-olható, hogy az upload zóna
  azonnal betöltődjön.
- **Markerek és virtuális túra** — a `MarkersPlugin` /
  `VirtualTourPlugin` segítségével több panorámát össze lehet kötni,
  hotspotokon át lehet ugrani közöttük.
- **EXIF olvasás** — kiszedhető a kép készítési ideje, GPS koordinátája
  és megjeleníthető a fejlécben.
- **Több kép kezelése** — ha visszahozzuk a multi-projekt portál
  szemléletet, csak akkor kell.
