// Prépare les vidéos du dossier "vidéo" pour le site.
// Utilisation (depuis le dossier du site) : node outils/videos.mjs
// - compresse chaque vidéo pour le web (sans le son) dans "videos/"
// - crée une image d'aperçu pour chacune
// - écrit la liste dans videos/liste.js, lue par la page Vidéos et l'accueil
// Les fichiers d'origine du dossier "vidéo" ne sont pas mis en ligne.

import { readdirSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, parse } from "node:path";

const SOURCE = "vidéo";
const SORTIE = "videos";
mkdirSync(SORTIE, { recursive: true });

const fichiers = readdirSync(SOURCE)
  .filter((f) => /\.(mp4|mov|m4v)$/i.test(f))
  .sort();

const liste = [];
fichiers.forEach((f, i) => {
  const nom = "video-" + parse(f).name.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 12);
  const mp4 = join(SORTIE, nom + ".mp4");
  const jpg = join(SORTIE, nom + ".jpg");

  if (!existsSync(mp4)) {
    console.log("Compression de " + f + "...");
    execFileSync("ffmpeg", ["-v", "error", "-y", "-i", join(SOURCE, f), "-an",
      "-vf", "scale=540:-2", "-c:v", "libx264", "-crf", "27", "-preset", "slow",
      "-pix_fmt", "yuv420p", "-movflags", "+faststart", mp4]);
    execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", "1", "-i", mp4,
      "-frames:v", "1", "-q:v", "4", jpg]);
  }
  liste.push({ src: SORTIE + "/" + nom + ".mp4", poster: SORTIE + "/" + nom + ".jpg" });
});

writeFileSync(join(SORTIE, "liste.js"),
  "// Généré par outils/videos.mjs, ne pas modifier à la main\nconst VIDEOS = " +
  JSON.stringify(liste, null, 2) + ";\n");

console.log(liste.length + " vidéo(s) prête(s) pour le site.");
