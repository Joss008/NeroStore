"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { products as staticProducts, type Product } from "@/lib/products";
import { useMergedProducts } from "@/lib/useProducts";
import { useCurrency } from "@/lib/currency";
import { formatCurrency } from "@/lib/format";
import { useCart } from "@/lib/cart";
import LiquidGlassCard from "@/components/LiquidGlassCard";
import HeroKineticHeadline from "@/components/HeroKineticHeadline";

interface HeroFruit {
  id: string;
  name: string;
  rarity: string;
  description: string;
  image: string;
  fallbackHref: string;
  fallbackPricePEN: number;
  positionClass: string;
  badgeClass: string;
  ringClass: string;
  hoverScale: number;
  isCenter?: boolean;
}

const HERO_FRUITS: HeroFruit[] = [
  {
    id: "dragon",
    name: "Dragon",
    rarity: "Mythical",
    description:
      "Transformación de dragón oriental y occidental con ataques devastadores de fuego y vuelo ilimitado.",
    image: "/hero-dragon.png",
    fallbackHref: "/productos/dragon",
    fallbackPricePEN: 230,
    positionClass: "inset-0 flex items-center justify-center",
    badgeClass: "rarity-mythic",
    ringClass: "from-accent/40 to-red-900/40",
    hoverScale: 1.25,
    isCenter: true,
  },
  {
    id: "kitsune",
    name: "Kitsune",
    rarity: "Mythical",
    description:
      "Velocidad espectral, colas de fuego azul y combos letales para dominar PvP.",
    image: "/hero-kitsune.png",
    fallbackHref: "/productos?categoria=Mythical+Fruits",
    fallbackPricePEN: 260,
    positionClass: "-top-2 -right-2 w-20 h-20",
    badgeClass: "rarity-legendary",
    ringClass: "bg-legendary/30 border-legendary/50",
    hoverScale: 1.5,
  },
  {
    id: "magnet",
    name: "Gravity",
    rarity: "Rare",
    description:
      "Manipulación gravitacional y control de área con impacto masivo.",
    image: "/hero-magnet.png",
    fallbackHref: "/productos?categoria=Rare+Fruits",
    fallbackPricePEN: 78,
    positionClass: "-bottom-2 -left-2 w-20 h-20",
    badgeClass: "rarity-rare",
    ringClass: "bg-rare/30 border-rare/50",
    hoverScale: 1.5,
  },
  {
    id: "rumble",
    name: "Rumble",
    rarity: "Legendary",
    description:
      "Descargas eléctricas, 3x Flash Step y stuns en área ideales para combos.",
    image: "/hero-rumble.png",
    fallbackHref: "/productos?categoria=Legendary+Fruits",
    fallbackPricePEN: 150,
    positionClass: "top-16 -left-10 w-16 h-16",
    badgeClass: "rarity-uncommon",
    ringClass: "bg-uncommon/30 border-uncommon/50",
    hoverScale: 1.5,
  },
];

interface CardAnchor {
  centerY: number;
  leftCardRight: number;
  rightCardLeft: number;
}

export default function ScrollHero() {
  const { products: mergedProducts } = useMergedProducts(staticProducts);
  const currency = useCurrency();
  const { addItem } = useCart();

  const stageRef = useRef<HTMLDivElement>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [cardAnchor, setCardAnchor] = useState<CardAnchor | null>(null);
  const [addedId, setAddedId] = useState<string | null>(null);

  function activateFruit(
    id: string,
    targetEl: HTMLElement,
    hoverScale: number
  ) {
    setHoveredId(id);
    if (!stageRef.current) return;

    const stageRect = stageRef.current.getBoundingClientRect();
    const itemRect = targetEl.getBoundingClientRect();
    // Use unscaled width/height when already hovered by normalizing with current scale if needed,
    // or compute directly from the element's current visual box:
    const centerY = itemRect.top - stageRect.top + itemRect.height / 2;
    const isAlreadyActive = hoveredId === id;
    const effectiveScale = isAlreadyActive ? 1 : hoverScale;
    const halfExpandX = (itemRect.width * (effectiveScale - 1)) / 2;
    const gap = 16;

    const leftEdge = itemRect.left - stageRect.left - halfExpandX - gap;
    const rightEdge = itemRect.right - stageRect.left + halfExpandX + gap;

    // Clamp right card so it never overflows the right edge of the viewport
    const maxRightCardLeft = window.innerWidth - stageRect.left - 224;
    const clampedRightLeft = Math.min(rightEdge, maxRightCardLeft);

    // Clamp vertical center within stage bounds with comfortable padding
    const clampedCenterY = Math.max(40, Math.min(stageRect.height - 40, centerY));

    setCardAnchor({
      centerY: clampedCenterY,
      leftCardRight: stageRect.width - leftEdge,
      rightCardLeft: clampedRightLeft,
    });
  }

  const enrichedFruits = useMemo(() => {
    return HERO_FRUITS.map((fruit) => {
      const match: Product | undefined = mergedProducts.find(
        (p) =>
          p.slug.toLowerCase() === fruit.id ||
          p.name.toLowerCase().includes(fruit.id)
      );
      return {
        ...fruit,
        product: match,
        href: match ? `/productos/${match.slug}` : fruit.fallbackHref,
        description: match?.shortDescription || fruit.description,
        price: match ? match.prices[currency] : undefined,
        originalPrice: match?.originalPrices?.[currency],
      };
    });
  }, [mergedProducts, currency]);

  const activeFruit = enrichedFruits.find((f) => f.id === hoveredId) || null;

  function handleQuickAdd(
    e: React.MouseEvent,
    fruit: (typeof enrichedFruits)[number]
  ) {
    e.preventDefault();
    e.stopPropagation();
    if (!fruit.product || !fruit.product.inStock) return;

    addItem({
      productId: fruit.product.id,
      productName: fruit.product.name,
      slug: fruit.product.slug,
      price: fruit.product.prices[currency],
      currency,
      mode: "permanente",
      image: fruit.product.gradient,
      category: fruit.product.category,
      notes: "",
    });
    setAddedId(fruit.id);
    setTimeout(() => setAddedId(null), 1500);
  }

  return (
    <section className="relative w-full overflow-x-clip border-b border-white/5">
      {/* Translucent Atmospheric Gradients so AeroShards shows through */}
      <div className="absolute inset-0 bg-gradient-to-br from-accent/15 via-scene-950/55 to-transparent pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(239,68,68,0.2),transparent_50%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_70%,rgba(239,68,68,0.1),transparent_50%)] pointer-events-none" />

      {/* Subtle Spotlight Dimmer when hovering a fruit */}
      <div
        className={`hidden lg:block absolute inset-0 bg-black/45 backdrop-blur-[4px] z-20 pointer-events-none transition-opacity duration-300 ${
          activeFruit ? "opacity-100" : "opacity-0"
        }`}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-30 py-10 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-center">
          {/* Left Copy (blurs out when a fruit is hovered) */}
          <div
            className={`lg:col-span-6 space-y-4 text-center lg:text-left transition-all duration-300 ${
              activeFruit ? "lg:blur-[5px] lg:opacity-35 lg:scale-[0.99]" : ""
            }`}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/30 text-accent text-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
              <span>Catálogo Blox Fruits</span>
            </div>

            <HeroKineticHeadline />

            <p className="text-white/60 text-sm sm:text-base max-w-xl mx-auto lg:mx-0 leading-relaxed pt-2">
              Catálogo profesional de frutas Blox Fruits, gamepasses y servicios
              de farmeo. Atención personalizada y precios justos.
            </p>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-3">
              <a
                href="#catalogo"
                className="bg-accent hover:bg-accent-light text-white font-semibold text-sm sm:text-base px-6 py-3 rounded-full transition-all active:scale-[0.97] glow-red"
              >
                VER CATÁLOGO COMPLETO
              </a>
              <Link
                href="/productos?categoria=Servicios"
                className="group/btn relative overflow-hidden inline-flex items-center justify-center border border-white/25 bg-white/[0.03] backdrop-blur-md text-white font-semibold text-sm sm:text-base px-6 py-3 rounded-full active:scale-[0.96] transition-[transform,border-color] duration-150 ease-out"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 origin-right scale-x-0 bg-white transition-transform duration-200 ease-out group-hover/btn:origin-left group-hover/btn:scale-x-100"
                />
                <span className="relative z-10 transition-colors duration-200 group-hover/btn:text-neutral-950">
                  Ver servicios
                </span>
              </Link>
            </div>
          </div>

          {/* Right Visual Stage (PC Hover Fusion) */}
          <div
            className="lg:col-span-6 hidden lg:flex justify-center items-center lg:pr-24 xl:pr-28"
            onMouseLeave={() => setHoveredId(null)}
          >
            <div ref={stageRef} className="relative w-96 h-96">
              {/* Background Glow */}
              <div className="absolute inset-0 rounded-full bg-accent/30 blur-3xl animate-pulse pointer-events-none" />

              {/* Center: Dragon */}
              {enrichedFruits
                .filter((f) => f.isCenter)
                .map((dragon) => {
                  const isHovered = hoveredId === dragon.id;
                  const dimmed = hoveredId !== null && !isHovered;
                  return (
                    <div
                      key={dragon.id}
                      className="absolute inset-0 flex items-center justify-center pointer-events-none"
                    >
                      <Link
                        href={dragon.href}
                        onMouseEnter={(e) =>
                          activateFruit(dragon.id, e.currentTarget, dragon.hoverScale)
                        }
                        className={`pointer-events-auto relative w-72 h-72 transition-all duration-500 ease-out ${
                          isHovered
                            ? "scale-125 z-30"
                            : dimmed
                              ? "scale-95 opacity-30 blur-[4px]"
                              : "scale-100 hover:scale-110"
                        }`}
                      >
                        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-accent/40 to-red-900/40 blur-2xl" />
                        <img
                          src={dragon.image}
                          alt={dragon.name}
                          className="relative w-full h-full object-contain drop-shadow-[0_0_30px_rgba(239,68,68,0.5)]"
                        />
                      </Link>
                    </div>
                  );
                })}

              {/* Orbiting Satellite Fruits */}
              {enrichedFruits
                .filter((f) => !f.isCenter)
                .map((fruit) => {
                  const isHovered = hoveredId === fruit.id;
                  const dimmed = hoveredId !== null && !isHovered;
                  return (
                    <Link
                      key={fruit.id}
                      href={fruit.href}
                      onMouseEnter={(e) =>
                        activateFruit(fruit.id, e.currentTarget, fruit.hoverScale)
                      }
                      className={`absolute ${fruit.positionClass} rounded-full border flex items-center justify-center backdrop-blur-sm overflow-hidden p-1.5 transition-all duration-500 ease-out ${fruit.ringClass} ${
                        isHovered
                          ? "scale-150 z-30 ring-2 ring-white/40 shadow-[0_0_30px_rgba(239,68,68,0.45)]"
                          : dimmed
                            ? "opacity-30 blur-[4px] scale-95"
                            : "hover:scale-125 z-20"
                      }`}
                    >
                      <img
                        src={fruit.image}
                        alt={fruit.name}
                        className="w-full h-full object-contain"
                      />
                    </Link>
                  );
                })}

              {/* Decorative second Kitsune (bottom-right) */}
              <div
                onMouseEnter={(e) => activateFruit("kitsune", e.currentTarget, 1.5)}
                className={`absolute -bottom-4 right-4 w-14 h-14 rounded-full bg-accent/30 border border-accent/50 flex items-center justify-center backdrop-blur-sm overflow-hidden p-1 transition-all duration-500 cursor-pointer ${
                  hoveredId === "kitsune"
                    ? "scale-125 z-30"
                    : hoveredId !== null
                      ? "opacity-30 blur-[4px]"
                      : ""
                }`}
              >
                <img
                  src="/hero-kitsune.png"
                  alt="Kitsune fruit"
                  className="w-full h-full object-contain"
                />
              </div>

              {/* HOVER CARD LEFT: Información */}
              <div
                style={
                  cardAnchor
                    ? {
                        top: `${cardAnchor.centerY}px`,
                        right: `${cardAnchor.leftCardRight}px`,
                      }
                    : undefined
                }
                className={`pointer-events-none absolute -translate-y-1/2 z-40 w-60 transition-all duration-300 ease-out ${
                  activeFruit && cardAnchor
                    ? "opacity-100 translate-x-0 scale-100"
                    : "opacity-0 translate-x-4 scale-95"
                }`}
              >
                {activeFruit && (
                  <LiquidGlassCard className="rounded-2xl p-4 sm:p-5 pointer-events-auto">
                    <div className="relative z-10 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[9px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full border ${activeFruit.badgeClass}`}
                        >
                          {activeFruit.rarity}
                        </span>
                        <span className="text-[10px] uppercase tracking-widest text-white/45">
                          Info
                        </span>
                      </div>
                      <h3
                        className="text-white text-2xl font-bold leading-tight"
                        style={{ fontFamily: "var(--font-cormorant)" }}
                      >
                        {activeFruit.name}
                      </h3>
                      <p className="text-white/70 text-xs leading-relaxed line-clamp-3">
                        {activeFruit.description}
                      </p>
                      <Link
                        href={activeFruit.href}
                        className="inline-block text-[11px] font-semibold text-accent hover:text-accent-light pt-1"
                      >
                        Ver ficha →
                      </Link>
                    </div>
                  </LiquidGlassCard>
                )}
              </div>

              {/* HOVER CARD RIGHT: Precio */}
              <div
                style={
                  cardAnchor
                    ? {
                        top: `${cardAnchor.centerY}px`,
                        left: `${cardAnchor.rightCardLeft}px`,
                      }
                    : undefined
                }
                className={`pointer-events-none absolute -translate-y-1/2 z-40 w-52 transition-all duration-300 ease-out ${
                  activeFruit && cardAnchor
                    ? "opacity-100 translate-x-0 scale-100"
                    : "opacity-0 -translate-x-4 scale-95"
                }`}
              >
                {activeFruit && (
                  <LiquidGlassCard className="rounded-2xl p-4 sm:p-5 pointer-events-auto">
                    <div className="relative z-10 space-y-3">
                      <div>
                        <span className="block text-[9px] tracking-[0.2em] uppercase text-white/45 mb-1">
                          Precio · {currency}
                        </span>
                        <div className="flex items-baseline gap-2">
                          <span className="text-2xl font-bold text-accent tabular-nums">
                            {activeFruit.price !== undefined
                              ? formatCurrency(activeFruit.price, currency)
                              : "Consultar"}
                          </span>
                          {activeFruit.originalPrice &&
                            activeFruit.price !== undefined &&
                            activeFruit.originalPrice > activeFruit.price && (
                              <span className="text-xs text-white/35 line-through tabular-nums">
                                {formatCurrency(
                                  activeFruit.originalPrice,
                                  currency
                                )}
                              </span>
                            )}
                        </div>
                      </div>

                      {activeFruit.product && activeFruit.product.inStock ? (
                        <button
                          type="button"
                          onClick={(e) => handleQuickAdd(e, activeFruit)}
                          className={`w-full py-2 px-3 rounded-full text-xs font-semibold transition-all shadow-md ${
                            addedId === activeFruit.id
                              ? "bg-emerald-500 text-white"
                              : "bg-white text-neutral-900 hover:bg-white/90"
                          }`}
                        >
                          {addedId === activeFruit.id
                            ? "✓ Agregado"
                            : "Agregar →"}
                        </button>
                      ) : (
                        <Link
                          href={activeFruit.href}
                          className="block w-full text-center py-2 px-3 rounded-full bg-white text-neutral-900 hover:bg-white/90 text-xs font-semibold transition-all shadow-md"
                        >
                          Ver →
                        </Link>
                      )}
                    </div>
                  </LiquidGlassCard>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
