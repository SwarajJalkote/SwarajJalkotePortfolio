export interface Route {
  tab: string;
  section?: string;
}

export function parseHash(hash: string, tabs: string[]): Route | null {
  const [tab, section] = hash.replace(/^#/, '').split('/');
  if (!tab || !tabs.includes(tab)) return null;
  return section && /^[a-z0-9-]+$/i.test(section) ? { tab, section } : { tab };
}

export function formatRoute(route: Route): string {
  return route.section ? `#${route.tab}/${route.section}` : `#${route.tab}`;
}

export interface Router {
  navigate(route: Route | null): void;
}

/** Hash router. A null route means the plain cafe. */
export function startRouter(tabs: string[], onRoute: (route: Route | null) => void): Router {
  const apply = () => onRoute(parseHash(location.hash, tabs));
  window.addEventListener('hashchange', apply);
  apply();
  return {
    navigate(route) {
      if (route) {
        const next = formatRoute(route);
        if (location.hash === next) onRoute(route);
        else location.hash = next;
      } else if (location.hash) {
        history.pushState(null, '', location.pathname + location.search);
        onRoute(null);
      }
    },
  };
}
