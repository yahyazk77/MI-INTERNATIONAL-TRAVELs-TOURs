type Listener = () => void;

export interface ExternalStore<T> {
  subscribe: (listener: Listener) => () => void;
  getSnapshot: () => T;
  getServerSnapshot: () => T;
  set: (updater: T | ((current: T) => T)) => void;
}

/**
 * Minimal external store used to bridge browser storage (localStorage) into
 * React without calling setState inside an effect.
 *
 * `client` is evaluated lazily in the browser and cached; `server` provides the
 * value used for server rendering and the hydration pass, so markup matches.
 * Swap this module for a real backend client later without touching the UI.
 */
export function createStore<T>(options: {
  client: () => T;
  server: () => T;
}): ExternalStore<T> {
  let clientSnapshot: T | undefined;
  let serverSnapshot: T | undefined;
  const listeners = new Set<Listener>();

  function readClient(): T {
    if (clientSnapshot === undefined) clientSnapshot = options.client();
    return clientSnapshot;
  }

  function readServer(): T {
    if (serverSnapshot === undefined) serverSnapshot = options.server();
    return serverSnapshot;
  }

  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot: readClient,
    getServerSnapshot: readServer,
    set(updater) {
      const current = readClient();
      const next =
        typeof updater === "function" ? (updater as (value: T) => T)(current) : updater;
      clientSnapshot = next;
      listeners.forEach((listener) => listener());
    },
  };
}

/** Re-read a store from the browser source (used for cross-tab sync). */
export function refreshStore<T>(store: ExternalStore<T>, read: () => T): void {
  store.set(read);
}
