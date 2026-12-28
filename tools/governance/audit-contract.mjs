import { spawnSync } from "node:child_process";

export const severities = ["info", "low", "moderate", "high", "critical"];

// Commands are fixed, independent of the names and paths supplied by the policy.
export const managers = new Map([
  ["npm", { lock: "package-lock.json", args: ["audit", "--omit=dev", "--package-lock-only", "--json"] }],
  ["pnpm", { lock: "pnpm-lock.yaml", args: ["audit", "--prod", "--json"] }],
  ["yarn", { lock: "yarn.lock", args: ["audit", "--groups", "dependencies", "--json"] }],
]);

function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    throw new Error("Invalid audit JSON");
  }
}

function checkEnvelope(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new Error("Invalid audit envelope");
  }
  if (payload.error || payload.type === "error" || payload.errors?.length) {
    // Do not copy registry responses, local paths or environment data into CI artifacts.
    throw new Error(payload.error?.code === "ENOLOCK" ? "ENOLOCK" : "Audit returned an error");
  }
}

function readSummary(manager, text) {
  if (manager !== "yarn") {
    const payload = parseJson(text);
    checkEnvelope(payload);
    return payload.metadata?.vulnerabilities;
  }

  // Yarn Classic sends one event per line. A partial stream is not a report.
  let summary;
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const event = parseJson(line);
    checkEnvelope(event);
    if (event.type === "auditSummary" && !summary) {
      summary = event;
    } else if (!["auditAdvisory", "warning", "info"].includes(event.type)) {
      throw new Error("Unexpected Yarn audit event");
    }
  }
  return summary?.data?.vulnerabilities;
}

export function validateAudit(manager, result) {
  if (result.error) throw new Error(result.error.code || "Audit process error");
  if (result.signal || result.status === null) throw new Error("Audit terminated");
  if (!result.stdout?.trim()) throw new Error("Empty audit output");

  const summary = readSummary(manager, result.stdout);
  if (!summary || Object.keys(summary).some((key) => key !== "total" && !severities.includes(key))) {
    throw new Error("Missing or unsupported audit summary");
  }
  const counts = {};
  let total = 0;
  let mask = 0;
  for (const [index, severity] of severities.entries()) {
    const count = summary?.[severity];
    if (!Number.isSafeInteger(count) || count < 0) {
      throw new Error("Missing or invalid severity counts");
    }
    counts[severity] = count;
    total += count;
    if (count > 0) mask |= 1 << index;
  }
  if (!Number.isSafeInteger(total) || (summary.total !== undefined && summary.total !== total)) {
    throw new Error("Inconsistent vulnerability total");
  }

  // npm/pnpm may return 1 for findings. Yarn 1 uses a severity bitmask.
  const validExit = manager === "yarn"
    ? result.status === mask
    : result.status === 0 || (result.status === 1 && total > 0);
  if (!validExit) throw new Error("Unexpected audit exit code");
  return { ...counts, total };
}

export function runAuditCommand(manager, cwd, timeout = 60_000) {
  const { args } = managers.get(manager);
  const result = spawnSync(manager, args, {
    cwd,
    encoding: "utf8",
    timeout,
    killSignal: "SIGKILL",
    maxBuffer: 8 * 1024 * 1024,
    shell: process.platform === "win32",
  });

  const metadata = { auditCommand: manager, auditArgs: args, auditExitCode: result.status };
  if (manager === "npm") metadata.npmExitCode = result.status;
  try {
    return { ...metadata, vulnerabilities: validateAudit(manager, result), executionError: null };
  } catch (error) {
    return { ...metadata, vulnerabilities: null, executionError: error.message };
  }
}
