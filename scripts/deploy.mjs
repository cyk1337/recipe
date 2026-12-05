import { execFileSync } from "node:child_process";
import { mkdtemp, cp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
const root = resolve(import.meta.dirname, "..");
const repo = "cyk1337/recipe",
  remote = "https://github.com/" + repo + ".git";
const identity = {
  name: "cyk1337",
  email: "13767887+cyk1337@users.noreply.github.com",
};
const env = {
  ...process.env,
  GIT_AUTHOR_NAME: identity.name,
  GIT_AUTHOR_EMAIL: identity.email,
  GIT_COMMITTER_NAME: identity.name,
  GIT_COMMITTER_EMAIL: identity.email,
};
const run = (cmd, args, cwd = root, input) =>
  execFileSync(cmd, args, {
    cwd,
    env,
    encoding: "utf8",
    stdio: ["pipe", "pipe", "inherit"],
    input,
  }).trim();
if (run("git", ["remote", "get-url", "origin"]) !== remote)
  throw Error("Unexpected deployment remote");
if (run("git", ["status", "--porcelain"]))
  throw Error("Commit source changes before deploying");
const sha = run("git", ["rev-parse", "HEAD"]);
run("node", ["scripts/build.mjs", ...process.argv.slice(2, 3)]);
run("node", ["scripts/verify.mjs"]);
await writeFile(
  resolve(root, "_site/deployment.json"),
  JSON.stringify({ sourceCommit: sha, mode: "local-build-gh-pages-branch" }) +
    "\n",
);
const temp = await mkdtemp(join(tmpdir(), "weekend-table-pages-"));
try {
  run("git", ["init", "--initial-branch=gh-pages"], temp);
  run("git", ["config", "user.name", identity.name], temp);
  run("git", ["config", "user.email", identity.email], temp);
  run("git", ["remote", "add", "origin", remote], temp);
  const existing = run(
    "git",
    ["ls-remote", "--heads", "origin", "gh-pages"],
    temp,
  );
  if (existing) {
    run("git", ["fetch", "--depth=1", "origin", "gh-pages"], temp);
    run("git", ["checkout", "-B", "gh-pages", "FETCH_HEAD"], temp);
    run("git", ["rm", "-r", "--ignore-unmatch", "."], temp);
  }
  await cp(resolve(root, "_site"), temp, { recursive: true });
  run("git", ["add", "--all"], temp);
  if (run("git", ["status", "--porcelain"], temp))
    run(
      "git",
      ["commit", "-m", `Publish weekend menu from ${sha.slice(0, 7)}`],
      temp,
    );
  const author = run("git", ["log", "-1", "--format=%ae|%ce"], temp);
  if (author !== `${identity.email}|${identity.email}`)
    throw Error("Unexpected commit identity");
  const deploySha = run("git", ["rev-parse", "HEAD"], temp);
  run("git", ["push", "origin", "HEAD:gh-pages"], temp);
  run(
    "gh",
    ["api", "--method", "PUT", `repos/${repo}/pages`, "--input", "-"],
    root,
    JSON.stringify({
      build_type: "legacy",
      source: { branch: "gh-pages", path: "/" },
    }),
  );
  run("gh", ["api", "--method", "POST", `repos/${repo}/pages/builds`]);
  console.log(
    JSON.stringify(
      {
        url: "https://cyk1337.github.io/recipe/",
        sourceCommit: sha,
        deploymentCommit: deploySha,
        mode: "gh-pages branch",
      },
      null,
      2,
    ),
  );
} finally {
  await rm(temp, { recursive: true, force: true });
}
