import { ItemView, WorkspaceLeaf } from "obsidian";
import { Terminal } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";
import { WebLinksAddon } from "@xterm/addon-web-links";
import { ImageAddon } from "@xterm/addon-image";
import { createBackend, ITerminalBackend } from "./backend";
import type ObshellPlugin from "./main";

export const VIEW_TYPE_TERMINAL = "obshell-terminal";

export class TerminalView extends ItemView {
  plugin: ObshellPlugin;
  private terminal: Terminal | null = null;
  private fitAddon: FitAddon | null = null;
  private backend: ITerminalBackend | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private resizeTimeout: ReturnType<typeof setTimeout> | null = null;

  constructor(leaf: WorkspaceLeaf, plugin: ObshellPlugin) {
    super(leaf);
    this.plugin = plugin;
  }

  getViewType(): string {
    return VIEW_TYPE_TERMINAL;
  }

  getDisplayText(): string {
    return "Terminal";
  }

  getIcon(): string {
    return "terminal";
  }

  async onOpen(): Promise<void> {
    const container = this.containerEl.children[1] as HTMLElement;
    container.empty();
    container.addClass("obshell-container");

    const termDiv = container.createDiv({ cls: "obshell-terminal" });

    const settings = this.plugin.settings;
    const theme = this.getTheme();

    this.terminal = new Terminal({
      fontSize: settings.fontSize,
      fontFamily: settings.fontFamily,
      cursorBlink: settings.cursorBlink,
      scrollback: settings.scrollback,
      theme,
      allowProposedApi: true,
    });

    this.fitAddon = new FitAddon();
    this.terminal.loadAddon(this.fitAddon);
    this.terminal.loadAddon(new WebLinksAddon());
    this.terminal.loadAddon(new ImageAddon());

    this.terminal.open(termDiv);
    this.fitAddon.fit();

    const cols = this.terminal.cols;
    const rows = this.terminal.rows;

    // Get vault base path as working directory
    const cwd = (this.app.vault.adapter as any).getBasePath?.() || process.cwd();

    // Resolve plugin directory for native module loading
    const pluginDir = (this.plugin.manifest as any).dir
      ? (this.app.vault.adapter as any).getBasePath() +
        "/.obsidian/plugins/" +
        this.plugin.manifest.id
      : process.cwd();

    this.backend = createBackend(settings.shellPath, cwd, cols, rows, pluginDir);
    this.plugin.registerBackend(this.backend);

    // Wire data flow
    this.terminal.onData((data) => {
      this.backend?.write(data);
    });

    this.backend.onData((data) => {
      this.terminal?.write(data);
    });

    this.backend.onExit(() => {
      this.terminal?.write("\r\n[Process exited]\r\n");
    });

    // Copy/paste support
    this.terminal.attachCustomKeyEventHandler((e: KeyboardEvent) => {
      const isMod = process.platform === "darwin" ? e.metaKey : e.ctrlKey;

      // Cmd/Ctrl+C with selection = copy
      if (isMod && e.key === "c" && this.terminal?.hasSelection()) {
        navigator.clipboard.writeText(this.terminal.getSelection());
        return false;
      }

      // Cmd/Ctrl+V = paste
      if (isMod && e.key === "v") {
        navigator.clipboard.readText().then((text) => {
          this.backend?.write(text);
        });
        return false;
      }

      return true;
    });

    // Block Obsidian hotkeys when terminal is focused
    termDiv.addEventListener("keydown", (e: KeyboardEvent) => {
      // Allow Ctrl+Shift+I (DevTools) and Ctrl+, (Settings) through
      const isMod = process.platform === "darwin" ? e.metaKey : e.ctrlKey;
      if (isMod && e.shiftKey && e.key === "I") return;
      if (isMod && e.key === ",") return;

      e.stopPropagation();
    });

    // Resize handling with debounce
    this.resizeObserver = new ResizeObserver(() => {
      if (this.resizeTimeout) clearTimeout(this.resizeTimeout);
      this.resizeTimeout = setTimeout(() => {
        if (this.fitAddon && this.terminal) {
          this.fitAddon.fit();
          this.backend?.resize(this.terminal.cols, this.terminal.rows);
        }
      }, 100);
    });
    this.resizeObserver.observe(termDiv);

    // Theme change listener
    this.registerEvent(
      this.app.workspace.on("css-change", () => {
        if (this.terminal) {
          this.terminal.options.theme = this.getTheme();
        }
      })
    );
  }

  async onClose(): Promise<void> {
    if (this.resizeTimeout) clearTimeout(this.resizeTimeout);
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    if (this.backend) {
      this.plugin.unregisterBackend(this.backend);
      this.backend.kill();
      this.backend = null;
    }
    if (this.terminal) {
      this.terminal.dispose();
      this.terminal = null;
    }
    this.fitAddon = null;
  }

  private getTheme(): Record<string, string> {
    const isDark = document.body.classList.contains("theme-dark");
    const style = getComputedStyle(document.body);
    const bg = style.getPropertyValue("--background-primary").trim();
    const fg = style.getPropertyValue("--text-normal").trim();
    const cursor = style.getPropertyValue("--text-accent").trim();

    return {
      background: bg || (isDark ? "#1e1e1e" : "#ffffff"),
      foreground: fg || (isDark ? "#d4d4d4" : "#1e1e1e"),
      cursor: cursor || (isDark ? "#569cd6" : "#007acc"),
      cursorAccent: bg || (isDark ? "#1e1e1e" : "#ffffff"),
    };
  }
}
