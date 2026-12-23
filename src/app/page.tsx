import Link from "next/link";
import { categories, products as allProducts } from "@/lib/products";
import ScrollHero from "@/components/ScrollHero";
import CatalogShowcase from "@/components/CatalogShowcase";
import FeaturedProducts from "./FeaturedProducts";

const TRUST_PILLARS = [
  {
    title: "Entrega verificada",
    description:
      "Proceso transparente mediante trade o regalo directo en Blox Fruits con seguimiento por código de pedido.",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
  },
  {
    title: "Permanente o Físico",
    description:
      "Elige entre frutas permanentes para tu inventario o intercambio físico según tu presupuesto y estilo de juego.",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
      </svg>
    ),
  },
  {
    title: "Soporte directo",
    description:
      "Atención personalizada por WhatsApp y pagos en tu moneda local (PEN, MXN o COP) sin complicaciones.",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
];

export default function Home() {
  const offers = allProducts
    .filter(
      (p) =>
        p.originalPrices &&
        Object.values(p.originalPrices).some((v) => typeof v === "number" && v > 0)
    )
    .slice(0, 4);

  return (
    <div className="relative">
      {/* 1. HERO PRINCIPAL */}
      <ScrollHero hasOffers={offers.length > 0} />

      {/* 2. CATEGORÍAS */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 border-b border-white/[0.06]">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-end justify-between gap-4 mb-7">
            <div>
              <span className="section-eyebrow mb-2">Categorías</span>
              <h2 className="section-title">Explora por especialidad</h2>
            </div>
            <Link
              href="/productos"
              className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-[#A1A1AA] hover:text-[#F5F5F5] transition-colors focus-ring rounded-sm"
            >
              <span>Ver todas</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/productos?categoria=${encodeURIComponent(cat.slug)}`}
                className="group surface-card p-4 sm:p-5 flex items-center gap-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/[0.18] hover:bg-[#161619] focus-ring"
              >
                <div className="w-11 h-11 rounded-xl bg-[#1B1B1F] border border-white/[0.08] flex items-center justify-center text-xl shrink-0 transition-transform duration-200 group-hover:scale-105">
                  <span aria-hidden="true">{cat.emoji}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm sm:text-[15px] font-bold text-[#F5F5F5] group-hover:text-accent-light transition-colors truncate">
                    {cat.label}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-[#A1A1AA] line-clamp-1 mt-0.5">
                    {cat.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. CATÁLOGO INTERACTIVO */}
      <CatalogShowcase />

      {/* 4. OFERTAS ACTIVAS */}
      {offers.length > 0 && (
        <section
          id="ofertas"
          className="py-14 sm:py-20 px-4 sm:px-6 bg-black/25 backdrop-blur-sm border-y border-white/[0.08] scroll-mt-24"
        >
          <div className="max-w-6xl mx-auto">
            <div className="flex items-end justify-between gap-4 mb-8">
              <div>
                <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] uppercase text-[#EAB308] mb-2">
                  Ofertas activas
                </span>
                <h2 className="section-title">Descuentos destacados</h2>
              </div>
              <Link
                href="/productos"
                className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:text-accent-light transition-colors focus-ring rounded-sm"
              >
                <span>Ver catálogo</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
            <FeaturedProducts type="offers" products={offers} />
          </div>
        </section>
      )}

      {/* 5. CONFIANZA Y RESPALDO */}
      <section className="py-14 sm:py-20 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-2xl mb-10">
            <span className="section-eyebrow mb-2">Por qué NeroStore</span>
            <h2 className="section-title">
              Compra con seguridad, claridad y respaldo real
            </h2>
          </div>

          <div className="flex md:grid md:grid-cols-3 gap-4 sm:gap-5 overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-2 md:pb-0 -mx-4 px-4 md:mx-0 md:px-0 scrollbar-hide">
            {TRUST_PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                className="snap-center shrink-0 w-[84%] sm:w-[64%] md:w-full surface-card p-6 space-y-4"
              >
                <div className="w-11 h-11 rounded-xl bg-accent/10 border border-accent/25 text-accent flex items-center justify-center">
                  {pillar.icon}
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-[#F5F5F5] mb-1.5">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-[#A1A1AA] leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Cómo funciona la entrega */}
          <div className="mt-12 pt-12 border-t border-white/[0.08]">
            <div className="mb-8">
              <span className="section-eyebrow mb-2">Proceso de entrega</span>
              <h3 className="text-xl sm:text-2xl font-bold text-[#F5F5F5]">
                ¿Cómo recibes tu compra?
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
              <div className="relative overflow-hidden surface-card p-6 space-y-3 transition-transform duration-300 hover:-translate-y-1">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 right-4 text-4xl font-black font-mono text-white/[0.06] select-none"
                >
                  01
                </span>
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-accent/15 border border-accent/30 text-xs font-mono font-bold text-accent">
                  01
                </span>
                <h4 className="text-base font-bold text-[#F5F5F5]">
                  Elige producto y modalidad
                </h4>
                <p className="text-xs sm:text-sm text-[#A1A1AA] leading-relaxed">
                  Escoge entre <strong className="text-[#F5F5F5]">Permanente</strong> (regalo directo a tu cuenta) o{" "}
                  <strong className="text-[#F5F5F5]">Físico</strong> (intercambio en el juego).
                </p>
              </div>

              <div className="relative overflow-hidden surface-card p-6 space-y-3 transition-transform duration-300 hover:-translate-y-1">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 right-4 text-4xl font-black font-mono text-white/[0.06] select-none"
                >
                  02
                </span>
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-accent/15 border border-accent/30 text-xs font-mono font-bold text-accent">
                  02
                </span>
                <h4 className="text-base font-bold text-[#F5F5F5]">
                  Realiza el pago y sube captura
                </h4>
                <p className="text-xs sm:text-sm text-[#A1A1AA] leading-relaxed">
                  Paga en tu moneda local (PEN, MXN o COP) y adjunta tu comprobante para recibir tu código de seguimiento.
                </p>
              </div>

              <div className="relative overflow-hidden surface-card p-6 space-y-3 transition-transform duration-300 hover:-translate-y-1">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 right-4 text-4xl font-black font-mono text-white/[0.06] select-none"
                >
                  03
                </span>
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-accent/15 border border-accent/30 text-xs font-mono font-bold text-accent">
                  03
                </span>
                <h4 className="text-base font-bold text-[#F5F5F5]">
                  Entrega verificada en juego
                </h4>
                <p className="text-xs sm:text-sm text-[#A1A1AA] leading-relaxed">
                  Coordinamos contigo por WhatsApp (+51 940 085 819) para entregarte al instante de forma segura.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
