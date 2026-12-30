import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { pagesBasePath } from "./src/app/pages-base.ts";

export default defineConfig({
  base: pagesBasePath(process.env.GITHUB_REPOSITORY),
  plugins: [react()],
});
