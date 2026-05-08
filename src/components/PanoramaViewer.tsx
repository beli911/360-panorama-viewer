import {
  ReactPhotoSphereViewer,
  type PluginConfig,
} from "react-photo-sphere-viewer";
import { AutorotatePlugin } from "@photo-sphere-viewer/autorotate-plugin";

interface PanoramaViewerProps {
  src: string;
  caption?: string;
  /** Konténer magassága. Alapból teljes magasság (a flex szülő tölti ki). */
  height?: string;
  /** Konténer szélessége. Alapból teljes szélesség. */
  width?: string;
}

/**
 * Az AutorotatePlugin az induláskor `autostartDelay` idő múlva indít
 * forgást, és minden felhasználói interakció (kattintás, drag, zoom,
 * érintés) megállítja. Ugyanennyi idő tétlenség után magától újraindul
 * (`autostartOnIdle: true`).
 *
 * Modul-szintű deklaráció: stabil referencia, így a viewer nem
 * inicializálódik újra minden render-nél.
 */
const PLUGINS: PluginConfig[] = [
  [
    AutorotatePlugin,
    {
      autostartDelay: 3000,
      autorotateSpeed: "0.4rpm",
      autostartOnIdle: true,
    },
  ],
];

const NAVBAR_WITH_CAPTION = ["zoom", "move", "caption", "fullscreen"];
const NAVBAR_PLAIN = ["zoom", "move", "fullscreen"];

/**
 * Equirectangular (kiterített gömbpanoráma) JPEG-et mutat be
 * interaktívan. A `react-photo-sphere-viewer` köré egy alkalmazás-
 * specifikus konfigurációt teszünk:
 *
 *  - automatikus, lassú autorotate, ami felhasználói interakcióra
 *    megáll, majd pár másodperc tétlenség után magától újraindul,
 *  - egér görgővel és érintőképernyős csippentéssel zoom,
 *  - alsó navbar zoom gombokkal és teljes képernyős móddal,
 *  - reszponzív (a szülő `height/width` 100%-át kitölti).
 */
export default function PanoramaViewer({
  src,
  caption,
  height = "100%",
  width = "100%",
}: PanoramaViewerProps) {
  return (
    <ReactPhotoSphereViewer
      src={src}
      height={height}
      width={width}
      caption={caption}
      plugins={PLUGINS}
      navbar={caption ? NAVBAR_WITH_CAPTION : NAVBAR_PLAIN}
      defaultZoomLvl={0}
      mousewheel
      moveInertia
      touchmoveTwoFingers={false}
    />
  );
}
