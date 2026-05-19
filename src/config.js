import fs from "node:fs/promises";
import path from "node:path";
import yaml from "yaml";

function requiredString(value, label) {
  if (!value || typeof value !== "string") {
    throw new Error(`Missing required config value: ${label}`);
  }
}

function ensureTargets(targets) {
  if (!Array.isArray(targets) || targets.length === 0) {
    throw new Error("Config must include at least one target");
  }
  for (const target of targets) {
    requiredString(target.name, "targets[].name");
    requiredString(target.owner, "targets[].owner");
    requiredString(target.repo, "targets[].repo");
    requiredString(target.baseBranch, "targets[].baseBranch");
    if (!Array.isArray(target.mappings) || target.mappings.length === 0) {
      throw new Error(`Target ${target.name} must define mappings`);
    }
  }
}

export async function loadConfig() {
  const configPath = process.env.SYNC_CONFIG || "sync.config.yaml";
  const resolvedPath = path.resolve(process.cwd(), configPath);
  const raw = await fs.readFile(resolvedPath, "utf8");
  const config = yaml.parse(raw);

  if (!config || typeof config !== "object") {
    throw new Error("Config file is empty or invalid");
  }

  requiredString(config?.source?.owner, "source.owner");
  requiredString(config?.source?.repo, "source.repo");
  requiredString(config?.source?.branch, "source.branch");
  ensureTargets(config.targets);

  return {
    ...config,
    state: {
      filePath: process.env.SYNC_STATE_FILE || config?.state?.filePath || ".state/last-synced-sha.json",
      advanceStateOnManualReview: Boolean(config?.state?.advanceStateOnManualReview),
    },
  };
}
