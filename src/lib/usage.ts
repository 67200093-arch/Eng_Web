import { createClient } from "@/lib/supabase/client";

/** Seconds on the site: the total the database last reported, and what it hasn't been told yet. */
type Usage = { saved: number | null; unsaved: number };

const EMPTY: Usage = { saved: null, unsaved: 0 };
let usage = EMPTY;
let sending: Promise<void> | null = null;
const listeners = new Set<() => void>();

function set(next: Usage) {
  usage = next;
  listeners.forEach((listener) => listener());
}

export const usageStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },
  get: () => usage,
  getOnServer: () => EMPTY,
};

export const addUsage = (seconds: number) => set({ ...usage, unsaved: usage.unsaved + seconds });

export const resetUsage = () => set(EMPTY);

/** Adds the unsaved seconds to the user's total. If that fails they wait for the next call. */
export function saveUsage() {
  sending ??= send().finally(() => (sending = null));
  return sending;
}

async function send() {
  const seconds = Math.floor(usage.unsaved);
  if (seconds < 1) return;

  const { data, error } = await createClient().rpc("add_usage", { p_seconds: seconds });
  // After a logout there is nothing left to subtract from.
  if (error || usage.unsaved < seconds) return;
  set({ saved: data, unsaved: usage.unsaved - seconds });
}
