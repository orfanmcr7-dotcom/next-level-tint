import type { CSSProperties, ReactNode } from "react";

import { LoopVideo } from "@/components/loop-video";
import { coating, services, shades } from "@/content";

type Fact = { label: string; value: string };

function Facts({ items }: { items: readonly Fact[] }) {
  return (
    <dl className="mt-12 grid gap-px overflow-hidden rounded-[28px] bg-line sm:grid-cols-3">
      {items.map((f) => (
        <div key={f.label} className="bg-graphite px-6 py-5">
          <dt className="text-sm text-faint">{f.label}</dt>
          <dd className="display mt-1 text-xl font-bold tracking-[-0.01em] md:text-2xl">{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function ServiceBand({
  id,
  title,
  intro,
  aside,
  children,
  facts,
}: {
  id: string;
  title: string;
  intro: string;
  aside: ReactNode;
  children: ReactNode;
  facts: readonly Fact[];
}) {
  return (
    <section id={`${id}-more`} data-scene={`${id}-more`} className="band" aria-labelledby={`${id}-title`}>
      <div className="wrap">
        <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div>
            <h2 id={`${id}-title`} className="section-title display">
              {title}
            </h2>
            <p className="mt-5 max-w-[34rem] text-[17px] leading-relaxed text-muted">{intro}</p>
            <div className="mt-8">{children}</div>
          </div>
          <div className="min-w-0">{aside}</div>
        </div>
        <Facts items={facts} />
      </div>
    </section>
  );
}

function ItemList({ items }: { items: readonly { name: string; note: string }[] }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {items.map((it) => (
        <li key={it.name} className="grid gap-1 py-4 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-6">
          <span className="font-semibold">{it.name}</span>
          <span className="text-muted">{it.note}</span>
        </li>
      ))}
    </ul>
  );
}

function ShadeGuide() {
  const t = services.tint;
  return (
    <div className="panel">
      <h3 className="text-lg font-semibold">Shade guide</h3>
      <p className="mt-1 text-sm text-faint">Percent of visible light the film lets through. Lower is darker.</p>
      <ol className="mt-5 grid gap-4">
        {shades.map((s) => (
          <li key={s.vlt} className="grid grid-cols-[3.25rem_4.5rem_minmax(0,1fr)] items-center gap-4">
            <span className="glass-swatch" style={{ "--op": Math.min(0.96, 1.02 - s.vlt / 100) } as CSSProperties} aria-hidden="true" />
            <span className="readout text-2xl">{s.vlt}%</span>
            <span className="min-w-0">
              <span className="font-semibold">{s.name}</span>
              <span className="block text-sm leading-snug text-muted">{s.note}</span>
              <span className="shade-bar mt-2" aria-hidden="true">
                <span className="shade-bar-fill" style={{ width: `${s.vlt}%` }} />
              </span>
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-6 border-t border-line pt-4 text-sm leading-relaxed text-muted">{t.legal}</p>
    </div>
  );
}

function PpfPackages() {
  const p = services.ppf;
  return (
    <div className="panel">
      <h3 className="text-lg font-semibold">Coverage packages</h3>
      <p className="mt-1 text-sm text-faint">From least to most of the car covered.</p>
      <ol className="mt-5 grid gap-5">
        {p.packages.map((pk, i) => (
          <li key={pk.name}>
            <div className="flex items-baseline justify-between gap-4">
              <span className="font-semibold">{pk.name}</span>
            </div>
            <span className="coverage mt-2" aria-hidden="true">
              {p.packages.map((_, j) => (
                <span key={j} className={j <= i ? "is-on" : ""} />
              ))}
            </span>
            <p className="mt-2 text-sm leading-snug text-muted">{pk.covers}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

function WrapFinishes() {
  const w = services.wraps;
  return (
    <div className="panel">
      <h3 className="text-lg font-semibold">Finishes</h3>
      <p className="mt-1 text-sm text-faint">The same blue in five different films.</p>
      <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {w.finishes.map((f) => (
          <li key={f.name} className="finish">
            <span className={`finish-chip finish-${f.kind}`} aria-hidden="true" />
            <span className="mt-2 block text-sm font-semibold">{f.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function CoatingClip() {
  const p = coating.product;
  return (
    <figure className="coat-photo">
      <div className="clip">
        <LoopVideo src={p.src} poster={p.poster} width={720} height={900} label={p.label} />
        <span className="clip-tag">{p.tag}</span>
      </div>
      <figcaption className="mt-4">
        <span className="font-semibold">{p.name}</span>
        <span className="text-muted"> · {p.note}</span>
      </figcaption>
    </figure>
  );
}

export function TintBand() {
  const { tint } = services;
  return (
    <ServiceBand id={tint.id} title={tint.title} intro={tint.intro} aside={<ShadeGuide />} facts={tint.facts}>
      <h3 className="mb-3 text-sm text-faint">Two films</h3>
      <ItemList items={tint.films} />
      <h3 className="mt-8 mb-3 text-sm text-faint">What we tint</h3>
      <ul className="flex flex-wrap gap-2">
        {tint.coverage.map((c) => (
          <li key={c} className="chip">
            {c}
          </li>
        ))}
      </ul>
    </ServiceBand>
  );
}

export function PpfBand() {
  const { ppf } = services;
  return (
    <ServiceBand id={ppf.id} title={ppf.title} intro={ppf.intro} aside={<PpfPackages />} facts={ppf.facts}>
      <h3 className="mb-3 text-sm text-faint">Why it works</h3>
      <ItemList items={ppf.why} />
    </ServiceBand>
  );
}

export function WrapBand() {
  const { wraps } = services;
  return (
    <ServiceBand id={wraps.id} title={wraps.title} intro={wraps.intro} aside={<WrapFinishes />} facts={wraps.facts}>
      <h3 className="mb-3 text-sm text-faint">What we wrap</h3>
      <ItemList items={wraps.options} />
    </ServiceBand>
  );
}

export function CoatingBand() {
  return (
    <ServiceBand id={coating.id} title={coating.title} intro={coating.intro} aside={<CoatingClip />} facts={coating.facts}>
      <h3 className="mb-3 text-sm text-faint">What it does</h3>
      <ItemList items={coating.does} />
      <h3 className="mt-8 mb-3 text-sm text-faint">What it won't do</h3>
      <ul className="grid gap-2">
        {coating.doesnt.map((d) => (
          <li key={d} className="flex gap-3 leading-relaxed text-muted">
            <span className="mt-[0.7em] h-px w-3 flex-none bg-faint" aria-hidden="true" />
            {d}
          </li>
        ))}
      </ul>
    </ServiceBand>
  );
}
