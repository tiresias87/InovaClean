import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';

// Navigare simpla prin adresa (#/pagina/id), ca butonul "Inapoi" al telefonului sa functioneze
// si fiecare oferta, client sau masina sa aiba propriul link.
export type Route = { page: string; id?: number; sub?: string };

export function parseHash(hash: string): Route {
  const [page = '', id, sub] = hash.replace(/^#\/?/, '').split('/');
  const numeric = Number(id);
  if (id && !Number.isFinite(numeric) && sub === undefined) return { page, sub: id };
  return { page, id: id && Number.isFinite(numeric) ? numeric : undefined, sub };
}

export function routeToHash(route: Route) {
  return `#/${[route.page, route.id, route.sub].filter((part) => part !== undefined && part !== '').join('/')}`;
}

type Nav = { route: Route; navigate: (route: Route) => void };
const NavContext = createContext<Nav>({ route: { page: '' }, navigate: () => undefined });

export function NavProvider({ children }: { children: (nav: Nav) => ReactNode }) {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  useEffect(() => {
    const onChange = () => { setRoute(parseHash(window.location.hash)); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  const navigate = (next: Route) => { window.location.hash = routeToHash(next); };
  const value = { route, navigate };
  return <NavContext.Provider value={value}>{children(value)}</NavContext.Provider>;
}

export const useNav = () => useContext(NavContext);
