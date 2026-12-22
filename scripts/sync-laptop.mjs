#!/usr/bin/env node
/**
 * Safe 2-Laptop Sync Helper (`npm run sync`)
 * Keeps Own Laptop & Office Laptop cleanly synchronized via GitHub + Prisma + Vercel + TypeScript.
 */
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const isWin = process.platform === "win32";
const npmCmd = isWin ? "npm.cmd" : "npm";
const npxCmd = isWin ? "npx.cmd" : "npx";
const tscBin = path.join(root, "node_modules", ".bin", isWin ? "tsc.cmd" : "tsc");

function findGit() {
  const candidates = ["git"];
  if (isWin && process.env.LOCALAPPDATA) {
    const ghDesktopDir = path.join(process.env.LOCALAPPDATA, "GitHubDesktop");
    if (fs.existsSync(ghDesktopDir)) {
      for (const entry of fs.readdirSync(ghDesktopDir)) {
        if (entry.startsWith("app-")) {
          const gitExe = path.join(ghDesktopDir, entry, "resources", "app", "git", "cmd", "git.exe");
          if (fs.existsSync(gitExe)) candidates.push(`"${gitExe}"`);
        }
      }
    }
  }
  for (const cmd of candidates) {
    try {
      execSync(`${cmd} --version`, { stdio: "ignore" });
      return cmd;
    } catch {}
  }
  throw new Error("Git not found. Install Git or GitHub Desktop first.");
}

function run(cmd, label) {
  console.log(`\n==> ${label}`);
  execSync(cmd, { stdio: "inherit", cwd: root });
}

function capture(cmd) {
  return execSync(cmd, { encoding: "utf8", cwd: root }).trim();
}

const git = findGit();
const dirty = capture(`${git} status --porcelain`);
if (dirty) {
  console.error("\n[Sync Blocked] Uncommitted local changes found:\n" + dirty);
  console.error("\nCommit & push (or stash) these changes before syncing so nothing gets overwritten.");
  process.exit(1);
}

run(`${git} fetch origin`, "Fetching latest commits from origin");
run(`${git} pull --ff-only origin main`, "Fast-forwarding local main branch");
run(`${npmCmd} install`, "Syncing npm packages");
run(`${npxCmd} prisma generate`, "Regenerating Prisma Client");

if (!fs.existsSync(path.join(root, ".env"))) {
  console.log("\n[Info] .env missing locally. Attempting `vercel env pull .env`...");
  try {
    execSync(`${npxCmd} vercel env pull .env --yes`, { stdio: "inherit", cwd: root });
  } catch {
    console.warn("[Warning] Could not auto-pull .env. Run `npx vercel login`, `npx vercel link`, and `npx vercel env pull .env`.");
  }
}

if (fs.existsSync(tscBin)) {
  run(`"${tscBin}" --noEmit`, "Running TypeScript check");
}

console.log("\n✅ Laptop sync complete! Ready to work cleanly.");
