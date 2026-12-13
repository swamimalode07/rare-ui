import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// the run-up to christmas through the first days of january
function isChristmasSeason() {
  const now = new Date();
  const month = now.getMonth();
  const day = now.getDate();
  return (month === 11 && day >= 15) || (month === 0 && day <= 5);
}

export function useChristmas(enabled: boolean) {
  const festive = useSyncExternalStore(
    subscribe,
    isChristmasSeason,
    () => false,
  );
  return enabled && festive;
}
