# Flappy syumai

- [Play Flappy syumai](https://flappy.syum.ai/) in your browser. Guide a flying dumpling through the gaps between pipes.
- [@tanakaworld](https://github.com/tanakaworld) designed the [syumai icon](public/syumai.png).

## How to play

- Tap, click, or press **Space** or **↑** to start and jump.
- Earn one point for each pair of pipes you pass. Avoid the pipes and the top and bottom of the screen.
- After a game, press **R** or select **Play again** to retry. You can also share your score on X.
- Your browser saves your personal best across sessions.

## Languages

- Select **English** or **日本語** in the top-right corner to change languages without interrupting a game. The browser saves your choice in `localStorage` under `flappy-syumai-language`.
- Select **Auto** to clear the saved choice and use your browser’s preferred language. This is the default. If neither English nor Japanese is listed, the game uses English.
- Controls, in-game prompts, and score sharing use the selected language. Social preview cards follow the requesting client’s `Accept-Language` header.

## Development

- Use Node.js 24.22 or later in the 24.x series and npm. See [package.json](package.json) for all supported versions.
- Run `npm ci` to install the project’s pinned version of Vite+ and its dependencies. No global CLI is required.
- Run `npm run dev` (`vp dev`) to start the vinext development server.
- Run `npm run build` (`vp build`) to build the Worker and static assets using the Cloudflare Vite plugin.
- Run `npm start` or `npm run preview` (`vp preview`) to preview the production build locally.

## Checks

- `npm run check` runs Vite+ formatting, lint, and type checks.
- `npm run fmt` formats the project. Use `npm run lint` or `npm run typecheck` for individual checks.
- `npm test` builds the Worker and runs the Vitest suite with `vp test run`. It checks language selection, rendered HTML, social metadata, and assets.
- `npm run deploy:check` runs the checks and tests, then performs a Cloudflare deployment dry run without uploading files.

## Deploy to Cloudflare Workers

- [cloudflare.config.ts](cloudflare.config.ts) maps the `flappy-syumai` Worker to [flappy.syum.ai](https://flappy.syum.ai/). The `workers.dev` subdomain is disabled.
- If you fork this project, change the Worker name and domain to your own before deploying.
- Sign in with `npx cf auth login` using the account that manages the domain.
- Run `npm run deploy:check`, then `npm run deploy` to build and publish the Worker and its static assets. No database or application secrets are required.

## Project structure

- [app/locale.ts](app/locale.ts) selects the language for each request.
- [app/messages.ts](app/messages.ts) contains the English and Japanese text.
- [app/game.tsx](app/game.tsx) handles controls, gameplay, and canvas rendering.
- [worker/index.ts](worker/index.ts) serves the app alongside static files from [public/](public/).

## License

- [MIT License](LICENSE) © 2026 syumai
