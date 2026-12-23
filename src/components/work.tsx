import { LoopVideo } from "@/components/loop-video";
import { Words } from "@/components/words";
import { work } from "@/content";

/** The film wall. The job clips themselves play in the 3D reel (see ReelChapter). */
export function FilmWall() {
  const { wall } = work;
  return (
    <>
      <section className="wall sheet" aria-labelledby="wall-title">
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
            <Words text={wall.title} />
          </h2>
          <p className="mt-3 text-[17px] text-muted" data-fly="">
            {wall.body}
          </p>
          <ul className="wall-brands mt-8">
            {wall.brands.map((b) => (
              <li key={b.name} data-fly="">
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
