export type Choice = 'granted' | 'denied';

const KEY = 'consent';
type Store = Pick<Storage, 'getItem' | 'setItem'>;

export function readChoice(storage: Store = localStorage): Choice | undefined {
  let saved: string | null = null;
  try {
    saved = storage.getItem(KEY);
  } catch {}
  return saved === 'granted' || saved === 'denied' ? saved : undefined;
}

export function saveChoice(choice: Choice, storage: Store = localStorage) {
  try {
    storage.setItem(KEY, choice);
  } catch {}
}

type Erasable = Pick<Storage, 'removeItem'> & Record<string, unknown>;

export function forgetVisitor(prefix = 'ph_', storages: Erasable[] = [localStorage, sessionStorage]) {
  for (const storage of storages)
    try {
      for (const key of Object.keys(storage)) if (key.startsWith(prefix)) storage.removeItem(key);
    } catch {}
}
