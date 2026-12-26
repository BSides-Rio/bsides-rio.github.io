export type Choice = 'granted' | 'denied';

const KEY = 'consent';
type Store = Pick<Storage, 'getItem' | 'setItem'>;

/** The visitor's answer to the cookie banner, or nothing while they have not answered. */
export function readChoice(storage: Store = localStorage): Choice | undefined {
  let saved: string | null = null;
  try {
    saved = storage.getItem(KEY);
  } catch {}
  return saved === 'granted' || saved === 'denied' ? saved : undefined;
}

/** Browsers that block storage simply ask again on the next visit. */
export function saveChoice(choice: Choice, storage: Store = localStorage) {
  try {
    storage.setItem(KEY, choice);
  } catch {}
}

/** After a refusal, clears the tab markers that the client leaves behind from the accepted visit. */
export function forgetVisit(
  storage: Pick<Storage, 'removeItem'> & Record<string, unknown> = sessionStorage,
) {
  try {
    for (const key of Object.keys(storage)) if (key.startsWith('ph_')) storage.removeItem(key);
  } catch {}
}
