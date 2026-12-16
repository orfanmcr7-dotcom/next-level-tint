import { faq, process } from "@/content";

export function Process() {
  return (
    <section id="process" className="band border-t border-line" aria-labelledby="process-title">
      <div className="wrap">
        <h2 id="process-title" className="section-title display">
          {process.title}
        </h2>
        <ol className="steps mt-10 grid gap-x-6 gap-y-8 md:grid-cols-2 xl:grid-cols-4">
          {process.steps.map((s, i) => (
            <li key={s.title} className="step">
              <span className="step-num" aria-hidden="true">
                {i + 1}
              </span>
              <h3 className="mt-5 text-xl font-semibold">{s.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{s.body}</p>
            </li>
          ))}
        </ol>

        <h3 className="mt-16 text-lg font-semibold">Aftercare</h3>
        <ul className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {process.aftercare.map((a) => (
            <li key={a.title} className="panel">
              <h4 className="font-semibold">{a.title}</h4>
              <p className="mt-2 leading-relaxed text-muted">{a.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" className="band border-t border-line" aria-labelledby="faq-title">
      <div className="wrap grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <h2 id="faq-title" className="section-title display">
          {faq.title}
        </h2>
        <div className="border-t border-line">
          {faq.items.map((f) => (
            <details key={f.q} className="faq group border-b border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-semibold">
                {f.q}
                <span className="faq-icon" aria-hidden="true" />
              </summary>
              <p className="max-w-[40rem] pb-6 leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
