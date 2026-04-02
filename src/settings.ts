import { App, PluginSettingTab, Setting } from "obsidian";
import type ObshellPlugin from "./main";

export interface ObshellSettings {
  shellPath: string;
  fontSize: number;
  fontFamily: string;
  cursorBlink: boolean;
  scrollback: number;
}

function getDefaultShell(): string {
  if (process.platform === "win32") {
    return "powershell.exe";
  }
  return process.env.SHELL || "/bin/bash";
}

export const DEFAULT_SETTINGS: ObshellSettings = {
  shellPath: getDefaultShell(),
  fontSize: 13,
  fontFamily: "'MesloLGS NF', 'Fira Code', 'JetBrains Mono', monospace",
  cursorBlink: true,
  scrollback: 5000,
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
      .setName("Font size")
      .setDesc("Terminal font size in pixels")
      .addText((text) =>
        text
          .setPlaceholder("14")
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
      .setDesc("Terminal font family")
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
  }
}
