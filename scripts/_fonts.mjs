import { mkdirSync, writeFileSync } from "node:fs";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36";
const cssUrl = "https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&family=Spline+Sans+Mono:wght@400..500&display=swap";
const css = await (await fetch(cssUrl, { headers: { "User-Agent": UA } })).text();
mkdirSync("assets/fonts", { recursive: true });
const blocks = css.split("@font-face").slice(1);
let n = 0;
for (const b of blocks) {
  const fam = (b.match(/font-family: '([^']+)'/) || [])[1];
  const wt = (b.match(/font-weight: ([^;]+);/) || [])[1];
  const url = (b.match(/url\((https:[^)]+\.woff2)\)/) || [])[1];
  const range = (b.match(/unicode-range: ([^;]+);/) || [])[1] || "";
  if (!fam || !url || !wt.includes(" ") || !range.includes("U+0000-00FF")) continue;
  const slug = fam.toLowerCase().replace(/\s+/g, "-") + "-var";
  const buf = Buffer.from(await (await fetch(url)).arrayBuffer());
  writeFileSync(`assets/fonts/${slug}.woff2`, buf);
  console.log(slug, wt, buf.length);
  n++;
}
console.log("files", n);
