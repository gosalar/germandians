/**
 * Scrolls `element` into view instantaneously only if it is clipped or covered by the sticky
 * header (`<nav>`), the fixed phone action bar (`aside[data-visible="true"]`), or another overlay.
 */
export function ensureElementUnobscured(element: HTMLElement): void {
  const rect = element.getBoundingClientRect();

  const nav = document.querySelector('nav');
  const navPos = nav ? getComputedStyle(nav).position : '';
  const topBound =
    nav && (navPos === 'sticky' || navPos === 'fixed')
      ? Math.max(0, nav.getBoundingClientRect().bottom)
      : 0;

  const actionBar = document.querySelector('aside[data-visible="true"]');
  const barPos = actionBar ? getComputedStyle(actionBar).position : '';
  const bottomBound =
    actionBar && barPos === 'fixed'
      ? Math.min(window.innerHeight, actionBar.getBoundingClientRect().top)
      : window.innerHeight;

  const cx = Math.max(0, Math.min(window.innerWidth - 1, rect.left + rect.width / 2));
  const cy = Math.max(0, Math.min(window.innerHeight - 1, rect.top + rect.height / 2));
  const hit = typeof document.elementFromPoint === 'function' ? document.elementFromPoint(cx, cy) : element;
  const hitVisible = Boolean(hit && (element.contains(hit) || hit.contains(element)));

  if (rect.top < topBound || rect.bottom > bottomBound || !hitVisible) {
    element.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }
}

/** Moves keyboard focus to a field by ID on the next animation frame without leaving it obscured. */
export function focusFieldById(id: string): void {
  requestAnimationFrame(() => {
    const element = document.getElementById(id);
    if (!element) return;
    element.focus({ preventScroll: true });
    ensureElementUnobscured(element);
  });
}
