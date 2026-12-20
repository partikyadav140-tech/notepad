import React from "react";

/**
 * Lightweight GPU-accelerated ambient aurora mesh + subtle grid backdrop
 * that adapts automatically to both Dark (cosmic) and Light (pastel aurora) themes.
 */
export function AmbientBackdrop({
  variant = "indigo",
}: {
  variant?: "indigo" | "emerald";
}) {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 no-print"
    >
      {variant === "emerald" ? (
        <>
          <div className="absolute -top-36 -left-32 w-[460px] h-[460px] rounded-full bg-emerald-500/18 dark:bg-emerald-500/22 blur-[120px] animate-aurora" />
          <div className="absolute bottom-0 -right-32 w-[480px] h-[480px] rounded-full bg-cyan-500/16 dark:bg-cyan-500/20 blur-[125px] animate-aurora-alt" />
        </>
      ) : (
        <>
          <div className="absolute -top-40 -left-36 w-[500px] h-[500px] rounded-full bg-indigo-500/16 dark:bg-indigo-600/28 blur-[125px] animate-aurora" />
          <div className="absolute top-1/3 -right-40 w-[440px] h-[440px] rounded-full bg-fuchsia-500/14 dark:bg-fuchsia-600/22 blur-[130px] animate-aurora-alt" />
          <div className="absolute -bottom-36 left-1/3 w-[520px] h-[360px] rounded-full bg-cyan-400/14 dark:bg-cyan-500/18 blur-[125px] animate-aurora" />
        </>
      )}
      <div className="absolute inset-0 app-grid opacity-75" />
    </div>
  );
}
