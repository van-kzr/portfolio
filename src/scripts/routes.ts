/** BASE_URL tanpa trailing slash: "" atau "/portfolio" */
export const base = import.meta.env.BASE_URL.replace(/\/$/, "");

export const ROUTES = {
	landing: "/",
	projects: "/projects",
} as const;

/** Urutan halaman. Menentukan arah transisi dan arah swipe. */
export const ROUTE_ORDER: string[] = [ROUTES.landing, ROUTES.projects];

/**
 * Prefetch DOM halaman lain saat browser idle.
 * ClientRouter akan memakai cache ini, sehingga navigasi
 * tidak menunggu fetch + parse di tengah animasi transisi.
 */
export function prefetchRoutes(routes: string[]) {
	const prefetch = () => {
		routes.forEach((route) => {
			const url = href(route);
			if (url === location.pathname) return;
			fetch(url, { priority: "low" }).catch(() => {});
		});
	};
	if ("requestIdleCallback" in window) requestIdleCallback(prefetch, { timeout: 2000 });
	else setTimeout(prefetch, 1000);
}

export const normalizePath = (path: string) =>
	path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;

/** Path absolut -> route relatif terhadap base: "/" atau "/projects" */
export const toRoute = (pathname: string) => {
	const p = normalizePath(pathname);
	const rel = base && p.startsWith(base) ? p.slice(base.length) : p;
	return rel === "" ? "/" : rel;
};

/** Route -> href yang sudah memperhitungkan base */
export const href = (route: string) =>
	route === "/" ? base || "/" : `${base}${route}`;