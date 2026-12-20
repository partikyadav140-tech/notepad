import { MarketingNav } from "@/components/MarketingNav";
import { MarketingFooter } from "@/components/MarketingFooter";
import { Interactive3DCanvas } from "@/components/Interactive3DCanvas";
import { FeaturesClient } from "@/components/FeaturesClient";

export const metadata = {
  title: "Features — Folio",
  description: "Explore Folio's 3D interactive features, TipTap slash commands, autosave, version history, and exports.",
};

export default function FeaturesPage() {
  return (
    <div className="min-h-dvh bg-[#070914] text-white flex flex-col overflow-x-hidden relative">
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 right-0 w-[460px] h-[460px] rounded-full bg-violet-600/30 blur-[120px] animate-aurora" />
        <div className="absolute bottom-0 -left-32 w-[460px] h-[460px] rounded-full bg-cyan-500/22 blur-[120px] animate-aurora-alt" />
        <div className="absolute inset-0 cosmic-grid opacity-60" />
      </div>
      <Interactive3DCanvas tint="cyan" />
      <MarketingNav />
      <main className="relative flex-1">
        <FeaturesClient />
      </main>
      <MarketingFooter />
    </div>
  );
}
