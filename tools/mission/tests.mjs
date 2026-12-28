import assert from "node:assert/strict";
import { spawnSync, spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test, { after } from "node:test";
import { repoRoot, readJson } from "../governance/common.mjs";
import { coordinator } from "./coordinator.mjs";
import { openJournal } from "./journal.mjs";

const root = fs.mkdtempSync(path.join(os.tmpdir(), "factory-mission-"));
after(() => fs.rmSync(root, { recursive: true, force: true }));
for (const name of [
  "agents", "knowledge", "templates", "skills", "archive/copilot-v1", ".github/agents",
  ".github/prompts", "AGENT_MIGRATION.md", "tools/governance/config", "tools/governance/eval-tests",
]) {
  fs.cpSync(path.join(repoRoot, name), path.join(root, name), { recursive: true });
}
for (const name of [
  "mission/cli", "mission/coordinator", "mission/plan", "mission/journal", "mission/worker",
  "governance/agent-catalog", "governance/score", "governance/common",
]) {
  const file = "tools/" + name + ".mjs";
  fs.cpSync(path.join(repoRoot, file), path.join(root, file));
}
const local = coordinator(root);
const store = path.join(root, ".factory-missions");
const golden = path.join(root, "tools/governance/eval-tests/golden-tests.json");
function changeTest(t, patch) {
  const before = fs.readFileSync(golden);
  t.after(() => fs.writeFileSync(golden, before));
  const tests = readJson(golden);
  Object.assign(tests.backend, patch);
  fs.writeFileSync(golden, JSON.stringify(tests));
}

function interrupt(state, event) {
  const child = spawnSync(process.execPath, ["--input-type=module", "-e", `
    import { coordinator } from "./tools/mission/coordinator.mjs";
    await coordinator(process.argv[1]).run(process.argv[2], process.argv[3], {
      onEvent(type) { if (type === process.argv[4]) process.kill(process.pid, "SIGKILL"); }
    });`, root, state.id, state.approval, event], { cwd: repoRoot, encoding: "utf8", timeout: 10000 });
  assert.equal(child.signal, "SIGKILL", child.stderr);
  return local.status(state.id);
}

test("plan resolves aliases and never grants editor tools or stores prompt text", () => {
  const state = local.plan("05-backend-engineer,/security-auditor");
  assert.equal(state.status, "planned");
  assert.deepEqual(state.plan.steps.map(s => s.agent), ["backend", "security-auditor"]);
  assert.equal(state.plan.steps[0].minMatchPercent, readJson(golden).backend.minMatchPercent);
  assert.equal(state.attempts, 0);
  assert.doesNotMatch(JSON.stringify(state), /tools|Solicitação|Crie um endpoint/);
  assert.deepEqual(local.status(state.id), state);
});

test("deny unknown, duplicate, path-like, shell-like and unbounded requests", () => {
  for (const name of ["", "backend,05-backend-engineer", "../../backend", "backend;echo", "deploy", "constructor"]) {
    assert.throws(() => local.plan(name));
  }
  for (const ms of [0, -1, 1.5, 60001, Infinity]) assert.throws(() => local.plan("backend", ms));
  assert.throws(() => local.status("../outside"), /ID/);
});

test("approval binds to mission and revision, with no implicit run", async () => {
  const a = local.plan("backend");
  const b = local.plan("backend");
  for (const value of [undefined, "", b.approval]) {
    await assert.rejects(local.run(a.id, value), /Autorização/);
  }
  assert.deepEqual(local.status(a.id), a);
});

test("all 23 contracts run in order and replay cannot duplicate evidence", async () => {
  const { id, approval, plan } = local.plan("all", 30000);
  const result = await local.run(id, approval);
  assert.equal(result.status, "passed");
  assert.equal(result.attempts, 23);
  assert.deepEqual(result.results.map(r => r.agent), plan.steps.map(s => s.agent));
  assert.ok(result.results.every(r => r.passed));
  await assert.rejects(local.run(id, approval));
  assert.deepEqual(local.cancel(id), result);
  assert.equal(result.approval, undefined);
});

test("changed acceptance or patterns invalidate a pending grant", async t => {
  const state = local.plan("backend");
  changeTest(t, { expectedPatterns: ["sentinela"] });
  await assert.rejects(local.run(state.id, state.approval), /alterado/);
  assert.equal(local.status(state.id).attempts, 0);
});

test("a real failed criterion yields rejected and keeps per-step evidence", async t => {
  changeTest(t, { expectedPatterns: ["absent-sentinel-h14"] });
  const state = local.plan("backend,frontend");
  const result = await local.run(state.id, state.approval);
  assert.equal(result.status, "rejected");
  assert.deepEqual(result.results[0], { agent: "backend", score: 0, passed: false });
  assert.equal(result.results[1].passed, true);
});

test("cancel while waiting, resend and cancel again create no work", async () => {
  const state = local.plan("backend");
  const cancelled = local.cancel(state.id);
  assert.equal(cancelled.status, "cancelled");
  assert.equal(cancelled.attempts, 0);
  await assert.rejects(local.run(state.id, state.approval));
  assert.deepEqual(local.cancel(state.id), cancelled);
});

test("live owner blocks reentry, concurrent cancel discards in-flight score", async () => {
  const state = local.plan("backend,frontend");
  const running = local.run(state.id, state.approval);
  assert.equal(local.status(state.id).status, "running");
  await assert.rejects(local.run(state.id, state.approval));
  const cancelled = coordinator(root).cancel(state.id);
  assert.equal(cancelled.attempts, 1);
  assert.equal(cancelled.results.length, 0);
  assert.deepEqual(await running, cancelled);
});

test("abort signal stops a running worker and prevents further reservations", async () => {
  const state = local.plan("all");
  const controller = new AbortController();
  const running = local.run(state.id, state.approval, { signal: controller.signal });
  controller.abort();
  const result = await running;
  assert.equal(result.status, "cancelled");
  assert.equal(result.attempts, 1);
  assert.deepEqual(result.results, []);
});

test("deadline stops the mission without accepting late scores", async () => {
  const state = local.plan("all", 1);
  const result = await local.run(state.id, state.approval);
  assert.equal(result.status, "timed_out");
  assert.equal(result.results.length, 0);
  assert.ok(result.attempts <= 1);
  await assert.rejects(local.run(state.id, state.approval));
});

test("SIGKILL after a score needs fresh approval and resumes at the next step", async () => {
  const state = local.plan("backend,frontend");
  const next = interrupt(state, "scored");
  assert.equal(next.status, "interrupted");
  assert.notEqual(next.approval, state.approval);
  assert.equal(next.results.length, 1);
  await assert.rejects(local.run(state.id, state.approval));
  const result = await local.run(state.id, next.approval);
  assert.equal(result.status, "passed");
  assert.equal(result.grants, 2);
  assert.equal(result.attempts, 2);
  assert.deepEqual(result.results[0], next.results[0]);
  assert.equal(result.results[1].agent, "frontend");
});

test("crashes after reservation consume the budget and eventually block retry", async () => {
  let state = local.plan("backend");
  for (let i = 1; i <= 3; i++) {
    state = interrupt(state, "reserved");
    assert.equal(state.attempts, i);
    assert.equal(state.results.length, 0);
  }
  assert.equal(state.status, "exhausted");
  assert.equal(state.approval, undefined);
  await assert.rejects(local.run(state.id, state.approval));
});

test("executor errors are terminal, never passed", async () => {
  const { id, approval } = local.plan("backend");
  await assert.rejects(local.run(id, approval, { onEvent() { throw new Error("fault"); } }), /fault/);
  assert.equal(local.status(id).status, "failed");
  assert.equal(local.status(id).attempts, 1);
});

test("expired plans cannot issue a grant", async () => {
  const id = randomUUID();
  const journal = openJournal(store, id, true);
  const { head } = journal.append({ events: [], head: null }, "planned",
    { plan: local.plan("backend").plan }, Date.now() - 900001);
  assert.equal(local.status(id).status, "expired");
  await assert.rejects(local.run(id, head));
});

test("concurrent writers cannot replace an existing event", () => {
  const state = local.plan("backend");
  const journal = openJournal(store, state.id);
  const stale = journal.load();
  const cancelled = local.cancel(state.id);
  assert.throws(() => journal.append(stale, "authorized", { pid: process.pid }), /Conflito/);
  assert.deepEqual(local.status(state.id), cancelled);
});

test("tampered plan and symlinked mission directories fail closed", async () => {
  const state = local.plan("backend");
  const file = path.join(store, state.id, "0.json");
  const entry = readJson(file);
  entry.event.data.plan.steps[0].minMatchPercent = 1;
  fs.writeFileSync(file, JSON.stringify(entry));
  await assert.rejects(local.run(state.id, state.approval), /inconsistente/);
  const fake = randomUUID();
  fs.symlinkSync(root, path.join(store, fake), "dir");
  assert.throws(() => local.status(fake), /inseguro/);
});

const cli = path.join(root, "tools/mission/cli.mjs");
function command(code, ...args) {
  const result = spawnSync(process.execPath, [cli, ...args], { encoding: "utf8", timeout: 10000 });
  assert.equal(result.status, code, result.stderr);
  if (result.stdout) return JSON.parse(result.stdout);
}

test("CLI validates arguments, reports success and signals rejection in its exit code", t => {
  command(2, "plan", "backend", "NaN");
  command(2, "run", "backend");
  const { id, approval } = command(0, "plan", "backend");
  assert.equal(command(0, "run", id, approval).status, "passed");
  assert.equal(command(0, "status", id).status, "passed");
  command(2, "run", id, approval);
  changeTest(t, { minMatchPercent: 100, expectedPatterns: ["missing-sentinel-h14"] });
  const other = command(0, "plan", "backend");
  assert.equal(command(1, "run", other.id, other.approval).status, "rejected");
});

test("CLI rejects a different evaluator after plan creation", t => {
  const file = path.join(root, "tools/governance/score.mjs");
  const original = fs.readFileSync(file);
  t.after(() => fs.writeFileSync(file, original));
  const { id, approval } = command(0, "plan", "backend");
  fs.appendFileSync(file, "\n// changed\n");
  command(2, "run", id, approval);
  assert.equal(local.status(id).grants, 0);
  assert.equal(command(0, "cancel", id).status, "cancelled");
});

test("SIGTERM during CLI execution cancels the mission across processes", async t => {
  const state = command(0, "plan", "all", "30000");
  const child = spawn(process.execPath, [cli, "run", state.id, state.approval]);
  const exit = once(child, "exit");
  t.after(() => { if (child.exitCode === null && !child.signalCode) child.kill("SIGKILL"); });
  const started = path.join(store, state.id, "2.json");
  for (let i = 0; i < 500 && !fs.existsSync(started); i++) await delay(10);
  assert.ok(fs.existsSync(started));
  child.kill("SIGTERM");
  assert.deepEqual(await exit, [1, null]);
  const result = local.status(state.id);
  assert.equal(result.status, "cancelled");
  assert.ok(result.results.length < 23);
  assert.deepEqual(command(0, "cancel", state.id), JSON.parse(JSON.stringify(result)));
});
