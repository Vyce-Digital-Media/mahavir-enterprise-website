// Enquiry list: products a visitor wants to ask about, kept across pages.
// Storage failures (private mode, blocked storage) fall back to memory for the session.

const KEY = 'mahavir-enquiry';
type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export function createEnquiryStore(storage: StorageLike | null = null) {
  let items: string[] = read();
  const listeners: Array<(items: string[]) => void> = [];

  function read(): string[] {
    try {
      const v = JSON.parse(storage?.getItem(KEY) ?? '[]');
      return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
    } catch { return []; }
  }
  function commit(next: string[]) {
    items = next;
    try { storage?.setItem(KEY, JSON.stringify(items)); } catch { /* memory only */ }
    listeners.forEach((fn) => fn([...items]));
    return [...items];
  }
  return {
    list: () => [...items],
    add: (name: string) => (items.includes(name) ? [...items] : commit([...items, name])),
    remove: (name: string) => commit(items.filter((x) => x !== name)),
    clear: () => { commit([]); },
    onChange: (fn: (items: string[]) => void) => { listeners.push(fn); },
  };
}

let shared: ReturnType<typeof createEnquiryStore> | undefined;
/** One store per page, shared by every component; broadcasts `enquiry:change` on window. */
export function enquiryStore() {
  if (!shared) {
    let ls: StorageLike | null = null;
    try { ls = window.localStorage; } catch { ls = null; }
    shared = createEnquiryStore(ls);
    shared.onChange((items) => window.dispatchEvent(new CustomEvent('enquiry:change', { detail: items })));
  }
  return shared;
}
