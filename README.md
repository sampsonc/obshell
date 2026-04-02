# Obshell

A terminal plugin for [Obsidian](https://obsidian.md). Opens a fully functional shell as a pane that can be split, tabbed, and moved like any other Obsidian view.

Works on macOS, Linux, and Windows.

## Features

- Full PTY terminal via [node-pty](https://github.com/microsoft/node-pty) (supports vim, htop, and other interactive programs)
- Multiple independent terminal instances
- Adapts to Obsidian's light/dark theme or use fully custom terminal colors
- Dynamic tab titles showing current directory or process name
- Inline image support (Sixel and iTerm2 protocols)
- Clickable URLs
- Configurable shell path, arguments, font, scrollback, and working directory
- Open terminals in bottom or side panes with assignable hotkeys
- Copy/paste with Cmd+C/V (macOS) or Ctrl+C/V (Windows/Linux)

## Installation

### From Release (recommended)

1. Go to [Releases](https://github.com/sampsonc/obshell/releases)
2. Download the archive for your platform:
   - `obshell-macOS-arm64.tar.gz` (Apple Silicon)
   - `obshell-macOS-x64.tar.gz` (Intel Mac)
   - `obshell-Linux-x64.tar.gz`
   - `obshell-Windows-x64.tar.gz`
3. Extract the contents into your vault's plugin directory:
   ```
   <your-vault>/.obsidian/plugins/obshell/
   ```
4. In Obsidian, go to **Settings > Community Plugins**, and enable **Obshell**

### From Source

Requires [Node.js](https://nodejs.org) 18+.

```bash
git clone https://github.com/sampsonc/obshell.git
cd obshell
npm install
npm run deploy
```

`npm install` automatically rebuilds the native terminal module for Obsidian's Electron runtime. `npm run deploy` builds the plugin and copies it to all detected Obsidian vaults on your machine.

To deploy to a specific vault:

```bash
npm run build
node deploy.mjs /path/to/your/vault
```

## Usage

- **Command palette** (`Cmd/Ctrl+P`):
  - **Open terminal** — split in default direction
  - **Open terminal (bottom pane)** — horizontal split
  - **Open terminal (right pane)** — vertical split
- **Ribbon icon**: Click the terminal icon in the left sidebar
- **Hotkeys**: Assign keyboard shortcuts via **Settings > Hotkeys**, search "Obshell"
- Each terminal opens as a new pane — split, move, or tab it like any Obsidian view
- Open multiple terminals for independent shell sessions

## Settings

Go to **Settings > Obshell** to configure:

### Shell

| Setting | Default | Description |
|---------|---------|-------------|
| Shell path | Auto-detected | `zsh`/`bash` on macOS/Linux, `powershell.exe` on Windows |
| Shell arguments | (empty) | Extra args passed to the shell (e.g. `--norc --noprofile`) |
| Default working directory | Vault root | Starting directory for new terminals |

### Appearance

| Setting | Default | Description |
|---------|---------|-------------|
| Font size | 13 | Terminal font size in pixels |
| Font family | MesloLGS NF, Fira Code, monospace | Font with Nerd Font fallback chain |
| Cursor blink | On | Whether the cursor blinks |
| Scrollback | 5000 | Lines kept in scroll buffer |
| Show tab title | On | Display current directory in the pane tab |

### Theme

| Setting | Default | Description |
|---------|---------|-------------|
| Use custom theme | Off | Override Obsidian theme with custom colors |
| Background | #1e1e1e | Terminal background color |
| Foreground | #d4d4d4 | Terminal text color |
| Cursor | #569cd6 | Cursor color |
| ANSI colors | Standard | Black, red, green, yellow, blue, magenta, cyan, white |

When "Use custom theme" is off, the terminal inherits colors from your Obsidian theme automatically.

For the best experience with powerline prompts (starship, powerlevel10k, oh-my-posh), install a [Nerd Font](https://www.nerdfonts.com/) and set it in the font family setting.

## Development

```bash
npm run dev          # Development build (with sourcemaps)
npm run build        # Production build
npm run deploy       # Build + deploy to all vaults
```

## License

MIT
