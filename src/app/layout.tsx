import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { CartProvider } from "@/lib/cart";
import { AuthProvider } from "@/lib/auth";
import { CurrencyProvider } from "@/lib/currency";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import GhostFibers from "@/components/GhostFibers";
import CartDrawer from "@/components/CartDrawer";
import "./globals.css";

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NeroStore | Tienda Premium de Blox Fruits",
  description:
    "NeroStore es la tienda digital especializada en frutas de Blox Fruits, gamepasses y servicios de farmeo. Entrega verificada, precios en tu moneda y soporte directo.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="bg-canvas text-ink antialiased selection:bg-accent/25 selection:text-white relative">
        {/* Global GhostFibers WebGL2 Background */}
        <div className="fixed inset-0 z-0 pointer-events-none">
          <GhostFibers
            glowColor="#ef4444"
            secondaryColor="#991b1b"
            layers={3}
            scale={1.18}
            spread={1.15}
            twist={1.2}
            threads={76}
            glow={1}
            brightness={1.25}
            fiberStyle="dots"
            depthOfField={0.8}
            hoverEffect="focus"
            intro={true}
            mouseInteraction={true}
            pulseOnClick={true}
          />
        </div>
        <CurrencyProvider>
          <AuthProvider>
            <CartProvider>
              <Header />
              <main className="min-h-screen pt-24 relative z-10">{children}</main>
              <Footer />
              <CartDrawer />
            </CartProvider>
          </AuthProvider>
        </CurrencyProvider>
      </body>
    </html>
  );
}
