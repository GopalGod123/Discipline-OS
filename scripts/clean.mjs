#!/usr/bin/env node
/**
 * Deletes Next.js output + nested caches so a half-written .next folder
 * can't cause ENOENT routes-manifest.json / corrupted webpack.pack errors.
 */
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

rmRel(".next");
rmRel("node_modules", ".cache");

console.log("Clean done. Run: npm run dev");
