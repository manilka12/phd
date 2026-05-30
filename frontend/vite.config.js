import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
var root = fs.realpathSync(path.dirname(fileURLToPath(import.meta.url)));
export default defineConfig({
    root: root,
    base: "./",
    plugins: [react()],
    resolve: {
        alias: {
            "@": path.resolve(root, "./src"),
        },
    },
    build: {
        outDir: path.resolve(root, "dist"),
        emptyOutDir: true,
    },
    server: {
        host: "127.0.0.1",
        port: 5173,
        strictPort: false,
    },
    clearScreen: false,
});
