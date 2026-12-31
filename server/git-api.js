const { execFile } = require("child_process");
const path = require("path");
const fs = require("fs");

function runGit(projectRoot, args) {
  return new Promise((resolve, reject) => {
    execFile(
      "git",
      args,
      {
        cwd: projectRoot,
        windowsHide: true,
        maxBuffer: 1024 * 1024 * 4
      },
      (error, stdout, stderr) => {
        const result = {
          command: `git ${args.map(arg => /\s/.test(arg) ? `"${arg}"` : arg).join(" ")}`,
          stdout: String(stdout || "").trimEnd(),
          stderr: String(stderr || "").trimEnd(),
          code: error && Number.isInteger(error.code) ? error.code : 0
        };

        if (error) {
          const wrapped = new Error(result.stderr || result.stdout || error.message);
          wrapped.result = result;
          return reject(wrapped);
        }

        resolve(result);
      }
    );
  });
}

async function verifyGit(projectRoot) {
  try {
    await runGit(projectRoot, ["rev-parse", "--is-inside-work-tree"]);
    return true;
  } catch {
    return false;
  }
}

// Only the files written by the mobile importer's library/wishlist operations
// may be published by these routes. Git paths use forward slashes on Windows too.
const GAME_PLATFORMS = new Set([
  "ps5", "ps4", "ps3", "ps2", "ps1", "psp", "psvita", "seriesx",
  "xboxone", "xbox360", "xbox", "switch", "wii", "3ds", "ds", "n64",
  "snes", "nes", "gba", "gbc", "gameboy", "genesis", "intellivision"
]);

function isCatalogPath(file) {
  if (file === "library/movies/movie-library.js" ||
      file === "library/wishlist/wishlist-library.js") return true;
  const game = /^library\/games\/([a-z0-9]+)\.js$/.exec(file);
  if (game) return GAME_PLATFORMS.has(game[1]);
  return /^assets\/posters\/(?:movies|games)\/(?:[^/]+\/)*[^/]+\.(?:jpe?g|png|webp|avif)$/i.test(file);
}

function nulList(output) {
  return output.split("\0").filter(Boolean);
}

function conflict(message) {
  const error = new Error(message);
  error.status = 409;
  return error;
}

async function worktreeChanges(root) {
  const result = await runGit(root, ["status", "--porcelain=v1", "-z", "--no-renames", "--untracked-files=all"]);
  return nulList(result.stdout).map(line => ({ code: line.slice(0, 2), file: line.slice(3) }));
}

async function stagedPaths(root) {
  const result = await runGit(root, ["diff", "--cached", "--no-renames", "--name-only", "-z"]);
  return nulList(result.stdout);
}

async function checkedStaged(root) {
  const files = await stagedPaths(root);
  if (files.some(file => !isCatalogPath(file))) {
    throw conflict("Unrelated files are already staged. Use Git on your computer to review or unstage them without deleting them, then try again. Nothing was published.");
  }
  return files;
}

async function getStatus(root) {
  if (!(await verifyGit(root))) {
    const error = new Error("This folder is not recognized as a Git repository.");
    error.status = 400;
    throw error;
  }
  const [branchResult, entries, staged, branchStatus] = await Promise.all([
    runGit(root, ["branch", "--show-current"]), worktreeChanges(root),
    stagedPaths(root), runGit(root, ["status", "-sb"])
  ]);
  const branch = branchResult.stdout || "Detached HEAD";
  const included = entries.filter(entry => isCatalogPath(entry.file));
  const excludedCount = entries.length - included.length;
  const blockedStaged = staged.filter(file => !isCatalogPath(file)).length;
  let ahead = 0;
  if (branch !== "Detached HEAD") {
    try {
      ahead = Number((await runGit(root, ["rev-list", "--count", "refs/remotes/origin/" + branch + "..HEAD"])).stdout) || 0;
    } catch {
      // No known remote-tracking ref yet. Push does a fresh fetch before auditing.
    }
  }
  return {
    branch, clean: included.length === 0, changeCount: included.length,
    changes: included.map(entry => entry.code + " " + entry.file),
    excludedCount, blockedStaged, ahead, branchStatus: branchStatus.stdout.split(/\r?\n/)[0]
  };
}

async function checkedOutgoing(root, base, head) {
  const result = await runGit(root, ["rev-list", "--parents", base + ".." + head]);
  const commits = result.stdout.split(/\r?\n/).filter(Boolean);
  for (const line of commits) {
    const [sha, ...parents] = line.split(" ");
    // Merge commits are not created by the importer. Do not push user-side
    // merges or unrelated commits without review in desktop Git.
    if (parents.length !== 1) throw conflict("A local merge or root commit needs review on your computer before pushing. Nothing was published.");
    const diff = await runGit(root, ["diff-tree", "--no-commit-id", "--no-renames", "-r", "--name-only", "-z", parents[0], sha]);
    if (nulList(diff.stdout).some(file => !isCatalogPath(file))) {
      throw conflict("An outgoing local commit contains files outside the catalog. Review it in desktop Git before pushing. Nothing was published.");
    }
  }
  return commits.length;
}

async function sendPublishStatus(root) {
  for (const name of ["MERGE_HEAD", "CHERRY_PICK_HEAD", "REVERT_HEAD", "rebase-merge", "rebase-apply", "sequencer"]) {
    const probe = await runGit(root, ["rev-parse", "--git-path", name]);
    if (fs.existsSync(path.resolve(root, probe.stdout))) {
      throw conflict("Another Git operation is in progress. Finish it on your computer before publishing.");
    }
  }
  const status = await getStatus(root);
  if (status.blockedStaged) await checkedStaged(root);
  if (status.branch === "Detached HEAD") throw conflict("Cannot safely sync while Git is in detached HEAD state.");
  return status;
}

function sendGitError(res, error) {
  console.error("Git API error:", error);
  return res.status(error.status || 500).json({
    success: false,
    error: error.message || "Git command failed.",
    result: error.result || null
  });
}

function registerGitRoutes(app, options = {}) {
  const root = path.resolve(options.projectRoot || path.join(__dirname, ".."));
  // Prevent overlapping publish operations from multiple phones.
  let busy = false;
  const publish = handler => async (req, res) => {
    if (busy) return res.status(409).json({ success: false, error: "Another catalog publish operation is underway. Try again shortly." });
    busy = true;
    try { return await handler(req, res); }
    catch (error) { return sendGitError(res, error); }
    finally { busy = false; }
  };

  app.get("/api/git/status", async (req, res) => {
    try { return res.json({ success: true, ...await getStatus(root) }); }
    catch (error) { return sendGitError(res, error); }
  });

  app.post("/api/git/stage", publish(async (req, res) => {
    await sendPublishStatus(root);
    const entries = (await worktreeChanges(root)).filter(entry => isCatalogPath(entry.file));
    if (entries.some(entry => ["DD", "AU", "UD", "UA", "DU", "AA", "UU"].includes(entry.code))) throw conflict("Resolve the catalog merge conflict on your computer before publishing.");
    if (!entries.length) return res.status(400).json({ success: false, error: "No catalog changes were found." });
    const files = [...new Set(entries.map(entry => entry.file))];
    // NUL-delimited status and literal pathspecs avoid quoting or wildcard
    // surprises. Stage in batches to stay under Windows command-line limits.
    for (let i = 0; i < files.length; i += 30) {
      await runGit(root, ["--literal-pathspecs", "add", "-A", "--", ...files.slice(i, i + 30)]);
    }
    await checkedStaged(root);
    const staged = await runGit(root, ["-c", "core.quotePath=false", "diff", "--cached", "--no-renames", "--name-status"]);
    const reviewTree = (await runGit(root, ["write-tree"])).stdout;
    return res.json({ success: true, staged: staged.stdout.split(/\r?\n/).filter(Boolean), reviewTree });
  }));

  app.post("/api/git/commit", publish(async (req, res) => {
    await sendPublishStatus(root);
    const message = String(req.body?.message || "").trim() || "Update JFT collection";
    if (message.length > 180) return res.status(400).json({ success: false, error: "Commit message must be 180 characters or fewer." });
    const paths = await checkedStaged(root);
    if (!paths.length) return res.status(400).json({ success: false, error: "There are no staged catalog files to commit." });
    const tree = (await runGit(root, ["write-tree"])).stdout;
    if (!req.body?.reviewTree || req.body.reviewTree !== tree) throw conflict("The staged files changed or need a fresh review. Reload Save & Push and review the catalog again.");
    const commit = await runGit(root, ["commit", "-m", message]);
    return res.json({ success: true, output: commit });
  }));

  app.post("/api/git/push", publish(async (req, res) => {
    const before = await sendPublishStatus(root);
    if (!before.clean) throw conflict("Uncommitted catalog changes remain. Review and commit them before pushing.");
    const fetch = await runGit(root, ["fetch", "origin", before.branch]);
    const base = (await runGit(root, ["rev-parse", "FETCH_HEAD"])).stdout;
    let head = (await runGit(root, ["rev-parse", "HEAD"])).stdout;
    const count = await checkedOutgoing(root, base, head);
    if (!count) return res.status(400).json({ success: false, error: "No local catalog commits are waiting to publish." });
    let rebase = null;
    const behind = Number((await runGit(root, ["rev-list", "--count", head + ".." + base])).stdout);
    if (behind > 0) {
      // Do not stash, restore or rewrite dirty tracked theater files to rebase.
      // Normal fast-forward pushes below work even while local-only files change.
      const tracked = (await runGit(root, ["diff", "--name-only", "-z"])).stdout;
      if (nulList(tracked).length || (await stagedPaths(root)).length) {
        throw conflict("GitHub has newer changes and this computer has local tracked changes. Your catalog commit and theater files are safe. Sync on your computer before retrying; nothing was published.");
      }
      try {
        rebase = await runGit(root, ["rebase", "--no-autostash", base]);
      } catch (error) {
        try { await runGit(root, ["rebase", "--abort"]); } catch { /* best effort */ }
        throw conflict("GitHub has changes that conflict with your catalog update. The automatic sync was cancelled; resolve the branch on your computer before retrying.");
      }
      head = (await runGit(root, ["rev-parse", "HEAD"])).stdout;
      if (!(await checkedOutgoing(root, base, head))) return res.status(400).json({ success: false, error: "No local catalog commits remain after syncing." });
    }
    // Publish exactly the audited commit, using a non-forced push. A concurrent
    // upstream update will be rejected by Git rather than overwritten.
    const push = await runGit(root, ["push", "origin", head + ":refs/heads/" + before.branch]);
    return res.json({ success: true, synced: true, fetch, rebase, output: push, status: await getStatus(root) });
  }));
}

module.exports = { registerGitRoutes, isCatalogPath };
