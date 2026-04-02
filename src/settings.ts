import { App, PluginSettingTab, Setting } from "obsidian";
import type ObshellPlugin from "./main";

export interface ObshellSettings {
  shellPath: string;
  shellArgs: string;
  fontSize: number;
  fontFamily: string;
  cursorBlink: boolean;
  scrollback: number;
  defaultCwd: string;
  useCustomTheme: boolean;
  customBackground: string;
  customForeground: string;
  customCursor: string;
  customBlack: string;
  customRed: string;
  customGreen: string;
  customYellow: string;
  customBlue: string;
  customMagenta: string;
  customCyan: string;
  customWhite: string;
  showTabTitle: boolean;
}

function getDefaultShell(): string {
  if (process.platform === "win32") {
    return "powershell.exe";
  }
  return process.env.SHELL || "/bin/bash";
}

export const DEFAULT_SETTINGS: ObshellSettings = {
  shellPath: getDefaultShell(),
  shellArgs: "",
  fontSize: 13,
  fontFamily: "'MesloLGS NF', 'Fira Code', 'JetBrains Mono', monospace",
  cursorBlink: true,
  scrollback: 5000,
  defaultCwd: "",
  useCustomTheme: false,
  customBackground: "#1e1e1e",
  customForeground: "#d4d4d4",
  customCursor: "#569cd6",
  customBlack: "#000000",
  customRed: "#cd3131",
  customGreen: "#0dbc79",
  customYellow: "#e5e510",
  customBlue: "#2472c8",
  customMagenta: "#bc3fbc",
  customCyan: "#11a8cd",
  customWhite: "#e5e5e5",
  showTabTitle: true,
};

export class ObshellSettingTab extends PluginSettingTab {
  plugin: ObshellPlugin;

  constructor(app: App, plugin: ObshellPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    // --- Shell ---
    containerEl.createEl("h3", { text: "Shell" });

    new Setting(containerEl)
      .setName("Shell path")
      .setDesc("Path to shell executable (e.g. /bin/zsh, powershell.exe)")
      .addText((text) =>
        text
          .setPlaceholder(getDefaultShell())
          .setValue(this.plugin.settings.shellPath)
          .onChange(async (value) => {
            this.plugin.settings.shellPath = value || getDefaultShell();
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName("Shell arguments")
      .setDesc("Extra arguments passed to the shell (space-separated, e.g. --norc --noprofile)")
      .addText((text) =>
        text
          .setPlaceholder("")
          .setValue(this.plugin.settings.shellArgs)
          .onChange(async (value) => {
            this.plugin.settings.shellArgs = value;
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName("Default working directory")
      .setDesc("Starting directory for new terminals. Leave empty to use vault root.")
      .addText((text) =>
        text
          .setPlaceholder("Vault root")
          .setValue(this.plugin.settings.defaultCwd)
          .onChange(async (value) => {
            this.plugin.settings.defaultCwd = value;
            await this.plugin.saveSettings();
          })
      );

    // --- Appearance ---
    containerEl.createEl("h3", { text: "Appearance" });

    new Setting(containerEl)
      .setName("Font size")
      .setDesc("Terminal font size in pixels")
      .addText((text) =>
        text
          .setPlaceholder("13")
          .setValue(String(this.plugin.settings.fontSize))
          .onChange(async (value) => {
            const num = parseInt(value, 10);
            if (!isNaN(num) && num > 0) {
              this.plugin.settings.fontSize = num;
              await this.plugin.saveSettings();
            }
          })
      );

    new Setting(containerEl)
      .setName("Font family")
      .setDesc("Terminal font family (comma-separated fallback list)")
      .addText((text) =>
        text
          .setPlaceholder("monospace")
          .setValue(this.plugin.settings.fontFamily)
          .onChange(async (value) => {
            this.plugin.settings.fontFamily = value || "monospace";
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName("Cursor blink")
      .setDesc("Whether the terminal cursor blinks")
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.cursorBlink)
          .onChange(async (value) => {
            this.plugin.settings.cursorBlink = value;
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName("Scrollback")
      .setDesc("Number of lines to keep in scrollback buffer")
      .addText((text) =>
        text
          .setPlaceholder("5000")
          .setValue(String(this.plugin.settings.scrollback))
          .onChange(async (value) => {
            const num = parseInt(value, 10);
            if (!isNaN(num) && num > 0) {
              this.plugin.settings.scrollback = num;
              await this.plugin.saveSettings();
            }
          })
      );

    new Setting(containerEl)
      .setName("Show tab title")
      .setDesc("Display current directory or process name in the pane tab")
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.showTabTitle)
          .onChange(async (value) => {
            this.plugin.settings.showTabTitle = value;
            await this.plugin.saveSettings();
          })
      );

    // --- Custom Theme ---
    containerEl.createEl("h3", { text: "Theme" });

    new Setting(containerEl)
      .setName("Use custom theme")
      .setDesc("Override Obsidian theme with custom terminal colors")
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.useCustomTheme)
          .onChange(async (value) => {
            this.plugin.settings.useCustomTheme = value;
            await this.plugin.saveSettings();
            this.display(); // Re-render to show/hide color pickers
          })
      );

    if (this.plugin.settings.useCustomTheme) {
      const colorSettings: Array<{
        key: keyof ObshellSettings;
        name: string;
      }> = [
        { key: "customBackground", name: "Background" },
        { key: "customForeground", name: "Foreground" },
        { key: "customCursor", name: "Cursor" },
        { key: "customBlack", name: "Black" },
        { key: "customRed", name: "Red" },
        { key: "customGreen", name: "Green" },
        { key: "customYellow", name: "Yellow" },
        { key: "customBlue", name: "Blue" },
        { key: "customMagenta", name: "Magenta" },
        { key: "customCyan", name: "Cyan" },
        { key: "customWhite", name: "White" },
      ];

      for (const { key, name } of colorSettings) {
        new Setting(containerEl)
          .setName(name)
          .addColorPicker((picker) =>
            picker
              .setValue(this.plugin.settings[key] as string)
              .onChange(async (value) => {
                (this.plugin.settings[key] as string) = value;
                await this.plugin.saveSettings();
              })
          );
      }
    }
  }
}
