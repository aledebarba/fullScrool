import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["cjs", "esm"],
  dts: true,
  splitting: false,
  sourcemap: true,
  clean: true,
  external: ["react", "react-dom", "gsap", "@use-gesture/react", "@uidotdev/usehooks", "@react-spring/web"],
  treeshake: true,
  minify: false,
  target: "es2020",
  outDir: "dist",
  platform: "browser",
  esbuildOptions(options) {
    options.jsx = "automatic";
    options.jsxImportSource = "react";
  },
});