import { Plus_Jakarta_Sans, Hind_Siliguri } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import { AuthProvider } from "@/components/providers/AuthProvider";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import AssistantWidget from "@/components/assistant/AssistantWidget";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const hind = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind",
  display: "swap",
});

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: {
    default: "Bechedaw.com — Buy & Sell in Your Community",
    template: "%s · Bechedaw.com",
  },
  description:
    "Bechedaw.com is Bangladesh's community buy & sell marketplace. Discover pre-loved electronics, vehicles, fashion and more from verified sellers — or list your own item in minutes.",
  keywords: ["Bechedaw", "marketplace Bangladesh", "buy and sell", "online shopping", "pre-loved", "classifieds Dhaka"],
  applicationName: "Bechedaw.com",
  authors: [{ name: "Bechedaw" }],
  openGraph: {
    type: "website",
    siteName: "Bechedaw.com",
    title: "Bechedaw.com — Buy & Sell in Your Community",
    description: "Buy and sell pre-loved treasures with verified sellers, secure payments and a helpful AI shopping assistant.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bechedaw.com — Buy & Sell in Your Community",
    description: "Bangladesh's friendly community marketplace for pre-loved finds.",
  },
};

export const viewport = {
  themeColor: "#0f766e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="bechedaw" className={`${jakarta.variable} ${hind.variable}`}>
      <body className="min-h-screen font-sans">
        <AuthProvider>
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
          <AssistantWidget />
          <Toaster position="top-center" richColors closeButton expand={false} toastOptions={{ style: { fontFamily: "inherit" } }} />
        </AuthProvider>
      </body>
    </html>
  );
}
