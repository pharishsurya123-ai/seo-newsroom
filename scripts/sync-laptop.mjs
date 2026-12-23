#!/usr/bin/env node
/**
 * Safe 2-Laptop Sync Helper (`npm run sync`, `npm run save`, `npm run ship`)
 * Keeps Own Laptop & Office Laptop cleanly synchronized via GitHub + Prisma + Vercel + TypeScript.
 */
import { execSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const args = new Set(process.argv.slice(2));
const doPush = args.has("--push") || args.has("--ship");
const doShip = args.has("--ship");

const root = process.cwd();
const isWin = process.platform === "win32";
const npmCmd = isWin ? "npm.cmd" : "npm";
const npxCmd = isWin ? "npx.cmd" : "npx";
const tscBin = path.join(root, "node_modules", ".bin", isWin ? "tsc.cmd" : "tsc");
const execEnv = {
  ...process.env,
  GCM_INTERACTIVE: "never",
  GIT_TERMINAL_PROMPT: "0",
};

function findGit() {
  const candidates = ["git"];
  if (isWin && process.env.LOCALAPPDATA) {
    const winGetMinGit = path.join(
      process.env.LOCALAPPDATA,
      "Microsoft",
      "WinGet",
      "Packages",
      "Git.MinGit_Microsoft.Winget.Source_8wekyb3d8bbwe",
      "cmd",
      "git.exe"
    );
    if (fs.existsSync(winGetMinGit)) candidates.push(`"${winGetMinGit}"`);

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
    const r = spawnSync(`${cmd} --version`, { stdio: "ignore", shell: true });
    if (r.status === 0) return cmd;
  }
  throw new Error("Git not found. Install Git or GitHub Desktop first.");
}

function run(cmd, label) {
  console.log(`\n==> ${label}`);
  execSync(cmd, { stdio: "inherit", cwd: root, env: execEnv });
}

function capture(cmd) {
  return execSync(cmd, { encoding: "utf8", cwd: root, env: execEnv }).trim();
}

const git = findGit();
const beforeHead = capture(`${git} rev-parse HEAD`);

if (doPush) {
  if (fs.existsSync(tscBin)) {
    run(`"${tscBin}" --noEmit`, "Running TypeScript safety check before push");
  } else {
    run(`${npxCmd} tsc --noEmit`, "Running TypeScript safety check before push");
  }

  const dirty = capture(`${git} status --porcelain`);
  if (dirty) {
    const istStamp = new Date().toLocaleString("sv-SE", { timeZone: "Asia/Kolkata" });
    run(`${git} add -A`, "Staging all edits");
    run(`${git} commit -m "chore: laptop sync (${istStamp} IST)"`, "Committing local edits");
  } else {
    console.log("\n==> Working tree clean (no new edits to commit).");
  }

  run(`${git} pull --rebase --autostash origin main`, "Syncing with GitHub origin/main");
} else {
  const dirty = capture(`${git} status --porcelain`);
  if (dirty) {
    console.log("\n[Info] Uncommitted edits detected; pulling with --rebase --autostash...");
  }
  run(`${git} fetch origin`, "Fetching latest commits from origin");
  run(`${git} pull --rebase --autostash origin main`, "Updating local main branch");
}

const afterHead = capture(`${git} rev-parse HEAD`);
const changedFiles =
  beforeHead !== afterHead
    ? capture(`${git} diff --name-only ${beforeHead} ${afterHead}`).split(/\r?\n/).filter(Boolean)
    : [];

if (
  !fs.existsSync(path.join(root, "node_modules")) ||
  changedFiles.some((f) => f === "package.json" || f === "package-lock.json")
) {
  run(`${npmCmd} install`, "Syncing npm packages");
}

if (
  !fs.existsSync(path.join(root, "node_modules", ".prisma", "client")) ||
  changedFiles.includes("prisma/schema.prisma") ||
  changedFiles.some((f) => f === "package.json" || f === "package-lock.json")
) {
  run(`${npxCmd} prisma generate`, "Regenerating Prisma Client");
}

if (!fs.existsSync(path.join(root, ".env"))) {
  console.log("\n[Info] .env missing locally. Attempting `vercel env pull .env`...");
  try {
    execSync(`${npxCmd} vercel env pull .env --yes`, { stdio: "inherit", cwd: root, env: execEnv });
  } catch {
    console.warn("[Warning] Could not auto-pull .env. Run `npx vercel login`, `npx vercel link`, and `npx vercel env pull .env`.");
  }
}

if (doPush) {
  const ahead = Number(capture(`${git} rev-list --count origin/main..HEAD`) || "0");
  if (ahead > 0) {
    run(`${git} push origin main`, `Pushing ${ahead} commit(s) to GitHub origin/main`);
  } else {
    console.log("\n==> GitHub origin/main is already up to date.");
  }
}

if (doShip) {
  run(`${npxCmd} vercel --prod --yes`, "Deploying to Vercel Production");
}

if (!doPush && fs.existsSync(tscBin)) {
  run(`"${tscBin}" --noEmit`, "Running TypeScript check");
}

console.log("\n✅ Laptop sync complete! Ready to work cleanly.");
