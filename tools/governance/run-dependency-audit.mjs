import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { repoRoot, readJson } from "./common.mjs";
import { managers, runAuditCommand, severities } from "./audit-contract.mjs";

function resolveBranch() {
  if (process.env.GITHUB_BASE_REF) return process.env.GITHUB_BASE_REF;

  if (process.env.GITHUB_HEAD_REF) {
    return process.env.GITHUB_HEAD_REF;
  }

  if (process.env.GITHUB_REF_NAME) {
    return process.env.GITHUB_REF_NAME;
  }

  return "main";
}

function resolveConfig() {
  const cfgPath = path.join(repoRoot, "tools", "governance", "config", "dependency-severity-baseline.json");
  return readJson(cfgPath);
}

function resolveThreshold(cfg, branch, domainCfg) {
  if (domainCfg?.branches?.[branch]) {
    return domainCfg.branches[branch];
  }

  if (domainCfg?.default) {
    return domainCfg.default;
  }

  return cfg.branches?.[branch] || cfg.default || "critical";
}

function emptyVulnerabilities() {
  return { info: 0, low: 0, moderate: 0, high: 0, critical: 0, total: 0 };
}

function runAuditForDomain(branch, cfg, domain, config, execute) {
  const packageManager = config.packageManager ?? "npm";
  const kind = config.kind ?? "service";
  const threshold = resolveThreshold(cfg, branch, config);
  const base = {
    domain, path: config.path, kind, packageManager, threshold,
    auditExitCode: null, skipped: false, vulnerabilities: null, executionError: null,
    failedByExecution: false, failedByPolicy: false,
  };
  const fail = (executionError) => ({
    ...base, failedByExecution: true, failedByPolicy: true, executionError,
  });

  if (!["service", "fixture"].includes(kind)) return fail("Invalid domain kind");
  if (!severities.includes(threshold)) return fail("Invalid severity threshold");
  const manager = managers.get(packageManager);
  if (!manager) return fail("Unsupported package manager");

  const cwd = path.join(repoRoot, config.path);
  if (!fs.existsSync(path.join(cwd, manager.lock))) {
    if (config.optional === true) {
      return { ...base, skipped: true, skipReason: `optional domain without ${manager.lock}` };
    }
    return fail(`ENOLOCK: missing ${manager.lock}`);
  }

  const execution = execute(packageManager, cwd);
  const failedByExecution = Boolean(execution.executionError);
  const failedByPolicy = failedByExecution || severities
    .slice(severities.indexOf(threshold))
    .some((severity) => execution.vulnerabilities[severity] > 0);

  return { ...base, ...execution, failedByExecution, failedByPolicy };
}

function summarizeScope(domains) {
  const completed = domains.filter((item) => !item.skipped && !item.failedByExecution);
  const executionErrors = domains.filter((item) => item.failedByExecution).length;
  const totals = emptyVulnerabilities();
  for (const item of completed) {
    for (const key of Object.keys(totals)) totals[key] += item.vulnerabilities[key];
  }
  return {
    completed: completed.length,
    skipped: domains.filter((item) => item.skipped).length,
    executionErrors,
    failedByPolicy: domains.some((item) => item.failedByPolicy),
    vulnerabilities: executionErrors || !completed.length ? null : totals,
  };
}

function summarizePackageManagers(domainReports) {
  const summaryMap = new Map();

  for (const report of domainReports) {
    const manager = report.packageManager || "unknown";
    if (!summaryMap.has(manager)) {
      summaryMap.set(manager, {
        packageManager: manager,
        domains: 0,
        passed: 0,
        failed: 0,
        skipped: 0,
        executionErrors: 0,
        vulnerabilities: emptyVulnerabilities(),
      });
    }

    const item = summaryMap.get(manager);
    item.domains += 1;

    if (report.skipped) {
      item.skipped += 1;
      continue;
    }

    if (report.failedByExecution) {
      item.executionErrors += 1;
      item.failed += 1;
      continue;
    }

    if (report.failedByPolicy) {
      item.failed += 1;
    } else {
      item.passed += 1;
    }

    for (const key of Object.keys(item.vulnerabilities)) {
      item.vulnerabilities[key] += Number(report.vulnerabilities?.[key] || 0);
    }
  }

  for (const item of summaryMap.values()) {
    if (item.executionErrors || (!item.passed && !item.failed)) item.vulnerabilities = null;
  }
  return [...summaryMap.values()].sort((a, b) => a.packageManager.localeCompare(b.packageManager));
}

function parseManagerThresholdMap(raw) {
  const text = String(raw || "").trim();
  if (!text) {
    return {};
  }

  const entries = text.split(",").map((item) => item.trim()).filter(Boolean);
  const map = {};

  for (const entry of entries) {
    const [key, value] = entry.split(":").map((part) => part?.trim());
    if (!key || value === undefined) {
      continue;
    }

    const numberValue = Number(value);
    if (!Number.isFinite(numberValue) || numberValue < 0) {
      continue;
    }

    map[key] = Math.floor(numberValue);
  }

  return map;
}

function parseManagerFloatThresholdMap(raw) {
  const text = String(raw || "").trim();
  if (!text) {
    return {};
  }

  const entries = text.split(",").map((item) => item.trim()).filter(Boolean);
  const map = {};

  for (const entry of entries) {
    const [key, value] = entry.split(":").map((part) => part?.trim());
    if (!key || value === undefined) {
      continue;
    }

    const numberValue = Number(value);
    if (!Number.isFinite(numberValue) || numberValue < 0) {
      continue;
    }

    map[key] = Math.round(numberValue * 100) / 100;
  }

  return map;
}

function readBranchGatePolicy() {
  const policyPath = path.join(repoRoot, "tools", "governance", "config", "package-manager-gates.json");
  return readJson(policyPath);
}

function mergeNumberMaps(baseMap, overrideMap) {
  return {
    ...(baseMap || {}),
    ...(overrideMap || {}),
  };
}

function normalizeGateMode(value) {
  const mode = String(value || "").trim().toLowerCase();
  return mode === "observe" ? "observe" : "enforce";
}

function parsePositiveInteger(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) {
    return null;
  }
  return Math.floor(num);
}

function resolveHistoryPath() {
  const envPath = String(process.env.GOVERNANCE_PM_HISTORY_PATH || "").trim();
  if (envPath) {
    return path.resolve(envPath);
  }
  return path.join(repoRoot, "tools", "governance", "history", "governance-history.jsonl");
}

function resolveReportPath() {
  const envPath = String(process.env.GOVERNANCE_PM_REPORT_PATH || "").trim();
  if (envPath) {
    return path.resolve(envPath);
  }
  return path.join(repoRoot, "tools", "governance", "latest-dependency-report.json");
}

function readHistoryEntries(historyPath) {
  if (!fs.existsSync(historyPath)) {
    return [];
  }

  const lines = fs
    .readFileSync(historyPath, "utf8")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const entries = [];
  for (const line of lines) {
    try {
      entries.push(JSON.parse(line));
    } catch {
      // Ignore malformed historical lines and continue.
    }
  }

  return entries;
}

function isObservePassRecord(record) {
  if (!record || typeof record !== "object") {
    return false;
  }

  if ((record.dependencyGateMode || "") !== "observe") {
    return false;
  }

  if (record.dependencyAuditExecutionFailed === true) {
    return false;
  }

  if (record.dependencyFailedByManagerGates === true) {
    return false;
  }

  if (record.dependencyFailedByTrendGates === true) {
    return false;
  }

  return record.dependencyFailed === false;
}

function calcConsecutiveObservePasses(historyEntries, branch) {
  const branchEntries = historyEntries.filter((entry) => entry?.dependencyBranch === branch);
  let streak = 0;

  for (let i = branchEntries.length - 1; i >= 0; i -= 1) {
    const record = branchEntries[i];
    if (!isObservePassRecord(record)) {
      break;
    }
    streak += 1;
  }

  return streak;
}

function evaluateGatePromotion(branch, gateInputs, status) {
  const gateMode = gateInputs.gateMode || "enforce";
  const promoteAfterConsecutivePasses = Number(gateInputs.promoteAfterConsecutivePasses || 5);

  if (gateMode !== "observe") {
    return {
      branch,
      gateMode,
      promoteAfterConsecutivePasses,
      historicalConsecutiveObservePasses: 0,
      projectedConsecutiveObservePasses: 0,
      eligibleForEnforcePromotion: false,
      recommendation: "not-applicable",
      reason: "branch already in enforce mode",
    };
  }

  const historyPath = resolveHistoryPath();
  const historyEntries = readHistoryEntries(historyPath);
  const historicalConsecutiveObservePasses = calcConsecutiveObservePasses(historyEntries, branch);
  const currentObservePass =
    !status.failedByPolicy && !status.failedByExecution && !status.failedByManagerGates && !status.failedByTrendGates;
  const projectedConsecutiveObservePasses = currentObservePass
    ? historicalConsecutiveObservePasses + 1
    : 0;
  const eligibleForEnforcePromotion =
    currentObservePass && projectedConsecutiveObservePasses >= promoteAfterConsecutivePasses;

  return {
    branch,
    gateMode,
    promoteAfterConsecutivePasses,
    historicalConsecutiveObservePasses,
    projectedConsecutiveObservePasses,
    eligibleForEnforcePromotion,
    recommendation: eligibleForEnforcePromotion ? "promote-to-enforce" : "keep-observe",
    reason: currentObservePass
      ? eligibleForEnforcePromotion
        ? `streak reached ${projectedConsecutiveObservePasses}/${promoteAfterConsecutivePasses}`
        : `streak ${projectedConsecutiveObservePasses}/${promoteAfterConsecutivePasses} not enough for promotion`
      : "current run has gate failures while in observe mode",
  };
}

function resolvePackageManagerGateInputs(branch) {
  const policy = readBranchGatePolicy();
  const defaults = policy.default || {};
  const branchPolicy = policy.branches?.[branch] || {};
  const envGateMode = process.env.GOVERNANCE_PM_GATE_MODE?.trim() || undefined;
  const gateMode = normalizeGateMode(envGateMode ?? branchPolicy.gateMode ?? defaults.gateMode ?? "enforce");
  const envPromoteAfter = parsePositiveInteger(process.env.GOVERNANCE_PM_PROMOTE_AFTER_RUNS);
  const branchPromoteAfter = parsePositiveInteger(branchPolicy.promoteAfterConsecutivePasses);
  const defaultPromoteAfter = parsePositiveInteger(defaults.promoteAfterConsecutivePasses);
  const promoteAfterConsecutivePasses = envPromoteAfter || branchPromoteAfter || defaultPromoteAfter || 5;

  return {
    source: {
      policyFile: "tools/governance/config/package-manager-gates.json",
      branch,
      gateModeFrom: envGateMode ? "env" : branchPolicy.gateMode ? "branch" : defaults.gateMode ? "default" : "implicit",
      promoteAfterFrom: envPromoteAfter
        ? "env"
        : branchPromoteAfter
          ? "branch"
          : defaultPromoteAfter
            ? "default"
            : "implicit",
    },
    gateMode,
    promoteAfterConsecutivePasses,
    minExecutedByManager: mergeNumberMaps(
      mergeNumberMaps(defaults.minExecutedByManager, branchPolicy.minExecutedByManager),
      parseManagerThresholdMap(process.env.GOVERNANCE_PM_MIN_EXECUTED),
    ),
    maxExecErrorsByManager: mergeNumberMaps(
      mergeNumberMaps(defaults.maxExecErrorsByManager, branchPolicy.maxExecErrorsByManager),
      parseManagerThresholdMap(process.env.GOVERNANCE_PM_MAX_EXEC_ERRORS),
    ),
    maxDropByManager: mergeNumberMaps(
      mergeNumberMaps(defaults.maxReliabilityDropPpByManager, branchPolicy.maxReliabilityDropPpByManager),
      parseManagerFloatThresholdMap(process.env.GOVERNANCE_PM_MAX_RELIABILITY_DROP_PP),
    ),
    minTrendRunsByManager: mergeNumberMaps(
      mergeNumberMaps(defaults.minTrendRunsByManager, branchPolicy.minTrendRunsByManager),
      parseManagerThresholdMap(process.env.GOVERNANCE_PM_MIN_TREND_RUNS),
    ),
  };
}

function readHistorySummary() {
  const summaryPath = path.join(repoRoot, "tools", "governance", "history", "governance-history-summary.json");
  if (!fs.existsSync(summaryPath)) {
    return null;
  }

  try {
    return JSON.parse(fs.readFileSync(summaryPath, "utf8"));
  } catch {
    return null;
  }
}

function indexManagers(items) {
  const map = new Map();
  for (const item of items || []) {
    const name = String(item.packageManager || "").trim();
    if (!name) {
      continue;
    }
    map.set(name, item);
  }
  return map;
}

function evaluatePackageManagerTrendGates(packageManagerSummary, gateInputs) {
  const maxDropByManager = gateInputs.maxDropByManager || {};
  const minTrendRunsByManager = gateInputs.minTrendRunsByManager || {};
  const historySummary = readHistorySummary();
  const last7Map = indexManagers(historySummary?.packageManagers?.last7 || []);
  const last30Map = indexManagers(historySummary?.packageManagers?.last30 || []);
  const failures = [];
  const managers = [];

  for (const current of packageManagerSummary) {
    const manager = current.packageManager;
    const hist7 = last7Map.get(manager);
    const hist30 = last30Map.get(manager);
    const r7 = Number(hist7?.reliabilityScore || 0);
    const r30 = Number(hist30?.reliabilityScore || 0);
    const delta = Math.round((r7 - r30) * 100) / 100;
    const drop = Math.round((r30 - r7) * 100) / 100;
    const minRuns = Number(minTrendRunsByManager[manager] ?? 1);
    const runs7 = Number(hist7?.runs || 0);
    const runs30 = Number(hist30?.runs || 0);
    const hasData = Boolean(hist7 && hist30);
    const gateApplied = Number.isFinite(maxDropByManager[manager]);
    const maxDrop = Number(maxDropByManager[manager] ?? 0);

    const trendItem = {
      packageManager: manager,
      reliability7d: r7,
      reliability30d: r30,
      delta,
      drop,
      runs7,
      runs30,
      minRuns,
      gateApplied,
      maxDrop,
      gateStatus: "PASS",
      reason: null,
    };

    if (!hasData) {
      trendItem.gateStatus = gateApplied ? "NO_DATA" : "NOT_CONFIGURED";
      trendItem.reason = "history missing for manager";
      if (gateApplied) {
        failures.push({
          packageManager: manager,
          type: "trend-data-missing",
          expected: "history available",
          actual: "missing",
          message: trendItem.reason,
        });
        trendItem.gateStatus = "FAIL";
      }
      managers.push(trendItem);
      continue;
    }

    if (!gateApplied) {
      trendItem.gateStatus = "NOT_CONFIGURED";
      managers.push(trendItem);
      continue;
    }

    if (runs7 < minRuns || runs30 < minRuns) {
      trendItem.gateStatus = "INSUFFICIENT_RUNS";
      trendItem.reason = `insufficient runs (7d=${runs7}, 30d=${runs30}, min=${minRuns})`;
      failures.push({
        packageManager: manager,
        type: "insufficient-trend-runs",
        expected: minRuns,
        actual: Math.min(runs7, runs30),
        message: trendItem.reason,
      });
      trendItem.gateStatus = "FAIL";
      managers.push(trendItem);
      continue;
    }

    if (drop > maxDrop) {
      trendItem.gateStatus = "FAIL";
      trendItem.reason = `drop ${drop}pp exceeds max ${maxDrop}pp`;
      failures.push({
        packageManager: manager,
        type: "reliability-drop-pp",
        expected: maxDrop,
        actual: drop,
        message: trendItem.reason,
      });
    }

    managers.push(trendItem);
  }

  return {
    config: {
      maxDropByManager,
      minTrendRunsByManager,
      source: gateInputs.source || null,
    },
    managers,
    failures,
    failed: failures.length > 0,
  };
}

function evaluatePackageManagerGates(packageManagerSummary, gateInputs) {
  const minExecutedByManager = gateInputs.minExecutedByManager || {};
  const maxExecErrorsByManager = gateInputs.maxExecErrorsByManager || {};
  const failures = [];

  const byManager = indexManagers(packageManagerSummary);
  const required = new Set([...byManager.keys(), ...Object.keys(minExecutedByManager)]);
  for (const packageManager of required) {
    const item = byManager.get(packageManager) ?? { packageManager, passed: 0, failed: 0, executionErrors: 0 };
    const executed = item.passed + item.failed - item.executionErrors;
    const minExecuted = minExecutedByManager[item.packageManager];
    if (Number.isFinite(minExecuted) && executed < minExecuted) {
      failures.push({
        packageManager: item.packageManager,
        type: "min-executed",
        expected: minExecuted,
        actual: executed,
        message: `executed domains ${executed} is below minimum ${minExecuted}`,
      });
    }

    const maxExecErrors = maxExecErrorsByManager[item.packageManager];
    if (Number.isFinite(maxExecErrors) && item.executionErrors > maxExecErrors) {
      failures.push({
        packageManager: item.packageManager,
        type: "max-execution-errors",
        expected: maxExecErrors,
        actual: item.executionErrors,
        message: `execution errors ${item.executionErrors} exceeds maximum ${maxExecErrors}`,
      });
    }
  }

  return {
    config: {
      minExecutedByManager,
      maxExecErrorsByManager,
      source: gateInputs.source || null,
    },
    failures,
    failed: failures.length > 0,
  };
}

export function runDependencyAudit(execute, reportPath) {
  const branch = resolveBranch();
  const cfg = resolveConfig();
  const domains = Object.entries(cfg.domains || {});

  if (domains.length === 0) {
    throw new Error("No dependency audit domains configured in dependency-severity-baseline.json");
  }

  const domainReports = domains.map(([domainName, domainCfg]) =>
    runAuditForDomain(branch, cfg, domainName, domainCfg, execute),
  );

  const services = summarizeScope(domainReports.filter((item) => item.kind === "service"));
  const fixtures = summarizeScope(domainReports.filter((item) => item.kind === "fixture"));
  // A fixture can exercise a tool, but can never substitute for a service report.
  const missingService = services.completed === 0;
  const failedByExecution = missingService || domainReports.some((item) => item.failedByExecution);
  const failedByPolicy = missingService || domainReports.some((item) => item.failedByPolicy);
  const packageManagerSummary = summarizePackageManagers(domainReports);
  const packageManagerGateInputs = resolvePackageManagerGateInputs(branch);
  const packageManagerGateMode = packageManagerGateInputs.gateMode || "enforce";
  const gatesEnforced = packageManagerGateMode === "enforce";
  const packageManagerGates = evaluatePackageManagerGates(packageManagerSummary, packageManagerGateInputs);
  const failedByManagerGates = packageManagerGates.failed;
  const failedByManagerGatesEnforced = gatesEnforced && failedByManagerGates;
  const packageManagerTrendGates = evaluatePackageManagerTrendGates(
    packageManagerSummary,
    packageManagerGateInputs,
  );
  const failedByTrendGates = packageManagerTrendGates.failed;
  const failedByTrendGatesEnforced = gatesEnforced && failedByTrendGates;
  const gatePromotion = evaluateGatePromotion(branch, packageManagerGateInputs, {
    failedByPolicy,
    failedByExecution,
    failedByManagerGates,
    failedByTrendGates,
  });

  const report = {
    generatedAt: new Date().toISOString(),
    branch,
    defaultThreshold: cfg.branches?.[branch] || cfg.default || "critical",
    vulnerabilities: services.vulnerabilities,
    services,
    fixtures,
    domains: domainReports,
    packageManagers: packageManagerSummary,
    packageManagerGateInputs,
    packageManagerGateMode,
    gatesEnforced,
    packageManagerGates,
    packageManagerTrendGates,
    gatePromotion,
    failedByExecution,
    failedByPolicy: failedByPolicy || failedByManagerGatesEnforced || failedByTrendGatesEnforced,
    failedByManagerGates,
    failedByManagerGatesEnforced,
    failedByTrendGates,
    failedByTrendGatesEnforced,
  };

  const reportDir = path.dirname(reportPath);
  if (!fs.existsSync(reportDir)) {
    fs.mkdirSync(reportDir, { recursive: true });
  }
  fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`, "utf8");

  console.log("Dependency audit summary");
  console.log("------------------------");
  console.log(`Branch: ${branch}`);
  console.log(`Default threshold: ${report.defaultThreshold}`);
  for (const [scope, summary] of Object.entries({ services, fixtures })) {
    console.log(
      `${scope}: completed=${summary.completed}, skipped=${summary.skipped}, errors=${summary.executionErrors}, total=${summary.vulnerabilities?.total ?? "unknown"}`,
    );
  }
  if (missingService) console.log("No service audit completed.");
  for (const domainReport of domainReports) {
    if (domainReport.skipped) {
      console.log(
        `[${domainReport.kind}] Domain ${domainReport.domain} (${domainReport.path}, ${domainReport.packageManager}): skipped (${domainReport.skipReason})`,
      );
      continue;
    }
    if (domainReport.failedByExecution) {
      console.log(
        `[${domainReport.kind}] Domain ${domainReport.domain} (${domainReport.path}, ${domainReport.packageManager}): execution error (${domainReport.executionError || "unknown error"})`,
      );
      continue;
    }
    console.log(
      `[${domainReport.kind}] Domain ${domainReport.domain} (${domainReport.path}, ${domainReport.packageManager}): threshold=${domainReport.threshold}, policy=${domainReport.failedByPolicy ? "FAIL" : "PASS"}, total=${domainReport.vulnerabilities.total}`,
    );
  }
  if (packageManagerSummary.length > 0) {
    console.log("Package manager summary:");
    for (const item of packageManagerSummary) {
      console.log(
        `- ${item.packageManager}: domains=${item.domains}, passed=${item.passed}, failed=${item.failed}, skipped=${item.skipped}, execErrors=${item.executionErrors}, total=${item.vulnerabilities?.total ?? "unknown"}`,
      );
    }
  }
  if (packageManagerGates.failures.length > 0) {
    console.log(`Package manager gates (${packageManagerGateMode}):`);
    for (const failure of packageManagerGates.failures) {
      console.log(`- ${failure.packageManager}/${failure.type}: ${failure.message}`);
    }
  }
  if (packageManagerTrendGates.failures.length > 0) {
    console.log(`Package manager trend gates (${packageManagerGateMode}):`);
    for (const failure of packageManagerTrendGates.failures) {
      console.log(`- ${failure.packageManager}/${failure.type}: ${failure.message}`);
    }
  }
  if (gatePromotion.gateMode === "observe") {
    console.log(
      `Gate promotion: ${gatePromotion.recommendation} (${gatePromotion.projectedConsecutiveObservePasses}/${gatePromotion.promoteAfterConsecutivePasses})`,
    );
  }
  console.log(
    `Gate enforcement mode: ${packageManagerGateMode} (${gatesEnforced ? "blocking" : "warning-only"})`,
  );
  console.log(
    `Policy status: ${report.failedByPolicy ? "FAIL" : "PASS"}`,
  );
  if (failedByExecution) {
    console.log("Execution status: FAIL");
  }
  console.log(`Report: ${reportPath}`);

  return report.failedByPolicy ? 1 : 0;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = runDependencyAudit(runAuditCommand, resolveReportPath());
}
