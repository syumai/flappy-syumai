import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "flappy-syumai",
    entrypoint: "./worker/index.ts",
    compatibilityDate: "2026-05-15",
    compatibilityFlags: ["nodejs_compat"],
    workersDev: false,
    domains: ["flappy.syum.ai"],
    env: {
      ASSETS: bindings.assets(),
    },
  },
});
