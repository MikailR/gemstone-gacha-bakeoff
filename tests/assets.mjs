import fs from "node:fs";
import assert from "node:assert/strict";
const root = "https://example.invalid/previews/astra-1/";
const html = fs.readFileSync("dist/index.html", "utf8");
function check(path, base = root) {
  assert.ok(path.startsWith("./"), path);
  const url = new URL(path, base).href;
  assert.ok(url.startsWith(root));
  const f = "dist/" + url.slice(root.length);
  assert.ok(fs.statSync(f).size > 0);
  if (f.endsWith(".css"))
    for (const [, src] of fs
      .readFileSync(f, "utf8")
      .matchAll(/url\(([^)]+)\)/g))
      check(src, url);
  console.log(url);
}
for (const [, src] of html.matchAll(/(?:src|href)="([^"]+)"/g)) check(src);
for (const name of [
  "slate.webp",
  "case.webp",
  "gem0.png",
  "gem1.png",
  "gem2.png",
  "gem3.png",
])
  check("./assets/" + name);
