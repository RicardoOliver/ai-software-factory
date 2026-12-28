import fs from "node:fs";
import { catalog, resolveAgent } from "../governance/agent-catalog.mjs";
import { repoRoot } from "../governance/common.mjs";
import { digest } from "./journal.mjs";

// Pin the trusted local evaluator as well as its inputs across process restarts.
function evaluatorVersion() {
  return digest(["./worker.mjs", "../governance/score.mjs"].map(file =>
    fs.readFileSync(new URL(file, import.meta.url), "utf8")));
}

export function prepare(selection, timeoutMs, root = repoRoot) {
  if (!Number.isInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 60000) {
    throw new Error("Prazo por execução deve ser de 1 a 60000 ms");
  }
  const registry = catalog(root);
  const tests = registry.golden;
  const agents = selection === "all" ? [...registry.profiles.keys()] :
    selection.split(",").map(name => resolveAgent(registry, name));
  if (agents.length > 23 || new Set(agents).size !== agents.length) {
    throw new Error("Seleção repetida ou acima do limite");
  }
  const inputs = [];
  const steps = agents.map(agent => {
    const profile = registry.profiles.get(agent);
    if (!profile) throw new Error("Perfil desconhecido");
    const { expectedPatterns: patterns, minMatchPercent } = tests[agent];
    inputs.push({ prompt: profile.prompt, patterns });
    return { agent, minMatchPercent, source: digest([profile.agent, profile.prompt, patterns]) };
  });
  const plan = {
    version: 1, organization: "local", project: "ai-software-factory",
    operation: "audit-prompts", policy: "local-lexical-v1", evaluator: evaluatorVersion(),
    acceptance: "Cada prompt deve atingir seu percentual mínimo de termos no corpo.",
    maxAttempts: steps.length + 2, maxGrants: 3, timeoutMs, steps,
  };
  return { plan, inputs };
}
