import assert from "node:assert/strict";
import { access } from "node:fs/promises";
import test from "node:test";
import worker from "../.cloudflare/output/v1/workers/default/bundle/index.js";

test("renders the game and share metadata for the deployed host", async () => {
  const host = "flappy-syumai.example.workers.dev";
  const response = await worker.fetch(
    new Request(`https://${host}/`, { headers: { host, accept: "text/html" } }),
    {},
    { waitUntil() {}, passThroughOnException() {} },
  );
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>Flappy syumai /);
  assert.doesNotMatch(html, /ランキングに登録/);
  assert.match(html, /<canvas\b/);
  assert.match(html, /ゲームを開始、またはシュウマイをジャンプさせる/);
  assert.ok(html.includes('href="https://github.com/syumai/flappy-syumai"'));
  assert.doesNotMatch(html, /tanakaworld/);
  assert.ok(html.includes(`property="og:image" content="https://${host}/og.png"`));
});

test("includes game and sharing images in the client build", async () => {
  for (const image of ["syumai.png", "favicon.png", "og.png", "github.svg"]) {
    await access(new URL(`../.cloudflare/output/v1/workers/default/assets/${image}`, import.meta.url));
  }
});
