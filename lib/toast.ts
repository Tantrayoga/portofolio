/**
 * A minimal toast store. One message at a time is all this site needs, so
 * there is no queue: a new toast replaces the current one.
 */
import { useSyncExternalStore } from "react";

export type Toast = { id: number; message: string };

let current: Toast | null = null;
let counter = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export function toast(message: string, ms = 2400) {
  counter += 1;
  current = { id: counter, message };
  emit();
  clearTimeout(timer);
  timer = setTimeout(() => {
    current = null;
    emit();
  }, ms);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useToast(): Toast | null {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );
}

/** Copies text and confirms it. Falls back gracefully where the API is blocked. */
export async function copyText(text: string, confirmation: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast(confirmation);
  } catch {
    toast(`Copy failed — ${text}`);
  }
}
