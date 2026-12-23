import { scrollToSection } from "@/lib/layout";
import { prefersReducedMotion, stage } from "@/three/support";

/**
 * The page reads as one screen that things slide up onto.
 *
 * Text sections are solid panels (`.sheet`). Inside a `.stack` a panel stays put once its
 * bottom reaches the bottom of the screen, and whatever comes next slides up over it:
 * - another panel covers it, and the one underneath sinks back and darkens;
 * - a car chapter (see-through, the 3D scene behind it) slides up as the panel is cut away
 *   along the chapter's top edge, so the car rises into place over the panel.
 *
 * While a panel fills the screen the 3D scene stops drawing.
 */
export function watchSheets() {
  let sheets: HTMLElement[] = [];
  let raf = 0;

  const update = () => {
    raf = 0;
    const vh = window.innerHeight;
    let covered = false;
    for (const el of sheets) {
      const r = el.getBoundingClientRect();
      const next = el.parentElement?.classList.contains("stack") ? (el.nextElementSibling as HTMLElement | null) : null;
      const nextTop = next ? next.getBoundingClientRect().top : Infinity;
      // How far the next thing has slid up over this panel, 0 to 1.
      const cover = next ? Math.min(1, Math.max(0, 1 - nextTop / vh)) : 0;
      el.style.setProperty("--cover", cover.toFixed(3));

      // A chapter rising over the panel: cut the panel off at the chapter's top edge. The panel
      // is scaled down a little as it's covered, so convert the edge into its own unscaled pixels.
      if (next && !next.classList.contains("sheet")) {
        const scale = r.height / el.offsetHeight || 1;
        const cut = Math.max(0, el.offsetHeight - (nextTop - r.top) / scale);
        el.style.clipPath = cut > 0 ? `inset(0 0 ${cut.toFixed(1)}px 0)` : "";
        el.style.visibility = nextTop <= r.top ? "hidden" : "";
      }
      if (r.top <= 0 && Math.min(r.bottom, nextTop) >= vh) covered = true;
    }
    // A stack of panels has a solid floor, so it hides the scene wherever it spans the screen.
    document.querySelectorAll<HTMLElement>(".stack-sheets").forEach((s) => {
      const r = s.getBoundingClientRect();
      if (r.top <= 0 && r.bottom >= vh) covered = true;
    });
    stage.covered = covered;
  };
  const schedule = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };

  // Each panel's height sets where it stops: top, or bottom if it's taller than the screen.
  const ro = new ResizeObserver((entries) => {
    for (const e of entries) {
      const el = e.target as HTMLElement;
      el.style.setProperty("--sheet-h", `${Math.ceil(el.offsetHeight)}px`);
    }
    schedule();
  });
  const bind = () => {
    const now = Array.from(document.querySelectorAll<HTMLElement>(".sheet"));
    now.filter((el) => !sheets.includes(el)).forEach((el) => ro.observe(el));
    sheets = now;
    schedule();
  };

  bind();
  let pending = false;
  const mo = new MutationObserver(() => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      bind();
    });
  });
  mo.observe(document.body, { childList: true, subtree: true });
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);

  // Menu links: the browser would aim at where a pinned panel is stuck, not where it belongs.
  const onClick = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
    const id = a?.getAttribute("href")?.slice(1);
    const el = id ? document.getElementById(id) : null;
    if (!a || !el || !el.closest("main")) return;
    e.preventDefault();
    history.pushState(null, "", `#${id}`);
    scrollToSection(el, !prefersReducedMotion());
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
  };
  document.addEventListener("click", onClick);
  // Opening the page at #faq and the like.
  const fromHash = () => {
    const el = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
    if (el?.closest("main")) scrollToSection(el, false);
  };
  if (location.hash) requestAnimationFrame(fromHash);

  return () => {
    document.removeEventListener("click", onClick);
    mo.disconnect();
    ro.disconnect();
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
  };
}
