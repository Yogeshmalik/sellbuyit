// One-way migration for removed Stage 6/8 features. Never reads old trade data.
export function clearRetiredScenarioData() {
  try {
    globalThis.localStorage.removeItem("sellbuyit.scenario-history.v1");
  } catch {
    // Storage may be blocked. Calculations must still work.
  }
  try {
    const { hash, pathname, search } = globalThis.location;
    if (hash.startsWith("#scenario="))
      globalThis.history.replaceState(
        globalThis.history.state,
        "",
        pathname + search,
      );
  } catch {
    // Browser history may be unavailable. Old fragments are never interpreted.
  }
}
