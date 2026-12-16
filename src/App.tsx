import { Footer } from "@/components/footer";
import { Faq, Process } from "@/components/info";
import { Nav } from "@/components/nav";
import { Quote } from "@/components/quote";
import { Reviews } from "@/components/reviews";
import { Services } from "@/components/services";
import { Stage } from "@/components/stage";
import { Work } from "@/components/work";

export default function App() {
  return (
    <>
      <a
        href="#tint"
        className="fixed top-3 left-3 z-[60] -translate-y-20 rounded-full bg-accent px-4 py-2 font-semibold text-[#04121d] focus:translate-y-0"
      >
        Skip to services
      </a>
      <Nav />
      <main>
        <Stage />
        <Services />
        <Work />
        <Reviews />
        <Process />
        <Faq />
        <Quote />
      </main>
      <Footer />
    </>
  );
}
