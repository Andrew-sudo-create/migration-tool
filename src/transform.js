export function mapSourcePathToTarget(sourcePath, mappings) {
  for (const rule of mappings) {
    if (sourcePath.startsWith(rule.sourcePrefix)) {
      return `${rule.targetPrefix}${sourcePath.slice(rule.sourcePrefix.length)}`;
    }
  }
  return null;
}

export function buildTargetFileChanges(sourceFiles, targetConfig) {
  const mapped = [];
  const unmapped = [];

  for (const file of sourceFiles) {
    const targetPath = mapSourcePathToTarget(file.path, targetConfig.mappings);
    if (!targetPath) {
      unmapped.push(file.path);
      continue;
    }
    mapped.push({
      sourcePath: file.path,
      targetPath,
      status: file.status,
      content: file.content,
    });
  }

  return { mapped, unmapped };
}
