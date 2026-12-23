import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { EditorialMarquee } from "@/components/EditorialMarquee";
import { AppsShowcase } from "@/components/AppsShowcase";
import { CraftSection } from "@/components/CraftSection";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <div className="relative min-h-screen flex flex-col bg-page text-ink transition-colors duration-500">
      <Navbar />
      <main id="main-content" className="flex-1">
        <HeroSection />
        <EditorialMarquee />
        <AppsShowcase />
        <CraftSection />
      </main>
      <Footer />
    </div>
  );
}
