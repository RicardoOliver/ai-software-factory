import { randomUUID } from "node:crypto";
import path from "node:path";
import { Worker } from "node:worker_threads";
import { repoRoot } from "../governance/common.mjs";
import { digest, openJournal } from "./journal.mjs";
import { prepare } from "./plan.mjs";

function alive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code !== "ESRCH";
  }
}

// Reconstruct the accepted prefix. A reservation survives a crash, even without a score.
function replay({ events, head }) {
  const first = events[0];
  const plan = first.data.plan;
  const results = [];
  let status = "planned", attempts = 0, grants = 0, grant, pending = false, reason;
  const invalid = () => { throw new Error("Transição de missão inválida"); };
  if (first.type !== "planned" || plan.version !== 1 || !plan.steps.length) invalid();
  const expiresAt = first.at + 15 * 60_000;
  for (const { type, at, data } of events.slice(1)) {
    if (status !== "planned" && status !== "running") invalid();
    if (type === "authorized") {
      if (++grants > plan.maxGrants || at >= expiresAt || !Number.isInteger(data.pid) || data.pid < 1) invalid();
      grant = { pid: data.pid, deadline: Math.min(expiresAt, at + plan.timeoutMs) };
      pending = false;
      status = "running";
    } else if (type === "cancelled" || type === "timed_out" || type === "failed") {
      status = type;
      reason = data.reason;
    } else {
      const step = plan.steps[results.length];
      if (status !== "running" || data.agent !== step.agent || at >= grant.deadline) invalid();
      if (type === "reserved" && !pending && ++attempts <= plan.maxAttempts) {
        pending = true;
      } else if (type === "scored" && pending && Number.isInteger(data.score) && data.score >= 0 && data.score <= 100) {
        results.push({ agent: step.agent, score: data.score, passed: data.score >= step.minMatchPercent });
        pending = false;
        if (results.length === plan.steps.length) {
          status = results.every(r => r.passed) ? "passed" : "rejected";
        }
      } else invalid();
    }
  }
  if (status === "running" && !alive(grant.pid)) status = "interrupted";
  const waiting = status === "planned" || status === "interrupted";
  if (waiting && Date.now() >= expiresAt) status = "expired";
  else if (waiting && (grants >= plan.maxGrants || attempts >= plan.maxAttempts)) status = "exhausted";
  const approval = ["planned", "interrupted"].includes(status) ? head : undefined;
  return {
    id: first.id, status, reason, plan, expiresAt, approval, grants, attempts, results,
    deadline: status === "running" ? grant.deadline : undefined,
    revision: events.length - 1,
  };
}

async function evaluate(input, deadline, stopped) {
  const worker = new Worker(new URL("./worker.mjs", import.meta.url), {
    workerData: input, env: {}, execArgv: [], resourceLimits: { maxOldGenerationSizeMb: 32 },
  });
  let timer, poll;
  try {
    return await new Promise((resolve, reject) => {
      timer = setTimeout(() => resolve(null), Math.max(0, deadline - Date.now()));
      poll = setInterval(() => { if (stopped()) resolve(null); }, 10);
      worker.once("message", resolve);
      worker.once("error", reject);
      worker.once("exit", () => reject(new Error("Executor sem resultado")));
    });
  } finally {
    clearTimeout(timer);
    clearInterval(poll);
    await worker.terminate();
  }
}

export function coordinator(root = repoRoot) {
  const store = path.join(root, ".factory-missions");
  const open = id => openJournal(store, id);

  function plan(selection, timeoutMs = 10000) {
    const { plan } = prepare(selection, timeoutMs, root);
    const journal = openJournal(store, randomUUID(), true);
    return replay(journal.append({ events: [], head: null }, "planned", { plan }));
  }

  function status(id) {
    return replay(open(id).load());
  }

  function cancel(id) {
    const journal = open(id);
    for (;;) {
      const history = journal.load();
      const state = replay(history);
      if (!["planned", "running", "interrupted"].includes(state.status)) return state;
      try {
        return replay(journal.append(history, "cancelled", { reason: "operator" }));
      } catch (error) {
        if (error.cause?.code !== "EEXIST") throw error;
      }
    }
  }

  async function run(id, approval, { signal, onEvent } = {}) {
    const journal = open(id);
    let history = journal.load();
    const state = replay(history);
    if (!state.approval || approval !== state.approval) throw new Error("Autorização ausente, vencida ou inválida");
    const { plan, results, expiresAt } = state;
    const selection = plan.steps.map(s => s.agent).join(",");
    const current = prepare(selection, plan.timeoutMs, root);
    if (digest(current.plan) !== digest(plan)) throw new Error("Escopo ou aceite alterado. Crie outro plano.");
    if (signal?.aborted) return cancel(id);
    const authorizedAt = Date.now();
    if (authorizedAt >= expiresAt) throw new Error("Plano expirado");
    history = journal.append(history, "authorized", { pid: process.pid }, authorizedAt);
    const { deadline } = replay(history);
    const stopped = () => signal?.aborted || journal.changed(history.events.length);
    function checkpoint(type, data) {
      if (stopped()) return false;
      const at = Date.now();
      if (at >= deadline) return false;
      history = journal.append(history, type, data, at);
      onEvent?.(type);
      return true;
    }
    try {
      for (let i = results.length; i < plan.steps.length; i++) {
        const { agent } = plan.steps[i];
        if (!checkpoint("reserved", { agent }) || stopped() || Date.now() >= deadline) break;
        const score = await evaluate(current.inputs[i], deadline, stopped);
        if (score === null || !checkpoint("scored", { agent, score })) break;
      }
      if (signal?.aborted) return cancel(id);
      if (!stopped() && replay(history).status === "running") {
        journal.append(history, "timed_out", { reason: "deadline" });
      }
    } catch (error) {
      // A concurrent cancellation can win the exact slot reserved for a score.
      if (error.cause?.code !== "EEXIST") {
        if (!stopped() && replay(history).status === "running") {
          journal.append(history, "failed", { reason: "executor" });
        }
        throw error;
      }
    }
    return status(id);
  }
  return { plan, status, cancel, run };
}
