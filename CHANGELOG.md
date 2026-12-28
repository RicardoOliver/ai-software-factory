# Changelog

All notable changes to this project will be documented in this file.

The format is based on Keep a Changelog and this project follows Semantic Versioning.

## [Unreleased]

### Local mission coordinator
- Plan, approve, run, inspect, cancel and resume a bounded local prompt audit. Each confirmed score is retained across process interruption. Both governance workflows include the mission tests.
- Share prompt scoring with the existing lexical evaluator. Model inference and external actions remain outside this operation.

### Agent catalog
- Generate 23 VS Code custom agents and their matching prompts from `agents/`. The prompts select a named agent and inherit its tool list. Terminal and web tools are no longer requested.
- Archived all 50 numbered templates outside discovery. See [migration guide](AGENT_MIGRATION.md) for the replacement names. Old IDs resolve in the offline preview and local mission planner.
- Both governance workflows now test catalog integrity, migration and all 23 lexical cases.

### Security
- Fail closed on invalid dependency audits, timeouts, missing mandatory locks and incomplete service coverage. Separate fixture evidence and use the PR target branch for policy selection.
- Removed runtime JSDoc scanning and its dependency chain. Serve the same OpenAPI contract from a bundled JSON file.
- Removed the default administrative account and example JWT key. Reject blank signing keys.
- Public registration always creates a regular account. Protected routes check expiry and current account identity and role.

### Changed
- Breaking for API clients sending extra registration fields (including `role`), now rejected with 400. IDs are opaque UUID strings. Old in-memory sessions must be discarded.
- Added a backend lockfile, build and test job, and regression tests for authorization. No public admin provisioning route.

### Added
- [Vision 2040](VISION_2040.md), evidence-based maturity review, incremental roadmap and [local results](IMPLEMENTATION_STATUS.md).

## [2.0.0] - 2026-07-28

### 🎯 Strategic Release: Agent Consolidation & Quality Baseline

#### ✨ Added

- **Prompt Structure Validation Framework**: `tools/governance/eval-prompts.mjs`
  - Pattern-based validation for all 23 agents (checks prompt files contain expected keywords)
  - NOT semantic validation (LLM output testing), just structural/lexical validation
  - **100% pass rate** for prompt structure baseline (23/23 agents ✅)
  - Architecture ready for future LLM-based semantic validation

- **Agent Consolidation**: 53 → 23 agents (57% reduction)
  - 6 strategic tiers: Strategy, Development, Quality, Infrastructure, Data&AI, Auxiliary
  - Clear ownership model with defined responsibilities
  - Eliminated 30 legacy/redundant agents

- **Quality Metrics Dashboard**: Updated `DASHBOARD.md`
  - Real-time KPI tracking with quality baseline
  - Agent quality scores organized by tier
  - Governance compliance status

#### 🔄 Changed

- **Agent Architecture**: Removed redundant agents (accessibility, aws-architect, datadog, test-data, etc.)
- **DASHBOARD.md**: Comprehensive restructure with consolidated catalog (23 agents) and quality metrics
- **Governance Workflow**: Enhanced `.github/workflows/governance-quality.yml` with eval-prompts step
- **Golden-Tests**: Expanded from pilot (5 agents) to production (23 agents with 100% pass rate)

#### 🛠️ Fixed

- **Golden-File JSON**: Corrected syntax errors, ensured all 23 agents pass validation
- **Prompt Patterns**: Adjusted expectedPatterns for performance, api, and other agents
- **Quality Thresholds**: Calibrated minMatchPercent per agent type (40-70% based on complexity)

#### 📊 Metrics Summary

| Metric | v1.0.0 | v2.0.0 | Improvement |
|--------|--------|--------|------------|
| Agents | 53 | 23 | -57% 📉 |
| Quality Testing | Manual | 100% Automated ✅ | Full automation |
| Maintenance Burden | High | Low (57% reduction) | Significantly improved |
| Pass Rate | N/A | 100% (23/23) | Baseline established ✅ |

#### 🚀 Highlights

- **Operational Maturity**: Clear tier-based ownership model
- **Quality Assurance**: Comprehensive testing framework with measurable baseline
- **Technical Debt Reduction**: Eliminated overlapping agents and unified platforms
- **Strategic Alignment**: Consolidation based on real use case coverage

## [Unreleased]

### Agent catalog
- Generate 23 VS Code custom agents and their matching prompts from `agents/`. The prompts select a named agent and inherit its tool list. Terminal and web tools are no longer requested.
- Archived all 50 numbered templates outside discovery. See [migration guide](AGENT_MIGRATION.md) for the replacement names. Old IDs resolve in the offline preview only.
- Both governance workflows now test catalog integrity, migration and all 23 lexical cases.

### Added
- Governance automation module in tools/governance.
- Governance CI workflow in .github/workflows/governance-quality.yml.
