import { Plugin } from "obsidian";
import { TerminalView, VIEW_TYPE_TERMINAL } from "./TerminalView";
import {
  ObshellSettings,
  DEFAULT_SETTINGS,
  ObshellSettingTab,
} from "./settings";
import { ITerminalBackend } from "./backend";

export default class ObshellPlugin extends Plugin {
  settings: ObshellSettings = DEFAULT_SETTINGS;
  private activeBackends: Set<ITerminalBackend> = new Set();

  async onload(): Promise<void> {
    await this.loadSettings();

    this.registerView(VIEW_TYPE_TERMINAL, (leaf) => {
      return new TerminalView(leaf, this);
    });

    this.addCommand({
      id: "open-terminal",
      name: "Open terminal",
      callback: () => this.activateTerminal(),
    });

    this.addCommand({
      id: "open-terminal-bottom",
      name: "Open terminal (bottom pane)",
      callback: () => this.activateTerminal("horizontal"),
    });

    this.addCommand({
      id: "open-terminal-right",
      name: "Open terminal (right pane)",
      callback: () => this.activateTerminal("vertical"),
    });

    this.addRibbonIcon("terminal", "Open terminal", () => {
      this.activateTerminal();
    });

    this.addSettingTab(new ObshellSettingTab(this.app, this));
  }

  async onunload(): Promise<void> {
    // Kill all active shell processes
    for (const backend of this.activeBackends) {
      backend.kill();
    }
    this.activeBackends.clear();

    this.app.workspace.detachLeavesOfType(VIEW_TYPE_TERMINAL);
  }

  async activateTerminal(
    direction?: "horizontal" | "vertical"
  ): Promise<void> {
    const leaf = direction
      ? this.app.workspace.getLeaf("split", direction)
      : this.app.workspace.getLeaf("split");
    await leaf.setViewState({
      type: VIEW_TYPE_TERMINAL,
      active: true,
    });
    this.app.workspace.revealLeaf(leaf);
  }

  registerBackend(backend: ITerminalBackend): void {
    this.activeBackends.add(backend);
  }

  unregisterBackend(backend: ITerminalBackend): void {
    this.activeBackends.delete(backend);
  }

  async loadSettings(): Promise<void> {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
  }
}
