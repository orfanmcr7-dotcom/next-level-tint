/**
 * Where a section sits in the page, in scroll pixels. A pinned panel (src/lib/sheets.ts)
 * reports where it's stuck rather than where it belongs, so count it from its stack's top.
 */
export function layoutTop(el: HTMLElement) {
  const parent = el.parentElement;
  if (!parent || getComputedStyle(el).position !== "sticky") return el.getBoundingClientRect().top + window.scrollY;
  let y = parent.getBoundingClientRect().top + window.scrollY;
  for (let c = parent.firstElementChild; c && c !== el; c = c.nextElementSibling) y += (c as HTMLElement).offsetHeight;
  return y;
}

/** Scroll to a section. Panels and car scenes fill the screen, so they go right to the top. */
export function scrollToSection(el: HTMLElement, smooth: boolean) {
  const full = el.matches(".sheet, .chapter");
  const pad = full ? 0 : parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  window.scrollTo({ top: Math.max(0, layoutTop(el) - pad), behavior: smooth ? "smooth" : "auto" });
}
