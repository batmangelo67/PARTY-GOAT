// Claude Code PreToolUse hook for Bash. Exit code 2 blocks the command and shows Claude the reason.
// - git push to main is blocked: main deploys the live app, so changes go through a PR.
// - git commit runs `npm run check` first and is blocked when it fails. Commit messages starting with "wip" skip the check.
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const PROTECTED_BRANCH = "main";
const MAX_OUTPUT_LINES = 40;
const GIT = String.raw`^(?:\w+=\S*\s+)*git(?:\s+-[cC]\s+\S+|\s+--?[\w-]+(?:=\S+)?)*\s+`;
const PUSH = new RegExp(`${GIT}push\\b(.*)$`);
const COMMIT = new RegExp(`${GIT}commit\\b`);
const WIP_MESSAGE = /\s(?:-\w*m|--message)[\s=]*["']?wip\b/i;

function block(reason) {
  process.stderr.write(`${reason}\n`);
  process.exit(2);
}

function gitOutput(cwd, ...args) {
  return execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
}

function pushesToProtectedBranch(args, cwd) {
  const words = args.trim().split(/\s+/).filter(Boolean).map((word) => word.replace(/["']/g, ""));
  if (words.some((word) => word === "--all" || word === "--mirror")) return true;
  const [, ...refs] = words.filter((word) => !word.startsWith("-") && !/^\d*>/.test(word));
  const targets = refs.length > 0 ? refs.map((ref) => ref.replace(/^\+/, "").split(":").pop()) : ["HEAD"];
  return targets.some((target) => {
    const branch = target === "HEAD" ? gitOutput(cwd, "branch", "--show-current") : target.replace(/^refs\/heads\//, "");
    return branch === PROTECTED_BRANCH;
  });
}

function runCheck(cwd) {
  const root = gitOutput(cwd, "rev-parse", "--show-toplevel");
  const result = spawnSync("npm", ["run", "-s", "check"], { cwd: root, encoding: "utf8" });
  if (result.status === 0) return;
  const output = `${result.stdout ?? ""}${result.stderr ?? ""}`.trim().split("\n").slice(-MAX_OUTPUT_LINES).join("\n");
  block(`Commit blocked: "npm run check" failed. Fix it and commit again (run "npm install" if packages are missing).\n${output}`);
}

const { tool_input: toolInput, cwd } = JSON.parse(readFileSync(0, "utf8"));
const command = toolInput?.command ?? "";
const segments = command.split(/&&|\|\||[;|\n]/).map((segment) => segment.trim());

for (const segment of segments) {
  const push = segment.match(PUSH);
  if (push && pushesToProtectedBranch(push[1], cwd)) {
    block(`Push blocked: ${PROTECTED_BRANCH} deploys the live app. Push a branch and open a pull request instead.`);
  }
}
if (segments.some((segment) => COMMIT.test(segment)) && !WIP_MESSAGE.test(command)) runCheck(cwd);
