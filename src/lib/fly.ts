/**
 * Scroll-in motion for the whole page.
 *
 * Mark an element with `data-fly` and the first time it scrolls into view it swings in, in 3D,
 * from the side of the screen it sits on. Headings rendered with <Words> carry `data-words`
 * and flip in one word at a time. Things that come into view together go one after another.
 *
 * The hidden state only applies under `.js` (set in main.tsx), so the text is there without
 * script. Under reduced motion everything is shown at once, with no movement.
 */
const SELECTOR = "[data-fly]:not([data-in]), [data-words]:not([data-in])";

/** Which side an element comes in from: the half of the screen it sits in. Wide ones alternate. */
function sideOf(el: HTMLElement, vw: number) {
  const r = el.getBoundingClientRect();
  if (r.width < vw * 0.62) return r.left + r.width / 2 < vw / 2 ? -1 : 1;
  const parent = el.parentElement;
  const peers = parent ? Array.from(parent.children).filter((c) => c.hasAttribute("data-fly") || c.hasAttribute("data-words")) : [el];
  return peers.indexOf(el) % 2 ? 1 : -1;
}

export function watchFly(root: HTMLElement = document.body) {
  const show = (el: Element) => el.setAttribute("data-in", "");

  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const all = () => root.querySelectorAll(SELECTOR).forEach(show);
    all();
    const mo = new MutationObserver(all);
    mo.observe(root, { childList: true, subtree: true });
    return () => mo.disconnect();
  }

  const io = new IntersectionObserver(
    (entries) => {
      let n = 0;
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement;
        // One after another when several arrive at once; never a long wait.
        el.style.setProperty("--i", String(Math.min(n++, 6)));
        show(el);
        io.unobserve(el);
      }
    },
    { rootMargin: "0px 0px -8% 0px" },
  );

  const watch = () => {
    const vw = window.innerWidth;
    root.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
      if (el.dataset.flyWatched) return;
      el.dataset.flyWatched = "";
      // Set the side before the element can be revealed, so it starts from the right place.
      if (!el.style.getPropertyValue("--side")) el.style.setProperty("--side", String(sideOf(el, vw)));
      io.observe(el);
    });
  };
  watch();
  // Pick up anything rendered later (a studio panel, the flat reel, a sent quote), once a frame.
  let pending = false;
  const mo = new MutationObserver(() => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      watch();
    });
  });
  mo.observe(root, { childList: true, subtree: true });
  return () => {
    mo.disconnect();
    io.disconnect();
  };
}
