export const getScroller = () =>
	document.querySelector<HTMLElement>("[data-scroll-container]");

export const EDGE_PX = 8;

export const isAtTop = (el: HTMLElement) => el.scrollTop <= EDGE_PX;

export const isAtBottom = (el: HTMLElement) =>
	el.scrollTop + el.clientHeight >= el.scrollHeight - EDGE_PX;