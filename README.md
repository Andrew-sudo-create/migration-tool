# RepoSync Transformer

RepoSync Transformer is a policy-driven automation tool that ingests commits from a source branch, transforms the changed files into one or more target repositories, validates guardrails, and opens pull requests instead of pushing to protected branches.

## Why this exists

- Keep target architecture intact while importing external changes.
- Move quickly without waiting for manual cross-repo migration.
- Preserve auditability (source SHA -> migrated PR).
- Fail safely by creating manual-review PRs when automation cannot proceed cleanly.

## How it works

1. Receives a webhook (or scheduled/manual trigger).
2. Reads the last synced source SHA from a small state file.
3. Collects source changes from that SHA to current source head.
4. Applies mapping rules from source paths to target paths.
5. Enforces path guardrails (allowed and blocked target prefixes).
6. Opens one PR per target repo with mapped changes.
7. If blocked or ambiguous, opens a manual-review PR with a report.
8. Advances state SHA based on policy.

## Architecture

- `src/index.js` - entrypoint and CLI flags.
- `src/config.js` - config loading and validation.
- `src/state.js` - reads/writes SHA state file.
- `src/sync.js` - sync orchestration.
- `src/transform.js` - mapping engine.
- `src/guardrails.js` - policy checks.
- `src/github.js` - GitHub API wrappers (branch/files/PR).

## Configuration

Copy `sync.config.example.yaml` to `sync.config.yaml` and edit values.

Key config sections:

- `source`: source owner/repo/branch.
- `state.filePath`: local state file path.
- `state.advanceStateOnManualReview`: whether to advance SHA when manual-review PRs are created.
- `targets[]`: one or more destination repos with mappings and PR settings.

### Mapping rule example

- `sourcePrefix: admin-agent/`
- `targetPrefix: agents/admin-agent/`

A changed file `admin-agent/service/router.ts` becomes `agents/admin-agent/service/router.ts`.

## Prerequisites

- Node.js 20+
- GitHub App installed on source and destination repos
- Token created from app installation for runtime

## Environment variables

- `GITHUB_TOKEN` (required) - installation token from GitHub App.
- `SYNC_CONFIG` (optional) - path to config file, default `sync.config.yaml`.
- `SYNC_STATE_FILE` (optional) - overrides configured state file path.

## Usage

Install dependencies:

```bash
npm install
```

Initialize state to current source HEAD (first run safety):

```bash
npm run sync:init-latest
```

Run a normal sync:

```bash
npm run sync
```

## GitHub Actions usage

Use `.github/workflows/sync-admin-agent.yml` with:

- `repository_dispatch` (for webhook fan-out)
- `workflow_dispatch` (manual runs)

The workflow obtains an installation token via `actions/create-github-app-token` and runs `npm run sync`.

## Safety guarantees

- No direct pushes to `main`.
- PR-only output.
- Manual-review PR fallback on blocked mappings.
- Guardrails enforce destination path policies.
- State progression is explicit and configurable.

## Extending for other teams

To reuse:

1. Change `source`.
2. Change `targets`.
3. Update mapping rules.
4. Update guardrails and PR labels/scopes.

No core code changes are required for most scenarios.
