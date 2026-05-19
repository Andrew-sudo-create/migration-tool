import { minimatch } from "minimatch";

function matchesAny(path, patterns = []) {
  if (!patterns || patterns.length === 0) {
    return false;
  }
  return patterns.some((pattern) => minimatch(path, pattern, { dot: true }));
}

export function evaluateTargetGuardrails(targetConfig, mappedChanges) {
  const violations = [];

  for (const change of mappedChanges) {
    const path = change.targetPath;

    if (
      Array.isArray(targetConfig.allowedTargetPrefixes) &&
      targetConfig.allowedTargetPrefixes.length > 0 &&
      !targetConfig.allowedTargetPrefixes.some((prefix) => path.startsWith(prefix))
    ) {
      violations.push({
        type: "outside-allowlist",
        path,
      });
    }

    if (
      Array.isArray(targetConfig.blockedTargetPrefixes) &&
      targetConfig.blockedTargetPrefixes.some((prefix) => path.startsWith(prefix))
    ) {
      violations.push({
        type: "blocked-prefix",
        path,
      });
    }

    if (matchesAny(path, targetConfig.blockedTargetGlobs)) {
      violations.push({
        type: "blocked-glob",
        path,
      });
    }
  }

  return violations;
}
