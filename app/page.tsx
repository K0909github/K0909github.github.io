import { ClickBurst, CursorGlow, NeuralBackground } from "@/components/effects/Ambient";
import { BootScreen } from "@/components/effects/BootScreen";
import { Footer } from "@/components/layout/Footer";
import { NavBar } from "@/components/layout/NavBar";
import { Providers } from "@/components/providers/Providers";
import { Achievements } from "@/components/sections/Achievements";
import { Hero } from "@/components/sections/Hero";
import { Materials, Projects, Qualifications, Skills, Timeline } from "@/components/sections/Sections";
import { Vision } from "@/components/sections/Vision";

export default function Home() {
  return (
    <Providers>
      <BootScreen />
      <NeuralBackground />
      <CursorGlow />
      <ClickBurst />
      <div className="page-content">
        <NavBar />
        <main>
          <Hero />
          <Vision />
          <div className="flex justify-center px-4 pb-16 sm:px-6 lg:px-8">
            <div className="hud-panel hud-grid w-full max-w-4xl rounded-2xl border border-gray-700/50 bg-gray-900/80 p-6 shadow-lg shadow-violet-500/20 backdrop-blur-sm md:p-10">
              <div className="main-sections">
                <Timeline />
                <Projects />
                <Qualifications />
                <Skills />
                <Achievements />
                <Materials />
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </Providers>
  );
}
