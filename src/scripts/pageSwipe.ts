import { navigate } from "astro:transitions/client";
import { getScroller, isAtBottom, isAtTop } from "./dom";
import { ROUTE_ORDER, href, toRoute } from "./routes";
import { destroySmoothScroll } from "./smoothScroll";
import { isNavigationReady } from "./navigationReadiness";

const WHEEL_THRESHOLD = 80; // akumulasi delta untuk pindah halaman
const WHEEL_IDLE_MS = 200; // jeda yang menandai gesture baru
const SWIPE_THRESHOLD = 60; // px
const NAV_LOCK_MS = 250; // cegah double-swipe dari inertia, bukan menunggu animasi

let initialized = false;
let locked = false;

/* ---------- navigasi ---------- */

async function go(direction: 1 | -1) {
	if (locked || !isNavigationReady()) return;

	const index = ROUTE_ORDER.indexOf(toRoute(location.pathname));
	const next = index === -1 ? undefined : ROUTE_ORDER[index + direction];
	if (!next) return;

	locked = true;
	try {
		// Hentikan smooth scroll SEBELUM transisi: jangan ada penulisan
		// scrollTop tiap frame yang bersaing dengan animasi view transition.
		destroySmoothScroll();
		// Arah transisi ditentukan di astro:before-preparation (BaseLayout).
		await navigate(href(next));
	} catch (error) {
		console.error("[pageSwipe] navigasi gagal", error);
	} finally {
		setTimeout(() => (locked = false), NAV_LOCK_MS);
	}
}

/* ---------- wheel ---------- */

let lastWheel = 0;
let accum = 0;
let consumed = false;

function onWheel(e: WheelEvent) {
	if (e.ctrlKey || e.deltaY === 0) return;
	const el = getScroller();
	if (!el) return;

	const now = performance.now();
	if (now - lastWheel > WHEEL_IDLE_MS) {
		// Gesture baru memulai akumulasi dari nol.
		accum = 0;
		consumed = false;
	}
	lastWheel = now;
	if (consumed) return; // sisa inertia setelah pindah halaman

	let delta = e.deltaY;
	if (e.deltaMode === 1) delta *= 16;
	else if (e.deltaMode === 2) delta *= el.clientHeight;

	const dir = delta > 0 ? 1 : -1;
	// Periksa setiap event: satu gesture trackpad bisa baru mencapai ujung
	// setelah beberapa event. Sertakan delta agar smooth scroll yang sedang
	// menuju ujung juga bisa memulai akumulasi sebelum scrollTop sempat berubah.
	const canLeave =
		dir === 1
			? isAtBottom(el) || el.scrollTop + el.clientHeight + delta >= el.scrollHeight - 1
			: isAtTop(el) || el.scrollTop + delta <= 1;
	if (!canLeave) {
		accum = 0;
		return;
	}

	if (Math.sign(accum) !== dir) accum = 0;
	accum += delta;

	if (Math.abs(accum) >= WHEEL_THRESHOLD) {
		accum = 0;
		consumed = true;
		void go(dir);
	}
}

/* ---------- touch ---------- */

let startY: number | null = null;
let lastY = 0;
let atTopTouch = false;
let atBottomTouch = false;

function onTouchStart(e: TouchEvent) {
	const el = getScroller();
	if (!el || e.touches.length !== 1) {
		startY = null;
		return;
	}
	startY = lastY = e.touches[0].clientY;
	atTopTouch = isAtTop(el);
	atBottomTouch = isAtBottom(el);
}

function onTouchMove(e: TouchEvent) {
	if (startY !== null && e.touches[0]) lastY = e.touches[0].clientY;
}

function onTouchEnd() {
	if (startY === null) return;
	const diff = startY - lastY; // > 0: jari bergerak ke atas = scroll ke bawah
	startY = null;

	if (Math.abs(diff) < SWIPE_THRESHOLD) return;
	if (diff > 0 && atBottomTouch) void go(1);
	else if (diff < 0 && atTopTouch) void go(-1);
}

/* ---------- init ---------- */

export function initPageSwipe() {
	if (initialized) return;
	initialized = true;

	document.addEventListener("wheel", onWheel, { passive: true });
	document.addEventListener("touchstart", onTouchStart, { passive: true });
	document.addEventListener("touchmove", onTouchMove, { passive: true });
	document.addEventListener("touchend", onTouchEnd, { passive: true });
	document.addEventListener("touchcancel", onTouchEnd, { passive: true });
}
