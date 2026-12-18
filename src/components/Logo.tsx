import React from "react";

export function LogoMark({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="28" height="28" rx="8" fill="var(--accent)" />
      <path
        d="M9 8.5C9 7.94772 9.44772 7.5 10 7.5H17.5C18.6046 7.5 19.5 8.39543 19.5 9.5V19.5C19.5 20.0523 19.0523 20.5 18.5 20.5H10C9.44772 20.5 9 20.0523 9 19.5V8.5Z"
        stroke="white"
        strokeWidth="1.65"
      />
      <path d="M12 11.5H16.5" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M12 15H15" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <LogoMark className="w-7 h-7 shrink-0" />
      {!compact && (
        <span className="text-[16px] font-semibold tracking-[-0.02em] text-[var(--text)]">
          Folio
        </span>
      )}
    </span>
  );
}
