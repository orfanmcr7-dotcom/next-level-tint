import { LoopVideo } from "@/components/loop-video";
import { work } from "@/content";

export function Work() {
  const { wall } = work;
  return (
    <>
      <section id={work.id} className="band border-t border-line" aria-labelledby="work-title">
        <div className="wrap">
          <h2 id="work-title" className="section-title display">
            {work.title}
          </h2>
          <p className="mt-5 max-w-[34rem] text-[17px] leading-relaxed text-muted">{work.intro}</p>

          <ul className="reel mt-10" aria-label="Shop footage">
            {work.clips.map((c) => (
              <li key={c.src}>
                <figure className="m-0">
                  <div className="clip">
                    <LoopVideo src={c.src} poster={c.poster} width={720} height={900} label={c.title} />
                    <span className="clip-tag">{c.tag}</span>
                  </div>
                  <figcaption className="mt-4">
                    <span className="block text-lg font-semibold">{c.title}</span>
                    <span className="mt-1 block leading-relaxed text-muted">{c.body}</span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wall" aria-labelledby="wall-title">
        <LoopVideo
          src={wall.src}
          poster={wall.poster}
          width={1280}
          height={720}
          label={wall.title}
          className="wall-video"
          buttonClassName="wall-toggle"
        />
        <div className="wrap relative w-full">
          <h2 id="wall-title" className="section-title display">
            {wall.title}
          </h2>
          <p className="mt-3 text-[17px] text-muted">{wall.body}</p>
          <ul className="wall-brands mt-8">
            {wall.brands.map((b) => (
              <li key={b.name}>
                <span className="display block text-xl font-bold tracking-[-0.01em] md:text-2xl">{b.name}</span>
                <span className="mt-1 block text-sm text-muted">{b.note}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
