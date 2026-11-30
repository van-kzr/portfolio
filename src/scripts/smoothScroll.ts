import { getScroller } from "../scripts/dom";

type Options = { speed?: number; touchSpeed?: number; lerpFactor?: number };

let cleanup: (() => void) | null = null;

export function destroySmoothScroll() {
	cleanup?.();
	cleanup = null;
}

export function initSmoothScroll({
	speed = 1,
	touchSpeed = 1,
	lerpFactor = 0.1,
}: Options = {}) {
	destroySmoothScroll();

	// Container memakai overflow-y-auto, jadi scroll native tetap jadi fallback.
	if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

	const el = getScroller();
	if (!el) return;

	let target = el.scrollTop;
	let current = target;
	let lastWritten = target;
	let maxScroll = 0;
	let raf = 0;
	let last = 0;
	let touchY: number | null = null;

	const measure = () => {
		maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
	};
	const clamp = (v: number) => Math.min(Math.max(v, 0), maxScroll);

	const ro = new ResizeObserver(measure);
	ro.observe(el);
	[...el.children].forEach((c) => ro.observe(c));
	measure();

	const tick = (t: number) => {
		const dt = Math.min((t - last) / 16.667, 4); // independen frame rate
		last = t;
		current += (target - current) * (1 - Math.pow(1 - lerpFactor, dt));
		if (Math.abs(target - current) < 0.5) current = target;
		el.scrollTop = current;
		lastWritten = el.scrollTop;
		raf = current === target ? 0 : requestAnimationFrame(tick);
	};

	const start = () => {
		if (raf) return;
		last = performance.now();
		raf = requestAnimationFrame(tick);
	};

	// Scroll dari sumber lain (keyboard, fokus, anchor): sinkronkan, jangan ditimpa.
	const onScroll = () => {
		if (Math.abs(el.scrollTop - lastWritten) > 2) {
			cancelAnimationFrame(raf);
			raf = 0;
			target = current = lastWritten = el.scrollTop;
		}
	};

	const isNative = (t: EventTarget | null) =>
		t instanceof Element && !!t.closest("[data-native-scroll]");

	const onWheel = (e: WheelEvent) => {
		if (e.ctrlKey || maxScroll === 0 || isNative(e.target)) return;
		let d = e.deltaY;
		if (e.deltaMode === 1) d *= 16;
		else if (e.deltaMode === 2) d *= el.clientHeight;
		e.preventDefault();
		target = clamp(target + d * speed);
		start();
	};

	const onTouchStart = (e: TouchEvent) => {
		touchY =
			e.touches.length === 1 && !isNative(e.target)
				? e.touches[0].clientY
				: null;
	};

	const onTouchMove = (e: TouchEvent) => {
		if (touchY === null || e.touches.length !== 1) return;
		const y = e.touches[0].clientY;
		target = clamp(target + (touchY - y) * touchSpeed);
		touchY = y;
		if (e.cancelable) e.preventDefault();
		start();
	};

	const onTouchEnd = () => {
		touchY = null;
	};

	el.addEventListener("scroll", onScroll, { passive: true });
	el.addEventListener("wheel", onWheel, { passive: false });
	el.addEventListener("touchstart", onTouchStart, { passive: true });
	el.addEventListener("touchmove", onTouchMove, { passive: false });
	el.addEventListener("touchend", onTouchEnd);
	el.addEventListener("touchcancel", onTouchEnd);

	cleanup = () => {
		cancelAnimationFrame(raf);
		ro.disconnect();
		el.removeEventListener("scroll", onScroll);
		el.removeEventListener("wheel", onWheel);
		el.removeEventListener("touchstart", onTouchStart);
		el.removeEventListener("touchmove", onTouchMove);
		el.removeEventListener("touchend", onTouchEnd);
		el.removeEventListener("touchcancel", onTouchEnd);
	};
}