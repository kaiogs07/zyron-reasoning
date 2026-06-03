const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const repoRoot = path.resolve(__dirname, "..");
const cliPath = path.join(repoRoot, "tools", "install.js");

function runCli(args, cwd) {
  return spawnSync(process.execPath, [cliPath, ...args], {
    cwd,
    encoding: "utf8",
  });
}

function withTempProject(name, fn) {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), `zyron-${name}-`));
  try {
    fn(tempDir);
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

function assertFile(projectDir, relativePath) {
  assert.ok(
    fs.existsSync(path.join(projectDir, relativePath)),
    `Expected ${relativePath} to exist`
  );
}

const help = runCli(["--help"], repoRoot);
assert.strictEqual(help.status, 0, help.stderr);
assert.match(help.stdout, /--lang <code>/);
assert.match(help.stdout, /--target <name/);
assert.match(help.stdout, /--cli <name/);

withTempProject("all", (projectDir) => {
  const result = runCli(["--all", "--lang", "en", "--force"], projectDir);
  assert.strictEqual(result.status, 0, result.stderr || result.stdout);

  assertFile(projectDir, ".zyron/START_HERE.md");
  assertFile(projectDir, ".zyron/thinking.md");
  assertFile(projectDir, "PROMPT.md");
  assertFile(projectDir, "AGENTS.md");
  assertFile(projectDir, "CLAUDE.md");
  assertFile(projectDir, ".cursor/rules/zyron-reasoning.mdc");
  assertFile(projectDir, ".windsurf/rules/zyron-reasoning.md");
  assertFile(projectDir, ".agent/zyron-reasoning.md");
});

withTempProject("cli", (projectDir) => {
  const result = runCli(["--cli", "codex,claude", "--lang", "en"], projectDir);
  assert.strictEqual(result.status, 0, result.stderr || result.stdout);

  assertFile(projectDir, ".zyron/review.md");
  assertFile(projectDir, "AGENTS.md");
  assertFile(projectDir, "CLAUDE.md");
  assert.ok(
    !fs.existsSync(path.join(projectDir, ".cursor", "rules", "zyron-reasoning.mdc")),
    "Did not expect Cursor adapter when only CLI targets were selected"
  );

  const agents = fs.readFileSync(path.join(projectDir, "AGENTS.md"), "utf8");
  assert.match(agents, /Codex Instructions/);
});

withTempProject("target", (projectDir) => {
  const result = runCli(["--target", "codex,cursor", "--lang", "en"], projectDir);
  assert.strictEqual(result.status, 0, result.stderr || result.stdout);

  assertFile(projectDir, "AGENTS.md");
  assertFile(projectDir, ".cursor/rules/zyron-reasoning.mdc");
  assert.ok(
    !fs.existsSync(path.join(projectDir, "CLAUDE.md")),
    "Did not expect Claude instructions when only codex,cursor were selected"
  );
});

withTempProject("cursor", (projectDir) => {
  const result = runCli(["--ide", "cursor", "--lang", "pt-br"], projectDir);
  assert.strictEqual(result.status, 0, result.stderr || result.stdout);

  assertFile(projectDir, ".zyron/context.md");
  assertFile(projectDir, ".cursor/rules/zyron-reasoning.mdc");
  assert.ok(
    !fs.existsSync(path.join(projectDir, ".claude", "zyron-reasoning.md")),
    "Did not expect Claude adapter when only cursor was selected"
  );

  const prompt = fs.readFileSync(path.join(projectDir, "PROMPT.md"), "utf8");
  assert.match(prompt, /Leia todos os arquivos/);
});

withTempProject("noninteractive", (projectDir) => {
  const result = runCli(["--lang", "en"], projectDir);
  assert.notStrictEqual(result.status, 0);
  assert.match(result.stderr, /Run with --all, --target <name>, --cli <name>, or --ide <name>/);
});

console.log("install tests passed");
