import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import StartupPopupModal from "@/components/StartupPopupModal";
import { PortalDataProvider } from "@/context/PortalDataContext";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700", "800"],
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "CSE & CSBS Department Portal — VNR VJIET",
  description:
    "Official Computer Science & Engineering (CSE & CSBS) Portal — HOD Spotlight, Faculty Directory, Smart Attendance Calculator, Timetables, Notes, Old Papers & Labs.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#0B1F3A",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jakarta.variable} ${mono.variable}`}>
      <body className="flex min-h-screen flex-col font-sans">
        <PortalDataProvider>
          <StartupPopupModal />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </PortalDataProvider>
      </body>
    </html>
  );
}
