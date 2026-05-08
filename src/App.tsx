import { useRef, useState } from "react";
import UploadZone from "./components/UploadZone";
import PanoramaViewer from "./components/PanoramaViewer";

/**
 * Egy oldalas alkalmazás:
 *
 *  - Állapot A (`panoUrl === null`): nagy, kártyás drag-and-drop zóna
 *    a kép kiválasztásához.
 *  - Állapot B (`panoUrl !== null`): a 360°-os viewer kitölti a teljes
 *    képernyőt; egy fix fejléc tartalmaz egy "Új kép feltöltése" gombot.
 *
 * A kép sosem hagyja el a böngészőt: a `File`-ből `URL.createObjectURL`
 * segítségével készítünk egy ideiglenes blob-URL-t, ezt adjuk át a
 * viewer-nek `src`-ként. Az URL-t `URL.revokeObjectURL`-lel szabadítjuk
 * fel, mielőtt új képet választana a felhasználó vagy resetelné a
 * nézetet.
 */
/** Egy nyilvános, valódi 360°-os equirectangular panoráma — gyors teszthez. */
const DEMO_PANORAMA_URL =
  "https://photo-sphere-viewer-data.netlify.app/assets/sphere.jpg";

export default function App() {
  const [panoUrl, setPanoUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  // A jelenlegi blob-URL refe — a manuális takarításhoz használjuk.
  // Ref és nem effect-cleanup, mert React StrictMode-ban a hatás-cleanup
  // duplán futhat és véletlenül érvénytelenítené a blob-URL-t.
  const currentUrlRef = useRef<string | null>(null);

  const releaseCurrentUrl = () => {
    if (currentUrlRef.current) {
      URL.revokeObjectURL(currentUrlRef.current);
      currentUrlRef.current = null;
    }
  };

  const handleFileSelected = (file: File) => {
    releaseCurrentUrl();
    const url = URL.createObjectURL(file);
    currentUrlRef.current = url;
    setPanoUrl(url);
    setFileName(file.name);
  };

  const handleTryDemo = () => {
    releaseCurrentUrl();
    setPanoUrl(DEMO_PANORAMA_URL);
    setFileName("Mintapanoráma");
  };

  const handleReset = () => {
    releaseCurrentUrl();
    setPanoUrl(null);
    setFileName(null);
  };

  if (!panoUrl) {
    return (
      <UploadView
        onFileSelected={handleFileSelected}
        onTryDemo={handleTryDemo}
      />
    );
  }

  return (
    <ViewerView
      src={panoUrl}
      fileName={fileName}
      onReset={handleReset}
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Részkomponensek — ugyanabban a fájlban tartva, mert mind kicsi    */
/*  és csak az App-hoz kötődik.                                       */
/* ------------------------------------------------------------------ */

function UploadView({
  onFileSelected,
  onTryDemo,
}: {
  onFileSelected: (file: File) => void;
  onTryDemo: () => void;
}) {
  return (
    <div className="relative flex min-h-screen flex-col">
      {/* Háttér gradiens — finom, nem zavaró */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(56,82,235,0.18),_transparent_60%)]"
      />

      <header className="relative z-10 px-6 py-6 sm:px-10">
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-700 shadow-lg shadow-brand-900/40 ring-1 ring-white/10"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5 text-white"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18" />
              <path d="M12 3a14 14 0 0 1 0 18" />
              <path d="M12 3a14 14 0 0 0 0 18" />
            </svg>
          </span>
          <div className="leading-tight">
            <div className="text-sm font-semibold tracking-wide text-slate-100">
              360° Panoráma Viewer
            </div>
            <div className="text-xs text-slate-400">
              Drag-and-drop · DJI Mavic kompatibilis
            </div>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 pb-16 pt-4 sm:px-6">
        <div className="flex w-full flex-col items-center gap-8">
          <div className="flex max-w-2xl flex-col items-center gap-3 text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-950/40 px-3 py-1 text-xs font-medium text-brand-200 backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-400" />
              Equirectangular (2:1) panoráma
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              360°-os panoráma megtekintő
            </h1>
            <p className="max-w-xl text-base text-slate-400">
              Húzz be egy kiterített gömbpanoráma képet (pl. a DJI drónod által
              összefűzött JPEG-et), és azonnal forgasd, nagyítsd a böngésződben.
            </p>
          </div>

          <UploadZone onFileSelected={onFileSelected} />

          <button
            type="button"
            onClick={onTryDemo}
            className="text-xs font-medium text-slate-400 underline-offset-4 transition-colors hover:text-brand-200 hover:underline"
          >
            Nincs kéznél kép? Próbáld ki egy mintapanorámával
          </button>
        </div>
      </main>

      <footer className="relative z-10 px-6 pb-6 text-center text-xs text-slate-500 sm:px-10">
        A képek nem hagyják el a böngésződet — semmi sem töltődik fel
        szerverre.
      </footer>
    </div>
  );
}

function ViewerView({
  src,
  fileName,
  onReset,
}: {
  src: string;
  fileName: string | null;
  onReset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-950">
      <header className="flex items-center justify-between gap-3 border-b border-slate-800/80 bg-slate-950/70 px-4 py-3 backdrop-blur sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-400 to-brand-700 shadow-md shadow-brand-900/40 ring-1 ring-white/10"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4 text-white"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
            </svg>
          </span>
          <div className="min-w-0 leading-tight">
            <div className="text-sm font-semibold text-white">
              360° Panoráma Viewer
            </div>
            {fileName && (
              <div
                className="truncate text-xs text-slate-400"
                title={fileName}
              >
                {fileName}
              </div>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-brand-500/50 hover:text-white sm:text-sm"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <path d="M17 8l-5-5-5 5" />
            <path d="M12 3v12" />
          </svg>
          <span className="hidden sm:inline">Új kép feltöltése</span>
          <span className="sm:hidden">Új kép</span>
        </button>
      </header>

      <main className="relative flex-1">
        <div className="absolute inset-0">
          <PanoramaViewer src={src} />
        </div>
      </main>
    </div>
  );
}
