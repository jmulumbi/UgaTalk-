import type { UserProgress } from "@/types/progress";
import { createDefaultProgress, parseProgress } from "./progress";

/** Async so a Supabase-backed store can replace localStorage without changing callers. */
export interface ProgressStore {
  load(): Promise<UserProgress>;
  save(progress: UserProgress): Promise<void>;
  reset(): Promise<UserProgress>;
}

export const STORAGE_KEY = "ugatalk:progress:v1";

export class LocalStorageProgressStore implements ProgressStore {
  constructor(private readonly storage: Pick<Storage, "getItem" | "setItem" | "removeItem">) {}

  async load(): Promise<UserProgress> {
    try {
      const raw = this.storage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = parseProgress(JSON.parse(raw));
        if (parsed) return parsed;
      }
    } catch {
      // Unreadable or corrupt data: fall through to a fresh demo state.
    }
    return createDefaultProgress(new Date());
  }

  async save(progress: UserProgress): Promise<void> {
    this.storage.setItem(STORAGE_KEY, JSON.stringify(progress));
  }

  async reset(): Promise<UserProgress> {
    this.storage.removeItem(STORAGE_KEY);
    return createDefaultProgress(new Date());
  }
}

let instance: ProgressStore | undefined;

/** Browser only. Swap the implementation here for Supabase later. */
export function getProgressStore(): ProgressStore {
  instance ??= new LocalStorageProgressStore(window.localStorage);
  return instance;
}
