/**
 * Renders the product illustrations to static SVG files in public/art.
 * Run with: npm run art
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { ART_KEYS, ArtSvg, HeroSvg } from "../src/lib/art-svg";

const out = path.join(process.cwd(), "public", "art");
mkdirSync(out, { recursive: true });
// Trim coordinate precision: smaller files, visually identical.
const tidy = (svg: string) => svg.replace(/(\d+\.\d)\d+/g, "$1");
for (const key of ART_KEYS) {
  writeFileSync(path.join(out, `${key.replace(":", ".")}.svg`), tidy(renderToStaticMarkup(<ArtSvg art={key} />)));
}
writeFileSync(path.join(out, "hero.svg"), tidy(renderToStaticMarkup(<HeroSvg />)));
console.log(`Generated ${ART_KEYS.length + 1} illustrations in public/art`);
