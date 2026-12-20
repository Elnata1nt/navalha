import * as React from "react";

const MOBILE_BREAKPOINT = 768;

function inscrever(aoMudar: () => void) {
  const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
  mql.addEventListener("change", aoMudar);
  return () => mql.removeEventListener("change", aoMudar);
}

export function useIsMobile() {
  return React.useSyncExternalStore(
    inscrever,
    () => window.innerWidth < MOBILE_BREAKPOINT,
    () => false,
  );
}
