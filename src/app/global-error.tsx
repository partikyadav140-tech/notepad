"use client";

import React from "react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          fontFamily: "system-ui, -apple-system, sans-serif",
          background: "#F8F9FB",
          color: "#202124",
          minHeight: "100dvh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
          textAlign: "center",
        }}
      >
        <h1 style={{ fontSize: "20px", fontWeight: 600, marginBottom: "8px" }}>
          Something went wrong
        </h1>
        <p style={{ fontSize: "14px", color: "#777E87", marginBottom: "20px" }}>
          Your saved notes are safe. Please try again.
        </p>
        <button
          type="button"
          onClick={reset}
          style={{
            height: "38px",
            padding: "0 18px",
            borderRadius: "10px",
            border: "none",
            background: "#5B67E8",
            color: "#ffffff",
            fontSize: "14px",
            fontWeight: 500,
            cursor: "pointer",
          }}
        >
          Reload Folio
        </button>
      </body>
    </html>
  );
}
