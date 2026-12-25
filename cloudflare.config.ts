import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "flappy-syumai",
    compatibilityDate: "2026-05-15",
    workersDev: false,
    domains: ["flappy.syum.ai"],
  },
});
