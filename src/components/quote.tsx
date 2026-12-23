import { useState } from "react";
import type { FormEvent } from "react";

import { HandArrow } from "@/components/info";
import { Words } from "@/components/words";
import { business, quote } from "@/content";

type Status = "idle" | "sending" | "sent" | "ready";

function buildRequest(fd: FormData) {
  const services = fd.getAll("services").map(String);
  const lines = [
    `Quote request for ${business.name}`,
    `Name: ${fd.get("name")}`,
    `Phone: ${fd.get("phone")}`,
    fd.get("email") ? `Email: ${fd.get("email")}` : "",
    `Vehicle: ${fd.get("vehicle")}`,
    `Services: ${services.length ? services.join(", ") : "Not specified"}`,
    `Tint shade: ${fd.get("shade")}`,
    fd.get("notes") ? `Notes: ${fd.get("notes")}` : "",
  ];
  return lines.filter(Boolean).join("\n");
}

export function Quote() {
  const [status, setStatus] = useState<Status>("idle");
  const [request, setRequest] = useState("");
  const [copied, setCopied] = useState<"" | "done" | "failed">("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const text = buildRequest(fd);
    setRequest(text);
    setCopied("");

    if (business.quoteEndpoint) {
      setStatus("sending");
      try {
        const res = await fetch(business.quoteEndpoint, { method: "POST", body: fd, headers: { Accept: "application/json" } });
        if (res.ok) {
          setStatus("sent");
          return;
        }
      } catch {
        // fall through to the text-or-copy route
      }
    }
    setStatus("ready");
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(request);
      setCopied("done");
    } catch {
      setCopied("failed");
    }
  }

  return (
    <section id="quote" data-scene="quote" className="band border-t border-line" aria-labelledby="quote-title">
      <div className="wrap grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <div>
          <h2 id="quote-title" className="section-title display">
            <Words text={quote.title} />
          </h2>
          <p className="mt-5 max-w-[34rem] text-[17px] leading-relaxed text-muted" data-fly="">
            {quote.intro}
          </p>

          {status === "sent" ? (
            <div className="panel mt-8" role="status">
              <h3 className="text-xl font-semibold">Thanks, we have your request.</h3>
              <p className="mt-2 text-muted">We'll reply with options and a price. For anything urgent, call {business.phone}.</p>
            </div>
          ) : (
            <form className="quote-form mt-8 grid gap-5 sm:grid-cols-2" onSubmit={onSubmit} data-fly="">
              <label className="field">
                <span>Name</span>
                <input id="q-name" name="name" autoComplete="name" required />
              </label>
              <label className="field">
                <span>Phone</span>
                <input id="q-phone" name="phone" type="tel" autoComplete="tel" required />
              </label>
              <label className="field">
                <span>
                  Email <span className="text-faint">(optional)</span>
                </span>
                <input id="q-email" name="email" type="email" autoComplete="email" />
              </label>
              <label className="field">
                <span>Year, make and model</span>
                <input id="q-vehicle" name="vehicle" placeholder="2023 Honda Accord" required />
              </label>
              <fieldset className="field sm:col-span-2">
                <legend>What are you interested in?</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {quote.services.map((s, i) => (
                    <label key={s} className="check">
                      <input id={`q-service-${i}`} type="checkbox" name="services" value={s} />
                      <span>{s}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <label className="field">
                <span>Tint shade, if you know it</span>
                <select id="q-shade" name="shade" defaultValue={quote.shadeOptions[0]}>
                  {quote.shadeOptions.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </label>
              <label className="field sm:col-span-2">
                <span>
                  Anything else? <span className="text-faint">(optional)</span>
                </span>
                <textarea id="q-notes" name="notes" rows={4} placeholder="Coverage you want, color ideas, when you'd like to drop off…" />
              </label>
              <div className="sm:col-span-2">
                <button className="btn btn-accent" type="submit" disabled={status === "sending"}>
                  {status === "sending" ? "Sending…" : quote.submit}
                </button>
              </div>
            </form>
          )}

          {status === "ready" && (
            <div className="panel mt-6" role="status">
              <h3 className="text-xl font-semibold">{quote.offline.title}</h3>
              <p className="mt-1 text-muted">{quote.offline.body}</p>
              <pre className="request mt-4">{request}</pre>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <a className="btn btn-accent" href={`${business.smsHref}?&body=${encodeURIComponent(request)}`}>
                  Text it to {business.phone}
                </a>
                <button className="btn btn-ghost" type="button" onClick={copy}>
                  Copy request
                </button>
                {copied === "done" && <span className="text-sm text-muted">Copied.</span>}
                {copied === "failed" && <span className="text-sm text-muted">Couldn't copy. Select the text above instead.</span>}
              </div>
            </div>
          )}
        </div>

        <div className="self-start" data-fly="">
          <p className="note-hand mb-4 ml-2">
            <span>{quote.note}</span>
            <HandArrow />
          </p>
          <aside className="panel" aria-label="Contact">
            <h3 className="text-sm text-faint">Call or text</h3>
            <a href={business.phoneHref} className="display mt-1 block text-3xl font-bold tracking-[-0.02em] tabular-nums">
              {business.phone}
            </a>
            <a href={business.smsHref} className="mt-1 inline-block text-muted underline decoration-line underline-offset-4 hover:text-fog">
              Send a text
            </a>
            {business.email && (
              <a href={`mailto:${business.email}`} className="mt-1 block text-muted hover:text-fog">
                {business.email}
              </a>
            )}

            <h3 className="mt-8 text-sm text-faint">Shop</h3>
            <address className="mt-1 not-italic leading-relaxed">
              {business.address.map((l) => (
                <span key={l} className="block">
                  {l}
                </span>
              ))}
            </address>
            <a href={business.mapsHref} className="mt-1 inline-block text-muted underline decoration-line underline-offset-4 hover:text-fog">
              Get directions
            </a>

            <h3 className="mt-8 text-sm text-faint">Hours</h3>
            <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1">
              {business.hours.map(([d, h]) => (
                <div key={d} className="contents">
                  <dt className="text-muted">{d}</dt>
                  <dd className="tabular-nums">{h}</dd>
                </div>
              ))}
            </dl>
            {business.instagram && (
              <a href={business.instagram} className="mt-8 inline-block text-muted hover:text-fog">
                Instagram
              </a>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
