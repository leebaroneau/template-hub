import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths({ projects: ["./tsconfig.app.json"] })],
  esbuild: { jsx: "automatic" },
  test: {
    name: "ui",
    environment: "jsdom",
    include: ["app/**/*.test.tsx"],
  },
});
