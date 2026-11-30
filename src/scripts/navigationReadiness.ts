/**
 * Kunci navigasi hanya sampai transisi halaman selesai, bukan sampai semua
 * animasi konten selesai. Transisi utama di BaseLayout.astro berdurasi 0.6s;
 * beri buffer kecil agar swap benar-benar selesai sebelum klik berikutnya.
 * Animasi item proyek tetap berjalan normal dan tidak menahan navigasi.
 */
const PAGE_TRANSITION_MS = 600;
const UNLOCK_BUFFER_MS = 100;

let ready = false;
let unlockTimer: number | undefined;

export function isNavigationReady() {
	return ready;
}

function setReady(value: boolean) {
	ready = value;
	document.documentElement.toggleAttribute("data-navigation-ready", value);
	document.querySelectorAll<HTMLAnchorElement>('a[href]').forEach((link) => {
		if (value) {
			link.removeAttribute("aria-disabled");
			link.classList.remove("navigation-pending");
		} else {
			link.setAttribute("aria-disabled", "true");
			link.classList.add("navigation-pending");
		}
	});
}

export function initNavigationReadiness() {
	const doc = document as Document & { __navigationReadinessBound?: boolean };
	if (doc.__navigationReadinessBound) return;
	doc.__navigationReadinessBound = true;
	setReady(false);

	document.addEventListener("astro:before-preparation", () => {
		if (unlockTimer) window.clearTimeout(unlockTimer);
		setReady(false);
	});

	document.addEventListener("astro:page-load", () => {
		if (unlockTimer) window.clearTimeout(unlockTimer);
		const delay = matchMedia("(prefers-reduced-motion: reduce)").matches
			? 0
			: PAGE_TRANSITION_MS + UNLOCK_BUFFER_MS;
		unlockTimer = window.setTimeout(() => setReady(true), delay);
	});

	// Astro membiarkan link normal dan ClientRouter memakai event click yang sama.
	// Tangkap di document supaya semua link internal ikut terkunci.
	document.addEventListener("click", (event) => {
		if (ready || !(event.target instanceof Element)) return;
		const link = event.target.closest("a[href]");
		if (!link || link.hasAttribute("download")) return;
		const url = new URL(link.href, location.href);
		if (url.origin !== location.origin) return;
		event.preventDefault();
		event.stopImmediatePropagation();
	}, true);
}
