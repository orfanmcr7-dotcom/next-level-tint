import { Words } from "@/components/words";
import { reviews } from "@/content";

function Stars({ count }: { count: number }) {
  return (
    <span className="flex gap-1 text-accent" role="img" aria-label={`${count} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 20 20" width="18" height="18" fill={i < count ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
          <path d="M10 1.8l2.5 5.2 5.7.8-4.1 4 1 5.6L10 14.7l-5.1 2.7 1-5.6-4.1-4 5.7-.8z" />
        </svg>
      ))}
    </span>
  );
}

export function Reviews() {
  return (
    <section id="reviews" data-scene="reviews" className="band border-t border-line" aria-labelledby="reviews-title">
      <div className="wrap grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <h2 id="reviews-title" className="section-title display">
          <Words text={reviews.title} />
        </h2>
        <ul className="grid gap-10">
          {reviews.items.map((r) => (
            <li key={r.quote}>
              <figure className="m-0" data-fly="">
                <Stars count={r.stars} />
                <blockquote className="review-quote mt-5">“{r.quote}”</blockquote>
                <figcaption className="mt-5 text-muted">{r.source}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
