import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Bricolage_Grotesque } from "next/font/google";
import AuthProvider from "@/components/AuthProvider";
import BackgroundMusic from "@/components/BackgroundMusic";
import LocaleProvider from "@/components/LocaleProvider";
import Navbar from "@/components/Navbar";
import BottomNav from "@/components/BottomNav";
import ServiceWorkerRegistration from "@/components/ServiceWorkerRegistration";
import ChatAssistant from "@/components/ChatAssistant";
import TourProvider from "@/components/TourProvider";
import TourOverlay from "@/components/TourOverlay";
import TourLauncher from "@/components/TourLauncher";
import TourHint from "@/components/TourHint";
import IncomingCallWatcher from "@/components/IncomingCallWatcher";
import { LOCALE_META } from "@/i18n/config";
import { getServerLocale } from "@/i18n/server";
import { getCurrentUser } from "@/lib/session";
import "flag-icons/css/flag-icons.min.css";
import "./globals.css";

const bodoniModa = Bodoni_Moda({
  variable: "--font-bodoni",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "jowal (جوال)",
  description: "Your travel companion for Casablanca: scan a monument or a craft detail and hear its story, in your language.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "jowal",
  },
};

export const viewport: Viewport = {
  themeColor: "#f5efe0",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const user = await getCurrentUser();
  const locale = await getServerLocale();
  const dir = LOCALE_META[locale].rtl ? "rtl" : "ltr";

  return (
    <html
      lang={locale}
      dir={dir}
      className={`${bodoniModa.variable} ${bricolage.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0">
        <ServiceWorkerRegistration />
        <LocaleProvider initialLocale={locale}>
          <AuthProvider initialUser={user}>
            <TourProvider>
              <Navbar />
              {children}
              <ChatAssistant />
              <BackgroundMusic />
              <BottomNav />
              <TourOverlay />
              <TourHint />
              <TourLauncher />
              <IncomingCallWatcher />
            </TourProvider>
          </AuthProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
