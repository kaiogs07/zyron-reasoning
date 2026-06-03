#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
const readline = require("readline");

const VERSION = require("../package.json").version;

// ---------------------------------------------------------------------------
// Target definitions
// ---------------------------------------------------------------------------

const TARGETS = [
  {
    name: "Codex",
    kind: "cli",
    aliases: ["codex", "openai-codex"],
    marker: "AGENTS.md",
    rulesDir: ".",
    templateFile: "codex.md",
    targetFileName: "AGENTS.md",
  },
  {
    name: "Claude Code",
    kind: "cli",
    aliases: ["claude", "claude-code"],
    marker: "CLAUDE.md",
    rulesDir: ".",
    templateFile: "claude.md",
    targetFileName: "CLAUDE.md",
  },
  {
    name: "Cursor",
    kind: "ide",
    aliases: ["cursor"],
    marker: ".cursor",
    rulesDir: path.join(".cursor", "rules"),
    templateFile: "cursor.md",
    targetFileName: "zyron-reasoning.mdc",
  },
  {
    name: "Windsurf",
    kind: "ide",
    aliases: ["windsurf"],
    marker: ".windsurf",
    rulesDir: path.join(".windsurf", "rules"),
    templateFile: "windsurf.md",
    targetFileName: "zyron-reasoning.md",
  },
  {
    name: "Antigravity",
    kind: "ide",
    aliases: ["antigravity"],
    marker: ".agent",
    rulesDir: ".agent",
    templateFile: "antigravity.md",
    targetFileName: "zyron-reasoning.md",
  },
];

const TARGET_ALIASES = TARGETS.reduce((aliases, target) => {
  target.aliases.forEach((alias) => {
    aliases[alias] = target.name;
  });
  return aliases;
}, {});

// ---------------------------------------------------------------------------
// Language definitions
// ---------------------------------------------------------------------------

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "pt-br", label: "Portugues (BR)" },
  { code: "es", label: "Espanol" },
];

const I18N = {
  en: {
    prompt:
`Read all files inside .zyron/ in this order: personas.md, context.md, decisions.md, thinking.md, review.md.

From now on, for every task I give you:
- Run the 5-gate thinking protocol from thinking.md before generating anything
- Apply the quality checklist from review.md before delivering
- Log any technical decision in decisions.md
- Adapt your behavior to the level defined in personas.md

Confirm you read all files, state my current persona level, and tell me if context.md needs to be filled before we start.`,
    success: "zyron-reasoning installed. Open .zyron/START_HERE.md to begin.",
    warnings: (n) => `zyron-reasoning installed with ${n} target warning(s). Check messages above.`,
    nextStep: "Next step: copy the prompt below only if your agent does not auto-load its instruction file.",
    promptFileNote: "This prompt was also saved to PROMPT.md in your project root.",
  },
  "pt-br": {
    prompt:
`Leia todos os arquivos dentro de .zyron/ nesta ordem: personas.md, context.md, decisions.md, thinking.md, review.md.

A partir de agora, para cada tarefa que eu der:
- Rode o protocolo de 5 gates do thinking.md antes de gerar qualquer coisa
- Aplique o checklist de qualidade do review.md antes de entregar
- Registre qualquer decisao tecnica no decisions.md
- Adapte seu comportamento ao nivel definido no personas.md

Confirme que leu todos os arquivos, informe meu nivel de persona atual e me diga se o context.md precisa ser preenchido antes de comecarmos.`,
    success: "zyron-reasoning instalado. Abra .zyron/START_HERE.md para comecar.",
    warnings: (n) => `zyron-reasoning instalado com ${n} aviso(s) de target. Verifique as mensagens acima.`,
    nextStep: "Proximo passo: copie o prompt abaixo apenas se seu agente nao carregar o arquivo de instrucoes automaticamente.",
    promptFileNote: "Este prompt tambem foi salvo em PROMPT.md na raiz do projeto.",
  },
  es: {
    prompt:
`Lee todos los archivos dentro de .zyron/ en este orden: personas.md, context.md, decisions.md, thinking.md, review.md.

De ahora en adelante, para cada tarea que te de:
- Ejecuta el protocolo de 5 gates de thinking.md antes de generar cualquier cosa
- Aplica el checklist de calidad de review.md antes de entregar
- Registra cualquier decision tecnica en decisions.md
- Adapta tu comportamiento al nivel definido en personas.md

Confirma que leiste todos los archivos, indica mi nivel de persona actual y dime si context.md necesita ser completado antes de empezar.`,
    success: "zyron-reasoning instalado. Abre .zyron/START_HERE.md para comenzar.",
    warnings: (n) => `zyron-reasoning instalado con ${n} aviso(s) de target. Revisa los mensajes anteriores.`,
    nextStep: "Siguiente paso: copia el prompt de abajo solo si tu agente no carga automaticamente su archivo de instrucciones.",
    promptFileNote: "Este prompt tambien se guardo en PROMPT.md en la raiz del proyecto.",
  },
};

// ---------------------------------------------------------------------------
// Paths
// ---------------------------------------------------------------------------

const projectDir = process.cwd();
const packageRoot = path.resolve(__dirname, "..");
const zyronSourceDir = path.join(packageRoot, ".zyron");
const templatesDir = path.join(packageRoot, "templates");

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function toDisplayPath(filePath) {
  return filePath.replace(/\\/g, "/");
}

function copyDirSync(src, dest, force) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }
  for (const entry of fs.readdirSync(src)) {
    const srcPath = path.join(src, entry);
    const destPath = path.join(dest, entry);
    if (fs.statSync(srcPath).isDirectory()) {
      copyDirSync(srcPath, destPath, force);
    } else if (fs.existsSync(destPath) && !force) {
      console.log(`  ! ${toDisplayPath(path.relative(projectDir, destPath))} already exists - skipped`);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function detectTargets() {
  return TARGETS.filter((target) =>
    target.kind === "ide" && fs.existsSync(path.join(projectDir, target.marker))
  );
}

function printHelp() {
  console.log(`
zyron-reasoning ${VERSION}

Install the zyron-reasoning cognitive governance layer into an AI coding project.

Usage:
  npx zyron-reasoning [options]

Options:
  --all                   Install instructions for every supported target
  --target <name[,name]>  Install selected agent targets
                          Values: codex, claude, cursor, windsurf, antigravity
  --cli <name[,name]>     Install selected CLI targets
                          Values: codex, claude
  --ide <name[,name]>     Install selected IDE targets
                          Values: cursor, windsurf, antigravity
  --lang <code>           Skip language prompt
                          Values: en, pt-br, es
  --force                 Overwrite existing .zyron files and target instructions
  --list-targets          Print supported targets and target paths
  --list-ides             Compatibility alias for --list-targets
  --version               Print the package version
  --help                  Print this help

Examples:
  npx zyron-reasoning --all --lang en
  npx zyron-reasoning --target codex,claude --lang en
  npx zyron-reasoning --cli codex --ide cursor --lang pt-br
  npx zyron-reasoning --target codex,claude,cursor --force --lang en
`);
}

function printSupportedTargets() {
  TARGETS.forEach((target) => {
    const targetPath = toDisplayPath(path.join(target.rulesDir, target.targetFileName));
    console.log(`${target.name} (${target.kind}): ${targetPath}`);
  });
}

function readOptionValue(args, index, optionName) {
  const value = args[index + 1];
  if (!value || value.startsWith("--")) {
    console.error(`Missing value for ${optionName}.`);
    process.exit(1);
  }
  return value;
}

function addNamesFromOption(target, value) {
  target.push(...value.split(",").map((name) => name.trim()).filter(Boolean));
}

function parseArgs(args) {
  const parsed = {
    installAll: false,
    force: false,
    lang: null,
    targetNames: [],
    cliNames: [],
    ideNames: [],
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    if (arg === "--help" || arg === "-h") {
      printHelp();
      process.exit(0);
    }

    if (arg === "--version" || arg === "-v") {
      console.log(VERSION);
      process.exit(0);
    }

    if (arg === "--list-targets" || arg === "--list-ides") {
      printSupportedTargets();
      process.exit(0);
    }

    if (arg === "--all") {
      parsed.installAll = true;
      continue;
    }

    if (arg === "--force") {
      parsed.force = true;
      continue;
    }

    if (arg === "--lang") {
      parsed.lang = readOptionValue(args, i, "--lang").toLowerCase();
      i++;
      continue;
    }

    if (arg === "--target") {
      addNamesFromOption(parsed.targetNames, readOptionValue(args, i, "--target"));
      i++;
      continue;
    }

    if (arg === "--cli") {
      addNamesFromOption(parsed.cliNames, readOptionValue(args, i, "--cli"));
      i++;
      continue;
    }

    if (arg === "--ide") {
      addNamesFromOption(parsed.ideNames, readOptionValue(args, i, "--ide"));
      i++;
      continue;
    }

    console.error(`Unknown option: ${arg}`);
    console.error("Run `npx zyron-reasoning --help` for usage.");
    process.exit(1);
  }

  const hasSelectedTargets = parsed.targetNames.length > 0 ||
    parsed.cliNames.length > 0 ||
    parsed.ideNames.length > 0;

  if (parsed.installAll && hasSelectedTargets) {
    console.error("Use either --all or selected targets, not both.");
    process.exit(1);
  }

  if (parsed.lang && !LANGUAGES.some((lang) => lang.code === parsed.lang)) {
    console.error(`Unsupported language: ${parsed.lang}`);
    console.error(`Supported languages: ${LANGUAGES.map((lang) => lang.code).join(", ")}`);
    process.exit(1);
  }

  return parsed;
}

function resolveSelectedTargets(targetNames, expectedKind = null) {
  const selected = [];

  for (const rawName of targetNames) {
    const key = rawName.toLowerCase();
    const canonicalName = TARGET_ALIASES[key];
    if (!canonicalName) {
      console.error(`Unsupported target: ${rawName}`);
      console.error(`Supported targets: ${Object.keys(TARGET_ALIASES).join(", ")}`);
      process.exit(1);
    }

    const target = TARGETS.find((candidate) => candidate.name === canonicalName);
    if (expectedKind && target.kind !== expectedKind) {
      console.error(`${rawName} is a ${target.kind} target. Use --target or --${target.kind}.`);
      process.exit(1);
    }

    if (!selected.some((candidate) => candidate.name === target.name)) {
      selected.push(target);
    }
  }

  return selected;
}

function mergeTargets(...targetGroups) {
  const merged = [];

  targetGroups.flat().forEach((target) => {
    if (!merged.some((candidate) => candidate.name === target.name)) {
      merged.push(target);
    }
  });

  return merged;
}

function installZyronFiles(force) {
  const zyronDest = path.join(projectDir, ".zyron");
  if (!fs.existsSync(zyronSourceDir)) {
    throw new Error(`Core .zyron files were not found at ${zyronSourceDir}`);
  }
  copyDirSync(zyronSourceDir, zyronDest, force);
}

function installAdapterForTarget(target, force) {
  const rulesDir = path.resolve(projectDir, target.rulesDir);
  const templateSrc = path.resolve(templatesDir, target.templateFile);
  const templateDest = path.resolve(rulesDir, target.targetFileName);

  if (!fs.existsSync(templateSrc)) {
    console.error(`  x ${target.name}: source template not found at ${templateSrc}`);
    return false;
  }

  fs.mkdirSync(rulesDir, { recursive: true });

  if (fs.existsSync(templateDest) && !force) {
    console.log(`  ! ${target.name}: ${toDisplayPath(path.relative(projectDir, templateDest))} already exists - skipped`);
    return true;
  }

  fs.copyFileSync(templateSrc, templateDest);

  if (!fs.existsSync(templateDest)) {
    console.error(`  x ${target.name}: copy failed - file not found after write at ${templateDest}`);
    return false;
  }

  console.log(`  ok ${target.name}: ${target.kind} instructions -> ${toDisplayPath(path.relative(projectDir, templateDest))}`);
  return true;
}

function prompt(question) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

async function selectLanguage(preselectedLang) {
  if (preselectedLang) {
    return preselectedLang;
  }

  if (!process.stdin.isTTY) {
    return "en";
  }

  console.log("\nSelect your language:");
  LANGUAGES.forEach((lang, i) => {
    console.log(`  ${i + 1}. ${lang.label}`);
  });
  console.log();

  const answer = await prompt("-> ");
  const idx = parseInt(answer, 10) - 1;

  if (idx >= 0 && idx < LANGUAGES.length) {
    return LANGUAGES[idx].code;
  }
  return "en";
}

function generatePromptFile(lang) {
  const strings = I18N[lang];
  const content = `# zyron-reasoning - First Prompt\n\nCopy and paste this as your first message if your agent target does not auto-load instructions:\n\n---\n\n${strings.prompt}\n`;
  const dest = path.join(projectDir, "PROMPT.md");
  fs.writeFileSync(dest, content, "utf-8");
}

function printPostInstallBlock(lang) {
  const strings = I18N[lang];
  const separator = "-".repeat(50);

  console.log();
  console.log(separator);
  console.log(`  ${strings.nextStep}`);
  console.log();
  console.log(`  "${strings.prompt}"`);
  console.log();
  console.log(`  ${strings.promptFileNote}`);
  console.log(separator);
  console.log();
}

async function selectTargets(options) {
  if (options.installAll) {
    return TARGETS;
  }

  if (
    options.targetNames.length > 0 ||
    options.cliNames.length > 0 ||
    options.ideNames.length > 0
  ) {
    return mergeTargets(
      resolveSelectedTargets(options.targetNames),
      resolveSelectedTargets(options.cliNames, "cli"),
      resolveSelectedTargets(options.ideNames, "ide")
    );
  }

  const detectedTargets = detectTargets();
  if (detectedTargets.length > 0) {
    return detectedTargets;
  }

  if (!process.stdin.isTTY) {
    console.error("No IDE target detected in this project.");
    console.error("Run with --all, --target <name>, --cli <name>, or --ide <name> for non-interactive installs.");
    process.exit(1);
  }

  console.log("\nNo IDE target detected in this project.");
  console.log("Available targets:\n");
  TARGETS.forEach((target, i) => {
    console.log(`  ${i + 1}. ${target.name} (${target.kind})`);
  });
  console.log();

  const answer = await prompt("Enter the numbers of the targets to install for (comma-separated): ");
  const indices = answer
    .split(",")
    .map((s) => parseInt(s.trim(), 10) - 1)
    .filter((i) => i >= 0 && i < TARGETS.length);

  if (indices.length === 0) {
    console.log("No valid selection. Aborting.");
    process.exit(1);
  }

  return indices.map((i) => TARGETS[i]);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const selectedTargets = await selectTargets(options);

  const lang = await selectLanguage(options.lang);
  const strings = I18N[lang];

  installZyronFiles(options.force);

  let failures = 0;
  for (const target of selectedTargets) {
    try {
      const ok = installAdapterForTarget(target, options.force);
      if (!ok) failures++;
    } catch (err) {
      console.error(`  x ${target.name}: ${err.message}`);
      failures++;
    }
  }

  generatePromptFile(lang);

  if (failures > 0) {
    console.log(`\n! ${strings.warnings(failures)}`);
  }

  console.log(`\nok ${strings.success}\n`);
  printPostInstallBlock(lang);
}

main().catch((err) => {
  console.error("Installation failed:", err.message);
  process.exit(1);
});
