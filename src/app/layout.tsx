import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ToastProvider } from "@/components/ToastProvider";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { getRequestTheme } from "@/lib/session";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Folio — Private Notes & Digital Diary",
  description:
    "A quiet, mobile-first space for private notes, multiple digital diaries, and effortless daily journaling.",
  applicationName: "Folio",
  openGraph: {
    title: "Folio — Private Notes & Digital Diary",
    description:
      "Fast notes, multiple digital diaries, and calm journaling — built for your phone first, with no email required.",
    type: "website",
    siteName: "Folio",
  },
  twitter: {
    card: "summary",
    title: "Folio — Private Notes & Digital Diary",
    description:
      "Fast notes, multiple digital diaries, and calm journaling — built for your phone first, with no email required.",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Folio",
  },
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F8F9FB" },
    { media: "(prefers-color-scheme: dark)", color: "#111318" },
  ],
};

// Runs before paint to apply light/dark class without flashing the wrong theme.
const themeScript = `
(function() {
  try {
    var m = document.cookie.match(/(?:^|; )folio_theme=([^;]+)/);
    var pref = m ? decodeURIComponent(m[1]) : 'system';
    var dark = pref === 'dark' || (pref === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark);
  } catch (e) {}
})();
`;

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const initialTheme = await getRequestTheme();

  return (
    <html
      lang="en"
      className={`${inter.variable} ${initialTheme === "dark" ? "dark" : ""}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh bg-[var(--bg)] text-[var(--text)] font-sans antialiased">
        <ThemeProvider initialTheme={initialTheme}>
          <ToastProvider>{children}</ToastProvider>
          <ServiceWorkerRegister />
        </ThemeProvider>
      </body>
    </html>
  );
}
