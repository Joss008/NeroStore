import Link from "next/link";
import { categories, products as allProducts } from "@/lib/products";
import ScrollHero from "@/components/ScrollHero";
import CatalogShowcase from "@/components/CatalogShowcase";
import LiquidGlassCard from "@/components/LiquidGlassCard";
import FeaturedProducts from "./FeaturedProducts";

export default function Home() {
  const offers = allProducts
    .filter(
      (p) =>
        p.originalPrices &&
        Object.values(p.originalPrices).some((v) => v && v > 0)
    )
    .slice(0, 8);

  return (
    <div className="relative overflow-x-clip">
      {/* 1. HERO CON FRUTAS INTERACTIVAS */}
      <ScrollHero />

      {/* 2. CATEGORÍAS EN LIQUID GLASS */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 border-b border-white/5 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(239,68,68,0.08),transparent_45%)] pointer-events-none" />
        <div className="max-w-6xl mx-auto relative z-10">
          <div className="flex items-end justify-between mb-6">
            <div>
              <span className="text-[10px] sm:text-xs font-semibold tracking-[0.22em] uppercase block mb-2 text-accent">
                Categorías
              </span>
              <h2
                className="text-2xl sm:text-3xl font-bold text-white"
                style={{ fontFamily: "var(--font-cormorant)" }}
              >
                Explora por tipo de artículo
              </h2>
            </div>
            <Link
              href="/productos"
              className="text-accent text-sm font-medium hover:text-accent-light transition-colors hidden sm:block"
            >
              Ver todas →
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/productos?categoria=${encodeURIComponent(cat.slug)}`}
                className="group block"
              >
                <LiquidGlassCard className="rounded-2xl p-4 sm:p-5 h-full">
                  <div className="relative z-10 flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform duration-300 flex-shrink-0">
                      {cat.emoji}
                    </div>
                    <div className="min-w-0">
                      <h3
                        className="text-white text-sm sm:text-base font-semibold mb-0.5 truncate"
                        style={{ fontFamily: "var(--font-cormorant)" }}
                      >
                        {cat.label}
                      </h3>
                      <p className="text-white/45 text-[11px] line-clamp-1">
                        {cat.description}
                      </p>
                    </div>
                  </div>
                </LiquidGlassCard>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. CATÁLOGO INTERACTIVO */}
      <CatalogShowcase />

      {/* 4. OFERTAS ACTIVAS */}
      {offers.length > 0 && (
        <section className="py-12 sm:py-16 px-4 sm:px-6 bg-scene-900/40 border-y border-white/5 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_50%,rgba(245,158,11,0.08),transparent_50%)] pointer-events-none" />
          <div className="max-w-6xl mx-auto relative z-10">
            <div className="flex items-end justify-between mb-6">
              <div>
                <span className="text-[10px] sm:text-xs font-semibold tracking-[0.22em] uppercase block mb-2 text-amber-400">
                  Ofertas Limitadas
                </span>
                <h2
                  className="text-2xl sm:text-3xl font-bold text-white"
                  style={{ fontFamily: "var(--font-cormorant)" }}
                >
                  Precios imperdibles hoy
                </h2>
              </div>
              <Link
                href="/productos"
                className="text-accent text-sm font-medium hover:text-accent-light transition-colors hidden sm:block"
              >
                Ver todas →
              </Link>
            </div>
            <FeaturedProducts type="offers" products={offers} />
          </div>
        </section>
      )}

      {/* 5. CONFIANZA Y SOPORTE */}
      <section className="py-14 sm:py-20 px-4 sm:px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(239,68,68,0.12),transparent_60%)] pointer-events-none" />
        <div className="max-w-6xl mx-auto relative z-10">
          <div className="text-center mb-10">
            <span className="text-[10px] sm:text-xs font-semibold tracking-[0.22em] uppercase block mb-2 text-accent">
              Compra con respaldo
            </span>
            <h2
              className="text-3xl sm:text-4xl font-bold text-white max-w-2xl mx-auto"
              style={{ fontFamily: "var(--font-cormorant)" }}
            >
              La forma más segura y rápida de equiparte en Blox Fruits
            </h2>
            <div className="section-hairline mx-auto mt-4" />
          </div>

          <div className="flex md:grid md:grid-cols-3 gap-4 sm:gap-5 max-w-4xl mx-auto overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-2 md:pb-0 -mx-4 px-4 md:mx-auto md:px-0 scrollbar-hide">
            <LiquidGlassCard className="snap-center shrink-0 w-[82%] sm:w-[65%] md:w-full rounded-3xl p-6 text-center">
              <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/15 flex items-center justify-center text-2xl mx-auto mb-4">
                🛡️
              </div>
              <h3
                className="text-white text-lg font-semibold mb-2"
                style={{ fontFamily: "var(--font-cormorant)" }}
              >
                100% Verificado
              </h3>
              <p className="text-white/60 text-xs leading-relaxed">
                Entregas seguras mediante trade o regalo directo en el juego con cuentas verificadas.
              </p>
            </LiquidGlassCard>

            <LiquidGlassCard className="snap-center shrink-0 w-[82%] sm:w-[65%] md:w-full rounded-3xl p-6 text-center">
              <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/15 flex items-center justify-center text-2xl mx-auto mb-4">
                ⚡
              </div>
              <h3
                className="text-white text-lg font-semibold mb-2"
                style={{ fontFamily: "var(--font-cormorant)" }}
              >
                Permanente o Físico
              </h3>
              <p className="text-white/60 text-xs leading-relaxed">
                Elige la modalidad que mejor se adapte a tu presupuesto y recíbela al instante.
              </p>
            </LiquidGlassCard>

            <LiquidGlassCard className="snap-center shrink-0 w-[82%] sm:w-[65%] md:w-full rounded-3xl p-6 text-center">
              <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/15 flex items-center justify-center text-2xl mx-auto mb-4">
                💬
              </div>
              <h3
                className="text-white text-lg font-semibold mb-2"
                style={{ fontFamily: "var(--font-cormorant)" }}
              >
                Soporte Directo
              </h3>
              <p className="text-white/60 text-xs leading-relaxed">
                Atención personalizada por WhatsApp y seguimiento claro de cada pedido en tu moneda.
              </p>
            </LiquidGlassCard>
          </div>
        </div>
      </section>
    </div>
  );
}
