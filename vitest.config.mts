import { defineConfig } from "vitest/config";

export default defineConfig({
  // Lets tests use the same "@/lib/..." imports as the app (from tsconfig.json).
  resolve: { tsconfigPaths: true },
  test: {
    // We only test plain TypeScript from src/lib, so no browser simulation is needed.
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
