import { useSyncExternalStore } from "react";
import { getDemoModeSnapshot, subscribeDemoMode } from "./demoMode.js";

export function useDemoMode() {
  return useSyncExternalStore(
    subscribeDemoMode,
    getDemoModeSnapshot,
    getDemoModeSnapshot
  );
}

export default useDemoMode;
