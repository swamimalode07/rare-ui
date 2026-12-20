"use client";

import { useSyncExternalStore } from "react";
import { PRO_KEY_STORAGE, SIGNED_IN_STORAGE } from "@/lib/pro";

const CHANGE_EVENT = "rareui-pro-key-change";

// browsers can block or fill storage, and that must not break sign in
const memory = new Map<string, string>();

function read(name: string) {
  const held = memory.get(name);
  if (held !== undefined) return held;
  try {
    return localStorage.getItem(name);
  } catch {
    return null;
  }
}

function write(name: string, value: string | null) {
  memory.delete(name);
  try {
    if (value) localStorage.setItem(name, value);
    else localStorage.removeItem(name);
  } catch {
    if (value) memory.set(name, value);
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export const saveProKey = (key: string | null) => write(PRO_KEY_STORAGE, key);

// another tab may have saved a newer key while this one was being checked
export function dropProKey(rejected: string) {
  if (read(PRO_KEY_STORAGE) === rejected) saveProKey(null);
}

function subscribe(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    // a null key means the other tab cleared everything
    if (event.key === null) memory.clear();
    else memory.delete(event.key);
    onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

export function useProKey() {
  return useSyncExternalStore(
    subscribe,
    () => read(PRO_KEY_STORAGE),
    () => null,
  );
}

// only a hint that saves signed out visitors a request, the server still checks the session
export const setSignedIn = (signedIn: boolean) =>
  write(SIGNED_IN_STORAGE, signedIn ? "1" : null);

export function useSignedIn() {
  return useSyncExternalStore(
    subscribe,
    () => read(SIGNED_IN_STORAGE) === "1",
    () => false,
  );
}
