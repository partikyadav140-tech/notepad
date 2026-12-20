import { MarketingNav } from "@/components/MarketingNav";
import { MarketingFooter } from "@/components/MarketingFooter";
import { Interactive3DCanvas } from "@/components/Interactive3DCanvas";
import { MobileShowcaseClient } from "@/components/MobileShowcaseClient";

export const metadata = {
  title: "Mobile & PWA — Folio",
  description: "Explore Folio's interactive 3D mobile experience and install it straight to your Home Screen.",
};

export default function MobilePage() {
  return (
    <div className="min-h-dvh bg-[#070914] text-white flex flex-col overflow-x-hidden relative">
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 right-0 w-[480px] h-[480px] rounded-full bg-rose-500/25 blur-[120px] animate-aurora" />
        <div className="absolute bottom-0 -left-32 w-[460px] h-[460px] rounded-full bg-indigo-600/28 blur-[120px] animate-aurora-alt" />
        <div className="absolute inset-0 cosmic-grid opacity-60" />
      </div>
      <Interactive3DCanvas tint="rose" />
      <MarketingNav />
      <main className="relative flex-1">
        <MobileShowcaseClient />
      </main>
      <MarketingFooter />
    </div>
  );
}
