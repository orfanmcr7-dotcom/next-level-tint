import { Words } from "@/components/words";
import { business, faq, process } from "@/content";

export function Process() {
  return (
    <section id="process" className="band border-t border-line" aria-labelledby="process-title">
      <div className="wrap">
        <h2 id="process-title" className="section-title display">
          <Words text={process.title} />
        </h2>
        <ol className="steps mt-10 grid gap-x-6 gap-y-8 md:grid-cols-2 xl:grid-cols-4">
          {process.steps.map((s, i) => (
            <li key={s.title} className="step" data-fly="">
              <span className="step-num" aria-hidden="true">
                {i + 1}
              </span>
              <h3 className="mt-5 text-xl font-semibold">{s.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" className="band border-t border-line" aria-labelledby="faq-title">
      <div className="wrap grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <h2 id="faq-title" className="section-title display">
          <Words text={faq.title} />
        </h2>
        <div>
          <div className="border-t border-line">
            {faq.items.map((f) => (
              <details key={f.q} className="faq group border-b border-line" data-fly="">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-semibold">
                  {f.q}
                  <span className="faq-icon" aria-hidden="true" />
                </summary>
                <p className="max-w-[40rem] pb-6 leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
          <p className="note-hand mt-8" data-fly="">
            <HandArrow />
            <span>
              {faq.note} <a href={business.smsHref}>{business.phone}</a>
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}

/** A quick pen arrow for the handwritten notes. */
export function HandArrow() {
  return (
    <svg viewBox="0 0 48 32" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 8c9 14 22 18 38 13" />
      <path d="M33 15l8 6-9 4" />
    </svg>
  );
}
