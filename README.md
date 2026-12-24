# Flappy syumai

[Flappy syumai で遊ぶ](https://flappy.syum.ai/)

シュウマイをジャンプさせて、土管のすき間を抜けるブラウザゲームです。
ゲームで使用している[シュウマイのアイコン](public/syumai.png)は、[@tanakaworld](https://github.com/tanakaworld) さんがデザインしました。

- タップ、クリック、Space キー、↑ キーでスタート・ジャンプします。
- ゲーム終了後は「もう一回遊ぶ」か R キーでリトライできます。
- ベストスコアはブラウザに保存されます。プレイ結果は X でシェアできます。

## 開発

Node.js 24.22 以降の 24 系と npm を推奨します。対応する Node.js のバージョンは [package.json](package.json) の `engines` に記載しています。

```sh
npm ci
npm run dev
```

| コマンド | 内容 |
| --- | --- |
| `npm run build` | vinext と Cloudflare Vite プラグインで Worker と静的ファイルをビルド |
| `npm start` | ビルドした Worker をローカルでプレビュー |
| `npm test` | ビルド後に HTML、シェア用のメタデータ、画像を検証 |
| `npm run lint` | ESLint を実行 |
| `npm run typecheck` | TypeScript の型チェック |

## Cloudflare Workers へのデプロイ

[cloudflare.config.ts](cloudflare.config.ts) で Worker 名を `flappy-syumai`、カスタムドメインを [flappy.syum.ai](https://flappy.syum.ai/) に設定しています。`workers.dev` での公開は無効です。

```sh
npm run deploy:check
```

このコマンドで lint、型チェック、ビルド、テストを実行し、`cf deploy --prebuilt --dry-run` で公開内容を確認します。実際のアップロードは行いません。

初回は `cf` で `syum.ai` ゾーンを管理するアカウントにログインしてください。ゲームで使う画像は静的ファイルとして配信します。データベースやシークレットの設定は不要です。

```sh
npx cf auth login
npm run deploy
```

`npm run deploy` はビルド後に `cf deploy --prebuilt` で公開します。同名の Worker がある場合は更新されます。

## 構成

- [app/page.tsx](app/page.tsx) で入力、ゲームの進行、Canvas への描画を扱います。
- [worker/index.ts](worker/index.ts) がリクエストを受け、[public/](public/) の画像とともにゲームを配信します。

## ライセンス

[MIT License](LICENSE) © 2026 syumai
