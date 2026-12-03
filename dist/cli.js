#!/usr/bin/env node
import {
  serveGraph
} from "./chunk-AAHJNPLB.js";
import {
  acquireReindexLock,
  reindexLockHolder,
  releaseReindexLock
} from "./chunk-KRMDWHCZ.js";
import {
  architectBlock,
  distDir,
  globalSettingsPath,
  hooksRegistered,
  ingestAndOutline,
  isUrl,
  listDocs,
  mcpRegisteredProject,
  outlineDir,
  outlineFile,
  pkgVersion,
  planContext,
  planQualityHints,
  projectSettingsPath,
  readDoc,
  registerHooks,
  registerMcpGlobal,
  registerMcpProject,
  serverCommand,
  symbolSource,
  unregisterHooks
} from "./chunk-MKGNA7ZC.js";
import {
  hybridSearch,
  protocolChain
} from "./chunk-WSKQM5XI.js";
import {
  ARCHIVE_DIR,
  applyClean,
  dirBytes,
  markCleaned,
  planClean,
  searchArchive
} from "./chunk-VCVBX3VT.js";
import {
  VaultIndex,
  createNote,
  slugify,
  supersedeNote,
  upsertNote
} from "./chunk-DELBYC3Y.js";
import {
  formatOf
} from "./chunk-NUG7HLOU.js";
import {
  listRuns,
  runCommand,
  saveRun,
  shouldFoldOutput,
  showRun
} from "./chunk-EVF6HDVH.js";
import {
  logFold,
  readSessionUsage,
  readStats
} from "./chunk-X4V6SYYA.js";
import {
  TOKEN_TOGGLES,
  defaultVaultPath,
  ensureVaultStructure,
  getConfigKey,
  globalConfigPath,
  initScopeWarning,
  protocolEnabled,
  resolveVault,
  setConfigKey,
  toggleEnabled,
  vaultExists,
  writeGlobalConfig,
  writeProjectConfig
} from "./chunk-YICWI3U3.js";
import {
  MODEL_ID,
  dot,
  embed,
  getEmbedder,
  modelPresent
} from "./chunk-LUAVB3CA.js";

// src/cli.ts
import fs7 from "fs";
import path7 from "path";
import readline from "readline/promises";
import { execFileSync as execFileSync4 } from "child_process";
import { Command } from "commander";
import pc from "picocolors";

// src/skills/recommend.ts
import fs from "fs";
import os from "os";
import path from "path";
import { execFileSync } from "child_process";
var RULES = [
  { skill: "pdf-report-gen", desc: "generar documentos y reportes PDF con membrete", keywords: ["pdf", "reporte pdf", "membrete"] },
  { skill: "excel-report-gen", desc: "exportar e importar hojas de c\xE1lculo Excel xlsx", keywords: ["excel", "xlsx", "spreadsheet", "hoja de calculo", "hoja de c\xE1lculo"] },
  { skill: "qr-checkin", desc: "generar y escanear c\xF3digos QR para check-in y tickets", keywords: ["qr", "codigo qr", "c\xF3digo qr", "check-in", "checkin"] },
  { skill: "auth-standard", desc: "autenticaci\xF3n con login, JWT y sesiones seguras", keywords: ["auth", "login", "jwt", "sesion", "autenticacion", "autenticaci\xF3n"] },
  { skill: "prisma-workflow", desc: "ORM Prisma, modelos, migraciones y seed de base de datos", keywords: ["prisma", "migracion", "migraci\xF3n", "orm"] },
  { skill: "flutter-offline-scaffold", desc: "app Flutter offline-first con riverpod y base de datos local", keywords: ["flutter", "dart", "riverpod", "drift"] },
  { skill: "mapbox-geo", desc: "mapas, marcadores y geolocalizaci\xF3n con Mapbox", keywords: ["mapbox", "geolocalizacion", "geolocalizaci\xF3n", "geocode", "leaflet"] },
  { skill: "spanish-form-validation", desc: "validaci\xF3n de formularios con Zod, CURP, RFC y tel\xE9fono mexicano", keywords: ["curp", "rfc", "zod", "validacion", "validaci\xF3n", "formulario"] },
  { skill: "testing-ci-setup", desc: "pruebas automatizadas con vitest, Playwright y CI en GitHub Actions", keywords: ["vitest", "playwright", "test", "ci", "github actions"] },
  { skill: "tiptap-rich-text", desc: "editor de texto enriquecido WYSIWYG con tiptap y plantillas", keywords: ["tiptap", "editor de texto", "wysiwyg", "rich text"] },
  { skill: "signature-upload-optimizer", desc: "captura de firma en canvas y compresi\xF3n de im\xE1genes antes de subir", keywords: ["firma", "signature", "compress", "upload", "subir foto"] },
  { skill: "security-headers-baseline", desc: "cabeceras de seguridad web CSP, HSTS y X-Frame-Options", keywords: ["csp", "security headers", "hsts", "seguridad web"] },
  { skill: "server-state-standard", desc: "estado del servidor con react-query TanStack y zustand para UI", keywords: ["react-query", "tanstack", "zustand", "estado"] },
  { skill: "nextjs-folder-structure", desc: "estructura de carpetas y organizaci\xF3n de un proyecto Next.js App Router", keywords: ["next.js", "nextjs", "app router"] }
];
var MIN_MENTIONS = 3;
var SEM_Z_STRONG = 1.5;
var SEM_Z_WEAK = 1;
function localSkillsRepo() {
  const configured = getConfigKey("skills.repo");
  if (typeof configured === "string" && configured.trim()) {
    return configured.trim().replace(/^~(?=$|[/\\])/, os.homedir());
  }
  return null;
}
async function recommendSkills(vault, installedDirs) {
  const idx = VaultIndex.load(vault);
  await idx.refresh().catch(() => {
  });
  const corpus = (idx.meta.chunks.map((c) => c.text).join("\n") + "\n" + Object.values(idx.meta.notes).map((n) => `${n.title} ${n.tags.join(" ")}`).join("\n")).toLowerCase();
  const installed = /* @__PURE__ */ new Set();
  for (const dir of installedDirs) {
    try {
      for (const e of fs.readdirSync(dir)) installed.add(e);
    } catch {
    }
  }
  let semZByRule = null;
  if (idx.emb && idx.meta.chunks.length > 0 && modelPresent()) {
    try {
      const profiles = RULES.map((r) => `${r.skill.replace(/-/g, " ")}. ${r.desc} ${r.keywords.join(" ")}`);
      const vecs = await embed(profiles, "query");
      const best = vecs.map((v) => {
        let m = 0;
        for (let i = 0; i < idx.meta.chunks.length; i++) {
          const s = dot(v, idx.row(i));
          if (s > m) m = s;
        }
        return m;
      });
      const mean = best.reduce((a, b) => a + b, 0) / best.length;
      const std = Math.sqrt(best.reduce((a, b) => a + (b - mean) ** 2, 0) / best.length);
      semZByRule = std > 1e-6 ? best.map((b) => (b - mean) / std) : null;
    } catch {
      semZByRule = null;
    }
  }
  const repo = localSkillsRepo();
  const out = [];
  RULES.forEach((rule, ri) => {
    if (installed.has(rule.skill)) return;
    let mentions = 0;
    const found = [];
    for (const kw of rule.keywords) {
      const re = new RegExp(`(?<![\\p{L}\\p{N}-])${kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}-])`, "gu");
      const count = (corpus.match(re) ?? []).length;
      if (count > 0) found.push(kw);
      mentions += count;
    }
    const semZ = semZByRule ? semZByRule[ri] : 0;
    const semStrong = semZ >= SEM_Z_WEAK;
    const qualifies = mentions >= MIN_MENTIONS || mentions >= 1 && semZ >= SEM_Z_WEAK || semZ >= SEM_Z_STRONG;
    if (!qualifies) return;
    const local = repo ? fs.existsSync(path.join(repo, rule.skill)) : false;
    const parts = [];
    if (found.length) parts.push(`${mentions} menciones de ${found.slice(0, 3).join(", ")}`);
    if (semStrong) parts.push(`afinidad sem\xE1ntica alta (z=${semZ.toFixed(1)})`);
    out.push({
      skill: rule.skill,
      mentions,
      // el z-score reordena: una skill que sobresale semánticamente sube aunque
      // tenga pocas menciones literales
      score: mentions + (semStrong ? Math.min(semZ, 4) * 1.5 : 0),
      reason: parts.length ? `detect\xE9 ${parts.join(" + ")} en la b\xF3veda` : `afinidad sem\xE1ntica (z=${semZ.toFixed(1)})`,
      source: local ? "local" : "skills.sh"
    });
  });
  return out.sort((a, b) => b.score - a.score);
}
function installSkill(rec, targetDir) {
  fs.mkdirSync(targetDir, { recursive: true });
  const dest = path.join(targetDir, rec.skill);
  if (fs.existsSync(dest)) return { ok: true, detail: "ya instalada" };
  if (rec.source === "local") {
    const repo = localSkillsRepo();
    if (!repo) return { ok: false, detail: "repo local no configurado (ale config set skills.repo <ruta>)" };
    try {
      fs.cpSync(path.join(repo, rec.skill), dest, { recursive: true });
      return { ok: true, detail: `copiada desde ${repo}` };
    } catch (e) {
      return { ok: false, detail: `error copiando: ${e.message}` };
    }
  }
  try {
    execFileSync("npx", ["--yes", "skills", "add", rec.skill, "--yes"], {
      stdio: "pipe",
      timeout: 12e4,
      cwd: path.dirname(targetDir)
    });
    return { ok: true, detail: "instalada desde skills.sh" };
  } catch {
    return {
      ok: false,
      detail: `no disponible en skills.sh \u2014 instala manual: npx skills add <owner>/${rec.skill}`
    };
  }
}

// src/skills/evolve.ts
import fs2 from "fs";
import os2 from "os";
import path2 from "path";
var MAX_BODY_CHARS = 6e3;
var MAX_LESSONS = 12;
function skillTargetDir(projectDir, global) {
  return global ? path2.join(os2.homedir(), ".claude", "skills") : path2.join(projectDir, ".claude", "skills");
}
function noteBody(vault, rel) {
  try {
    return fs2.readFileSync(path2.join(vault.root, rel), "utf8").replace(/^---[\s\S]*?---\n/, "").trim();
  } catch {
    return "";
  }
}
function cleanScanNote(text) {
  return text.replace(/^[^\n]*`ale scan`[^\n]*\n+/g, "").replace(/\n*Proyecto: \[\[[^\]]+\]\]\s*$/g, "").trim();
}
function buildSkill(vault, projectName) {
  const idx = VaultIndex.load(vault);
  const slug = slugify(projectName);
  const byTitle = (prefix) => idx.notesByTag("map").find((n) => n.title.toLowerCase() === `${prefix} - ${projectName}`.toLowerCase());
  const flujoNote = byTitle("Flujo");
  const convNote = byTitle("Convenciones");
  const mapaNote = byTitle("Mapa");
  const apiNote = byTitle("API");
  const todasLecciones = idx.notesByTag("lesson").sort((a, b) => (b.hits ?? 1) - (a.hits ?? 1));
  const propias = todasLecciones.filter((n) => n.tags.includes(projectName) || n.rel.includes(slug));
  const lecciones = (propias.length > 0 ? propias : todasLecciones).slice(0, MAX_LESSONS);
  if (!flujoNote && !convNote && !mapaNote && lecciones.length === 0) return null;
  const parts = [];
  parts.push(`# ${projectName}
`);
  parts.push(
    `Conocimiento vivo de este proyecto, destilado por Alexandria desde su b\xF3veda. Refl\xE9jalo al trabajar aqu\xED: evita re-explorar lo que ya est\xE1 mapeado.
`
  );
  if (convNote) {
    const t = cleanScanNote(noteBody(vault, convNote.rel));
    if (t) parts.push(`## Stack y convenciones

${t}
`);
  }
  if (flujoNote) {
    const t = cleanScanNote(noteBody(vault, flujoNote.rel));
    if (t) parts.push(`## Flujo de la aplicaci\xF3n

C\xF3mo recorre una petici\xF3n el sistema:

${t}
`);
  } else if (apiNote) {
    const t = cleanScanNote(noteBody(vault, apiNote.rel));
    if (t) parts.push(`## Superficie de API

${t}
`);
  }
  if (lecciones.length) {
    const items = lecciones.map((l) => {
      const cuerpo = cleanScanNote(noteBody(vault, l.rel)).split("\n").filter(Boolean).slice(0, 2).join(" ");
      const titulo = l.title.replace(/^Lección\s*-\s*/i, "");
      return `- **${titulo}** \u2014 ${cuerpo.slice(0, 240)}`;
    }).join("\n");
    parts.push(`## Lecciones aprendidas aqu\xED

Errores ya pagados: no los repitas.

${items}
`);
  }
  let body = parts.join("\n");
  if (body.length > MAX_BODY_CHARS) body = body.slice(0, MAX_BODY_CHARS) + "\n\n\u2026(truncado)\n";
  const skillName = slug.startsWith("proyecto-") ? slug : `proyecto-${slug}`;
  const desc = `Conocimiento vivo del proyecto ${projectName}: stack, convenciones, flujo de la aplicaci\xF3n y lecciones ya aprendidas. \xDAsala al trabajar en ${projectName} \u2014 antes de explorar el c\xF3digo o decidir arquitectura.`;
  const front = [
    "---",
    `name: ${skillName}`,
    `description: ${desc}`,
    "metadata:",
    "  author: alexandria",
    `  version: "${nextVersion(null)}"`,
    `  generated: ${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}`,
    "  source: ale skills evolve",
    "---",
    ""
  ].join("\n");
  const file = path2.join("SKILL.md");
  return {
    skillName,
    file,
    content: front + body.trimEnd() + "\n",
    previous: null,
    changed: true,
    sources: {
      flujo: Boolean(flujoNote),
      convenciones: Boolean(convNote),
      mapa: Boolean(mapaNote),
      lecciones: lecciones.length
    }
  };
}
function nextVersion(previous) {
  if (!previous) return "1.0.0";
  const m = previous.match(/version:\s*["']?(\d+)\.(\d+)\.(\d+)/);
  if (!m) return "1.0.0";
  return `${m[1]}.${Number(m[2]) + 1}.0`;
}
function evolveSkill(vault, projectName, targetDir) {
  const built = buildSkill(vault, projectName);
  if (!built) return null;
  const dir = path2.join(targetDir, built.skillName);
  const file = path2.join(dir, "SKILL.md");
  let previous = null;
  try {
    previous = fs2.readFileSync(file, "utf8");
  } catch {
  }
  let content = built.content;
  if (previous) {
    content = content.replace(/(\n {2}version: ")[^"]+(")/, `$1${nextVersion(previous)}$2`);
  }
  const norm = (s) => s.replace(/^ {2}(?:version|generated):.*$/gm, "").trim();
  return {
    ...built,
    file,
    content,
    previous,
    changed: !previous || norm(previous) !== norm(content)
  };
}
function writeSkill(result) {
  fs2.mkdirSync(path2.dirname(result.file), { recursive: true });
  fs2.writeFileSync(result.file, result.content);
}
function simpleDiff(previous, next) {
  if (!previous) return next.split("\n").map((l) => `+ ${l}`);
  const a = previous.split("\n");
  const b = next.split("\n");
  const setA = new Set(a);
  const setB = new Set(b);
  const out = [];
  for (const l of a) if (!setB.has(l)) out.push(`- ${l}`);
  for (const l of b) if (!setA.has(l)) out.push(`+ ${l}`);
  return out;
}

// src/core/agents.ts
import fs3 from "fs";
import os3 from "os";
import path3 from "path";
import { execFileSync as execFileSync2 } from "child_process";
var portableMode = false;
function setPortableMode(on) {
  portableMode = on;
}
var serverCmd = () => serverCommand(portableMode);
function readJsonSafe(file) {
  try {
    return JSON.parse(fs3.readFileSync(file, "utf8"));
  } catch {
    if (fs3.existsSync(file)) throw new Error(`no pude parsear ${file} \u2014 rev\xEDsalo manualmente`);
    return {};
  }
}
function writeJson(file, data) {
  fs3.mkdirSync(path3.dirname(file), { recursive: true });
  fs3.writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
}
function mergeMcpServers(file, key = "mcpServers") {
  try {
    const cfg = readJsonSafe(file);
    const servers = cfg[key] ?? {};
    servers["alexandria"] = serverCmd();
    cfg[key] = servers;
    writeJson(file, cfg);
    return { ok: true, file };
  } catch (e) {
    return { ok: false, file, detail: e.message };
  }
}
function removeMcpEntry(file, key = "mcpServers") {
  try {
    const cfg = JSON.parse(fs3.readFileSync(file, "utf8"));
    if (!cfg[key]?.alexandria) return false;
    delete cfg[key].alexandria;
    if (Object.keys(cfg[key]).length === 0) delete cfg[key];
    writeJson(file, cfg);
    return true;
  } catch {
    return false;
  }
}
function home(...p) {
  return path3.join(os3.homedir(), ...p);
}
function replaceTomlTable(text, table, block) {
  const lines = text.split("\n");
  const isHeader = (l) => /^\s*\[/.test(l);
  const belongsToTable = (l) => {
    const m = l.match(/^\s*\[+\s*([^\]]+?)\s*\]+/);
    if (!m) return false;
    const name = m[1].trim();
    return name === table || name.startsWith(`${table}.`);
  };
  const out = [];
  let i = 0;
  let replaced = false;
  while (i < lines.length) {
    if (belongsToTable(lines[i])) {
      if (!replaced) {
        out.push(...block.replace(/\n+$/, "").split("\n"));
        replaced = true;
      }
      i++;
      while (i < lines.length && !isHeader(lines[i])) i++;
      continue;
    }
    out.push(lines[i]);
    i++;
  }
  let result = out.join("\n");
  if (!replaced) {
    result = result.trimEnd() + (result.trim() ? "\n\n" : "") + block;
  }
  return result.replace(/\n{3,}/g, "\n\n");
}
function vscodeUserDir() {
  if (process.platform === "darwin") return home("Library", "Application Support", "Code", "User");
  if (process.platform === "win32") return path3.join(process.env.APPDATA ?? home("AppData", "Roaming"), "Code", "User");
  return home(".config", "Code", "User");
}
function hasCopilotChatExtension() {
  try {
    return fs3.readdirSync(home(".vscode", "extensions")).some((d) => d.toLowerCase().startsWith("github.copilot-chat"));
  } catch {
    return false;
  }
}
var AGENTS = [
  {
    id: "claude",
    name: "Claude Code",
    supportsProject: true,
    detect: () => fs3.existsSync(home(".claude")),
    hooks: "claude",
    unregister: (scope, projectDir) => scope === "project" ? removeMcpEntry(path3.join(projectDir, ".mcp.json")) : removeMcpEntry(home(".claude.json")),
    register(scope, projectDir) {
      if (scope === "project") return mergeMcpServers(path3.join(projectDir, ".mcp.json"));
      return mergeMcpServers(home(".claude.json"));
    }
  },
  {
    id: "cursor",
    name: "Cursor",
    supportsProject: true,
    detect: () => fs3.existsSync(home(".cursor")),
    hooks: "cursor",
    unregister: (scope, projectDir) => removeMcpEntry(scope === "project" ? path3.join(projectDir, ".cursor", "mcp.json") : home(".cursor", "mcp.json")),
    register(scope, projectDir) {
      const file = scope === "project" ? path3.join(projectDir, ".cursor", "mcp.json") : home(".cursor", "mcp.json");
      return mergeMcpServers(file);
    }
  },
  {
    id: "opencode",
    name: "OpenCode",
    supportsProject: true,
    detect: () => fs3.existsSync(home(".config", "opencode")) || fs3.existsSync(home(".opencode")),
    hooks: "opencode",
    unregister: (scope, projectDir) => removeMcpEntry(scope === "project" ? path3.join(projectDir, "opencode.json") : home(".config", "opencode", "opencode.json"), "mcp"),
    register(scope, projectDir) {
      const file = scope === "project" ? path3.join(projectDir, "opencode.json") : home(".config", "opencode", "opencode.json");
      try {
        const cfg = readJsonSafe(file);
        cfg["$schema"] ??= "https://opencode.ai/config.json";
        const mcp = cfg["mcp"] ?? {};
        mcp["alexandria"] = { type: "local", command: [serverCmd().command, ...serverCmd().args], enabled: true };
        cfg["mcp"] = mcp;
        writeJson(file, cfg);
        return { ok: true, file };
      } catch (e) {
        return { ok: false, file, detail: e.message };
      }
    }
  },
  {
    id: "windsurf",
    name: "Windsurf (legacy \u2192 Devin)",
    supportsProject: false,
    detect: () => fs3.existsSync(home(".codeium", "windsurf")),
    legacy: true,
    unregister: () => removeMcpEntry(home(".codeium", "windsurf", "mcp_config.json")),
    register() {
      return mergeMcpServers(home(".codeium", "windsurf", "mcp_config.json"));
    }
  },
  {
    id: "devin",
    name: "Devin CLI (Cognition)",
    supportsProject: true,
    // El CLI vive en ~/.local/bin/devin y guarda config MCP por proyecto en .devin/
    detect: () => fs3.existsSync(home(".devin")) || fs3.existsSync(home(".local", "bin", "devin")),
    unregister: (scope, projectDir) => removeMcpEntry(path3.join(scope === "project" ? projectDir : home(), ".devin", "mcp_config.local.json")),
    register(scope, projectDir) {
      const dir = scope === "project" ? projectDir : home();
      const file = path3.join(dir, ".devin", "mcp_config.local.json");
      try {
        const cfg = readJsonSafe(file);
        const servers = cfg["mcpServers"] ?? {};
        servers["alexandria"] = { ...serverCmd(), transport: "stdio" };
        cfg["mcpServers"] = servers;
        writeJson(file, cfg);
        return { ok: true, file };
      } catch (e) {
        return { ok: false, file, detail: e.message };
      }
    }
  },
  {
    id: "cline",
    name: "Cline (VS Code)",
    supportsProject: false,
    detect: () => fs3.existsSync(path3.join(vscodeUserDir(), "globalStorage", "saoudrizwan.claude-dev")),
    unregister: () => removeMcpEntry(path3.join(vscodeUserDir(), "globalStorage", "saoudrizwan.claude-dev", "settings", "cline_mcp_settings.json")),
    register() {
      const file = path3.join(
        vscodeUserDir(),
        "globalStorage",
        "saoudrizwan.claude-dev",
        "settings",
        "cline_mcp_settings.json"
      );
      return mergeMcpServers(file);
    }
  },
  {
    id: "codex",
    name: "Codex CLI (OpenAI)",
    // Codex lee también <repo>/.codex/config.toml cuando el proyecto es de confianza
    supportsProject: true,
    detect: () => fs3.existsSync(home(".codex")),
    hooks: "codex",
    unregister: (scope, projectDir) => {
      const file = scope === "project" ? path3.join(projectDir, ".codex", "config.toml") : home(".codex", "config.toml");
      try {
        const text = fs3.readFileSync(file, "utf8");
        if (!/\[mcp_servers\.alexandria\]/.test(text)) return false;
        fs3.writeFileSync(file, replaceTomlTable(text, "mcp_servers.alexandria", "").trimEnd() + "\n");
        return true;
      } catch {
        return false;
      }
    },
    register(scope, projectDir) {
      const file = scope === "project" ? path3.join(projectDir, ".codex", "config.toml") : home(".codex", "config.toml");
      const { command: command2, args } = serverCmd();
      const tomlArgs = args.map((a) => `"${a.replace(/\\/g, "\\\\")}"`).join(", ");
      const block = `[mcp_servers.alexandria]
command = "${command2}"
args = [${tomlArgs}]
`;
      try {
        let text = "";
        try {
          text = fs3.readFileSync(file, "utf8");
        } catch {
        }
        text = replaceTomlTable(text, "mcp_servers.alexandria", block);
        fs3.mkdirSync(path3.dirname(file), { recursive: true });
        fs3.writeFileSync(file, text);
        return { ok: true, file };
      } catch (e) {
        return { ok: false, file, detail: e.message };
      }
    }
  },
  {
    id: "gemini",
    name: "Gemini CLI",
    supportsProject: true,
    detect: () => fs3.existsSync(home(".gemini")),
    hooks: "gemini",
    unregister: (scope, projectDir) => removeMcpEntry(scope === "project" ? path3.join(projectDir, ".gemini", "settings.json") : home(".gemini", "settings.json")),
    register(scope, projectDir) {
      const file = scope === "project" ? path3.join(projectDir, ".gemini", "settings.json") : home(".gemini", "settings.json");
      return mergeMcpServers(file);
    }
  },
  {
    id: "openclaw",
    name: "OpenClaw",
    supportsProject: false,
    detect: () => fs3.existsSync(home(".openclaw")),
    unregister: () => removeMcpEntry(home(".openclaw", "openclaw.json")),
    register() {
      const file = home(".openclaw", "openclaw.json");
      try {
        const cfg = readJsonSafe(file);
        const servers = cfg["mcpServers"] ?? {};
        servers["alexandria"] = { ...serverCmd(), transport: "stdio" };
        cfg["mcpServers"] = servers;
        writeJson(file, cfg);
        return { ok: true, file, detail: "reinicia el gateway de OpenClaw para que lo tome" };
      } catch (e) {
        return { ok: false, file, detail: e.message };
      }
    }
  },
  {
    id: "hermes",
    name: "Hermes Agent (Nous)",
    supportsProject: false,
    detect: () => fs3.existsSync(home(".hermes")),
    register() {
      const file = home(".hermes", "config.yaml");
      try {
        execFileSync2("hermes", ["mcp", "add", "alexandria", "--command", serverCmd().command, "--args", serverCmd().args.join(" ")], {
          stdio: "pipe",
          timeout: 15e3,
          shell: process.platform === "win32"
          // en Windows los binarios globales de npm son shims .cmd/.ps1
        });
        return { ok: true, file, detail: "v\xEDa hermes mcp add" };
      } catch {
      }
      try {
        let text = "";
        try {
          text = fs3.readFileSync(file, "utf8");
        } catch {
        }
        if (/^\s*alexandria:/m.test(text)) return { ok: true, file, detail: "ya registrado" };
        const hc = serverCmd();
        const entry = `  alexandria:
    type: stdio
    command: ${hc.command}
    args:
${hc.args.map((a) => `      - "${a}"`).join("\n")}
`;
        if (/^mcp_servers:\s*$/m.test(text)) {
          text = text.replace(/^mcp_servers:\s*$/m, (m) => `${m}
${entry.trimEnd()}`);
        } else if (/^mcp_servers:/m.test(text)) {
          return { ok: false, file, detail: "mcp_servers ya existe con formato no est\xE1ndar \u2014 agr\xE9galo manual o usa `hermes mcp add`" };
        } else {
          text = text.trimEnd() + (text.trim() ? "\n\n" : "") + "mcp_servers:\n" + entry;
        }
        fs3.mkdirSync(path3.dirname(file), { recursive: true });
        fs3.writeFileSync(file, text);
        return { ok: true, file };
      } catch (e) {
        return { ok: false, file, detail: e.message };
      }
    }
  },
  {
    id: "vscode",
    name: "VS Code (Copilot)",
    supportsProject: true,
    // Señal REAL de soporte MCP: un mcp.json existente o la extensión de Copilot
    // Chat instalada. Antes bastaba con que existiera el User dir, así que
    // cualquiera con VS Code aparecía como agente detectado aunque no use MCP.
    detect: () => fs3.existsSync(path3.join(vscodeUserDir(), "mcp.json")) || hasCopilotChatExtension(),
    unregister: (scope, projectDir) => removeMcpEntry(scope === "project" ? path3.join(projectDir, ".vscode", "mcp.json") : path3.join(vscodeUserDir(), "mcp.json"), "servers"),
    register(scope, projectDir) {
      const file = scope === "project" ? path3.join(projectDir, ".vscode", "mcp.json") : path3.join(vscodeUserDir(), "mcp.json");
      try {
        const cfg = readJsonSafe(file);
        const servers = cfg["servers"] ?? {};
        servers["alexandria"] = { type: "stdio", ...serverCmd() };
        cfg["servers"] = servers;
        writeJson(file, cfg);
        return { ok: true, file };
      } catch (e) {
        return { ok: false, file, detail: e.message };
      }
    }
  }
];
function agentById(id) {
  return AGENTS.find((a) => a.id === id.toLowerCase().trim());
}
function resolveAgents(spec) {
  const s = spec.toLowerCase().trim();
  if (s === "all" || s === "todos") return AGENTS;
  if (s === "detected" || s === "detectados") return AGENTS.filter((a) => a.detect());
  return s.split(",").map((id) => agentById(id)).filter((a) => Boolean(a));
}

// src/core/harness-hooks.ts
import fs4 from "fs";
import os4 from "os";
import path4 from "path";
var HOOK_HARNESSES = ["codex", "gemini", "cursor", "opencode"];
var EVENTS = {
  // Codex: hooks GA desde 0.133; mismos nombres que Claude Code. Timeout en segundos.
  codex: [
    ["SessionStart", "on-session-start", 20],
    ["UserPromptSubmit", "on-prompt", 10],
    ["Stop", "on-stop", 30],
    ["PreCompact", "on-stop", 30]
  ],
  // Gemini: BeforeAgent trae el prompt; AfterAgent trae prompt + prompt_response.
  gemini: [
    ["SessionStart", "on-session-start", 20],
    ["BeforeAgent", "on-prompt", 10],
    ["AfterAgent", "on-stop", 30],
    ["PreCompress", "on-stop", 30]
  ],
  // Cursor: beforeSubmitPrompt no puede inyectar (solo continuar/bloquear) → ahí
  // solo se captura; afterAgentResponse trae el texto de la respuesta.
  cursor: [
    ["sessionStart", "on-session-start", 20],
    ["beforeSubmitPrompt", "on-prompt", 10],
    ["afterAgentResponse", "on-stop", 30]
  ]
};
function home2(...p) {
  return path4.join(os4.homedir(), ...p);
}
function hookFile(h, scope, projectDir) {
  const base = scope === "project" ? projectDir : os4.homedir();
  switch (h) {
    case "codex":
      return path4.join(base, ".codex", "hooks.json");
    case "gemini":
      return path4.join(base, ".gemini", "settings.json");
    case "cursor":
      return path4.join(base, ".cursor", "hooks.json");
    case "opencode":
      return scope === "project" ? path4.join(projectDir, ".opencode", "plugins", "alexandria.js") : home2(".config", "opencode", "plugins", "alexandria.js");
  }
}
function scriptPath(s) {
  return path4.join(distDir(), "hooks", `${s}.js`);
}
function command(s, h) {
  return `node "${scriptPath(s)}" --harness=${h}`;
}
var isOurs = (cmd) => typeof cmd === "string" && (cmd.includes("alexandria") || cmd.includes(distDir()));
function readJson(file) {
  try {
    return JSON.parse(fs4.readFileSync(file, "utf8"));
  } catch {
    if (fs4.existsSync(file)) throw new Error(`no pude parsear ${file} \u2014 rev\xEDsalo manualmente`);
    return {};
  }
}
function writeJson2(file, data) {
  fs4.mkdirSync(path4.dirname(file), { recursive: true });
  fs4.writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
}
function stripOurs(hooks, flat) {
  for (const ev of Object.keys(hooks)) {
    const list = Array.isArray(hooks[ev]) ? hooks[ev] : [];
    const kept = flat ? list.filter((c) => !isOurs(c.command)) : list.map((m) => ({ ...m, hooks: (m.hooks ?? []).filter((c) => !isOurs(c.command)) })).filter((m) => m.hooks.length > 0);
    if (kept.length > 0) hooks[ev] = kept;
    else delete hooks[ev];
  }
}
function registerHarnessHooks(h, scope, projectDir) {
  const file = hookFile(h, scope, projectDir);
  try {
    if (h === "opencode") {
      fs4.mkdirSync(path4.dirname(file), { recursive: true });
      fs4.writeFileSync(file, opencodePlugin());
      return { ok: true, file };
    }
    const cfg = readJson(file);
    const hooks = cfg.hooks ?? {};
    const flat = h === "cursor";
    stripOurs(hooks, flat);
    for (const [ev, script, secs] of EVENTS[h]) {
      const list = hooks[ev] ?? [];
      if (flat) {
        list.push({ command: command(script, h), timeout: secs });
      } else if (h === "gemini") {
        list.push({ hooks: [{ type: "command", name: `alexandria-${script}`, command: command(script, h), timeout: secs * 1e3 }] });
      } else {
        list.push({ hooks: [{ type: "command", command: command(script, h), timeout: secs }] });
      }
      hooks[ev] = list;
    }
    cfg.hooks = hooks;
    if (flat) cfg.version ??= 1;
    writeJson2(file, cfg);
    return {
      ok: true,
      file,
      detail: h === "codex" ? "abre Codex y aprueba los hooks con /hooks (Codex salta hooks no confiados)" : void 0
    };
  } catch (e) {
    return { ok: false, file, detail: e.message };
  }
}
function unregisterHarnessHooks(h, scope, projectDir) {
  const file = hookFile(h, scope, projectDir);
  try {
    if (!fs4.existsSync(file)) return false;
    if (h === "opencode") {
      fs4.rmSync(file, { force: true });
      return true;
    }
    const cfg = readJson(file);
    const hooks = cfg.hooks;
    if (!hooks) return false;
    const before = JSON.stringify(hooks);
    stripOurs(hooks, h === "cursor");
    if (JSON.stringify(hooks) === before) return false;
    if (Object.keys(hooks).length === 0) delete cfg.hooks;
    writeJson2(file, cfg);
    return true;
  } catch {
    return false;
  }
}
function opencodePlugin() {
  const scripts = {
    session: scriptPath("on-session-start"),
    prompt: scriptPath("on-prompt"),
    stop: scriptPath("on-stop")
  };
  return `// Alexandria \u2014 plugin de OpenCode (generado por \`ale agents opencode\`; se sobrescribe al re-registrar).
// Captura prompts/sesiones en la b\xF3veda e inyecta contexto relevante en el system prompt.
import { execFile } from 'node:child_process';

const SCRIPTS = ${JSON.stringify(scripts, null, 2)};
const CLI = ${JSON.stringify(path4.join(distDir(), "cli.js"))};

function run(script, payload, timeoutMs) {
  return new Promise((resolve) => {
    const child = execFile('node', [script, '--harness=opencode'], { timeout: timeoutMs, windowsHide: true }, (_e, stdout) =>
      resolve(typeof stdout === 'string' ? stdout.trim() : '')
    );
    child.stdin?.end(JSON.stringify(payload));
  });
}

// Pliega una salida grande de shell; devuelve '' si no conviene o falla.
function fold(output, command, exit, cwd) {
  if (typeof output !== 'string' || output.length <= 2048) return Promise.resolve('');
  return new Promise((resolve) => {
    const child = execFile('node', [CLI, 'run', '--stdin', '--command', command, '--exit', String(exit)], { cwd, timeout: 8000, windowsHide: true, maxBuffer: 1 << 20 }, (_e, stdout) => {
      const folded = typeof stdout === 'string' ? stdout.trim() : '';
      resolve(folded && folded.length < output.length ? folded : '');
    });
    child.stdin?.end(output);
  });
}

// \u2500\u2500 OpenCode 2 \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
async function setup(ctx) {
  const cwd = ctx.location.directory;
  const digest = new Map(); // sessionID \u2192 contexto de inicio
  const turn = new Map(); // sessionID \u2192 contexto del prompt actual
  const lastPrompt = new Map();

  // V2 no tiene hook de inicio de sesi\xF3n: el digest se pide en el primer prompt.
  await ctx.session.hook('prompt', async (event) => {
    try {
      const id = event.sessionID;
      const prompt = String(event.prompt?.text ?? '').trim();
      if (!prompt) return;
      lastPrompt.set(id, prompt);
      if (!digest.has(id)) digest.set(id, await run(SCRIPTS.session, { session_id: id, cwd, source: 'startup' }, 15000));
      turn.set(id, await run(SCRIPTS.prompt, { session_id: id, cwd, prompt }, 8000));
    } catch {
      /* Alexandria jam\xE1s rompe la sesi\xF3n */
    }
  });

  await ctx.session.hook('context', (event) => {
    for (const text of [digest.get(event.sessionID), turn.get(event.sessionID)]) {
      if (text) event.system.push({ type: 'text', text });
    }
  });

  await ctx.tool.hook('execute.after', async (event) => {
    try {
      if (event.tool !== 'shell' && event.tool !== 'bash') return;
      const result = event.result;
      const output = result?.output?.output;
      const exit = Number(result?.output?.exitCode ?? result?.metadata?.exit ?? 0) || 0;
      const folded = await fold(output, String(event.input?.command ?? ''), exit, cwd);
      if (!folded) return;
      result.output.output = folded;
      for (const part of result.content ?? []) {
        if (part?.type === 'text' && part.text === output) part.text = folded;
      }
    } catch {
      /* sin plegado: la salida original sigue intacta */
    }
  });

  const abort = new AbortController();
  void (async () => {
    for await (const event of ctx.event.subscribe({ signal: abort.signal })) {
      const sessionID = event.data?.sessionID;
      // solo las sesiones que pasaron por esta instancia (los eventos son globales)
      if (event.type !== 'session.execution.succeeded' || !lastPrompt.has(sessionID)) continue;
      try {
        const messages = await ctx.session.context({ sessionID });
        const last = [...messages].reverse().find((m) => m.type === 'assistant' && m.content?.some((c) => c.type === 'text' && c.text));
        const answer = last?.content.filter((c) => c.type === 'text').map((c) => c.text).join('\\n').trim();
        if (answer) await run(SCRIPTS.stop, { session_id: sessionID, cwd, prompt: lastPrompt.get(sessionID), last_assistant_message: answer }, 25000);
      } catch {
        /* sin captura este turno */
      }
    }
  })().catch(() => {});
  return () => abort.abort();
}

// \u2500\u2500 OpenCode 1.x \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
const server = async ({ directory }) => {
  const digest = new Map(); // sessionID \u2192 contexto de inicio
  const turn = new Map(); // sessionID \u2192 contexto del prompt actual
  const lastPrompt = new Map();
  const roles = new Map(); // messageID \u2192 role
  const texts = new Map(); // messageID \u2192 texto acumulado
  const lastAssistant = new Map(); // sessionID \u2192 messageID

  return {
    event: async ({ event }) => {
      try {
        const p = event?.properties ?? {};
        if (event.type === 'session.created') {
          const id = p.info?.id ?? p.sessionID;
          if (id) digest.set(id, await run(SCRIPTS.session, { session_id: id, cwd: directory, source: 'startup' }, 15000));
        } else if (event.type === 'message.updated' && p.info?.id) {
          roles.set(p.info.id, p.info.role);
          if (p.info.role === 'assistant' && p.info.sessionID) lastAssistant.set(p.info.sessionID, p.info.id);
        } else if (event.type === 'message.part.updated' && p.part?.type === 'text' && !p.part.synthetic) {
          texts.set(p.part.messageID, p.part.text ?? '');
        } else if (event.type === 'session.idle' && p.sessionID) {
          const mid = lastAssistant.get(p.sessionID);
          const answer = mid ? texts.get(mid) : '';
          if (answer) {
            await run(SCRIPTS.stop, { session_id: p.sessionID, cwd: directory, prompt: lastPrompt.get(p.sessionID) ?? '', last_assistant_message: answer }, 25000);
          }
        }
      } catch {
        /* Alexandria jam\xE1s rompe la sesi\xF3n */
      }
    },
    'chat.message': async (input, output) => {
      try {
        const prompt = (output?.parts ?? []).filter((x) => x?.type === 'text' && !x.synthetic).map((x) => x.text).join('\\n').trim();
        if (!prompt) return;
        lastPrompt.set(input.sessionID, prompt);
        turn.set(input.sessionID, await run(SCRIPTS.prompt, { session_id: input.sessionID, cwd: directory, prompt }, 8000));
      } catch {
        /* sin contexto este turno */
      }
    },
    // Salida grande de bash \u2192 plegada (errores + resumen + final; completa en disco).
    // Aqu\xED s\xED cubre comandos que fallan: OpenCode deja reescribir output.output.
    'tool.execute.after': async (input, output) => {
      try {
        if (input?.tool !== 'bash') return;
        const exit = Number(output.metadata?.exit ?? output.metadata?.exitCode ?? 0) || 0;
        const folded = await fold(output.output, String(input.args?.command ?? ''), exit, directory);
        if (folded) output.output = folded;
      } catch {
        /* sin plegado: la salida original sigue intacta */
      }
    },
    'experimental.chat.system.transform': async (input, output) => {
      if (!Array.isArray(output?.system) || !input?.sessionID) return;
      const d = digest.get(input.sessionID);
      const t = turn.get(input.sessionID);
      if (d) output.system.push(d);
      if (t) output.system.push(t);
    }
  };
};

// Solo export default: OpenCode registra CADA funci\xF3n exportada como plugin.
export default { id: 'alexandria', setup, server };
`;
}

// src/cli/banner.ts
var ART = [
  "\u2584\u2580\u2588 \u2588\u2591\u2591 \u2588\u2580\u2580 \u2580\u2584\u2580 \u2584\u2580\u2588 \u2588\u2584\u2591\u2588 \u2588\u2580\u2584 \u2588\u2580\u2588 \u2588 \u2584\u2580\u2588",
  "\u2588\u2580\u2588 \u2588\u2584\u2584 \u2588\u2588\u2584 \u2588\u2591\u2588 \u2588\u2580\u2588 \u2588\u2591\u2580\u2588 \u2588\u2584\u2580 \u2588\u2580\u2584 \u2588 \u2588\u2580\u2588"
];
var TAGLINE = "\u{1F3DB}  B\xF3veda de conocimiento local \xB7 creada por Ureck";
var BAND = [45, 51, 87, 123, 159, 195, 230, 220];
var BASE = 30;
var esc = (c) => `\x1B[${c}`;
var fg = (n) => esc(`38;5;${n}m`);
var RESET = esc("0m");
var HIDE = esc("?25l");
var SHOW = esc("?25h");
var UP = (n) => esc(`${n}A`);
var sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function paintFrame(band) {
  const half = Math.floor(BAND.length / 2);
  return ART.map((line) => {
    let out = "  ";
    const chars = [...line];
    for (let i = 0; i < chars.length; i++) {
      const d = Math.abs(i - band);
      out += d <= half ? fg(BAND[Math.min(BAND.length - 1, half + (band - i))] ?? BAND[0]) + chars[i] : fg(BASE) + chars[i];
    }
    return out + RESET;
  }).join("\n");
}
async function showBanner(animate) {
  const tty = process.stdout.isTTY && !process.env.CI && process.env.TERM !== "dumb";
  const doAnim = animate ?? tty;
  const width = [...ART[0]].length;
  console.log();
  if (!doAnim || !tty) {
    for (const line of ART) console.log("  " + fg(51) + line + RESET);
    console.log("  " + fg(245) + TAGLINE + RESET + "\n");
    return;
  }
  process.stdout.write(HIDE);
  try {
    process.stdout.write(paintFrame(-99) + "\n");
    const half = Math.floor(BAND.length / 2);
    for (let pass = 0; pass < 2; pass++) {
      for (let band = -half; band <= width + half; band += 2) {
        process.stdout.write(UP(ART.length) + "\r" + paintFrame(band) + "\n");
        await sleep(pass === 0 ? 22 : 14);
      }
    }
    process.stdout.write(UP(ART.length) + "\r" + paintFrame(-99) + "\n");
    const tag = [...TAGLINE];
    process.stdout.write("  " + fg(245));
    for (const ch of tag) {
      process.stdout.write(ch);
      await sleep(9);
    }
    process.stdout.write(RESET + "\n\n");
  } finally {
    process.stdout.write(SHOW);
  }
}

// src/core/setup.ts
import fs5 from "fs";
import os5 from "os";
import path5 from "path";
import { execFileSync as execFileSync3 } from "child_process";
var PERSONAL_CONFIG_FILES = [
  ".vault.json",
  ".mcp.json",
  ".cursor/mcp.json",
  "opencode.json",
  ".vscode/mcp.json",
  ".gemini/settings.json",
  ".devin/mcp_config.local.json",
  // hooks/MCP por proyecto de los demás arneses: llevan rutas de esta máquina
  ".codex/hooks.json",
  ".codex/config.toml",
  ".cursor/hooks.json",
  ".opencode/plugins/alexandria.js"
];
function ensureGitignore(projectDir, vaultRoot) {
  if (!fs5.existsSync(path5.join(projectDir, ".git"))) return null;
  const entries = [];
  const rel = path5.relative(projectDir, vaultRoot);
  if (!rel.startsWith("..")) entries.push(`${rel.split(path5.sep).join("/")}/`);
  entries.push(...PERSONAL_CONFIG_FILES);
  const file = path5.join(projectDir, ".gitignore");
  let text = "";
  try {
    text = fs5.readFileSync(file, "utf8");
  } catch {
  }
  const has = (e) => text.split("\n").some((l) => l.trim() === e || l.trim() === e.replace(/\/$/, ""));
  const missing = entries.filter((e) => !has(e));
  if (missing.length === 0) return null;
  const block = `${text.trimEnd()}

# Alexandria (conocimiento y config personal \u2014 no del repo)
${missing.join("\n")}
`;
  fs5.writeFileSync(file, text.trim() ? block : block.trimStart());
  return file;
}
function untrackPersonalConfigs(projectDir) {
  if (!fs5.existsSync(path5.join(projectDir, ".git"))) return [];
  const untracked = [];
  for (const f of PERSONAL_CONFIG_FILES) {
    if (!fs5.existsSync(path5.join(projectDir, f))) continue;
    try {
      const tracked = execFileSync3("git", ["ls-files", "--error-unmatch", f], {
        cwd: projectDir,
        stdio: ["ignore", "pipe", "ignore"]
      });
      if (tracked.toString().trim()) {
        execFileSync3("git", ["rm", "--cached", "--quiet", f], { cwd: projectDir, stdio: "ignore" });
        untracked.push(f);
      }
    } catch {
    }
  }
  return untracked;
}
var CLAUDE_MD_START = "<!-- alexandria:start -->";
var CLAUDE_MD_END = "<!-- alexandria:end -->";
var BLOCK = [
  CLAUDE_MD_START,
  "## Alexandria \u2014 b\xF3veda de conocimiento y Protocolo (uso por default)",
  "- ANTES de explorar c\xF3digo o re-derivar contexto: busca con la tool MCP `vault_search`; si la b\xF3veda ya lo sabe, \xFAsalo.",
  "- El Protocolo Alexandria es palanca, no l\xEDmite: tareas simples se responden directo, sin ceremonia. En tareas no triviales: `plan_create` (objetivo + Definition of Done) \u2192 ejecutar con toda tu capacidad \u2192 `task_verify` con evidencia real (la evidencia elimina errores, no frena) \u2192 si algo falla, `vault_search` por lecciones previas antes de re-debuggear \u2192 `lesson_extract` al resolver algo no obvio. Soluciones cacheadas se validan contra el c\xF3digo actual antes de reutilizarse.",
  "- Al descubrir arquitectura o decisiones: `vault_save` (con `[[wikilinks]]`; el t\xEDtulo `Mapa - <proyecto>` actualiza el mapa que se inyecta al iniciar sesi\xF3n).",
  "- Enriquece la b\xF3veda cuando el trabajo lo revele (no como tarea aparte): decisiones de arquitectura con su porqu\xE9 (por qu\xE9 X y no Y), qu\xE9 hace cada m\xF3dulo/feature al tocarlo, vocabulario propio del dominio, y errores no obvios con su fix (`lesson_extract`). Notas compactas: el objetivo es ahorrar tokens futuros, no escribir prosa.",
  "- Las notas `API - <proyecto>` / `Env - <proyecto>` / `Datos - <proyecto>` / `Convenciones - <proyecto>` / `Flujo - <proyecto>` (de `ale scan`) ya traen rutas, variables (solo nombres), esquema y flujo de peticiones \u2014 cons\xFAltalas por b\xFAsqueda antes de releer esos archivos.",
  "- `vault_related` trae conocimiento conectado sin releer archivos.",
  "- Tests/builds/installs con salida larga: `ale run -- <comando>` (devuelve errores + resumen + final y el mismo c\xF3digo de salida; lo completo con `ale run show <id> --grep \u2026`). Para explorar c\xF3digo: `code_outline` / `code_symbol` antes de leer archivos enteros.",
  "- PDF/DOCX/XLSX/CSV/HTML: nunca leas el archivo completo \u2014 `doc_ingest` (\xEDndice de secciones, ~200 tokens) y luego `doc_read` con las secciones o una pregunta.",
  CLAUDE_MD_END
].join("\n");
function instructionFiles(scope, projectDir) {
  if (scope === "project") {
    const claude = path5.join(projectDir, "CLAUDE.md");
    const agents = path5.join(projectDir, "AGENTS.md");
    let claudeText = "";
    try {
      claudeText = fs5.readFileSync(claude, "utf8");
    } catch {
    }
    return /^@AGENTS\.md\s*$/m.test(claudeText) ? [agents] : [claude, agents];
  }
  const files = [path5.join(os5.homedir(), ".claude", "CLAUDE.md")];
  for (const dir of [path5.join(os5.homedir(), ".codex"), path5.join(os5.homedir(), ".config", "opencode")]) {
    if (fs5.existsSync(dir)) files.push(path5.join(dir, "AGENTS.md"));
  }
  return files;
}
function writeBlock(file) {
  fs5.mkdirSync(path5.dirname(file), { recursive: true });
  let text = "";
  try {
    text = fs5.readFileSync(file, "utf8");
  } catch {
  }
  if (text.includes(CLAUDE_MD_START)) {
    const re = new RegExp(`${CLAUDE_MD_START}[\\s\\S]*?${CLAUDE_MD_END}`);
    text = text.replace(re, BLOCK);
  } else {
    text = (text.trimEnd() + "\n\n" + BLOCK + "\n").trimStart();
  }
  fs5.writeFileSync(file, text);
}
function configureClaudeMd(scope, projectDir) {
  const files = instructionFiles(scope, projectDir);
  for (const f of files) writeBlock(f);
  return files;
}
function removeClaudeMd(scope, projectDir) {
  const removed = [];
  for (const file of instructionFiles(scope, projectDir)) {
    let text;
    try {
      text = fs5.readFileSync(file, "utf8");
    } catch {
      continue;
    }
    if (!text.includes(CLAUDE_MD_START)) continue;
    const re = new RegExp(`\\n*${CLAUDE_MD_START}[\\s\\S]*?${CLAUDE_MD_END}\\n*`);
    const cleaned = text.replace(re, "\n").replace(/\n{3,}/g, "\n\n").trim();
    if (cleaned === "") fs5.rmSync(file, { force: true });
    else fs5.writeFileSync(file, cleaned + "\n");
    removed.push(file);
  }
  return removed;
}
var SKIP_DIRS = /* @__PURE__ */ new Set(["node_modules", ".git", ".next", "dist", "build", ".vault", ".claude", "coverage", "Alexandria", "KnowledgeVault"]);
function scanProject(vault, projectDir) {
  const name = path5.basename(projectDir);
  const mapFile = path5.join(vault.managed, "notes", `mapa-${slugify(name)}.md`);
  if (fs5.existsSync(mapFile)) return null;
  const parts = [`Mapa inicial generado por \`ale init\` (escaneo autom\xE1tico). Actual\xEDzalo con vault_save.`];
  try {
    const pkg = JSON.parse(fs5.readFileSync(path5.join(projectDir, "package.json"), "utf8"));
    const deps = Object.keys({ ...pkg.dependencies }).slice(0, 18);
    const dev = Object.keys({ ...pkg.devDependencies }).slice(0, 10);
    parts.push(`## Stack
${pkg.name ? `Paquete: ${pkg.name}` : ""}
- deps: ${deps.join(", ") || "\u2014"}
- dev: ${dev.join(", ") || "\u2014"}`);
    const scripts = Object.entries(pkg.scripts ?? {}).slice(0, 12);
    if (scripts.length) {
      parts.push(`## Comandos
${scripts.map(([k, v]) => `- \`npm run ${k}\` \u2014 ${v}`).join("\n")}`);
    }
  } catch {
  }
  const tree = [];
  const walk = (dir, depth, prefix) => {
    if (depth > 2 || tree.length > 60) return;
    let entries = [];
    try {
      entries = fs5.readdirSync(dir, { withFileTypes: true }).filter((e) => !e.name.startsWith(".") && !SKIP_DIRS.has(e.name));
    } catch {
      return;
    }
    for (const e of entries.filter((x) => x.isDirectory()).slice(0, 14)) {
      tree.push(`${prefix}${e.name}/`);
      walk(path5.join(dir, e.name), depth + 1, prefix + "  ");
    }
  };
  walk(projectDir, 1, "");
  if (tree.length) parts.push(`## Estructura
\`\`\`
${tree.join("\n")}
\`\`\``);
  try {
    const readme = fs5.readFileSync(path5.join(projectDir, "README.md"), "utf8");
    parts.push(`## README (extracto)
${readme.split("\n").slice(0, 15).join("\n")}`);
  } catch {
  }
  return upsertNote(vault.managed, {
    fixedName: `mapa-${slugify(name)}`,
    title: `Mapa - ${name}`,
    type: "map",
    tags: [name, "mapa"],
    dir: "notes",
    content: parts.join("\n\n")
  });
}

// src/core/scan.ts
import fs6 from "fs";
import path6 from "path";
var SKIP_DIRS2 = /* @__PURE__ */ new Set([
  "node_modules",
  ".git",
  ".next",
  "dist",
  "build",
  ".vault",
  ".claude",
  "coverage",
  "Alexandria",
  "KnowledgeVault",
  ".turbo",
  ".vercel",
  "out",
  "vendor"
]);
var SOURCE_EXT = /* @__PURE__ */ new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"]);
var MAX_FILES = 800;
var MAX_FILE_BYTES = 64 * 1024;
var MAX_DEPTH = 7;
var BASE_ENTRIES = 80;
var HARD_ENTRIES = 200;
function entryCap(rawCount) {
  const cfg = getConfigKey("scan.maxEntries");
  const n = typeof cfg === "number" ? cfg : typeof cfg === "string" ? parseInt(cfg, 10) : NaN;
  if (Number.isFinite(n) && n > 0) return n;
  return Math.min(Math.max(rawCount, BASE_ENTRIES), HARD_ENTRIES);
}
function capLines(lines, cap) {
  if (lines.length <= cap) return lines;
  return [
    ...lines.slice(0, cap),
    `\u2026 +${lines.length - cap} m\xE1s (trunca a ${cap}; sube con: ale config set scan.maxEntries <n>)`
  ];
}
var TRAVERSE_SAFETY = 2e4;
function collectSourceFiles(projectDir) {
  const candidates = [];
  let level = [projectDir];
  for (let depth = 0; depth <= MAX_DEPTH && level.length > 0 && candidates.length < TRAVERSE_SAFETY; depth++) {
    const next = [];
    for (const dir of level) {
      let entries = [];
      try {
        entries = fs6.readdirSync(dir, { withFileTypes: true });
      } catch {
        continue;
      }
      for (const e of entries) {
        if (e.name.startsWith(".") || SKIP_DIRS2.has(e.name)) continue;
        const full = path6.join(dir, e.name);
        if (e.isDirectory()) next.push(full);
        else if (e.isFile() && SOURCE_EXT.has(path6.extname(e.name))) {
          candidates.push(full);
          if (candidates.length >= TRAVERSE_SAFETY) break;
        }
      }
      if (candidates.length >= TRAVERSE_SAFETY) break;
    }
    level = next;
  }
  let chosen = candidates;
  if (candidates.length > MAX_FILES) {
    const groups = /* @__PURE__ */ new Map();
    for (const c of candidates) {
      const key = path6.relative(projectDir, c).split(path6.sep)[0];
      const g = groups.get(key);
      if (g) g.push(c);
      else groups.set(key, [c]);
    }
    const lists = [...groups.values()];
    chosen = [];
    for (let i = 0; chosen.length < MAX_FILES; i++) {
      let any = false;
      for (const list of lists) {
        if (i < list.length) {
          chosen.push(list[i]);
          any = true;
          if (chosen.length >= MAX_FILES) break;
        }
      }
      if (!any) break;
    }
  }
  const out = [];
  for (const full of chosen) {
    try {
      if (fs6.statSync(full).size > MAX_FILE_BYTES) continue;
      out.push({
        rel: path6.relative(projectDir, full).split(path6.sep).join("/"),
        content: fs6.readFileSync(full, "utf8")
      });
    } catch {
    }
  }
  return out;
}
var HTTP_METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"];
function appRoutePath(rel) {
  const m = rel.match(/(?:^|\/)app\/(.*)route\.[tj]sx?$/);
  if (!m) return "";
  const segs = m[1].split("/").filter((s) => s && !/^\(.*\)$/.test(s));
  return "/" + segs.join("/").replace(/\/$/, "");
}
var RAW_SAFETY = 1e3;
function scanApi(files) {
  const lines = [];
  for (const f of files) {
    if (lines.length >= RAW_SAFETY) break;
    if (/(^|\/)route\.[tj]sx?$/.test(f.rel) && /(^|\/)app\//.test(f.rel)) {
      const methods = HTTP_METHODS.filter(
        (m) => new RegExp(`export\\s+(?:async\\s+)?(?:function\\s+${m}\\b|const\\s+${m}\\s*=)`).test(f.content)
      );
      if (methods.length) lines.push(`- ${methods.join("/")} ${appRoutePath(f.rel)} \u2014 ${f.rel}`);
      continue;
    }
    const pagesApi = f.rel.match(/(?:^|\/)pages\/api\/(.+)\.[tj]sx?$/);
    if (pagesApi) {
      lines.push(`- handler /api/${pagesApi[1].replace(/\/index$/, "")} \u2014 ${f.rel}`);
      continue;
    }
    if (/^\s*['"]use server['"]/m.test(f.content.slice(0, 400))) {
      const fns = [...f.content.matchAll(/export\s+(?:async\s+)?function\s+(\w+)/g)].map((m) => m[1]);
      if (fns.length) lines.push(`- server actions: ${fns.slice(0, 8).join(", ")} \u2014 ${f.rel}`);
      continue;
    }
    const expressHits = [...f.content.matchAll(/\b(?:app|router|api)\.(get|post|put|patch|delete)\(\s*['"`]([^'"`]+)['"`]/g)];
    for (const h of expressHits.slice(0, 12)) {
      lines.push(`- ${h[1].toUpperCase()} ${h[2]} \u2014 ${f.rel}`);
      if (lines.length >= RAW_SAFETY) break;
    }
  }
  return lines;
}
function scanFlow(files) {
  const lines = [];
  for (const f of files) {
    if (!/(^|\/)(middleware|proxy)\.[tj]sx?$/.test(f.rel)) continue;
    const matcher = f.content.match(/matcher:\s*\[([^\]]+)\]/)?.[1] ?? f.content.match(/matcher:\s*['"`]([^'"`]+)/)?.[1];
    const rutas = matcher ? matcher.replace(/['"`\s]/g, " ").trim().split(/\s+/).slice(0, 6).join(", ") : "todas las rutas";
    const auth = /auth|session|token|jwt|cookie/i.test(f.content) ? " (verifica sesi\xF3n)" : "";
    lines.push(`- middleware protege: ${rutas}${auth} \u2014 ${f.rel}`);
  }
  for (const f of files) {
    if (lines.length >= RAW_SAFETY) break;
    const body = f.content.replace(/^\s*import[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, "");
    const isRoute = /(^|\/)route\.[tj]sx?$/.test(f.rel) && /(^|\/)app\//.test(f.rel);
    const isPagesApi = /(?:^|\/)pages\/api\//.test(f.rel);
    const isAction = /^\s*['"]use server['"]/m.test(f.content.slice(0, 400));
    if (!isRoute && !isPagesApi && !isAction) continue;
    const parts = [];
    if (isRoute) {
      const methods = HTTP_METHODS.filter(
        (m) => new RegExp(`export\\s+(?:async\\s+)?(?:function\\s+${m}\\b|const\\s+${m}\\s*=)`).test(f.content)
      );
      parts.push(`${methods.join("/") || "handler"} ${appRoutePath(f.rel)}`);
    } else if (isPagesApi) {
      parts.push(`handler /api/${f.rel.replace(/.*pages\/api\//, "").replace(/\.[tj]sx?$/, "")}`);
    } else {
      const fns = [...f.content.matchAll(/export\s+(?:async\s+)?function\s+(\w+)/g)].map((m) => m[1]);
      parts.push(`action ${fns.slice(0, 3).join("/") || "(an\xF3nima)"}`);
    }
    const authCall = body.match(
      /\b(require(?:Auth|User|Permiso|Permission|Role|Session)\w*|getServerSession|getSession|currentUser|verifyToken|getToken|auth)\s*\(\s*(["'`]([^"'`]+)["'`])?/
    );
    if (authCall) {
      parts.push(authCall[3] ? `auth: ${authCall[1]}(${authCall[3]})` : `auth: ${authCall[1]}`);
    }
    const datos = /* @__PURE__ */ new Set();
    for (const m of body.matchAll(/\bprisma\.(\w+)\.(\w+)/g)) datos.add(`${m[1]}.${m[2]}`);
    if (/\bdb\s*\.\s*(?:select|insert|update|delete)\s*\(/.test(body)) datos.add("drizzle");
    for (const m of body.matchAll(/\b(?:FROM|INTO|UPDATE|JOIN)\s+["'`]?(\w{3,})["'`]?/g)) datos.add(m[1].toLowerCase());
    for (const imp of f.content.matchAll(/import\s*\{([^}]+)\}\s*from\s*['"][^'"]*(?:queries|db|repository|dal|models?)['"]/g)) {
      for (const fn of imp[1].split(",").map((x) => x.trim().split(/\s+as\s+/)[0]).filter(Boolean)) datos.add(fn);
    }
    if (datos.size) parts.push(`datos: ${[...datos].slice(0, 4).join(", ")}${datos.size > 4 ? "\u2026" : ""}`);
    if (/\b(?:auditar|audit|logEvent)\s*\(/.test(body)) parts.push("audita");
    if (/\b(?:fetch|axios)\s*\(/.test(body)) parts.push("llama API externa");
    if (/\b(?:revalidatePath|revalidateTag|updateTag)\s*\(/.test(body)) parts.push("revalida cach\xE9");
    lines.push(`- ${parts.join(" \u2192 ")} \u2014 ${f.rel}`);
  }
  return lines;
}
function scanEnvNames(projectDir) {
  const seen = /* @__PURE__ */ new Map();
  for (const file of [".env.example", ".env", ".env.local"]) {
    let text;
    try {
      text = fs6.readFileSync(path6.join(projectDir, file), "utf8");
    } catch {
      continue;
    }
    for (const line of text.split("\n")) {
      const m = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=/);
      if (m && !seen.has(m[1])) seen.set(m[1], file);
    }
  }
  return [...seen.entries()].map(([name, src]) => `- ${name} (${src})`);
}
function scanDataSchema(projectDir, files) {
  const lines = [];
  try {
    const schema = fs6.readFileSync(path6.join(projectDir, "prisma", "schema.prisma"), "utf8");
    for (const m of schema.matchAll(/model\s+(\w+)\s*\{([^}]*)\}/g)) {
      const fields = m[2].split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("@@") && !l.startsWith("//")).map((l) => l.split(/\s+/)[0]);
      const shown = fields.slice(0, 8).join(", ");
      lines.push(`- model ${m[1]}: ${shown}${fields.length > 8 ? ` (+${fields.length - 8})` : ""} \u2014 prisma/schema.prisma`);
    }
  } catch {
  }
  for (const f of files.filter((x) => /schema/i.test(x.rel))) {
    for (const m of f.content.matchAll(/\b(?:pg|mysql|sqlite)Table\(\s*['"`](\w+)['"`]/g)) {
      lines.push(`- table ${m[1]} (drizzle) \u2014 ${f.rel}`);
    }
  }
  const migDirs = ["migrations", "db/migrations", "drizzle", "supabase/migrations"];
  for (const dir of migDirs) {
    let sqlFiles = [];
    try {
      sqlFiles = fs6.readdirSync(path6.join(projectDir, dir)).filter((f) => f.endsWith(".sql")).slice(0, 30);
    } catch {
      continue;
    }
    const tables = /* @__PURE__ */ new Set();
    for (const f of sqlFiles) {
      try {
        const sql = fs6.readFileSync(path6.join(projectDir, dir, f), "utf8");
        for (const m of sql.matchAll(/CREATE TABLE (?:IF NOT EXISTS )?["'`]?(\w+)/gi)) tables.add(m[1]);
      } catch {
      }
    }
    if (tables.size) lines.push(`- tablas (${dir}/*.sql): ${[...tables].slice(0, 20).join(", ")}`);
  }
  return lines;
}
function scanConventions(projectDir) {
  const lines = [];
  const has = (f) => fs6.existsSync(path6.join(projectDir, f));
  const pm = has("bun.lockb") || has("bun.lock") ? "bun" : has("pnpm-lock.yaml") ? "pnpm" : has("yarn.lock") ? "yarn" : has("package-lock.json") ? "npm" : null;
  if (pm) lines.push(`- gestor de paquetes: ${pm}`);
  let pkg = {};
  try {
    pkg = JSON.parse(fs6.readFileSync(path6.join(projectDir, "package.json"), "utf8"));
  } catch {
  }
  if (pkg.workspaces || has("pnpm-workspace.yaml") || has("turbo.json")) lines.push("- monorepo: s\xED (workspaces)");
  try {
    const ts = JSON.parse(fs6.readFileSync(path6.join(projectDir, "tsconfig.json"), "utf8"));
    const co = ts.compilerOptions ?? {};
    lines.push(`- TypeScript${co.strict ? " strict" : ""}`);
    const paths = Object.keys(co.paths ?? {}).slice(0, 5);
    if (paths.length) lines.push(`- alias de imports: ${paths.join(", ")}`);
  } catch {
  }
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  const fw = [];
  if (deps?.next) fw.push("Next.js");
  if (deps?.astro) fw.push("Astro");
  if (deps?.expo || deps?.["react-native"]) fw.push("React Native/Expo");
  if (deps?.hono) fw.push("Hono");
  if (deps?.express) fw.push("Express");
  if (deps?.["@nestjs/core"]) fw.push("NestJS");
  if (deps?.vue) fw.push("Vue");
  if (deps?.svelte) fw.push("Svelte");
  if (fw.length) lines.push(`- framework: ${fw.join(", ")}`);
  return lines;
}
function linkMapToScans(vault, name, titles) {
  if (titles.length === 0) return;
  const mapFile = path6.join(vault.managed, "notes", `mapa-${slugify(name)}.md`);
  try {
    const text = fs6.readFileSync(mapFile, "utf8");
    if (text.includes("Contexto ampliado:")) return;
    fs6.appendFileSync(mapFile, `
Contexto ampliado: ${titles.map((t) => `[[${t}]]`).join(" \xB7 ")}
`);
  } catch {
  }
}
function scanAll(vault, projectDir) {
  const name = path6.basename(projectDir);
  const gitignored = ensureGitignore(projectDir, vault.root) !== null;
  try {
    untrackPersonalConfigs(projectDir);
  } catch {
  }
  try {
    scanProject(vault, projectDir);
  } catch {
  }
  let files = [];
  try {
    files = collectSourceFiles(projectDir);
  } catch {
  }
  const run = (fn) => {
    try {
      return fn();
    } catch {
      return [];
    }
  };
  const api = run(() => scanApi(files));
  const env = run(() => scanEnvNames(projectDir));
  const data = run(() => scanDataSchema(projectDir, files));
  const conventions = run(() => scanConventions(projectDir));
  const flow = run(() => scanFlow(files));
  const notes = [];
  const titles = [];
  const truncated = [];
  const write = (kind, title, header, rawLines) => {
    if (rawLines.length === 0) return;
    const cap = entryCap(rawLines.length);
    if (rawLines.length > cap) truncated.push(kind);
    const lines = capLines(rawLines, cap);
    notes.push(
      upsertNote(vault.managed, {
        fixedName: `${kind}-${slugify(name)}`,
        title,
        type: "map",
        tags: [name, kind],
        dir: "notes",
        content: `${header}

${lines.join("\n")}

Proyecto: [[Mapa - ${name}]]`
      })
    );
    titles.push(title);
  };
  write("api", `API - ${name}`, `Rutas y server actions detectadas por \`ale scan\` (regenerable).`, api);
  write("env", `Env - ${name}`, `Variables de entorno (SOLO nombres \u2014 los valores nunca se guardan).`, env);
  write("datos", `Datos - ${name}`, `Esquema de datos detectado en archivos (sin conexi\xF3n a BD).`, data);
  write("convenciones", `Convenciones - ${name}`, `Convenciones detectadas por \`ale scan\`.`, conventions);
  write(
    "flujo",
    `Flujo - ${name}`,
    `Flujo de la app: qu\xE9 recorre una petici\xF3n (entrada \u2192 auth \u2192 datos). Detectado por \`ale scan\`.`,
    flow
  );
  linkMapToScans(vault, name, titles);
  return {
    api: api.length,
    env: env.length,
    data: data.length,
    conventions: conventions.length,
    flow: flow.length,
    notes,
    gitignored,
    truncated
  };
}

// src/cli.ts
function registerAgentHooks(agent, scope, cwd) {
  if (!agent.hooks || agent.hooks === "claude") return;
  const res = registerHarnessHooks(agent.hooks, scope, cwd);
  if (res.ok) {
    console.log(pc.green(`\u2713 Hooks \u2192 ${agent.name} (${res.file})`) + (res.detail ? pc.dim(`  \u2014 ${res.detail}`) : ""));
  } else {
    console.log(pc.yellow(`\u26A0 Hooks \u2192 ${agent.name}: ${res.detail ?? "fall\xF3"}`));
  }
}
function registerAgentsMcp(agents, scope, cwd, portable = false, hooks = true) {
  setPortableMode(portable);
  for (const agent of agents) {
    if (agent.id === "claude") {
      if (scope === "project") {
        const file = registerMcpProject(cwd, portable);
        console.log(pc.green(`\u2713 MCP \u2192 Claude Code (${file})`));
        continue;
      }
      if (registerMcpGlobal(portable)) {
        console.log(pc.green("\u2713 MCP \u2192 Claude Code (scope user, v\xEDa claude mcp add)"));
        continue;
      }
    }
    const effScope = agent.supportsProject && scope === "project" ? "project" : "global";
    const res = agent.register(effScope, cwd);
    if (res.ok) {
      const note = effScope !== scope ? pc.dim(" [global: no soporta por-proyecto]") : "";
      console.log(pc.green(`\u2713 MCP \u2192 ${agent.name} (${res.file})`) + note);
      if (hooks) registerAgentHooks(agent, effScope, cwd);
    } else {
      console.log(pc.yellow(`\u26A0 MCP \u2192 ${agent.name}: ${res.detail ?? "fall\xF3"}`));
    }
  }
}
var program = new Command();
program.name("ale").description("Alexandria \u2014 b\xF3veda de conocimiento local para agentes de IA (Claude Code, Cursor, OpenCode, Windsurf y m\xE1s): captura autom\xE1tica, b\xFAsqueda sem\xE1ntica offline y grafo de conexiones.").version(pkgVersion()).option("--vault <path>", "ruta de la b\xF3veda (anula la configuraci\xF3n)");
var getVault = () => resolveVault({ flag: program.opts().vault });
async function downloadModelIfMissing() {
  if (modelPresent()) return true;
  console.log(pc.cyan(`\u2193 Descargando modelo de embeddings (${MODEL_ID}, una sola vez)\u2026`));
  let lastPct = -1;
  try {
    await getEmbedder((pct) => {
      if (pct !== lastPct && pct % 10 === 0) {
        lastPct = pct;
        process.stdout.write(`\r  ${pct}%   `);
      }
    });
    process.stdout.write("\r  100%  \n");
    console.log(pc.green("\u2713 Modelo listo (b\xFAsqueda sem\xE1ntica activada)"));
    return true;
  } catch (e) {
    console.log(pc.yellow(`\u26A0 No pude descargar el modelo (${e.message}).`));
    console.log(pc.yellow("  La b\xF3veda funcionar\xE1 en modo keyword-only; corre `ale doctor` con internet para activar la b\xFAsqueda sem\xE1ntica."));
    return false;
  }
}
async function ensureReady(vault = getVault()) {
  ensureVaultStructure(vault);
  const idx = VaultIndex.load(vault);
  const res = await idx.refresh();
  return { vault, idx, res };
}
program.command("init").description("Crea/conecta la b\xF3veda e instala TODO: modelo, hooks (Claude Code) y MCP en tus agentes de IA (una sola vez, persiste entre sesiones)").option("--project", "registrar para este proyecto (cwd): .vault.json + .claude/settings.json + .mcp.json").option("--global", "registrar para todas las sesiones del usuario (default)").option(
  "--path <dir>",
  "ruta del vault Obsidian (existente o nuevo). Default: ./Alexandria con --project, ~/Alexandria en global"
).option("--auto", "configurar el uso autom\xE1tico en CLAUDE.md sin preguntar").option("--manual", "no tocar CLAUDE.md (config\xFAralo t\xFA)").option("--no-protocol", "instalar sin el Protocolo Alexandria (solo b\xF3veda cl\xE1sica)").option("--portable", "MCP con comando npx (commiteable en repos de equipo) en vez de ruta local").option("--skills", "al final, recomendar e instalar skills seg\xFAn el contenido").option("--off <keys>", "desactivar desde el inicio comportamientos que gastan tokens (csv, ej. architect.enrich,digest.map \u2014 lista: ale toggles)").option(
  "--agents <ids>",
  `agentes de IA donde registrar el MCP: "all", "detected" o csv de ${AGENTS.map((a) => a.id).join(",")} (default: claude + detectados)`
).action(async (opts) => {
  const isProject = Boolean(opts.project) && !opts.global;
  const cwd = process.cwd();
  const vaultPath = path7.resolve(opts.path ?? (isProject ? path7.join(cwd, "Alexandria") : defaultVaultPath()));
  await showBanner();
  console.log(pc.bold(`Instalaci\xF3n ${isProject ? "por proyecto" : "global"}
`));
  const scopeWarning = initScopeWarning(opts);
  if (scopeWarning) console.log(pc.yellow(scopeWarning));
  const vault = resolveVault({ flag: vaultPath });
  ensureVaultStructure(vault);
  console.log(pc.green(`\u2713 B\xF3veda en ${vault.root} (vault Obsidian v\xE1lido \u2014 \xE1brelo en Obsidian cuando quieras)`));
  if (isProject) {
    const file = writeProjectConfig(cwd, vaultPath);
    console.log(pc.green(`\u2713 Config del proyecto: ${file}`));
  } else {
    writeGlobalConfig(vaultPath);
    console.log(pc.green(`\u2713 Config global: ${globalConfigPath()}`));
  }
  const settings = isProject ? projectSettingsPath(cwd) : globalSettingsPath();
  registerHooks(settings);
  console.log(pc.green(`\u2713 Hooks registrados en ${settings}`));
  console.log(pc.dim("  SessionStart (digest) \xB7 UserPromptSubmit (contexto+captura) \xB7 Stop/PreCompact (sesiones)"));
  const scope = isProject ? "project" : "global";
  const chosen = opts.agents ? resolveAgents(opts.agents) : [...AGENTS.filter((a) => a.id === "claude" || a.detect())];
  registerAgentsMcp(chosen, scope, cwd, opts.portable);
  if (opts.portable) console.log(pc.dim("  MCP portable (npx) \u2014 apto para commitear en repos de equipo"));
  const skipped = AGENTS.filter((a) => !chosen.includes(a));
  if (skipped.length > 0) {
    console.log(pc.dim(`  Otros agentes disponibles: ${skipped.map((a) => a.id).join(", ")} \u2192 ale agents <ids>`));
  }
  if (isProject) {
    const gi = ensureGitignore(cwd, vault.root);
    if (!opts.portable) {
      const untracked = untrackPersonalConfigs(cwd);
      if (untracked.length > 0) {
        console.log(pc.green(`\u2713 Configs personales sacados del \xEDndice de git: ${untracked.join(", ")}`));
      }
    }
    if (gi) console.log(pc.green(`\u2713 B\xF3veda agregada a ${gi}`));
  }
  let auto = opts.auto ? true : opts.manual ? false : void 0;
  if (auto === void 0) {
    if (process.stdin.isTTY) {
      const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
      const ans = (await rl.question(pc.bold("\xBFConfigurar a Claude para usar Alexandria autom\xE1ticamente (CLAUDE.md)? [S/n] "))).trim().toLowerCase();
      rl.close();
      auto = ans === "" || ans === "s" || ans === "si" || ans === "s\xED" || ans === "y";
    } else {
      auto = true;
    }
  }
  if (auto) {
    const files = configureClaudeMd(isProject ? "project" : "global", cwd);
    console.log(pc.green(`\u2713 Uso autom\xE1tico configurado en ${files.join(", ")}`));
  } else {
    console.log(pc.dim("  Sin auto-configuraci\xF3n (act\xEDvala luego con: ale init --auto)"));
  }
  setConfigKey("protocol", opts.protocol !== false);
  console.log(
    opts.protocol !== false ? pc.green("\u2713 Protocolo Alexandria activo (plan_create \xB7 task_verify \xB7 lesson_extract) \u2014 ap\xE1galo con: ale config set protocol false") : pc.dim("  Protocolo desactivado (b\xF3veda cl\xE1sica) \u2014 act\xEDvalo con: ale config set protocol true")
  );
  if (opts.off) {
    const valid = new Set(TOKEN_TOGGLES.map((t) => t.key));
    for (const raw of opts.off.split(",")) {
      const key = raw.trim();
      if (!key) continue;
      if (valid.has(key)) {
        setConfigKey(key, false);
        console.log(pc.yellow(`\u2717 desactivado: ${key}`));
      } else {
        console.log(pc.yellow(`  \u26A0 toggle desconocido \xAB${key}\xBB \u2014 lista: ale toggles`));
      }
    }
  }
  if (isProject) {
    const s = scanAll(vault, cwd);
    console.log(pc.green(`\u2713 Proyecto escaneado \u2192 API: ${s.api} \xB7 Env: ${s.env} \xB7 Datos: ${s.data} \xB7 Flujo: ${s.flow} \xB7 Convenciones: ${s.conventions} (re-ejecuta con: ale scan)`));
  }
  await downloadModelIfMissing();
  const idx = VaultIndex.load(vault);
  const res = await idx.refresh();
  console.log(pc.green(`\u2713 \xCDndice: ${Object.keys(idx.meta.notes).length} notas, ${idx.meta.links.length} conexiones${res.embedded ? "" : " (keyword-only)"}`));
  console.log(pc.bold(pc.green("\n\u2705 Listo. Abre una sesi\xF3n de tu agente y todo funciona solo \u2014 nada que reconectar nunca.")));
  console.log(pc.dim("   Captura autom\xE1tica (hooks): Claude Code, Codex, Gemini CLI, Cursor y OpenCode. El resto usa las tools MCP."));
  console.log(pc.dim('   Prueba: ale search "algo" \xB7 ale graph \xB7 ale stats \xB7 ale agents'));
  console.log(pc.dim("   Controla qu\xE9 gasta tokens (antes o despu\xE9s de instalar): ale toggles\n"));
  if (opts.skills) await runSkills({ yes: false, project: isProject });
});
program.command("plan").description("Crear un plan del Protocolo desde un archivo .md/.txt (en vez de escribirlo en la terminal)").argument("<file>", 'archivo con el plan (los checkboxes "- [ ]" se toman como Definition of Done)').option("--title <t>", "t\xEDtulo del plan (default: nombre del archivo o primer heading)").action(async (file, opts) => {
  const { vault } = await ensureReady();
  const abs = path7.resolve(file);
  const raw = fs7.readFileSync(abs, "utf8");
  const heading = raw.match(/^#\s+(.+)$/m)?.[1]?.trim();
  const title = opts.title ?? heading ?? path7.basename(abs).replace(/\.(md|txt)$/i, "");
  const dod = [...raw.matchAll(/^[-*]\s*\[[ x]\]\s*(.+)$/gim)].map((m) => m[1].trim());
  const noteFile = createNote(vault.managed, {
    title: title.startsWith("Plan - ") ? title : `Plan - ${title}`,
    type: "plan",
    status: "active",
    tags: ["plan", path7.basename(process.cwd())],
    content: raw.trim()
  });
  await VaultIndex.load(vault).refresh();
  console.log(pc.green(`\u2713 Plan creado: ${path7.relative(vault.root, noteFile)}`));
  console.log(pc.dim(`  DoD detectada: ${dod.length} criterios${dod.length ? " \u2014 " + dod.slice(0, 3).join(" \xB7 ") + (dod.length > 3 ? " \u2026" : "") : ' (agrega checkboxes "- [ ]" para criterios verificables)'}`));
  console.log(pc.dim("  El agente lo ver\xE1 como plan abierto al iniciar sesi\xF3n y lo retomar\xE1 con task_verify."));
  const tasks = [...raw.matchAll(/^\s*\d+[.)]\s+(.+)$/gm)].map((m) => m[1].trim());
  const ctx = await planContext(vault, title);
  const block = architectBlock(ctx, planQualityHints(dod, tasks));
  if (block) console.log(pc.dim("\n" + block.split("\n").map((l) => "  " + l).join("\n")));
});
program.command("audit").description("Auditor\xEDa del Protocolo: planes sin DoD, planes abiertos, fallos sin lecci\xF3n, verificaciones auto-reportadas, notas sueltas").action(async () => {
  const { vault, idx } = await ensureReady();
  const noArchive = (n) => !n.rel.split("/").includes("archive");
  const notes = Object.values(idx.meta.notes).filter(noArchive);
  const plans = idx.notesByTag("plan").filter(noArchive);
  const linked = new Set(idx.meta.links.flatMap((l) => [l.from, l.to]));
  console.log(pc.bold("\n\u{1F3DB}\uFE0F  Auditor\xEDa del Protocolo Alexandria\n"));
  const openPlans = plans.filter((p) => p.status === "active");
  console.log(`  Planes: ${plans.length} (${pc.yellow(`${openPlans.length} abiertos`)}, ${plans.filter((p) => p.status === "completed").length} completados, ${plans.filter((p) => p.status === "failed").length} fallidos)`);
  for (const p of openPlans.slice(0, 8)) console.log(pc.dim(`    \u25CB ${p.title}`));
  const chunksByNote = /* @__PURE__ */ new Map();
  for (const c of idx.meta.chunks) chunksByNote.set(c.note, (chunksByNote.get(c.note) ?? "") + "\n" + c.text);
  const noDod = plans.filter((p) => !/\[[ x]\]/i.test(chunksByNote.get(p.rel) ?? ""));
  if (noDod.length > 0) {
    console.log(pc.yellow(`  \u26A0 Planes sin Definition of Done: ${noDod.length}`));
    for (const p of noDod.slice(0, 5)) console.log(pc.dim(`    - ${p.title}`));
  }
  const verifs = idx.notesByTag("verification").filter(noArchive);
  const fails = verifs.filter((n) => n.status === "failed");
  const lessons = idx.notesByTag("lesson").filter(noArchive);
  console.log(`  Verificaciones: ${verifs.length} (${pc.red(`${fails.length} fallos`)}) \xB7 Lecciones: ${pc.green(String(lessons.length))}`);
  if (fails.length > lessons.length) {
    console.log(pc.yellow(`  \u26A0 Hay m\xE1s fallos (${fails.length}) que lecciones (${lessons.length}) \u2014 fallos resueltos sin destilar aprendizaje.`));
  }
  const selfReported = verifs.filter((n) => n.tags.includes("auto-reportado"));
  if (selfReported.length > 0) {
    console.log(pc.yellow(`  \u26A0 Verificaciones auto-reportadas (sin ejecutar \u2014 no comprobadas): ${selfReported.length} \u2014 re-verifica con task_verify + verify_command.`));
    for (const v of selfReported.slice(0, 5)) console.log(pc.dim(`    - ${v.title}`));
  }
  const loose = notes.filter((n) => n.type !== "prompt" && n.type !== "session" && !linked.has(n.rel));
  if (loose.length > 0) {
    console.log(pc.yellow(`  \u26A0 Notas sin conexiones (invisibles para vault_related): ${loose.length}`));
    for (const n of loose.slice(0, 5)) console.log(pc.dim(`    - ${n.title} \u2192 con\xE9ctala con vault_link o [[wikilinks]]`));
  }
  if (noDod.length === 0 && loose.length === 0 && fails.length <= lessons.length && selfReported.length === 0) {
    console.log(pc.green("\n  \u2713 B\xF3veda sana: planes con DoD, verificaciones reales, conocimiento conectado, fallos con lecci\xF3n."));
  }
  console.log();
});
program.command("config").description("Configuraci\xF3n de Alexandria (ej. protocol true/false)").argument("<accion>", "get | set").argument("<clave>", "ej. protocol").argument("[valor]", "para set: true/false o texto").action((accion, clave, valor) => {
  const key = clave.replace(/^protocol\.enabled$/, "protocol");
  if (accion === "get") {
    const v = getConfigKey(key);
    console.log(v === void 0 ? pc.dim(`${key} sin definir (default: ${key === "protocol" ? "true" : "\u2014"})`) : `${key} = ${JSON.stringify(v)}`);
    return;
  }
  if (accion === "set") {
    const parsed = valor === "true" ? true : valor === "false" ? false : valor;
    setConfigKey(key, parsed);
    console.log(pc.green(`\u2713 ${key} = ${JSON.stringify(parsed)}`));
    return;
  }
  console.log(pc.yellow("Acci\xF3n inv\xE1lida: usa get o set"));
});
async function runClean(opts) {
  const { vault, idx } = await ensureReady();
  const log = (m) => {
    if (!opts.quiet) console.log(m);
  };
  const plan = planClean(vault, Object.values(idx.meta.notes), {
    days: parseInt(opts.days, 10) || 45,
    keepNoise: opts.keepNoise,
    dedupe: !opts.promptsOnly && !opts.quiet,
    // la limpieza automática ni siquiera los busca
    idx
  });
  if (opts.promptsOnly) {
    plan.tmpFiles = [];
    plan.staleModels = [];
  }
  const nPrompts = [...plan.bundles.values()].reduce((s, l) => s + l.length, 0);
  const valuable = Object.values(idx.meta.notes).filter((n) => n.type !== "prompt").length;
  const before = { vault: dirBytes(vault.root, vault.cache), cache: dirBytes(vault.cache) };
  const mb = (b) => `${(b / 1024 / 1024).toFixed(1)} MB`;
  log(pc.bold("\n\u{1F9F9} Limpieza segura de la b\xF3veda") + pc.dim(` (${vault.root})`));
  log(pc.dim(`   Intacto siempre: ${valuable} notas de conocimiento (lecciones, planes, mapas, sesiones, verificaciones, notas)`));
  log(`   \u2022 ${nPrompts} prompts viejos sin reuso \u2192 ${plan.bundles.size} archivos compactados (texto \xEDntegro) en ${ARCHIVE_DIR}/`);
  log(`   \u2022 ${plan.noise.length} prompts que inyect\xF3 el arn\xE9s (notificaciones/recordatorios) \u2192 ${opts.keepNoise ? "se compactan" : "se descartan"}`);
  if (plan.tmpFiles.length) log(`   \u2022 ${plan.tmpFiles.length} temporales hu\xE9rfanos del \xEDndice`);
  if (plan.staleModels.length) log(`   \u2022 ${plan.staleModels.length} modelos viejos en cach\xE9: ${plan.staleModels.map((m) => path7.basename(m)).join(", ")}`);
  if (plan.duplicates.length) {
    log(
      `   \u2022 ${plan.duplicates.length} posibles duplicados ${opts.dedupe ? "\u2192 la m\xE1s vieja se marca como reemplazada por la m\xE1s nueva (no se borra)" : pc.dim("(sugerencia: rev\xEDsalos; se aplican solo con --dedupe, o uno por uno con ale supersede)")}:`
    );
    for (const d of plan.duplicates.slice(0, 10)) log(pc.dim(`       \xAB${d.older.title}\xBB \u2192 \xAB${d.newer.title}\xBB (coseno ${d.cos})`));
  }
  if (plan.statsLinesToRotate) log(`   \u2022 stats.jsonl: ${plan.statsLinesToRotate} l\xEDneas de >90 d\xEDas \u2192 resumen (los totales de \`ale stats\` no cambian)`);
  const nothing = nPrompts + plan.noise.length + plan.tmpFiles.length + plan.staleModels.length + plan.statsLinesToRotate + (opts.dedupe ? plan.duplicates.length : 0) === 0;
  if (nothing) {
    log(pc.dim("\n   Nada que limpiar."));
    markCleaned(vault);
    return;
  }
  if (!opts.yes) {
    log(pc.dim("\n   Vista previa (no se toc\xF3 nada). Aplica con: ale clean --yes   \xB7   respaldo antes: --backup <archivo.tar.gz>\n"));
    return;
  }
  if (opts.backup) {
    const out = path7.resolve(opts.backup);
    execFileSync4("tar", ["-czf", out, "-C", vault.root, path7.relative(vault.root, vault.managed) || "."], { stdio: "ignore" });
    log(pc.green(`\u2713 Respaldo en ${out}`));
  }
  const res = applyClean(vault, plan, { applyDuplicates: opts.dedupe });
  await VaultIndex.load(vault).refresh();
  markCleaned(vault);
  const after = { vault: dirBytes(vault.root, vault.cache), cache: dirBytes(vault.cache) };
  log(
    pc.green(
      `
\u2713 ${res.compacted} prompts compactados en ${res.bundlesWritten} archivos \xB7 ${res.dropped} de ruido descartados \xB7 ${res.removedDerived} derivados eliminados \xB7 ${res.superseded} duplicados marcados`
    )
  );
  log(pc.dim(`   B\xF3veda ${mb(before.vault)} \u2192 ${mb(after.vault)} \xB7 \xEDndice ${mb(before.cache)} \u2192 ${mb(after.cache)}`));
  log(pc.dim('   Lo compactado sigue buscable: ale search --archive "<texto>"\n'));
}
program.command("clean").description("Limpieza segura: compacta prompts viejos sin reuso (texto \xEDntegro, fuera del \xEDndice), descarta ruido del arn\xE9s y purga cach\xE9s regenerables. Nunca toca lecciones, planes, mapas ni sesiones").option("--days <n>", "antig\xFCedad m\xEDnima de un prompt para compactarlo", "45").option("-y, --yes", "aplicar (sin esto solo muestra la vista previa)").option("--keep-noise", "compactar tambi\xE9n los prompts inyectados por el arn\xE9s en vez de descartarlos").option("--prompts-only", "solo compactar prompts (sin tocar cach\xE9s)").option("--dedupe", "aplicar tambi\xE9n los duplicados sugeridos (la m\xE1s vieja queda reemplazada por la m\xE1s nueva)").option("--backup <file>", "respaldo .tar.gz de la b\xF3veda antes de aplicar").option("--quiet", "sin salida (lo usa la limpieza autom\xE1tica)").action(runClean);
program.command("consolidate").description("(alias de `ale clean --prompts-only`) compacta prompts viejos sin reuso").option("--days <n>", "antig\xFCedad m\xEDnima en d\xEDas", "45").option("--dry", "solo mostrar qu\xE9 se har\xEDa").action((opts) => runClean({ days: opts.days, yes: !opts.dry, promptsOnly: true }));
program.command("agents").description("Lista los agentes de IA soportados y registra el MCP de Alexandria en los que elijas").argument("[ids]", `"all", "detected" o csv (${AGENTS.map((a) => a.id).join(",")})`).option("--project", "registrar a nivel proyecto (cwd) cuando el agente lo soporte").option("--no-hooks", "solo MCP, sin hooks de captura autom\xE1tica").action((ids, opts) => {
  if (!ids) {
    console.log(pc.bold("\n\u{1F3DB}\uFE0F  Agentes de IA soportados:\n"));
    for (const a of AGENTS) {
      const det = a.detect();
      console.log(
        `  ${det ? pc.green("\u25CF") : pc.dim("\u25CB")} ${a.id.padEnd(9)} ${a.name.padEnd(26)}${a.hooks ? pc.cyan(" MCP+hooks") : pc.dim(" MCP      ")}${det ? pc.green("  detectado") : pc.dim("  no detectado")}${a.supportsProject ? "" : pc.dim("  (solo global)")}${a.legacy ? pc.dim("  [legado]") : ""}`
      );
    }
    console.log(pc.dim("\n  Registrar MCP: ale agents all \xB7 ale agents detected \xB7 ale agents cursor,opencode\n"));
    return;
  }
  const chosen = resolveAgents(ids);
  if (chosen.length === 0) {
    console.log(pc.yellow(`Ning\xFAn agente coincide con \xAB${ids}\xBB. Ids v\xE1lidos: ${AGENTS.map((a) => a.id).join(", ")}`));
    return;
  }
  registerAgentsMcp(chosen, opts.project ? "project" : "global", process.cwd(), false, opts.hooks);
  console.log(pc.dim("\n  Reinicia el agente (o recarga sus MCP) para que tome el servidor.\n"));
});
program.command("add").description("Guardar una nota manualmente").argument("<title>", "t\xEDtulo").option("-c, --content <text>", "contenido markdown (o se lee de stdin)").option("-f, --file <path>", "leer el contenido desde un archivo .md/.txt del proyecto").option("-t, --tags <tags>", "tags separados por coma").action(async (title, opts) => {
  const { vault } = await ensureReady();
  let content = opts.content;
  if (!content && opts.file) {
    content = fs7.readFileSync(path7.resolve(opts.file), "utf8");
  }
  if (!content && !process.stdin.isTTY) {
    content = fs7.readFileSync(0, "utf8");
  }
  const file = createNote(vault.managed, {
    title,
    content: content ?? "",
    tags: opts.tags ? opts.tags.split(",").map((t) => t.trim()) : []
  });
  await VaultIndex.load(vault).refresh();
  console.log(pc.green(`\u2713 ${path7.relative(vault.root, file)}`));
});
program.command("search").description("B\xFAsqueda h\xEDbrida (sem\xE1ntica + keyword) en la b\xF3veda").argument("<query...>", "qu\xE9 buscar").option("-k <n>", "n\xFAmero de resultados", "6").option("--expand", "incluir vecinos del grafo").option("--archive", "buscar en los prompts compactados por `ale clean` (keyword)").action(async (query, opts) => {
  const vault = getVault();
  if (!vaultExists(vault)) {
    console.log(pc.yellow("No hay b\xF3veda aqu\xED. Corre `ale init` primero."));
    return;
  }
  const q = query.join(" ");
  if (opts.archive) {
    const hits = searchArchive(vault, q, parseInt(opts.k, 10) || 6);
    if (hits.length === 0) console.log(pc.dim("Sin resultados en el archivo."));
    for (const h of hits) {
      console.log(`
${pc.bold(pc.cyan(h.heading))} ${pc.dim(`(${h.file})`)}`);
      console.log(pc.dim("  " + h.excerpt.replace(/\n+/g, " ").slice(0, 300)));
    }
    console.log();
    return;
  }
  const results = await hybridSearch(vault, q, parseInt(opts.k, 10) || 6, { expand: opts.expand });
  if (results.length === 0) {
    console.log(pc.dim("Sin resultados."));
    return;
  }
  const maxCos = results.reduce((m, r) => Math.max(m, r.cosine), 0);
  const relevanceLabel = (cos) => {
    if (maxCos === 0 || cos === 0) return "";
    if (cos >= 0.82 && cos >= maxCos - 0.02) return pc.green(" \u25CF relevancia alta");
    if (cos >= 0.79 && cos >= maxCos - 0.05) return pc.yellow(" \u25CF relevancia media");
    return pc.dim(" \u25CF relevancia baja");
  };
  for (const r of results) {
    const cos = r.cosine > 0 ? pc.dim(` cos ${r.cosine.toFixed(2)}`) : "";
    console.log(`
${pc.bold(pc.cyan(r.note.title))} ${pc.dim(`(${r.note.rel}, ${r.note.type})`)}${relevanceLabel(r.cosine)}${cos}`);
    for (const e of r.excerpts) {
      console.log(pc.dim("  " + e.replace(/\n+/g, " ").slice(0, 220)));
    }
  }
  if (protocolEnabled()) {
    const chain = protocolChain(vault, results[0].note.rel);
    if (chain.length > 0) {
      const label = {
        plan: "Plan",
        verification: "Verificaci\xF3n",
        lesson: "Lecci\xF3n",
        solution: "Soluci\xF3n",
        task: "Tarea"
      };
      console.log(pc.bold("\n  \u{1F517} Cadena del Protocolo (hilo conectado al mejor resultado):"));
      for (const n of chain) {
        const mark = n.type === "verification" ? n.status === "failed" ? pc.red(" \u2717") : n.status === "completed" ? pc.green(" \u2713") : "" : "";
        console.log(`    ${pc.dim((label[n.type] ?? n.type) + ":")} ${n.title}${mark} ${pc.dim(`(${n.rel})`)}`);
      }
    }
  }
  console.log();
});
program.command("toggles").description("Activa/desactiva comportamientos que gastan tokens (con costo aproximado de cada uno)").action(async () => {
  const printList = () => {
    console.log(pc.bold("\n\u26A1 Consumo de tokens \u2014 toggles\n"));
    TOKEN_TOGGLES.forEach((t, i) => {
      const on = toggleEnabled(t.key);
      console.log(`  ${i + 1}. ${on ? pc.green("\u2713") : pc.red("\u2717")} ${pc.bold(t.label)} ${pc.dim(`(${t.key})`)}`);
      console.log(pc.dim(`     ${t.desc}`));
      console.log(pc.dim(`     ${t.impact}`));
    });
  };
  printList();
  if (!process.stdin.isTTY) {
    console.log(pc.dim("\n  (no-TTY: cambia con `ale config set <key> true|false`)\n"));
    return;
  }
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const ans = (await rl.question(pc.bold("\nN\xFAmeros a cambiar (coma), Enter para salir: "))).trim();
  rl.close();
  if (!/^[\d,\s]+$/.test(ans) || !ans) {
    console.log(pc.dim("Sin cambios.\n"));
    return;
  }
  const nums = ans.split(",").map((n) => parseInt(n.trim(), 10) - 1);
  for (const i of nums) {
    const t = TOKEN_TOGGLES[i];
    if (!t) continue;
    const next = !toggleEnabled(t.key);
    setConfigKey(t.key, next);
    console.log(`${next ? pc.green("\u2713 activado") : pc.yellow("\u2717 desactivado")}: ${t.label}`);
  }
  printList();
  console.log();
});
program.command("scan").description("Escanea el proyecto (API, env-nombres, datos, convenciones, flujo) \u2192 notas de contexto en la b\xF3veda. Re-ejecutable; solo-lectura del c\xF3digo; garantiza .gitignore").action(async () => {
  const vault = getVault();
  ensureVaultStructure(vault);
  const cwd = process.cwd();
  const s = scanAll(vault, cwd);
  const idx = VaultIndex.load(vault);
  await idx.refresh().catch(() => {
  });
  console.log(pc.green(`\u2713 API: ${s.api} rutas \xB7 Env: ${s.env} vars (solo nombres) \xB7 Datos: ${s.data} \xB7 Flujo: ${s.flow} \xB7 Convenciones: ${s.conventions}${s.gitignored ? " \xB7 .gitignore \u2713" : ""}`));
  if (s.truncated.length) {
    console.log(pc.yellow(`  \u26A0 Notas truncadas por el cap: ${s.truncated.join(", ")} \u2014 s\xFAbelo con: ale config set scan.maxEntries <n>`));
  }
  if (s.notes.length) {
    for (const n of s.notes) console.log(pc.dim(`  ${path7.relative(vault.root, n)}`));
  } else {
    console.log(pc.dim("  Nada detectado (\xBFproyecto sin package.json/api/env?)"));
  }
});
program.command("reindex").description("Reindexar la b\xF3veda (incremental; --force para todo)").option("--force", "reindexar todo desde cero").action(async (opts) => {
  const vault = getVault();
  ensureVaultStructure(vault);
  const parent = Number.parseInt(process.env.ALEXANDRIA_REINDEX_PARENT ?? "", 10);
  if (!acquireReindexLock(vault, { adoptFrom: Number.isNaN(parent) ? void 0 : parent })) {
    console.log(pc.yellow(`\u26A0 Ya hay un reindex en curso (pid ${reindexLockHolder(vault) ?? "?"}) \u2014 espera a que termine`));
    process.exitCode = 1;
    return;
  }
  try {
    await downloadModelIfMissing();
    const idx = VaultIndex.load(vault);
    const res = await idx.refresh(modelPresent(), opts.force);
    console.log(
      pc.green(
        `\u2713 ${res.changed} notas reindexadas, ${res.removed} eliminadas \u2014 ${Object.keys(idx.meta.notes).length} notas, ${idx.meta.links.length} conexiones${res.embedded ? "" : " (keyword-only)"}`
      )
    );
  } finally {
    releaseReindexLock(vault);
  }
});
program.command("graph").description("Visor del grafo de conocimiento (local, estilo Obsidian/Graphify)").option("--out <file>", "escribir HTML autocontenido en vez de servir").option("--no-open", "no abrir el navegador").action(async (opts) => {
  const { vault } = await ensureReady();
  const where = await serveGraph(vault, { out: opts.out, open: opts.open });
  if (opts.out) console.log(pc.green(`\u2713 Grafo escrito en ${where}`));
  else {
    console.log(pc.green(`\u2713 Grafo en ${pc.bold(where)} ${pc.dim("(Ctrl+C para cerrar)")}`));
    await new Promise(() => {
    });
  }
});
program.command("stats").description("Estado de la b\xF3veda y tokens ahorrados").action(async () => {
  const { vault, idx } = await ensureReady();
  const notes = Object.values(idx.meta.notes);
  const byType = notes.reduce((acc, n) => {
    acc[n.type] = (acc[n.type] ?? 0) + 1;
    return acc;
  }, {});
  const s = readStats(vault);
  console.log(pc.bold("\n\u{1F9E0} B\xF3veda: ") + vault.root + pc.dim(` (${vault.source})`));
  console.log(`  Notas: ${notes.length} ${pc.dim(JSON.stringify(byType))}`);
  console.log(`  Chunks indexados: ${idx.meta.chunks.length} \xB7 Conexiones: ${idx.meta.links.length}`);
  console.log(`  B\xFAsqueda sem\xE1ntica: ${idx.emb ? pc.green("activa") : pc.yellow("keyword-only (corre ale reindex con internet)")}`);
  console.log(pc.bold("\n\u{1F3DB}\uFE0F  Protocolo"));
  const plans = notes.filter((n) => n.type === "plan");
  const verifs = notes.filter((n) => n.type === "verification");
  const lessons = notes.filter((n) => n.type === "lesson");
  const reused = lessons.filter((n) => (n.hits ?? 1) > 1).length;
  const passed = verifs.filter((n) => n.status === "completed").length;
  console.log(`  Planes: ${plans.length} (${plans.filter((p) => p.status === "active").length} abiertos) \xB7 Verificaciones: ${verifs.length}${verifs.length ? ` (${Math.round(passed / verifs.length * 100)}% \u2713)` : ""}`);
  console.log(`  Lecciones: ${lessons.length} (${reused} reutilizadas \u2014 cada reuso = debug que no se repiti\xF3)`);
  console.log(pc.bold("\n\u{1F4CA} Medido (hechos, no estimaci\xF3n)"));
  console.log(`  Inyecciones de contexto: ${s.injections}`);
  console.log(`  Aciertos de cach\xE9 de soluci\xF3n: ${s.solutionCacheHits} (${s.cacheHitTokens.toLocaleString()} tokens \u2014 el ahorro m\xE1s claro: soluciones no re-derivadas)`);
  console.log(`  Tokens inyectados (costo): ~${s.injectedTokens.toLocaleString()}`);
  if (s.dedupSavedTokens > 0) console.log(`  No reinyectado (ya estaba en contexto): ~${s.dedupSavedTokens.toLocaleString()} tokens`);
  if (s.folds > 0) {
    const saved = Math.max(0, s.foldTokensOriginal - s.foldTokensServed);
    console.log(
      `  Salida de comandos plegada: ${s.folds} corridas \xB7 ~${s.foldTokensServed.toLocaleString()} tokens entregados vs ~${s.foldTokensOriginal.toLocaleString()} originales \u2192 ${pc.green(`~${saved.toLocaleString()} ahorrados`)}`
    );
  }
  if (s.docIngests + s.docReads > 0) {
    const saved = Math.max(0, s.docTokensOriginal - s.docTokensServed);
    const pct = s.docTokensOriginal ? Math.round(saved / s.docTokensOriginal * 100) : 0;
    console.log(
      `  Documentos: ${s.docIngests} ingestas \xB7 ${s.docReads} lecturas \xB7 ~${s.docTokensServed.toLocaleString()} tokens entregados vs ~${s.docTokensOriginal.toLocaleString()} de leer los originales \u2192 ${pc.green(`~${saved.toLocaleString()} ahorrados (${pct}%)`)}`
    );
  }
  if (s.injectedTokens > 0) {
    console.log(pc.bold("\n\u{1F4B0} Ahorro estimado ") + pc.dim("(banda, NO auditado)"));
    console.log(`  ~${pc.green(s.estSavedLow.toLocaleString())} \u2013 ${pc.green(s.estSavedHigh.toLocaleString())} tokens`);
    console.log(pc.dim(`  Supuesto: el contexto inyectado sustituye releer 3\u20138\xD7 su tama\xF1o en archivos. No es medici\xF3n; el n\xFAmero real depende de qu\xE9 habr\xEDas rele\xEDdo sin la b\xF3veda.`));
  }
  console.log();
});
async function runSkills(opts) {
  const { vault } = await ensureReady();
  const cwd = process.cwd();
  const targetDir = opts.project ? path7.join(cwd, ".claude", "skills") : path7.join(process.env.HOME ?? process.env.USERPROFILE ?? cwd, ".claude", "skills");
  const recs = await recommendSkills(vault, [targetDir]);
  if (recs.length === 0) {
    console.log(pc.dim("Sin recomendaciones nuevas: la b\xF3veda a\xFAn no tiene suficientes patrones (o ya est\xE1 todo instalado)."));
    return;
  }
  console.log(pc.bold(`
\u{1F4E6} Skills recomendadas seg\xFAn tu b\xF3veda (destino: ${targetDir}):
`));
  for (const r of recs) {
    console.log(`  ${pc.cyan(r.skill)} ${pc.dim(`[${r.source}]`)} \u2014 ${r.reason}`);
  }
  const skillsRepo = localSkillsRepo();
  console.log(pc.dim(
    skillsRepo ? `
  Repo local de skills: ${skillsRepo}  (c\xE1mbialo con: ale config set skills.repo <ruta>)` : `
  Origen: registro p\xFAblico skills.sh. \xBFRepo local propio? ale config set skills.repo <ruta>`
  ));
  let selected = recs;
  if (!opts.yes) {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    const answer = (await rl.question(pc.bold("\n\xBFInstalar todas? [s/N/n\xFAmeros separados por coma] "))).trim().toLowerCase();
    rl.close();
    if (answer === "s" || answer === "si" || answer === "s\xED" || answer === "y") {
      selected = recs;
    } else if (/^[\d,\s]+$/.test(answer)) {
      const nums = answer.split(",").map((n) => parseInt(n.trim(), 10) - 1);
      selected = recs.filter((_, i) => nums.includes(i));
    } else {
      console.log(pc.dim("Nada instalado."));
      return;
    }
  }
  for (const r of selected) {
    const res = installSkill(r, targetDir);
    console.log(res.ok ? pc.green(`\u2713 ${r.skill} \u2014 ${res.detail}`) : pc.yellow(`\u26A0 ${r.skill} \u2014 ${res.detail}`));
  }
}
program.command("skills").description("Analiza la b\xF3veda y recomienda/instala skills de Claude (skills.sh o repo local)").option("-y, --yes", "instalar sin preguntar").option("--project", "instalar en .claude/skills del proyecto (default: global del usuario)").action(runSkills);
program.command("skills:evolve").alias("evolve").description("Genera/actualiza una skill VIVA del proyecto con lo que la b\xF3veda sabe (flujo, convenciones, lecciones). Muestra el diff y pide aprobaci\xF3n").option("-y, --yes", "escribir sin preguntar (para scripts)").option("--global", "guardar en ~/.claude/skills en vez de .claude/skills del proyecto").action(async (opts) => {
  const { vault } = await ensureReady();
  const cwd = process.cwd();
  const proj = path7.basename(cwd);
  const targetDir = skillTargetDir(cwd, Boolean(opts.global));
  const result = evolveSkill(vault, proj, targetDir);
  if (!result) {
    console.log(pc.yellow(`Sin material todav\xEDa para \xAB${proj}\xBB.`));
    console.log(pc.dim("  Corre `ale scan` (flujo/convenciones) y acumula lecciones con el Protocolo; luego repite."));
    return;
  }
  const s = result.sources;
  console.log(pc.bold(`
\u{1F9EC} Skill del proyecto: ${result.skillName}`));
  console.log(pc.dim(`   fuentes \u2192 flujo:${s.flujo ? "\u2713" : "\u2014"} convenciones:${s.convenciones ? "\u2713" : "\u2014"} lecciones:${s.lecciones}`));
  console.log(pc.dim(`   destino \u2192 ${result.file}`));
  if (!result.changed) {
    console.log(pc.green("\n\u2713 La skill ya est\xE1 al d\xEDa \u2014 nada que cambiar.\n"));
    return;
  }
  const diff = simpleDiff(result.previous, result.content);
  console.log(pc.bold(`
${result.previous ? "Cambios" : "Contenido nuevo"} (${diff.length} l\xEDneas):
`));
  for (const l of diff.slice(0, 40)) {
    console.log(l.startsWith("+") ? pc.green(l) : pc.red(l));
  }
  if (diff.length > 40) console.log(pc.dim(`  \u2026 +${diff.length - 40} l\xEDneas m\xE1s`));
  let ok = Boolean(opts.yes);
  if (!ok) {
    if (!process.stdin.isTTY) {
      console.log(pc.yellow("\n(no interactivo: no se escribi\xF3 nada \u2014 usa `--yes` para aplicar)\n"));
      return;
    }
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    const ans = (await rl.question(pc.bold("\n\xBFEscribir esta skill? [s/N] "))).trim().toLowerCase();
    rl.close();
    ok = ans === "s" || ans === "si" || ans === "s\xED" || ans === "y";
  }
  if (!ok) {
    console.log(pc.dim("Sin cambios.\n"));
    return;
  }
  writeSkill(result);
  console.log(pc.green(`
\u2713 Skill escrita en ${result.file}`));
  console.log(pc.dim("  Se recarga al abrir una sesi\xF3n nueva del agente en este proyecto.\n"));
});
program.command("doctor").description("Verifica y repara la instalaci\xF3n (modelo, hooks, MCP, \xEDndice)").option("--project", "revisar registros del proyecto (cwd) en vez de los globales").action(async (opts) => {
  const vault = getVault();
  const cwd = process.cwd();
  const nodeOk = parseInt(process.versions.node.split(".")[0], 10) >= 20;
  console.log(pc.bold("\n\u{1FA7A} ale doctor\n"));
  console.log(`${nodeOk ? pc.green("\u2713") : pc.red("\u2717")} Node ${process.versions.node} ${nodeOk ? "" : "(se requiere \u2265 20: https://nodejs.org)"}`);
  ensureVaultStructure(vault);
  console.log(`${pc.green("\u2713")} B\xF3veda: ${vault.root} (${vault.source})`);
  const model = await downloadModelIfMissing();
  console.log(`${model ? pc.green("\u2713") : pc.yellow("\u26A0")} Modelo de embeddings ${model ? "presente" : "ausente (keyword-only)"}`);
  const settings = opts.project ? projectSettingsPath(cwd) : globalSettingsPath();
  if (!hooksRegistered(settings)) {
    registerHooks(settings);
    console.log(`${pc.green("\u2713")} Hooks re-registrados en ${settings}`);
  } else {
    console.log(`${pc.green("\u2713")} Hooks registrados (${settings})`);
  }
  if (opts.project) {
    if (!mcpRegisteredProject(cwd)) {
      registerMcpProject(cwd);
      console.log(`${pc.green("\u2713")} MCP re-registrado en .mcp.json`);
    } else {
      console.log(`${pc.green("\u2713")} MCP registrado (.mcp.json)`);
    }
  } else {
    console.log(pc.dim("  MCP global: verifica con `claude mcp list` (repara con `claude mcp add --scope user alexandria -- node \u2026/mcp/server.js`)"));
  }
  const idx = VaultIndex.load(vault);
  const res = await idx.refresh();
  console.log(`${pc.green("\u2713")} \xCDndice al d\xEDa (${res.changed} reindexadas, ${Object.keys(idx.meta.notes).length} notas)`);
  if (idx.emb && idx.emb.length !== idx.meta.chunks.length * idx.meta.dim) {
    console.log(pc.yellow("\u26A0 Embeddings desalineados con el \xEDndice \u2014 corre `ale reindex --force`"));
  } else if (idx.emb) {
    console.log(`${pc.green("\u2713")} Embeddings alineados (${idx.meta.chunks.length} chunks)`);
  } else if (idx.meta.chunks.length > 0 && model) {
    const holder = reindexLockHolder(vault);
    if (holder !== null || !acquireReindexLock(vault)) {
      console.log(pc.yellow(`\u26A0 \xCDndice SIN vectores \u2014 ya hay un reindex en curso (pid ${holder ?? "?"}); se repara solo al terminar`));
    } else {
      try {
        console.log(pc.yellow(`\u26A0 \xCDndice SIN vectores (${idx.meta.chunks.length} chunks) \u2014 b\xFAsqueda degradada a keyword. Reconstruyendo\u2026`));
        const rebuilt = await idx.refresh(true, true);
        console.log(
          idx.emb ? `${pc.green("\u2713")} \xCDndice sem\xE1ntico reconstruido (${rebuilt.changed} notas)` : pc.yellow("\u26A0 No se pudo reconstruir \u2014 corre `ale reindex --force` y revisa el modelo")
        );
      } finally {
        releaseReindexLock(vault);
      }
    }
  }
  try {
    const name = path7.basename(cwd);
    const mapFile = path7.join(vault.managed, "notes", `mapa-${slugify(name)}.md`);
    const pkgM = fs7.statSync(path7.join(cwd, "package.json")).mtimeMs;
    const mapM = fs7.statSync(mapFile).mtimeMs;
    if (pkgM > mapM) {
      console.log(pc.yellow("\u26A0 package.json cambi\xF3 despu\xE9s del \xFAltimo escaneo \u2014 corre `ale scan` para refrescar el contexto"));
    } else {
      console.log(`${pc.green("\u2713")} Contexto del proyecto al d\xEDa (ale scan)`);
    }
  } catch {
  }
  const all = Object.values(idx.meta.notes);
  const prompts = all.filter((n) => n.type === "prompt").length;
  if (prompts > 5 * Math.max(1, all.length - prompts)) {
    console.log(pc.yellow(`\u26A0 ${prompts} prompts vs ${all.length - prompts} notas de conocimiento \u2014 corre \`ale clean\` (vista previa, no borra nada sin --yes)`));
  }
  const skillsRepoCfg = localSkillsRepo();
  if (skillsRepoCfg && !fs7.existsSync(skillsRepoCfg)) {
    console.log(pc.yellow(`\u26A0 skills.repo apunta a ${skillsRepoCfg} y no existe \u2014 corr\xEDgelo: ale config set skills.repo <ruta>`));
  }
  console.log();
});
program.command("uninstall").description("Reversi\xF3n limpia: quita hooks, bloques de CLAUDE.md/AGENTS.md y MCP de todos los agentes (no borra la b\xF3veda ni las notas)").option("--project", "quitar del proyecto (cwd)").action((opts) => {
  const cwd = process.cwd();
  const scope = opts.project ? "project" : "global";
  const settings = opts.project ? projectSettingsPath(cwd) : globalSettingsPath();
  unregisterHooks(settings);
  console.log(pc.green(`\u2713 Hooks de alexandria eliminados de ${settings}`));
  for (const f of removeClaudeMd(scope, cwd)) console.log(pc.green(`\u2713 Bloque de Alexandria removido de ${f}`));
  for (const agent of AGENTS) {
    if (agent.unregister?.(scope, cwd)) console.log(pc.green(`\u2713 MCP removido de ${agent.name}`));
  }
  for (const h of HOOK_HARNESSES) {
    if (unregisterHarnessHooks(h, scope, cwd)) console.log(pc.green(`\u2713 Hooks removidos de ${h}`));
  }
  if (!opts.project) {
    console.log(pc.dim("  Hermes: qu\xEDtalo con `hermes mcp remove alexandria` si lo registraste. Tus notas quedan intactas."));
  }
});
program.command("serve-mcp").description("Correr el servidor MCP por stdio (lo usa Claude Code internamente)").action(async () => {
  await import("./mcp/server.js");
});
program.command("context").description("Medidor de contexto: qu\xE9 inyect\xF3 Alexandria por sesi\xF3n, cu\xE1nto cost\xF3 y cu\xE1nto ahorr\xF3 (plegado, no-reinyecci\xF3n)").option("--session <id>", "detalle de una sesi\xF3n (id o prefijo)").option("--last <n>", "sesiones a mostrar", "10").action((o) => {
  const vault = getVault();
  const all = readSessionUsage(vault);
  const list = o.session ? all.filter((u) => u.session.startsWith(o.session)) : all.slice(0, parseInt(o.last, 10) || 10);
  if (list.length === 0) return console.log(pc.dim("Sin datos por sesi\xF3n todav\xEDa (se registran desde 1.6)."));
  let saved = 0;
  console.log(pc.bold("\n\u{1F4CF} Contexto por sesi\xF3n\n"));
  for (const u of list) {
    const fold = Math.max(0, u.foldTokensOriginal - u.foldTokensServed);
    saved += fold + u.dedupSavedTokens;
    console.log(
      `  ${pc.cyan(u.session.slice(0, 8))} ${pc.dim(u.last.slice(0, 16).replace("T", " "))}  inyecciones ${u.injections} (~${u.injectedTokens.toLocaleString()} tok)` + (u.dedupSavedTokens ? ` \xB7 no reinyectado ~${u.dedupSavedTokens.toLocaleString()}` : "") + (u.folds ? ` \xB7 plegado ${u.folds}\xD7 ~${u.foldTokensOriginal.toLocaleString()}\u2192${u.foldTokensServed.toLocaleString()}` : "")
    );
    if (o.session) for (const [rel, n] of u.topNotes) console.log(pc.dim(`      ${n}\xD7 ${rel}`));
  }
  console.log(pc.green(`
  Ahorro medido en estas sesiones: ~${saved.toLocaleString()} tokens (plegado + no reinyecci\xF3n)
`));
});
program.command("supersede").description("Marca una nota como reemplazada por otra: deja de inyectarse y rankea abajo (no se borra)").argument("<vieja>", "t\xEDtulo o ruta de la nota desactualizada").argument("<nueva>", "t\xEDtulo o ruta de la nota que la reemplaza").action(async (oldRef, newRef) => {
  const { vault, idx } = await ensureReady();
  const find = (r) => Object.values(idx.meta.notes).find((n) => [n.title.toLowerCase(), n.rel.toLowerCase()].includes(r.toLowerCase().trim()));
  const a = find(oldRef);
  const b = find(newRef);
  if (!a || !b) return console.log(pc.yellow(`No encontr\xE9 ${!a ? `\xAB${oldRef}\xBB` : `\xAB${newRef}\xBB`}.`));
  supersedeNote(path7.join(vault.root, a.rel), b.title);
  await VaultIndex.load(vault).refresh();
  console.log(pc.green(`\u2713 \xAB${a.title}\xBB reemplazada por \xAB${b.title}\xBB \u2014 ya no se inyecta; sigue buscable.`));
});
var codeCmd = program.command("code").description("Mapa de c\xF3digo por s\xEDmbolos: firmas sin cuerpos y cuerpo de un s\xEDmbolo puntual");
codeCmd.command("outline").description("Firmas de un archivo (con rangos de l\xEDnea) o resumen de una carpeta").argument("<ruta>", "archivo o carpeta").option("--max-tokens <n>", "tope para carpetas", "2500").action((p, o) => {
  const abs = path7.resolve(p);
  if (!fs7.existsSync(abs)) return console.log(pc.yellow(`No existe: ${abs}`));
  console.log(fs7.statSync(abs).isDirectory() ? outlineDir(abs, parseInt(o.maxTokens, 10) || 2500) : outlineFile(abs));
});
codeCmd.command("symbol").description("Cuerpo de un s\xEDmbolo (funci\xF3n, clase o Clase.metodo) con n\xFAmeros de l\xEDnea").argument("<archivo>").argument("<nombre>").action((f, name) => {
  const abs = path7.resolve(f);
  if (!fs7.existsSync(abs)) return console.log(pc.yellow(`No existe: ${abs}`));
  console.log(symbolSource(abs, name));
});
program.command("ingest").description("Convierte documentos (PDF, DOCX, XLSX, CSV, HTML, MD) a markdown por secciones y los indexa: el agente lee solo lo que necesita").argument("<paths...>", "archivos, carpetas o URLs de documentaci\xF3n").option("--force", "reconvertir aunque el archivo no haya cambiado").action(async (paths, opts) => {
  const vault = getVault();
  ensureVaultStructure(vault);
  const files = [];
  for (const p of paths) {
    if (isUrl(p)) {
      files.push(p.trim());
      continue;
    }
    const abs = path7.resolve(p);
    if (!fs7.existsSync(abs)) {
      console.log(pc.yellow(`\u26A0 No existe: ${abs}`));
      continue;
    }
    if (fs7.statSync(abs).isDirectory()) {
      for (const f of fs7.readdirSync(abs, { recursive: true })) {
        const full = path7.join(abs, f);
        if (formatOf(full) && !f.split(path7.sep).some((x) => x.startsWith(".") || x === "node_modules") && fs7.statSync(full).isFile()) files.push(full);
      }
    } else files.push(abs);
  }
  let original = 0;
  let served = 0;
  for (const f of files) {
    try {
      const { text, doc, reused } = await ingestAndOutline(vault, f, { force: opts.force });
      original += doc.tokensOriginal;
      served += Math.ceil(text.length / 4);
      console.log(`
${pc.green(reused ? "= " : "\u2713 ")}${pc.bold(doc.title)} ${pc.dim(`\u2192 ${doc.rel}`)}`);
      if (files.length === 1) console.log(pc.dim(text.split("\n").map((l) => "  " + l).join("\n")));
      else console.log(pc.dim(`  ${doc.sections.length} secciones \xB7 original \u2248 ${doc.tokensOriginal.toLocaleString()} tokens`));
    } catch (e) {
      console.log(pc.yellow(`\u26A0 ${path7.basename(f)}: ${e.message}`));
    }
  }
  if (files.length > 1) console.log(pc.dim(`
${files.length} documentos \xB7 original \u2248 ${original.toLocaleString()} tokens \xB7 \xEDndices \u2248 ${served.toLocaleString()}`));
  console.log(pc.dim('\nEl agente los consulta con doc_read (o: ale docs read <doc> --query "\u2026").\n'));
});
var docsCmd = program.command("docs").description("Documentos ingeridos: lista, o lectura por secciones con presupuesto de tokens");
docsCmd.action(() => {
  const docs = listDocs(getVault());
  if (docs.length === 0) {
    console.log(pc.dim("Sin documentos. Ingiere con: ale ingest <archivo|carpeta>"));
    return;
  }
  console.log(pc.bold(`
\u{1F4C4} ${docs.length} documentos
`));
  for (const d of docs) {
    console.log(`  ${pc.cyan(d.title.padEnd(40))} ${d.format.padEnd(8)} ${String(d.sections.length).padStart(4)} secc \xB7 original \u2248 ${d.tokensOriginal.toLocaleString()} tok`);
  }
  console.log();
});
docsCmd.command("read").description("Lee secciones de un documento (por id o por pregunta) sin pasar de --max-tokens").argument("<doc>", "ruta del original, t\xEDtulo o parte del nombre").option("-s, --section <ids>", "ids separados por coma (s1,s3)").option("-q, --query <text>", "pregunta: devuelve las secciones m\xE1s relevantes").option("--max-tokens <n>", "presupuesto", "1500").action(async (doc, opts) => {
  const text = await readDoc(getVault(), doc, {
    sections: opts.section?.split(",").filter(Boolean),
    query: opts.query,
    maxTokens: parseInt(opts.maxTokens, 10) || 1500
  });
  console.log("\n" + text + "\n");
});
program.command("hook").description("Corre un hook (lo usan los plugins de Claude Code/Codex): session-start | prompt | stop | read | bash").argument("<event>", "session-start | prompt | stop | read | bash").option("--harness <id>", "claude | codex | gemini | cursor | opencode", "claude").action(async (event) => {
  const i = process.argv.indexOf("--harness");
  if (i > -1 && process.argv[i + 1]) process.argv.push(`--harness=${process.argv[i + 1]}`);
  if (event === "session-start") await import("./hooks/on-session-start.js");
  else if (event === "prompt") await import("./hooks/on-prompt.js");
  else if (event === "stop") await import("./hooks/on-stop.js");
  else if (event === "read") await import("./hooks/on-read.js");
  else if (event === "bash") await import("./hooks/on-bash.js");
});
program.command("run").description("Ejecuta un comando y le entrega al agente su salida PLEGADA (errores, resumen, final); la completa queda en disco. Uso: ale run -- <comando>").addCommand(
  new Command("show").description("Muestra una corrida guardada (completa, por l\xEDneas o filtrada)").argument("<id>", 'id de la corrida, o "last"').option("--grep <regex>", "solo l\xEDneas que coinciden").option("--lines <a-b>", "rango de l\xEDneas").option("--max-tokens <n>", "presupuesto", "2000").action((id, o) => {
    console.log(showRun(id, { grep: o.grep, lines: o.lines, maxTokens: parseInt(o.maxTokens, 10) || 2e3 }));
  })
).addCommand(
  new Command("list").description("\xDAltimas corridas guardadas").action(() => {
    const runs = listRuns(15);
    if (runs.length === 0) console.log(pc.dim("Sin corridas guardadas."));
    for (const r of runs) {
      console.log(`  ${pc.cyan(r.id)}  exit ${r.exitCode}  ${(r.ms / 1e3).toFixed(1)}s  ${Math.ceil(r.chars / 4).toLocaleString()} tok  ${pc.dim(r.command.slice(0, 70))}`);
    }
  })
);
async function runDispatch(args) {
  const vault = getVault();
  const log = (originalChars, servedChars) => {
    if (vaultExists(vault)) logFold(vault, { originalChars, servedChars, session: process.env.ALEXANDRIA_SESSION });
  };
  if (args[0] === "--stdin") {
    const ci = args.indexOf("--command");
    const ei = args.indexOf("--exit");
    const command3 = ci > -1 ? args[ci + 1] ?? "" : "";
    const chunks = [];
    for await (const c of process.stdin) chunks.push(c);
    const output = Buffer.concat(chunks).toString("utf8");
    if (!shouldFoldOutput(command3, output.length)) {
      process.stdout.write(output);
      return;
    }
    const { fold: fold2 } = saveRun({ command: command3, cwd: process.cwd(), output, exitCode: ei > -1 ? Number(args[ei + 1]) || 0 : 0, ms: 0 });
    if (fold2.folded) log(fold2.originalChars, fold2.text.length);
    process.stdout.write(fold2.text);
    return;
  }
  const rest = args[0] === "--" ? args.slice(1) : args;
  if (rest.length === 0) {
    console.log("Uso: ale run -- <comando>   \xB7   ale run show <id|last>   \xB7   ale run list");
    return;
  }
  const command2 = rest.length === 1 ? rest[0] : rest.map((a) => /[\s"'$`\\]/.test(a) ? JSON.stringify(a) : a).join(" ");
  const { meta, fold } = await runCommand(command2);
  if (fold.folded) log(fold.originalChars, fold.text.length);
  process.stdout.write(fold.text.endsWith("\n") ? fold.text : fold.text + "\n");
  process.exitCode = meta.exitCode;
}
var runArgs = process.argv.slice(3);
if (process.argv[2] === "run" && !["show", "list", "--help", "-h"].includes(runArgs[0] ?? "--help")) {
  await runDispatch(runArgs);
} else if (process.argv.length <= 2) {
  await showBanner();
  program.outputHelp();
} else {
  program.parseAsync().catch((e) => {
    console.error(pc.red(`Error: ${e.message}`));
    process.exit(1);
  });
}
