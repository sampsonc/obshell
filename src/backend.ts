import { spawn, ChildProcess } from "child_process";
import { join } from "path";

export interface ITerminalBackend {
  write(data: string): void;
  onData(callback: (data: string) => void): void;
  onExit(callback: (code: number) => void): void;
  resize(cols: number, rows: number): void;
  kill(): void;
}

export class ChildProcessBackend implements ITerminalBackend {
  private process: ChildProcess;
  private dataCallbacks: Array<(data: string) => void> = [];
  private exitCallbacks: Array<(code: number) => void> = [];

  constructor(shell: string, args: string[], cwd: string) {
    // On unix, prepend -li for login + interactive to get proper PATH and prompt
    const fullArgs =
      process.platform !== "win32" ? ["-li", ...args] : [...args];

    this.process = spawn(shell, fullArgs, {
      cwd,
      env: { ...process.env, TERM: "xterm-256color" },
      shell: false,
    });

    this.process.stdout?.on("data", (data: Buffer) => {
      const str = data.toString();
      for (const cb of this.dataCallbacks) cb(str);
    });

    this.process.stderr?.on("data", (data: Buffer) => {
      const str = data.toString();
      for (const cb of this.dataCallbacks) cb(str);
    });

    this.process.on("exit", (code) => {
      for (const cb of this.exitCallbacks) cb(code ?? 0);
    });
  }

  write(data: string): void {
    this.process.stdin?.write(data);
  }

  onData(callback: (data: string) => void): void {
    this.dataCallbacks.push(callback);
  }

  onExit(callback: (code: number) => void): void {
    this.exitCallbacks.push(callback);
  }

  resize(_cols: number, _rows: number): void {
    // child_process doesn't support PTY resize — no-op
  }

  kill(): void {
    this.process.kill();
  }
}

export class NodePtyBackend implements ITerminalBackend {
  private pty: any;

  constructor(
    shell: string,
    args: string[],
    cwd: string,
    cols: number,
    rows: number,
    pluginDir: string
  ) {
    // Resolve node-pty from the plugin's own node_modules since Obsidian's
    // require() doesn't look there by default
    const nodePtyPath = join(pluginDir, "node_modules", "node-pty");
    const nodePty = require(nodePtyPath);
    // Spawn as login shell so PATH includes /opt/homebrew/bin etc.
    // GUI apps on macOS inherit a minimal environment
    const fullArgs = process.platform !== "win32" ? ["-l", ...args] : [...args];
    this.pty = nodePty.spawn(shell, fullArgs, {
      name: "xterm-256color",
      cols,
      rows,
      cwd,
      env: process.env as { [key: string]: string },
    });
  }

  write(data: string): void {
    this.pty.write(data);
  }

  onData(callback: (data: string) => void): void {
    this.pty.onData(callback);
  }

  onExit(callback: (code: number) => void): void {
    this.pty.onExit((e: { exitCode: number }) => callback(e.exitCode));
  }

  resize(cols: number, rows: number): void {
    this.pty.resize(cols, rows);
  }

  kill(): void {
    this.pty.kill();
  }
}

export function createBackend(
  shell: string,
  args: string[],
  cwd: string,
  cols: number,
  rows: number,
  pluginDir: string
): ITerminalBackend {
  try {
    return new NodePtyBackend(shell, args, cwd, cols, rows, pluginDir);
  } catch (e) {
    console.warn("obshell: node-pty failed, falling back to child_process:", e);
    return new ChildProcessBackend(shell, args, cwd);
  }
}
