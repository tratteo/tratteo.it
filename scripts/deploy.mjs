#!/usr/bin/env node
/**
 * Production deploy for the Hybrida repos that publish from `release`:
 * tratteo, reviy, reviy-app, reviy-admin, reviy-mcp.
 *
 * It makes `release` identical to `main`; Vercel then publishes production.
 * This file is intentionally identical in all of them: change it in one, copy
 * it to the others.
 *
 * Usage (any OS):
 *   bun run deploy                       # deploy, no extra commit message
 *   bun run deploy -- "what changed"     # deploy + commit message body
 *   bun run deploy --message "..."       # same
 *   bun run deploy --dry-run             # print the steps, push nothing
 *
 * Thin wrappers: `deploy.bat` (Windows) and `deploy.sh` (macOS, Linux).
 * The script stops at the first failing step, never force-pushes and always
 * leaves the working tree on `main`.
 */

import { spawnSync } from "node:child_process";

const MAIN = "main";
const RELEASE = "release";

class DeployError extends Error {}

let dryRun = false;

/* ------------------------------------------------------------------ helpers */

function log(message = "") {
  console.log(message);
}

function step(title) {
  console.log(`\n> ${title}`);
}

function fail(message) {
  throw new DeployError(message);
}

function git(args, { capture = false } = {}) {
  const result = spawnSync("git", args, {
    encoding: "utf8",
    stdio: capture ? ["ignore", "pipe", "pipe"] : "inherit",
  });

  if (result.error) {
    return { ok: false, out: "", err: result.error.message };
  }

  return {
    ok: result.status === 0,
    out: (result.stdout ?? "").trim(),
    err: (result.stderr ?? "").trim(),
  };
}

/** Read-only git call: always executed, even in dry-run. */
function read(args) {
  const result = git(args, { capture: true });

  if (!result.ok) {
    fail(`Command failed: git ${args.join(" ")}\n${result.err || result.out}`);
  }

  return result.out;
}

/** Mutating git call: skipped (and printed) in dry-run, fatal on failure. */
function run(args, hint) {
  if (dryRun) {
    log(`  $ git ${args.join(" ")}`);
    return "";
  }

  const result = git(args);

  if (!result.ok) {
    fail(hint ? `${hint}\n  git ${args.join(" ")}` : `Command failed: git ${args.join(" ")}`);
  }

  return result.out;
}

function currentBranch() {
  return git(["rev-parse", "--abbrev-ref", "HEAD"], { capture: true }).out;
}

function short(sha) {
  return sha.slice(0, 7);
}

function timestamp() {
  const now = new Date();
  const pad = (value) => String(value).padStart(2, "0");

  return `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} ${pad(
    now.getHours(),
  )}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

/* ------------------------------------------------------------------- args */

function usage() {
  log(`Deploy: syncs \`${RELEASE}\` with \`${MAIN}\` and triggers Vercel.

Usage:
  bun run deploy [-- "commit message"]
  bun run deploy --message "commit message"
  bun run deploy --dry-run

Wrappers: .\\deploy.bat (Windows), ./deploy.sh (macOS, Linux).`);
}

function parseArgs(argv) {
  let message = "";

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    if (arg === "--dry-run" || arg === "-n") {
      dryRun = true;
    } else if (arg === "--help" || arg === "-h") {
      usage();
      process.exit(0);
    } else if (arg === "--message" || arg === "-m") {
      message = argv[index + 1] ?? "";
      index += 1;
    } else if (arg === "--") {
      message = argv.slice(index + 1).join(" ");
      index = argv.length;
    } else {
      message = argv.slice(index).join(" ");
      index = argv.length;
    }
  }

  return { message: message.trim() };
}

/* ----------------------------------------------------------------- deploy */

function deploy(message) {
  const startedOn = currentBranch();

  step("Checking the repository");

  const root = git(["rev-parse", "--show-toplevel"], { capture: true });

  if (!root.ok || !root.out) {
    fail("Run the deploy from inside the repository.");
  }

  log(`  Repository: ${root.out.split(/[\\/]/).pop()}`);

  if (startedOn !== MAIN && startedOn !== RELEASE) {
    log(`  You are on \`${startedOn}\`: uncommitted changes will be committed on \`${MAIN}\`.`);
  }

  if (dryRun) {
    log("  Dry run: nothing will be committed or pushed.");
  }

  step("Fetching origin");
  run(["fetch", "origin", "--prune"]);

  step(`Switching to ${MAIN}`);
  run(
    ["checkout", MAIN],
    `Cannot switch to \`${MAIN}\`: commit, stash or discard your current changes first.`,
  );

  const pending = read(["status", "--porcelain"]);

  if (pending) {
    log("  Uncommitted changes that will be committed on `main`:");

    for (const line of pending.split("\n")) {
      log(`    ${line}`);
    }

    run(["add", "--all"]);

    const commitArgs = ["commit", "-m", `Release ${timestamp()}`];

    if (message) {
      commitArgs.push("-m", message);
    }

    run(commitArgs, "The commit failed: check your git identity (user.name / user.email).");
  } else {
    log("  Working tree clean, no release commit needed.");
  }

  step(`Updating ${MAIN} from origin`);
  run(
    ["pull", "--rebase", "origin", MAIN],
    "git pull --rebase failed (conflict or local changes). Resolve it, run `git rebase --abort` if needed, then deploy again.",
  );

  step(`Pushing ${MAIN}`);
  run(["push", "origin", MAIN], "The `main` push was refused: someone pushed in the meantime. Run the deploy again.");

  const localMain = read(["rev-parse", MAIN]);
  const remoteMain = read(["rev-parse", `origin/${MAIN}`]);

  if (localMain !== remoteMain) {
    if (dryRun) {
      log(`  \`${MAIN}\` has local commits (\`origin/${MAIN}\` is at ${short(remoteMain)}): a real run pushes them first.`);
    } else {
      fail(
        `\`${MAIN}\` and \`origin/${MAIN}\` differ (${short(localMain)} vs ${short(remoteMain)}). Nothing was pushed to \`${RELEASE}\`.`,
      );
    }
  }

  step(`Checking ${RELEASE}`);

  const remoteRelease = git(["rev-parse", "--verify", "--quiet", `refs/remotes/origin/${RELEASE}`], {
    capture: true,
  }).ok;

  if (!remoteRelease) {
    log(`  \`origin/${RELEASE}\` does not exist yet: it will be created from \`${MAIN}\`.`);
  } else {
    const ancestor = git(["merge-base", "--is-ancestor", `origin/${RELEASE}`, `origin/${MAIN}`], {
      capture: true,
    });

    if (!ancestor.ok) {
      fail(
        `\`origin/${RELEASE}\` has commits that \`${MAIN}\` does not have: the fast-forward is impossible.\n` +
          `Someone committed on \`${RELEASE}\` directly. Stop and ask a developer to fix it; never force-push.`,
      );
    }
  }

  const localRelease = git(["rev-parse", "--verify", "--quiet", `refs/heads/${RELEASE}`], {
    capture: true,
  });

  if (localRelease.ok && localRelease.out) {
    const range = remoteRelease ? `origin/${RELEASE}..${RELEASE}` : `${MAIN}..${RELEASE}`;
    const unpushed = read(["rev-list", "--count", range]);

    if (unpushed !== "0") {
      fail(
        `Your local \`${RELEASE}\` has ${unpushed} commit(s) that are not published.\n` +
          `Stop and ask a developer to check it; never force-push.`,
      );
    }
  }

  if (remoteRelease) {
    const behind = read(["rev-list", "--count", `origin/${RELEASE}..origin/${MAIN}`]);

    log(
      behind === "0"
        ? `  \`origin/${RELEASE}\` is already up to date, production will not rebuild.`
        : `  ${behind} commit(s) to publish on \`${RELEASE}\`.`,
    );
  }

  step(`Publishing ${RELEASE}`);
  run(["checkout", "-B", RELEASE, remoteRelease ? `origin/${RELEASE}` : `origin/${MAIN}`]);
  run(
    ["merge", "--ff-only", `origin/${MAIN}`],
    `The fast-forward of \`${RELEASE}\` onto \`${MAIN}\` failed. Stop and ask a developer; never force-push.`,
  );
  run(
    ["push", "-u", "origin", RELEASE],
    `The \`${RELEASE}\` push was refused (non-fast-forward). Stop and report it; never force-push.`,
  );

  run(["checkout", MAIN]);

  step("Done");
  log(`  ${MAIN}:    ${short(read(["rev-parse", `origin/${MAIN}`]))}`);
  log(`  ${RELEASE}: ${short(read(["rev-parse", `origin/${RELEASE}`]))}`);

  if (dryRun) {
    log("\n  Dry run: nothing was committed or pushed.");
    return;
  }

  log("\n  Vercel is building the production deployment (a few minutes).");
}

/* ------------------------------------------------------------------- main */

const { message } = parseArgs(process.argv.slice(2));

try {
  deploy(message);
} catch (error) {
  if (currentBranch() === RELEASE) {
    git(["checkout", MAIN]);
  }

  console.error(`\nx ${error instanceof DeployError ? error.message : error.stack || error}`);
  console.error("\nDeploy aborted. Nothing else was pushed.");
  process.exitCode = 1;
}
