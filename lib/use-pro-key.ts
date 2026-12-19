"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "rareui-pro-key";
const SIGNED_IN_KEY = "rareui-signed-in";
const CHANGE_EVENT = "rareui-pro-key-change";

export function saveProKey(key: string | null) {
  if (key) localStorage.setItem(STORAGE_KEY, key);
  else localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

export function useProKey() {
  return useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(STORAGE_KEY),
    () => null,
  );
}

// only a hint that saves signed out visitors a request, the server still checks the session
export function setSignedIn(signedIn: boolean) {
  if (signedIn) localStorage.setItem(SIGNED_IN_KEY, "1");
  else localStorage.removeItem(SIGNED_IN_KEY);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useSignedIn() {
  return useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(SIGNED_IN_KEY) === "1",
    () => false,
  );
}
