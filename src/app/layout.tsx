import NavigationLoader from "@/components/common/navigation-loader";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/contexts/theme-context";
import { routing } from "@/i18n/routing";
import messages from "@/messages/en.json";
import { DirectionProvider } from "@base-ui/react/direction-provider";
import type { Metadata } from "next";
import type { Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";
import { Archivo, Outfit, Roboto } from "next/font/google";
import { Suspense } from "react";
import { Toaster } from "sonner";
import "./globals.css";

const sans = Outfit({
  variable: "--font-app-outfit",
  subsets: ["latin"],
});

const archivo = Archivo({
  variable: "--font-app-archivo",
  subsets: ["latin"],
});

const roboto = Roboto({
  variable: "--font-app-roboto",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "Pensu Exacto", template: "%s | Pensu Exacto" },
  description: "A clear foundation for the Pensu Exacto product.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/images/logo.png",
    apple: [{ url: "/images/logo.png", sizes: "77x78", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Pensu Exacto",
  },
};

export const viewport: Viewport = {
  themeColor: "#036ef2",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const locale = routing.defaultLocale;
  return (
    <html
      lang={locale}
      className={`${sans.variable} ${archivo.variable} ${roboto.variable} h-full antialiased`}
    >
      <body className="font-outfit relative isolate min-h-full dark:bg-gray-900">
        <Suspense
          fallback={
            <div role="status" aria-label="Carregando" className="min-h-screen bg-gray-50" />
          }
        >
          <NextIntlClientProvider locale={locale} messages={messages}>
            <ThemeProvider>
              <DirectionProvider direction="ltr">
                <TooltipProvider>
                  {children}
                  <NavigationLoader />
                  <Toaster position="bottom-right" richColors closeButton />
                </TooltipProvider>
              </DirectionProvider>
            </ThemeProvider>
          </NextIntlClientProvider>
        </Suspense>
      </body>
    </html>
  );
}
