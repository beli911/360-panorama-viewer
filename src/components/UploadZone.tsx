import { useCallback, useId, useRef, useState } from "react";

interface UploadZoneProps {
  /**
   * A felhasználó által érvényes képpel sikeresen kiválasztott fájl.
   * A szülő komponens dolga, hogy ebből `URL.createObjectURL`-t
   * készítsen, és ne felejtse el később felszabadítani.
   */
  onFileSelected: (file: File) => void;
}

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const ACCEPTED_HUMAN = ".jpg, .jpeg, .png, .webp, .avif";

/**
 * Az MVP egyetlen "kezdő" nézete: egy nagy, kártyás drag-and-drop terület.
 * Klikkelve fájlválasztó ablakot nyit, vagy egy fájlt rá lehet húzni közvetlenül.
 *
 * A fájl _nem hagyja el a böngészőt_: nincs hálózati feltöltés, a szülő
 * `URL.createObjectURL` segítségével lokális blob-URL-en keresztül adja
 * át a 360°-os viewer-nek.
 */
export default function UploadZone({ onFileSelected }: UploadZoneProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateAndDispatch = useCallback(
    (file: File | undefined) => {
      if (!file) return;
      if (!ACCEPTED_TYPES.includes(file.type)) {
        setError(
          `Csak képet lehet feltölteni (${ACCEPTED_HUMAN}). A kapott fájl típusa: ${
            file.type || "ismeretlen"
          }.`,
        );
        return;
      }
      setError(null);
      onFileSelected(file);
    },
    [onFileSelected],
  );

  const handleDragOver = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    validateAndDispatch(file);
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    validateAndDispatch(file);
    // Reseteljük az inputot, hogy ugyanazt a fájlt akár újra ki lehessen
    // választani — a `change` esemény alapból nem tüzel ugyanarra a fájlra.
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <label
        htmlFor={inputId}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={[
          "group relative flex cursor-pointer flex-col items-center justify-center gap-4 rounded-3xl border-2 border-dashed bg-slate-900/60 px-6 py-14 text-center backdrop-blur transition-all sm:py-20",
          isDragging
            ? "border-brand-400 bg-brand-950/30 shadow-2xl shadow-brand-950/60 ring-2 ring-brand-500/40"
            : "border-slate-700 hover:border-brand-500/60 hover:bg-slate-900/80",
        ].join(" ")}
      >
        <input
          id={inputId}
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES.join(",")}
          className="sr-only"
          onChange={handleInputChange}
        />

        <div
          aria-hidden
          className={[
            "flex h-16 w-16 items-center justify-center rounded-2xl ring-1 transition-all",
            isDragging
              ? "bg-brand-500/20 text-brand-200 ring-brand-400/40"
              : "bg-slate-800/80 text-brand-300 ring-white/5 group-hover:bg-slate-800",
          ].join(" ")}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-8 w-8"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18" />
            <path d="M12 3a14 14 0 0 1 0 18" />
            <path d="M12 3a14 14 0 0 0 0 18" />
            <path d="M12 9v6M9 12l3-3 3 3" />
          </svg>
        </div>

        <div className="flex flex-col gap-1.5">
          <h2 className="text-xl font-semibold text-white sm:text-2xl">
            {isDragging
              ? "Engedd el a fájlt a feltöltéshez"
              : "Húzd ide a 360°-os panorámaképet"}
          </h2>
          <p className="text-sm text-slate-400">
            …vagy kattints a kiválasztáshoz. A kép a böngésződben marad,{" "}
            <span className="font-medium text-slate-300">
              nem töltődik fel sehova
            </span>
            .
          </p>
        </div>

        <span className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-950/40 transition-colors group-hover:bg-brand-400">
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
          Kép kiválasztása
        </span>

        <p className="text-xs text-slate-500">
          Támogatott formátumok: {ACCEPTED_HUMAN} · Equirectangular (2:1)
          panoráma JPEG ajánlott
        </p>
      </label>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-950/30 px-4 py-3 text-sm text-red-200"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="mt-0.5 h-5 w-5 shrink-0"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v4M12 16h.01" />
          </svg>
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
