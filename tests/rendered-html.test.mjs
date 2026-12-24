import assert from "node:assert/strict";
import { preview } from "vite-plus";
import { beforeAll, test } from "vite-plus/test";

const host = "flappy-syumai.example.workers.dev";
let previewUrl;

beforeAll(async () => {
  const server = await preview({ mode: "production", preview: { host: "127.0.0.1", port: 0 } });
  previewUrl = server.resolvedUrls.local[0];
  return () => server.close();
});

async function render(language) {
  const headers = { accept: "text/html", "x-forwarded-host": host, "x-forwarded-proto": "https" };
  if (language) headers["accept-language"] = language;
  const response = await fetch(previewUrl, { headers });
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  return response.text();
}

for (const [language, expected] of [
  ["ja-JP,ja;q=0.9,en-US;q=0.8", "ja"],
  ["en-GB,en;q=0.9,ja;q=0.8", "en"],
  ["fr, en;q=0.4, JA-jp;q=0.9", "ja"],
  ["en, ja", "en"],
  ["ja, en", "ja"],
  ["ja;q=0", "en"],
  ["de, *;q=0.8", "en"],
  [undefined, "en"],
]) {
  test(`renders ${expected} for Accept-Language ${language ?? "(missing)"}`, async () => {
    const html = await render(language);
    const japanese = expected === "ja";
    const title = japanese ? "シュウマイを飛ばそう" : "Fly, syumai, fly!";
    const image = japanese ? "og.png" : "og-en.png";
    assert.ok(html.includes(`<html lang="${expected}"`));
    assert.ok(html.includes(`<title>Flappy syumai | ${title}</title>`));
    assert.ok(html.includes(`property="og:image" content="https://${host}/${image}"`));
    assert.ok(html.includes(`name="twitter:image" content="https://${host}/${image}"`));
    assert.ok(html.includes(japanese ? "自己ベスト" : "Personal best"));
    assert.ok(html.includes(`role="group" aria-label="${japanese ? "言語" : "Language"}"`));
    assert.match(html, /aria-pressed="true">(Auto|自動)<\/button>/);
    assert.match(html, /lang="ja" aria-pressed="false">日本語<\/button>/);
    assert.match(html, /lang="en" aria-pressed="false">English<\/button>/);
    assert.ok(
      html.includes(
        japanese
          ? "ゲームを開始、またはシュウマイをジャンプさせる"
          : "Start the game or make syumai jump",
      ),
    );
    assert.match(html, /<canvas\b/);
    assert.ok(html.includes('href="https://github.com/syumai/flappy-syumai"'));
    assert.doesNotMatch(html, /tanakaworld|ランキングに登録/);
  });
}

test("includes game and sharing images in the client build", async () => {
  for (const image of ["syumai.png", "favicon.png", "og.png", "og-en.png", "github.svg"]) {
    const response = await fetch(new URL(image, previewUrl));
    assert.equal(response.status, 200, image);
    assert.match(response.headers.get("content-type") ?? "", /^image\//);
    await response.body.cancel();
  }
});
