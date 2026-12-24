import { useState } from "react";

import { MusicToggle } from "@/components/music-toggle";
import { business, nav } from "@/content";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <a href="#top" className={`group flex items-center gap-2.5 ${className}`} aria-label={`${business.name}, back to top`}>
      <svg viewBox="0 0 32 32" className="h-8 w-8 shrink-0" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#12171d" />
        <path d="M7 22 L13 10 H25 L19 22 Z" fill="var(--color-accent)" />
        <path d="M7 22 L13 10 H17.5 L11.5 22 Z" fill="#eef2f6" />
      </svg>
      <span className="display text-[15px] leading-none font-extrabold tracking-[-0.01em] whitespace-nowrap">
        Next Level <span className="brand-grad">Tint</span>
      </span>
    </a>
  );
}

export function Nav() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.06] bg-ink/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1320px] items-center gap-6 px-5">
        <Logo />
        <nav aria-label="Main" className="ml-auto hidden lg:block">
          <ul className="flex items-center gap-7 text-[15px] text-muted">
            {nav.links.map((l) => (
              <li key={l.href}>
                <a className="transition-colors duration-200 hover:text-fog" href={l.href}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a href={business.phoneHref} className="hidden text-[15px] text-fog tabular-nums xl:block">
          {business.phone}
        </a>
        <MusicToggle className="ml-auto lg:ml-0" />
        <a href={nav.cta.href} className="btn btn-accent hidden sm:inline-flex">
          {nav.cta.label}
        </a>
        <button
          type="button"
          className="btn btn-ghost lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>
      {open && (
        <nav id="mobile-menu" aria-label="Main" className="border-t border-white/[0.06] px-5 pb-6 lg:hidden">
          <ul className="flex flex-col py-2 text-lg">
            {[...nav.links, nav.cta].map((l) => (
              <li key={l.href}>
                <a className="block py-3 text-fog" href={l.href} onClick={() => setOpen(false)}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <a href={business.phoneHref} className="text-muted tabular-nums">
            Call {business.phone}
          </a>
        </nav>
      )}
    </header>
  );
}
