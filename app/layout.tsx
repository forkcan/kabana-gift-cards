import type { Metadata, Viewport } from "next";
import { Londrina_Solid, Figtree } from "next/font/google";
import "./globals.css";
import { isDemoStore } from "@/lib/store";

// Display face matches kabana.house (Londrina Solid, OFL).
const display = Londrina_Solid({ subsets: ["latin"], weight: ["300", "400", "900"], variable: "--font-display" });
// kabana.house sets body text in a licensed face (CDA Independence). Figtree stands in until
// that file is added under app/fonts and loaded with next/font/local.
const body = Figtree({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "Gift cards · Kabana House, Lahore",
  description:
    "Buy a Kabana House gift card online and send it on WhatsApp. Spend it on workshops, supper clubs, the café and the makers' shop in Gulberg, Lahore.",
  icons: { icon: "/icon.svg" },
  openGraph: {
    title: "Kabana House gift cards",
    description: "Send a Kabana House gift card on WhatsApp, from PKR 1,000.",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#F8F3E0" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <a href="#main" className="skip">
          Skip to content
        </a>
        {isDemoStore() && (
          <p className="preview-bar">
            <strong>Preview</strong> Payments are simulated and codes are test codes. No real cards are sold.
          </p>
        )}
        {children}
      </body>
    </html>
  );
}
