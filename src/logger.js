export function logInfo(message, data = undefined) {
  if (data === undefined) {
    console.log(`[sync] ${message}`);
    return;
  }
  console.log(`[sync] ${message}`, data);
}

export function logWarn(message, data = undefined) {
  if (data === undefined) {
    console.warn(`[sync][warn] ${message}`);
    return;
  }
  console.warn(`[sync][warn] ${message}`, data);
}

export function logError(message, data = undefined) {
  if (data === undefined) {
    console.error(`[sync][error] ${message}`);
    return;
  }
  console.error(`[sync][error] ${message}`, data);
}
