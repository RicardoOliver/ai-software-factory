// Synthetic, offline inputs for branch and capacity policy tests only.
// The actual workflow separately runs run-dependency-audit.mjs with all three CLIs.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runDependencyAudit } from "../run-dependency-audit.mjs";

const history = fileURLToPath(new URL("../history/", import.meta.url));
const destinations = [
  path.join(history, "tmp-threshold-tests/latest-dependency-report.json"),
  path.join(history, "tmp-gate-policy-resolution-report.json"),
];
const reportPath = process.env.GOVERNANCE_PM_REPORT_PATH;
if (!destinations.includes(reportPath)) throw new Error("Expected an isolated policy test path");

function syntheticAudit() {
  return {
    synthetic: true,
    executionError: null,
    auditExitCode: 0,
    vulnerabilities: { info: 0, low: 0, moderate: 0, high: 0, critical: 0, total: 0 },
  };
}

process.exitCode = runDependencyAudit(syntheticAudit, reportPath);
