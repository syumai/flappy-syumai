import { cloudflare } from "@cloudflare/vite-plugin";
import vinext from "vinext";
import { defineConfig } from "vite-plus";

export default defineConfig(({ mode }) => ({
  lint: {
    options: { typeAware: true, typeCheck: true },
    plugins: ["typescript", "react", "nextjs", "oxc", "unicorn"],
  },
  // Vitest starts a separate production preview for the Worker.
  plugins:
    mode === "test"
      ? []
      : [
          vinext(),
          cloudflare({
            viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] },
          }),
        ],
}));
