// Deploy built plugin to Obsidian vault(s)
import { cpSync, existsSync, mkdirSync, readFileSync } from "fs";
import { join, resolve } from "path";
import { homedir, platform } from "os";

// Obsidian stores its config in a platform-specific location
function getObsidianConfigPath() {
  const home = homedir();
  switch (platform()) {
    case "darwin":
      return join(home, "Library", "Application Support", "obsidian", "obsidian.json");
    case "win32":
      return join(process.env.APPDATA || join(home, "AppData", "Roaming"), "obsidian", "obsidian.json");
    case "linux":
      return join(process.env.XDG_CONFIG_HOME || join(home, ".config"), "obsidian", "obsidian.json");
    default:
      return join(home, ".config", "obsidian", "obsidian.json");
  }
}

const obsidianConfig = getObsidianConfigPath();
let vaults;
try {
  const config = JSON.parse(readFileSync(obsidianConfig, "utf8"));
  vaults = Object.values(config.vaults).map((v) => v.path);
} catch {
  console.error(`Could not read Obsidian config at ${obsidianConfig}`);
  console.error("Specify vault path as argument: node deploy.mjs /path/to/vault");
  process.exit(1);
}

// Allow overriding with a CLI argument
if (process.argv[2]) {
  vaults = [process.argv[2]];
}

const pluginDir = resolve(".");
const files = ["main.js", "manifest.json", "styles.css"];

for (const vault of vaults) {
  if (!existsSync(join(vault, ".obsidian"))) {
    console.warn(`Skipping ${vault} — no .obsidian directory found`);
    continue;
  }

  const dest = join(vault, ".obsidian", "plugins", "obshell");
  mkdirSync(dest, { recursive: true });

  // Copy built files
  for (const file of files) {
    cpSync(join(pluginDir, file), join(dest, file));
  }

  // Copy node-pty native module
  const nmDest = join(dest, "node_modules");
  mkdirSync(nmDest, { recursive: true });
  cpSync(join(pluginDir, "node_modules", "node-pty"), join(nmDest, "node-pty"), {
    recursive: true,
  });
  cpSync(
    join(pluginDir, "node_modules", "node-addon-api"),
    join(nmDest, "node-addon-api"),
    { recursive: true }
  );

  console.log(`Deployed to ${dest}`);
}
