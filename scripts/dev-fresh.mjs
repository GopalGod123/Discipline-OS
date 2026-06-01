#!/usr/bin/env node
/**
 * Stop stale Next dev servers, wipe .next, start clean dev server.
 * Use when you see: routes-manifest.json ENOENT, Cannot find module './611.js'
 */
import { spawn, execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

function rmRel(...parts) {
  const abs = path.join(root, ...parts);
  try {
    fs.rmSync(abs, { recursive: true, force: true });
    console.log("removed:", path.relative(root, abs));
  } catch {
    console.log("(skip)", path.relative(root, abs));
  }
}

// Kill node processes listening on 3000 (Windows-friendly)
try {
  if (process.platform === "win32") {
    const out = execSync('netstat -ano | findstr :3000 | findstr LISTENING', {
      encoding: "utf8",
      stdio: ["pipe", "pipe", "ignore"],
    });
    const pids = new Set(
      out
        .split("\n")
        .map((l) => l.trim().split(/\s+/).pop())
        .filter((p) => p && /^\d+$/.test(p)),
    );
    for (const pid of pids) {
      try {
        execSync(`taskkill /F /PID ${pid}`, { stdio: "ignore" });
        console.log("stopped PID", pid);
      } catch {
        //
      }
    }
  }
} catch {
  //
}

rmRel(".next");
rmRel("out");
rmRel("node_modules", ".cache");

console.log("\nStarting dev server...\n");
const child = spawn("npx", ["next", "dev"], {
  cwd: root,
  stdio: "inherit",
  shell: true,
});

child.on("exit", (code) => process.exit(code ?? 0));
