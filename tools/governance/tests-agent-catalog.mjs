import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { catalog, prepareTask } from "./agent-catalog.mjs";
import { repoRoot, readJson } from "./common.mjs";

function copyCatalog(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "agent-catalog-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  for (const name of [
    "agents", "knowledge", "templates", "skills", "archive/copilot-v1", ".github/agents", ".github/prompts", "AGENT_MIGRATION.md",
    "tools/governance/config", "tools/governance/eval-tests",
  ]) {
    fs.cpSync(path.join(repoRoot, name), path.join(root, name), { recursive: true });
  }
  return root;
}

const registry = catalog();
const cases = readJson(path.join(repoRoot, "tools/governance/eval-tests/golden-tests.json"));
for (const [id, golden] of Object.entries(cases)) {
  test(`${id}: prompt selects the matching agent and preserves task input`, () => {
    const item = registry.profiles.get(id);
    assert.ok(item.prompt.includes(`\nagent: ${id}\n`));
    assert.ok(item.agent.includes(`\nname: ${id}\n`));
    assert.ok(!item.prompt.includes("\ntools:"));
    const task = prepareTask(registry, "/" + id, golden.input);
    assert.equal(task.id, id);
    assert.ok(task.request.endsWith(golden.input));
    assert.match(task.request, /Critério de aceite: .+/);
    assert.match(task.instructions, /- Limite: .+/);
    assert.ok(task.tools.every((name) => ["read", "search", "edit"].includes(name)));
  });
}

test("all 50 archived IDs resolve to their approved profiles", () => {
  assert.equal(registry.profiles.size, 23);
  assert.equal(Object.keys(registry.aliases).length, 50);
  for (const [alias, id] of Object.entries(registry.aliases)) {
    const archived = fs.readFileSync(path.join(repoRoot, "archive/copilot-v1", alias + ".agent.md.txt"), "utf8");
    assert.ok(archived.includes("name: " + alias));
    assert.deepEqual(prepareTask(registry, alias, "exemplo"), prepareTask(registry, id, "exemplo"));
  }
});

test("offline client routes a backend request without executing user input", () => {
  const text = "Revisar o cadastro e propor testes para HTTP 400 e 403. Preservar $& e $1.";
  const run = spawnSync(process.execPath, ["tools/governance/catalog.mjs", "--prepare", "05-backend-engineer", text],
    { cwd: repoRoot, encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  const task = JSON.parse(run.stdout);
  assert.equal(task.id, "backend");
  assert.ok(task.request.endsWith(text));
  assert.match(task.instructions, /autenticação e autorização/);
  assert.deepEqual(task.tools, ["read", "search", "edit"]);
  assert.deepEqual(prepareTask(registry, "release", "plano").tools, ["read", "search"]);
});

test("reject empty tasks, unknown profiles and paths", () => {
  for (const id of ["unknown", "constructor", "../../backend"]) {
    assert.throws(() => prepareTask(registry, id, "exemplo"));
  }
  assert.throws(() => prepareTask(registry, "backend", "  "));
  const invalid = spawnSync(process.execPath, ["tools/governance/eval-prompts.mjs", "not-a-profile"], { cwd: repoRoot });
  assert.equal(invalid.status, 1);
});

test("regeneration from source restores both adapters and is idempotent", (t) => {
  const root = copyCatalog(t);
  for (const name of [".github/agents/backend.agent.md", ".github/prompts/backend.prompt.md"]) {
    fs.unlinkSync(path.join(root, name));
  }
  assert.throws(() => catalog(root), /ausente ou divergente/);
  catalog(root, { write: true });
  assert.deepEqual(catalog(root), registry);
  assert.deepEqual(catalog(root, { write: true }), registry);
});

const profile = "agents/api.md";
for (const [scenario, file, pattern, replacement, expected] of [
  ["missing acceptance", profile, /^- Aceite: .*$/m, "", /Aceite/],
  ["placeholder in objective", profile, /## Objetivo\n.*/, "## Objetivo\nTODO definir um objetivo", /Objetivo/],
  ["incomplete responsibilities", profile, /## Responsabilidades\n(?:- .*\n)+/, "## Responsabilidades\n- Uma única atribuição\n", /responsabilidades/i],
  ["duplicate section", profile, /## Contrato de uso/, "## Contrato de uso\n## Contrato de uso", /repetida/],
  ["unapproved permission", ".github/agents/api.agent.md", /"search"/, '"execute"', /divergente/],
  ["incorrect binding", ".github/prompts/api.prompt.md", /agent: api/, "agent: release", /divergente/],
  ["template instead of adapter", ".github/agents/backend.agent.md", /[\s\S]+/, "Define what this custom agent does", /divergente/],
  ["unknown alias target", "tools/governance/config/agent-migration.json", /"backend"/, '"missing"', /migração inválido/],
  ["unknown reference", profile, /knowledge\/conventions.md/, "knowledge/missing.md", /referência ausente/],
  ["missing lexical case", "tools/governance/eval-tests/golden-tests.json", /"backend":/, '"unknown":', /contratos lexicais/],
]) {
  test(`block ${scenario}`, (t) => {
    const root = copyCatalog(t);
    const target = path.join(root, file);
    const source = fs.readFileSync(target, "utf8").replace(/\r\n/g, "\n");
    assert.match(source, pattern);
    fs.writeFileSync(target, source.replace(pattern, replacement));
    assert.throws(() => catalog(root), expected);
  });
}

test("reject extra active files without deleting them during regeneration", (t) => {
  const root = copyCatalog(t);
  const legacy = path.join(root, ".github/agents/00-orchestrator.agent.md");
  fs.writeFileSync(legacy, "legacy");
  assert.throws(() => catalog(root, { write: true }), /sem perfil/);
  assert.equal(fs.readFileSync(legacy, "utf8"), "legacy");
});
