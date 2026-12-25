import react from "@vitejs/plugin-react";
import { defineConfig } from "vite-plus";

export default defineConfig({
  lint: {
    options: { typeAware: true, typeCheck: true },
    plugins: ["typescript", "react", "oxc", "unicorn"],
  },
  plugins: [react()],
});
