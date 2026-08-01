import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

export async function readText(path: string): Promise<string | undefined> {
  try {
    return await readFile(path, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw error;
  }
}

export async function writeTextAtomic(path: string, content: string): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  const temporary = join(dirname(path), `.${path.split(/[\\/]/).pop()}.tmp-${process.pid}`);
  await writeFile(temporary, content, "utf8");
  await rename(temporary, path);
}

export async function withProcessLock<T>(path: string, operation: () => Promise<T>): Promise<T> {
  const lockPath = `${path}.lock`;
  await mkdir(dirname(lockPath), { recursive: true });

  let handle;
  try {
    handle = await import("node:fs/promises").then(({ open }) => open(lockPath, "wx"));
  } catch (error) {
    throw new Error(`Could not acquire Todo/Journal lock: ${lockPath}`, { cause: error });
  }

  try {
    return await operation();
  } finally {
    await handle.close();
    const { unlink } = await import("node:fs/promises");
    await unlink(lockPath).catch(() => undefined);
  }
}
