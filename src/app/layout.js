import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "react-hot-toast";
import Navbar from "@/components/Navbar";
import CaterProAssistant from "@/components/CaterProAssistant";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  metadataBase: new URL("https://caterpro-client-eight.vercel.app"),
  title: {
    default: "CaterPro | Professional Catering Management",
    template: "%s | CaterPro",
  },
  description:
    "Discover catering packages, manage event bookings, and organize your catering business with CaterPro.",
  applicationName: "CaterPro",
  keywords: [
    "CaterPro",
    "catering services",
    "event catering",
    "catering packages",
    "catering management",
    "event booking",
  ],
  openGraph: {
    type: "website",
    siteName: "CaterPro",
    title: "CaterPro | Professional Catering Management",
    description:
      "Discover catering packages and manage your event bookings with CaterPro.",
    url: "https://caterpro-client-eight.vercel.app",
  },
  twitter: {
    card: "summary",
    title: "CaterPro | Professional Catering Management",
    description:
      "Discover catering packages and manage your event bookings with CaterPro.",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body className="min-h-screen antialiased">
        <a href="#main-content" className="skip-to-content">
          Skip to main content
        </a>

        <Navbar />

        <div id="main-content" tabIndex={-1}>
          {children}
        </div>

        <CaterProAssistant />

        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              borderRadius: "12px",
              background: "#17251f",
              color: "#ffffff",
              fontSize: "14px",
            },
            success: {
              iconTheme: {
                primary: "#16a34a",
                secondary: "#ffffff",
              },
            },
          }}
        />
      </body>
    </html>
  );
}