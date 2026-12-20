import { MarketingNav } from "@/components/MarketingNav";
import { MarketingFooter } from "@/components/MarketingFooter";
import { Interactive3DCanvas } from "@/components/Interactive3DCanvas";
import { Showcase3DClient } from "@/components/Showcase3DClient";

export const metadata = {
  title: "3D Diaries — Folio",
  description: "Explore Folio's vibrant, color-coded 3D hardcover digital diaries.",
};

export default function ShowcasePage() {
  return (
    <div className="min-h-dvh bg-[#070914] text-white flex flex-col overflow-x-hidden relative">
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -left-24 w-[460px] h-[460px] rounded-full bg-amber-500/20 blur-[120px] animate-aurora" />
        <div className="absolute bottom-0 right-0 w-[480px] h-[480px] rounded-full bg-fuchsia-600/25 blur-[130px] animate-aurora-alt" />
        <div className="absolute inset-0 cosmic-grid opacity-60" />
      </div>
      <Interactive3DCanvas tint="rose" />
      <MarketingNav />
      <main className="relative flex-1">
        <Showcase3DClient />
      </main>
      <MarketingFooter />
    </div>
  );
}
