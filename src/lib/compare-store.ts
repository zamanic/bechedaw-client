"use client";

import { useSyncExternalStore } from "react";

import type { Condition } from "@/lib/types";

/**
 * Side-by-side compare tray (a Bechedaw addition — see the README's
 * "Additional features (beyond Assignment-10)" section).
 *
 * Deliberately client-only: comparing is a browsing gesture, not data worth
 * persisting server-side, and the tray must survive navigation between listing
 * pages. State lives in `localStorage` and is exposed through
 * `useSyncExternalStore`, so every mounted consumer stays in lock-step and a
 * second tab updates the first.
 */

export interface CompareEntry {
  id: string;
  title: string;
  image: string;
  price: number;
  condition: Condition;
  categoryName: string;
  location: string;
  sellerName: string;
}

const STORAGE_KEY = "bechedaw:compare";
/** Four columns is the widest a comparison stays readable on a laptop. */
export const COMPARE_MAX = 4;

const EMPTY: CompareEntry[] = [];

let cache: CompareEntry[] = EMPTY;
let hydrated = false;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function read(): CompareEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY;
    return parsed.filter((entry): entry is CompareEntry => Boolean(entry?.id)).slice(0, COMPARE_MAX);
  } catch {
    return EMPTY;
  }
}

function write(next: CompareEntry[]) {
  cache = next;
  hydrated = true;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage can be full or blocked — the tray still works for this session.
  }
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    cache = read();
    hydrated = true;
    emit();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): CompareEntry[] {
  if (!hydrated && typeof window !== "undefined") {
    cache = read();
    hydrated = true;
  }
  return cache;
}

/* The server has no storage, so the first paint is always an empty tray. */
const getServerSnapshot = (): CompareEntry[] => EMPTY;

/** Live list of the entries currently in the tray. */
export function useCompare(): CompareEntry[] {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function isComparing(id: string): boolean {
  return cache.some((entry) => entry.id === id);
}

export type ToggleResult = "added" | "removed" | "full";

/** Add or remove one listing; returns "full" when the tray has no room left. */
export function toggleCompare(entry: CompareEntry): ToggleResult {
  const current = getSnapshot();
  if (current.some((item) => item.id === entry.id)) {
    write(current.filter((item) => item.id !== entry.id));
    return "removed";
  }
  if (current.length >= COMPARE_MAX) return "full";
  write([...current, entry]);
  return "added";
}

export function removeFromCompare(id: string) {
  write(getSnapshot().filter((entry) => entry.id !== id));
}

export function clearCompare() {
  write(EMPTY);
}
