import { profile } from "@/data/profile";
import { metadataOrigin, shareCopy } from "@/lib/site";
import type { Metadata } from "next";
import localFont from "next/font/local";
import { ThemeProvider } from "next-themes";
import { Header } from "@/components/header";
import {
  NavigationProvider,
  NavigationContent,
} from "@/components/navigation-loading";
import { RevealObserver } from "@/components/reveal-observer";
import { Footer } from "@/components/footer";
import { EdgeRaindrops } from "@/components/edge-raindrops";
import { SelectionUnderline } from "@/components/selection-underline";
import "./globals.css";

const inter = localFont({
  src: [
    {
      path: "../../public/fonts/inter-variable.woff2",
      weight: "100 900",
      style: "normal",
    },
  ],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: metadataOrigin(),
  title: `${profile.name} — ${profile.role}`,
  description: profile.intro,
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: `${profile.name} — Portfolio`,
    title: shareCopy.title,
    description: shareCopy.description,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: `${profile.name}, full-stack developer — SaaS, real-time applications and thoughtful interfaces`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: shareCopy.title,
    description: shareCopy.description,
    images: [
      {
        url: "/opengraph-image",
        alt: `${profile.name} — Full-stack Developer`,
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-motion="limited"
      className="[scrollbar-gutter:stable]"
      suppressHydrationWarning
    >
      <body
        className={`${inter.className} bg-neutral-100 text-black antialiased dark:bg-neutral-950 dark:text-neutral-200 dark:[--shadow-aceternity:0px_2px_3px_-1px_#ffffff1a,0px_1px_0px_0px_#ffffff05,0px_0px_0px_1px_#ffffff14] dark:[--shadow-section:inset_0px_1px_4px_0px_var(--color-neutral-950),inset_0px_-1px_4px_0px_var(--color-neutral-950)]`}
      >
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <NavigationProvider>
            <RevealObserver />
            <SelectionUnderline />
            <EdgeRaindrops />
            <a
              href="#main-content"
              className="sr-only fixed top-2 left-2 z-[100] rounded-md bg-white px-4 py-2 text-sm text-neutral-900 shadow-sm focus:not-sr-only dark:bg-neutral-800 dark:text-white"
            >
              Skip to content
            </a>
            <Header />
            <div className="relative mx-auto min-h-[calc(100vh+2.5rem)] w-full max-w-4xl bg-white px-4 pt-20 md:min-h-screen md:px-8 md:pb-10 dark:bg-neutral-900">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-4 border-x border-black/5 bg-[repeating-linear-gradient(315deg,#0a0a0a0d_0,#0a0a0a0d_1px,transparent_0,transparent_50%)] bg-size-[10px_10px] bg-fixed md:w-8 dark:border-white/5 dark:bg-[repeating-linear-gradient(315deg,#f5f5f50d_0,#f5f5f50d_1px,transparent_0,transparent_50%)]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-4 border-x border-black/5 bg-[repeating-linear-gradient(315deg,#0a0a0a0d_0,#0a0a0a0d_1px,transparent_0,transparent_50%)] bg-size-[10px_10px] bg-fixed md:w-8 dark:border-white/5 dark:bg-[repeating-linear-gradient(315deg,#f5f5f50d_0,#f5f5f50d_1px,transparent_0,transparent_50%)]"
              />
              <main
                id="main-content"
                tabIndex={-1}
                className="scroll-mt-20 outline-none"
              >
                <NavigationContent>{children}</NavigationContent>
              </main>
            </div>
            <Footer />
          </NavigationProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
