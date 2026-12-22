import { Cinema } from "@/components/cinema";
import { CoatingChapter, PpfChapter, ReelChapter, TintChapter, WrapChapter } from "@/components/chapters";
import { Footer } from "@/components/footer";
import { Hero } from "@/components/hero";
import { Faq, Process } from "@/components/info";
import { Nav } from "@/components/nav";
import { Quote } from "@/components/quote";
import { Reviews } from "@/components/reviews";
import { CoatingBand, PpfBand, TintBand, WrapBand } from "@/components/services";
import { PpfStudio, TintStudio, WrapStudio } from "@/components/studio";
import { FilmWall } from "@/components/work";

export default function App() {
  return (
    <>
      <a
        href="#tint"
        className="fixed top-3 left-3 z-[60] -translate-y-20 rounded-full bg-accent px-4 py-2 font-semibold text-[#04121d] focus:translate-y-0"
      >
        Skip to services
      </a>
      <Cinema />
      <Nav />
      <main className="relative z-[1]">
        <Hero />
        <TintChapter />
        <TintStudio />
        <TintBand />
        <PpfChapter />
        <PpfStudio />
        <PpfBand />
        <WrapChapter />
        <WrapStudio />
        <WrapBand />
        <CoatingChapter />
        <CoatingBand />
        <ReelChapter />
        <FilmWall />
        <Reviews />
        <Process />
        <Faq />
        <Quote />
      </main>
      <Footer />
    </>
  );
}
