import fs from "node:fs/promises";
import path from "node:path";

async function ensureParentDir(filePath) {
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });
}

export async function readStateSha(filePath) {
  try {
    const raw = await fs.readFile(filePath, "utf8");
    const parsed = JSON.parse(raw);
    if (
      !parsed.lastSyncedSha ||
      typeof parsed.lastSyncedSha !== "string" ||
      parsed.lastSyncedSha.trim() === ""
    ) {
      return null;
    }
    return parsed.lastSyncedSha;
  } catch (error) {
    if (error.code === "ENOENT") {
      return null;
    }
    throw error;
  }
}

export async function writeStateSha(filePath, sha) {
  await ensureParentDir(filePath);
  const payload = {
    lastSyncedSha: sha,
    updatedAt: new Date().toISOString(),
  };
  await fs.writeFile(filePath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
}
