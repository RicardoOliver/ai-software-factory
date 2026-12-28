import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { runAuditCommand, validateAudit } from "./audit-contract.mjs";
import { repoRoot } from "./common.mjs";

const zero = { info: 0, low: 0, moderate: 0, high: 0, critical: 0 };
const summary = (counts = {}) => ({ metadata: { vulnerabilities: { ...zero, ...counts } } });
const result = (body, status = 0) => ({ stdout: JSON.stringify(body), status });

for (const [scenario, execution] of Object.entries({
  ENOLOCK: result({ error: { code: "ENOLOCK" } }, 1),
  timeout: { ...result(summary()), error: { code: "ETIMEDOUT" } },
  signal: { ...result(summary()), signal: "SIGTERM", status: null },
  spawn: { error: { code: "ENOENT" } },
  empty: { stdout: "", status: 0 },
  malformed: { stdout: "invalid JSON", status: 0 },
  truncated: { stdout: '{"metadata":', status: 1 },
  unrecognized: result({}),
  incomplete: result({ metadata: { vulnerabilities: { high: 0 } } }),
  negative: result(summary({ moderate: -1 })),
  "unknown severity": result(summary({ urgent: 1 })),
  fraction: result(summary({ low: 0.1 })),
  string: result(summary({ high: "0" })),
  mismatch: result(summary({ total: 3 })),
  "error despite valid counts": result({ ...summary(), error: { code: "EFAIL" } }),
  "nonzero without findings": result(summary(), 1),
  "unexpected exit with findings": result(summary({ critical: 1 }), 2),
})) {
  test(`block ${scenario}`, () => assert.throws(() => validateAudit("npm", execution)));
}

for (const manager of ["npm", "pnpm"]) {
  test(`${manager}: accept findings even on exit 1`, () => {
    assert.deepEqual(validateAudit(manager, result(summary())), { ...zero, total: 0 });
    assert.equal(validateAudit(manager, result(summary({ moderate: 2 }), 1)).total, 2);
  });
}

test("Yarn Classic requires one summary and a consistent exit mask", () => {
  const line = JSON.stringify({ type: "auditSummary", data: { vulnerabilities: { ...zero, high: 1 } } });
  const audit = (stdout, status = 8) => validateAudit("yarn", { stdout, status });
  assert.equal(audit(`{"type":"auditAdvisory"}\n${line}`).high, 1);
  assert.throws(() => audit(line, 0));
  assert.throws(() => audit(`${line}\n${line}`));
  assert.throws(() => audit(`{"type":"error"}\n${line}`));
  assert.throws(() => audit(`${line}\ninvalid`));
  assert.throws(() => audit('{"type":"auditAdvisory"}'));
});

// Run the actual CLI in a disposable repository. The shim never contacts a registry.
test("CLI distinguishes services, fixtures, skipped domains and blocking failures", (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "audit-contract-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const dir = path.join(root, "tools/governance");
  fs.mkdirSync(path.join(dir, "config"), { recursive: true });
  for (const file of ["common.mjs", "audit-contract.mjs", "run-dependency-audit.mjs", "config/package-manager-gates.json"]) {
    fs.copyFileSync(path.join(repoRoot, "tools/governance", file), path.join(dir, file));
  }
  // A healthy synthetic trend isolates failures of the current audit.
  const trend = [{ packageManager: "npm", reliabilityScore: 100, runs: 7 }];
  fs.mkdirSync(path.join(dir, "history"));
  fs.writeFileSync(path.join(dir, "history/governance-history-summary.json"),
    JSON.stringify({ packageManagers: { last7: trend, last30: trend } }));
  const domains = {
    api: { path: "api", default: "high" },
    sample: { path: "sample", kind: "fixture" },
    unused: { path: "unused", optional: true },
  };
  const config = path.join(dir, "config/dependency-severity-baseline.json");
  fs.writeFileSync(config, JSON.stringify({ domains }));
  for (const domain of ["api", "sample"]) {
    fs.mkdirSync(path.join(root, domain));
    fs.writeFileSync(path.join(root, domain, "package-lock.json"), "{}");
  }

  const windows = process.platform === "win32";
  fs.writeFileSync(path.join(root, windows ? "npm.cmd" : "npm"),
    windows ? '@node "%~dp0shim.cjs"\r\n' : '#!/bin/sh\nexec node "$SHIM"\n', { mode: 0o755 });
  fs.writeFileSync(path.join(root, "shim.cjs"), `
    const sample = require("node:path").basename(process.cwd()) === "sample";
    process.stdout.write(sample ? process.env.SAMPLE : process.env.API);
    process.exitCode = sample ? 1 : Number(process.env.STATUS);
  `);

  function run(execution, expectedExit) {
    const reportPath = path.join(root, "report.json");
    fs.rmSync(reportPath, { force: true });
    const proc = spawnSync(process.execPath, [path.join(dir, "run-dependency-audit.mjs")], {
      cwd: root,
      encoding: "utf8",
      env: {
        ...process.env,
        PATH: root + path.delimiter + process.env.PATH,
        SHIM: path.join(root, "shim.cjs"),
        API: execution.stdout,
        STATUS: String(execution.status),
        SAMPLE: JSON.stringify(summary({ moderate: 3 })),
        GITHUB_HEAD_REF: "topic", GITHUB_BASE_REF: "develop",
        GOVERNANCE_PM_GATE_MODE: "observe", GOVERNANCE_PM_PROMOTE_AFTER_RUNS: "1",
        GOVERNANCE_PM_MIN_EXECUTED: "npm:1",
        GOVERNANCE_PM_REPORT_PATH: reportPath,
      },
    });
    assert.equal(proc.status, expectedExit, proc.stdout + proc.stderr);
    const report = JSON.parse(fs.readFileSync(reportPath, "utf8"));
    assert.equal(report.branch, "develop");
    assert.equal(report.failedByPolicy, expectedExit === 1);
    assert.equal(report.gatePromotion.eligibleForEnforcePromotion, expectedExit === 0, JSON.stringify(report.gatePromotion));
    return report;
  }

  const pass = run(result(summary({ moderate: 1 }), 1), 0);
  assert.equal(pass.vulnerabilities.total, 1);
  assert.equal(pass.fixtures.vulnerabilities.total, 3);
  assert.equal(pass.services.skipped, 1);
  const violation = run(result(summary({ high: 1 }), 1), 1);
  assert.equal(violation.failedByExecution, false);
  assert.equal(violation.services.failedByPolicy, true);

  for (const failure of [result({ error: { code: "ENOLOCK" } }, 1), { stdout: "bad", status: 0 }]) {
    const blocked = run(failure, 1);
    assert.equal(blocked.failedByExecution, true);
    assert.equal(blocked.vulnerabilities, null);
    assert.equal(blocked.packageManagers[0].executionErrors, 1);
  }
  fs.unlinkSync(path.join(root, "api/package-lock.json"));
  assert.match(run(result(summary()), 1).domains[0].executionError, /ENOLOCK/);
  domains.api.optional = true;
  fs.writeFileSync(config, JSON.stringify({ domains }));
  assert.equal(run(result(summary()), 1).services.completed, 0);
});

test("a stalled audit is killed and has no vulnerability count", { skip: process.platform === "win32" }, (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "audit-timeout-"));
  const previous = process.env.PATH;
  t.after(() => {
    process.env.PATH = previous;
    fs.rmSync(root, { recursive: true, force: true });
  });
  fs.writeFileSync(path.join(root, "npm"), '#!/bin/sh\nexec sleep 10\n', { mode: 0o755 });
  process.env.PATH = root + path.delimiter + previous;
  const execution = runAuditCommand("npm", root, 100);
  assert.equal(execution.executionError, "ETIMEDOUT");
  assert.equal(execution.vulnerabilities, null);
});
