import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { test } from "vite-plus/test";
import { selectLocale } from "../app/locale";

for (const [languages, expected] of [
  [["ja-JP", "en-US"], "ja"],
  [["en-GB", "ja"], "en"],
  [["fr", "JA-jp"], "ja"],
  [["de"], "en"],
  [[], "en"],
]) {
  test(`selects a language for ${JSON.stringify(languages)}`, () => {
    assert.equal(selectLocale(languages), expected);
  });
}

test("builds a static page with a Japanese social preview and game assets", () => {
  const html = readFileSync("dist/index.html", "utf8");
  assert.ok(html.includes('<div id="root">'));
  assert.ok(html.includes("<title>Flappy syumai | Fly, syumai, fly!</title>"));
  assert.ok(html.includes('property="og:locale" content="ja_JP"'));
  assert.match(html, /property="og:title"\s+content="Flappy syumai \| シュウマイを飛ばそう"/);
  assert.match(html, /property="og:description"\s+content="シュウマイを飛ばして/);
  assert.match(html, /property="og:image"\s+content="https:\/\/flappy\.syum\.ai\/og\.png"/);
  assert.ok(html.includes('name="twitter:card" content="summary_large_image"'));
  const script = html.match(/src="\/(assets\/[^"]+\.js)"/);
  assert.ok(script);
  for (const file of [script[1], "syumai.png", "favicon.png", "og.png", "github.svg"]) {
    assert.ok(statSync(`dist/${file}`).size > 0, file);
  }
});
