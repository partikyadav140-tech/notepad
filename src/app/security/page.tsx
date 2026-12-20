import { MarketingNav } from "@/components/MarketingNav";
import { MarketingFooter } from "@/components/MarketingFooter";
import { Interactive3DCanvas } from "@/components/Interactive3DCanvas";
import { SecurityShowcaseClient } from "@/components/SecurityShowcaseClient";

export const metadata = {
  title: "Security & Privacy — Folio",
  description: "Inspect Folio's five security layers and honest administrator access policy.",
};

export default function SecurityPage() {
  return (
    <div className="min-h-dvh bg-[#070914] text-white flex flex-col overflow-x-hidden relative">
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -left-24 w-[460px] h-[460px] rounded-full bg-emerald-500/22 blur-[120px] animate-aurora" />
        <div className="absolute bottom-0 right-0 w-[460px] h-[460px] rounded-full bg-cyan-500/22 blur-[120px] animate-aurora-alt" />
        <div className="absolute inset-0 cosmic-grid opacity-60" />
      </div>
      <Interactive3DCanvas tint="emerald" />
      <MarketingNav />
      <main className="relative flex-1">
        <SecurityShowcaseClient />
      </main>
      <MarketingFooter />
    </div>
  );
}
