import { promptBody, calculateMatchPercent } from "./score.mjs";
import fs from "node:fs";
import path from "node:path";
import { repoRoot } from "./common.mjs";

/**
 * Prompt Structure Validation Framework
 *
 * Pattern-based validation for agents: checks that prompt files contain expected
 * keywords and structural elements (NOT semantic validation of LLM output).
 *
 * This validates prompt quality at the source level:
 * - Prompt contains required terminology (e.g., 'JWT', 'validation', 'error handling')
 * - Helps catch stale/incomplete prompts without running against LLM
 * - FUTURE: Can be extended with actual LLM evaluation when needed
 *
 * Usage:
 *   node eval-prompts.mjs [agent1,agent2,...]
 */

function loadGoldenTests() {
  const file = path.join(repoRoot, "tools/governance/eval-tests/golden-tests.json");
  const tests = JSON.parse(fs.readFileSync(file, "utf8"));
  if (!Object.keys(tests).length) throw new Error("No golden tests defined");
  return tests;
}

function loadPrompt(promptFile) {
  const promptPath = path.join(repoRoot, promptFile);
  if (!fs.existsSync(promptPath)) {
    return null;
  }

  const content = fs.readFileSync(promptPath, "utf8");
  return promptBody(content);
}

function formatTestResult(agent, test, matchPercent, passed) {
  const status = passed ? "✅ PASS" : "❌ FAIL";
  return `
${status} ${agent}
  Agent: ${test.agentName}
  Input: "${test.input.substring(0, 80)}..."
  Match: ${matchPercent}% (need ${test.minMatchPercent}%)
  Description: ${test.description}
  Patterns: ${test.expectedPatterns.join(", ")}
  `;
}

function summarizeResults(results) {
  const passed = results.filter((r) => r.passed).length;
  const failed = results.filter((r) => !r.passed).length;
  const total = results.length;

  console.log("\n=== Eval Results ===");
  console.log(`Total: ${total} | Passed: ${passed} | Failed: ${failed}`);
  console.log(`Pass rate: ${Math.round((passed / total) * 100)}%`);

  if (failed > 0) {
    console.log(`\n⚠️  ${failed} agent(s) failed expectations.`);
    console.log("Review the profile and regenerate its prompt before rerunning.");
    return false;
  }

  return true;
}

async function runEval(agentFilter = []) {
  const tests = loadGoldenTests();
  const agents = agentFilter.length > 0 ? agentFilter : Object.keys(tests);
  const results = [];

  console.log(`Evaluating ${agents.length} agent(s)...\n`);

  for (const agent of agents) {
    const test = tests[agent];
    if (!Object.hasOwn(tests, agent)) {
      console.log(`⚠️  No golden test found for agent: ${agent}`);
      results.push({ agent, passed: false, reason: "unknown-agent" });
      continue;
    }

    const prompt = loadPrompt(test.promptFile);
    if (!prompt) {
      console.log(`❌ Prompt file not found: ${test.promptFile}`);
      results.push({
        agent,
        passed: false,
        reason: "prompt-file-missing",
        matchPercent: 0,
      });
      continue;
    }

    // Validate prompt structure against expected patterns
    // This tests that the prompt contains the key expected keywords/sections
    const scored = calculateMatchPercent(prompt, test.expectedPatterns);
    const passed = scored >= test.minMatchPercent;

    results.push({
      agent,
      passed,
      reason: passed ? "prompt-structure-valid" : "prompt-structure-incomplete",
      matchPercent: scored,
      test,
    });

    console.log(formatTestResult(agent, test, scored, passed));
  }

  const allPassed = summarizeResults(results);
  process.exit(allPassed ? 0 : 1);
}

// Parse CLI args
const args = process.argv.slice(2);
const filterArg = args[0];
const agentFilter = filterArg ? filterArg.split(",") : [];

runEval(agentFilter).catch((err) => {
  console.error("Eval failed:", err.message);
  process.exit(1);
});
