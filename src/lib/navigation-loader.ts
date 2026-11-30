const NAVIGATION_START_EVENT = "pensu:navigation-start";

export function startNavigationLoader() {
  window.dispatchEvent(new Event(NAVIGATION_START_EVENT));
}

export { NAVIGATION_START_EVENT };
