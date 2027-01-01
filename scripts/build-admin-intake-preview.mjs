import { build } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
// Standalone loopback-only fixture preview. Never uploaded or used by normal builds.
await build({
  configFile: false,
  root: process.cwd(),
  envDir: false,
  publicDir: false,
  base: "/",
  plugins: [react()],
  build: {
    outDir: resolve("dist-auth-live-admin-preview"),
    emptyOutDir: true,
    rollupOptions: { input: resolve("release/admin-preview/index.html") },
  },
});
console.log(
  "Preview locally: npx vite preview --host 127.0.0.1 --outDir dist-auth-live-admin-preview ; open /release/admin-preview/index.html",
);
