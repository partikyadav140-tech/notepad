import Link from "next/link";
import { LogoMark } from "./Logo";

export function MarketingFooter() {
  return (
    <footer className="relative border-t border-white/10 bg-[#070912] text-slate-400 px-4 sm:px-6 py-10">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <LogoMark className="w-7 h-7" />
          <div>
            <div className="text-sm font-semibold text-white">Folio</div>
            <div className="text-xs text-slate-400">
              Private Notes &amp; Digital Diaries
            </div>
          </div>
        </div>

        <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px]">
          <Link href="/" className="hover:text-white transition">Home</Link>
          <Link href="/features" className="hover:text-white transition">Features</Link>
          <Link href="/showcase" className="hover:text-white transition">3D Diaries</Link>
          <Link href="/mobile" className="hover:text-white transition">Mobile</Link>
          <Link href="/security" className="hover:text-white transition">Security</Link>
          <Link href="/privacy" className="hover:text-white transition">Privacy</Link>
          <Link href="/login" className="hover:text-white transition">Sign in</Link>
        </nav>
      </div>
      <div className="max-w-6xl mx-auto mt-6 pt-5 border-t border-white/8 text-center md:text-left text-xs text-slate-500">
        © {new Date().getFullYear()} Folio · Username &amp; password only · No email, no ads.
      </div>
    </footer>
  );
}
