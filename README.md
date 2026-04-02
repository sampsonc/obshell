# Obshell

A terminal plugin for [Obsidian](https://obsidian.md). Opens a fully functional shell as a pane that can be split, tabbed, and moved like any other Obsidian view.

Works on macOS, Linux, and Windows.

## Features

- Full PTY terminal via [node-pty](https://github.com/microsoft/node-pty) (supports vim, htop, and other interactive programs)
- Multiple independent terminal instances
- Adapts to Obsidian's light/dark theme
- Inline image support (Sixel and iTerm2 protocols)
- Clickable URLs
- Configurable shell, font, font size, scrollback, and cursor blink
- Working directory defaults to your vault root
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

- **Command palette**: Open with `Cmd/Ctrl+P`, then type "Open terminal"
- **Ribbon icon**: Click the terminal icon in the left sidebar
- Each terminal opens as a new pane — split, move, or tab it like any Obsidian view
- Open multiple terminals for independent shell sessions

## Settings

Go to **Settings > Obshell** to configure:

| Setting | Default | Description |
|---------|---------|-------------|
| Shell path | Auto-detected | `zsh`/`bash` on macOS/Linux, `powershell.exe` on Windows |
| Font size | 13 | Terminal font size in pixels |
| Font family | MesloLGS NF, Fira Code, monospace | Font with Nerd Font fallback chain |
| Cursor blink | On | Whether the cursor blinks |
| Scrollback | 5000 | Lines kept in scroll buffer |

For the best experience with powerline prompts (starship, powerlevel10k, oh-my-posh), install a [Nerd Font](https://www.nerdfonts.com/) and set it in the font family setting.

## Development

```bash
npm run dev          # Development build (with sourcemaps)
npm run build        # Production build
npm run deploy       # Build + deploy to all vaults
```

## License

MIT
