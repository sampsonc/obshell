import esbuild from "esbuild";
import { readFileSync, writeFileSync } from "fs";
import path from "path";

const prod = process.argv[2] === "production";

// Read xterm CSS and our custom CSS, combine them
const xtermCss = readFileSync(
  path.resolve("node_modules/@xterm/xterm/css/xterm.css"),
  "utf8"
);
const customCss = readFileSync(path.resolve("src/styles.css"), "utf8");
writeFileSync("styles.css", xtermCss + "\n" + customCss);

esbuild
  .build({
    entryPoints: ["src/main.ts"],
    bundle: true,
    external: ["obsidian", "electron", "node-pty"],
    format: "cjs",
    platform: "node",
    target: "es2022",
    outfile: "main.js",
    sourcemap: prod ? false : "inline",
    minify: prod,
    logLevel: "info",
  })
  .catch(() => process.exit(1));
