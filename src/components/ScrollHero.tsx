"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { products as staticProducts, type Product } from "@/lib/products";
import { useMergedProducts } from "@/lib/useProducts";
import { useCurrency } from "@/lib/currency";
import { formatCurrency } from "@/lib/format";
import { useCart } from "@/lib/cart";

interface HeroFruit {
  id: string;
  name: string;
  rarity: string;
  tagline: string;
  image?: string;
  emoji?: string;
  gradient?: string;
  glow: string;
  badgeClass: string;
  ringClass: string;
  positionClass: string;
  hoverScale: number;
  fallbackHref: string;
  isCenter?: boolean;
}

const HERO_FRUITS: HeroFruit[] = [
  {
    id: "dragon",
    name: "Dragon",
    rarity: "Mythical",
    tagline:
      "Transformación oriental y occidental con fuego masivo y vuelo ilimitado.",
    image: "/hero-dragon.png",
    glow: "rgba(239, 68, 68, 0.28)",
    badgeClass: "rarity-mythical",
    ringClass: "from-accent/40 to-red-900/40",
    positionClass: "inset-0 flex items-center justify-center",
    hoverScale: 1.2,
    fallbackHref: "/productos/dragon",
    isCenter: true,
  },
  {
    id: "kitsune",
    name: "Kitsune",
    rarity: "Mythical",
    tagline:
      "Velocidad espectral y combos de fuego azul ideales para dominar PvP.",
    image: "/hero-kitsune.png",
    glow: "rgba(234, 179, 8, 0.24)",
    badgeClass: "rarity-legendary",
    ringClass: "bg-legendary/30 border-legendary/50",
    positionClass: "-top-2 -right-2 w-20 h-20",
    hoverScale: 1.45,
    fallbackHref: "/productos?categoria=Mythical+Fruits",
  },
  {
    id: "magnet",
    name: "Gravity",
    rarity: "Rare",
    tagline:
      "Manipulación gravitacional y ataques de impacto para combos de zona.",
    image: "/hero-magnet.png",
    glow: "rgba(168, 85, 247, 0.24)",
    badgeClass: "rarity-rare",
    ringClass: "bg-rare/30 border-rare/50",
    positionClass: "-bottom-2 -left-2 w-20 h-20",
    hoverScale: 1.45,
    fallbackHref: "/productos?categoria=Rare+Fruits",
  },
  {
    id: "rumble",
    name: "Rumble",
    rarity: "Legendary",
    tagline:
      "Descargas eléctricas, movilidad rápida y control de área en combate.",
    image: "/hero-rumble.png",
    glow: "rgba(34, 211, 238, 0.22)",
    badgeClass: "rarity-uncommon",
    ringClass: "bg-accent/30 border-accent/50",
    positionClass: "top-16 -left-10 w-16 h-16",
    hoverScale: 1.45,
    fallbackHref: "/productos?categoria=Legendary+Fruits",
  },
];

interface CardAnchor {
  centerY: number;
  leftCardRight: number;
  rightCardLeft: number;
}

export default function ScrollHero({ hasOffers = true }: { hasOffers?: boolean }) {
  const { products: mergedProducts } = useMergedProducts(staticProducts);
  const currency = useCurrency();
  const { addItem } = useCart();

  const stageRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [cardAnchor, setCardAnchor] = useState<CardAnchor | null>(null);
  const [addedId, setAddedId] = useState<string | null>(null);

  const items = useMemo(() => {
    const baseItems = HERO_FRUITS.map((item) => {
      const match: Product | undefined = mergedProducts.find(
        (p) =>
          p.slug.toLowerCase() === item.id ||
          p.name.toLowerCase().includes(item.id)
      );
      return {
        ...item,
        image: match?.imageData || match?.imageUrl || item.image,
        emoji: match?.emoji,
        gradient: match?.gradient,
        product: match,
        href: match ? `/productos/${match.slug}` : item.fallbackHref,
        tagline: match?.shortDescription || item.tagline,
        price: match ? match.prices[currency] : undefined,
        originalPrice: match?.originalPrices?.[currency],
      };
    });

    const usedSlugs = new Set(["dragon", "kitsune", "magnet", "gravity", "rumble"]);
    const candidates = mergedProducts.filter(
      (p) =>
        !usedSlugs.has(p.slug.toLowerCase()) &&
        p.category.includes("Fruits")
    );
    const extraProduct =
      candidates.find((p) => (p.imageData || p.imageUrl) && p.popular) ||
      candidates.find((p) => p.imageData || p.imageUrl) ||
      candidates.find((p) => p.slug.toLowerCase() === "leopard") ||
      candidates[0];

    if (extraProduct) {
      baseItems.push({
        id: extraProduct.slug,
        name: extraProduct.name,
        rarity: extraProduct.rarity,
        tagline: extraProduct.shortDescription,
        image: extraProduct.imageData || extraProduct.imageUrl,
        emoji: extraProduct.emoji,
        gradient: extraProduct.gradient,
        glow: "rgba(239, 68, 68, 0.24)",
        badgeClass: "rarity-mythical",
        ringClass: "bg-accent/30 border-accent/50",
        positionClass: "-bottom-4 right-4 w-14 h-14",
        hoverScale: 1.45,
        fallbackHref: `/productos/${extraProduct.slug}`,
        product: extraProduct,
        href: `/productos/${extraProduct.slug}`,
        price: extraProduct.prices[currency],
        originalPrice: extraProduct.originalPrices?.[currency],
      });
    }

    return baseItems;
  }, [mergedProducts, currency]);

  const currentId = pinnedId ?? activeId;
  const activeFruit = items.find((f) => f.id === currentId) || null;

  function computeAnchor(id: string, targetEl: HTMLElement, hoverScale: number) {
    if (!stageRef.current) return;
    const stageRect = stageRef.current.getBoundingClientRect();
    const itemRect = targetEl.getBoundingClientRect();
    const centerY = itemRect.top - stageRect.top + itemRect.height / 2;
    const isAlreadyActive = currentId === id;
    const effectiveScale = isAlreadyActive ? 1 : hoverScale;
    const halfExpandX = (itemRect.width * (effectiveScale - 1)) / 2;
    const gap = 16;

    const leftEdge = itemRect.left - stageRect.left - halfExpandX - gap;
    const rightEdge = itemRect.right - stageRect.left + halfExpandX + gap;

    const maxRightCardLeft = window.innerWidth - stageRect.left - 196;
    const clampedRightLeft = Math.min(rightEdge, maxRightCardLeft);
    const clampedCenterY = Math.max(48, Math.min(stageRect.height - 48, centerY));

    setCardAnchor({
      centerY: clampedCenterY,
      leftCardRight: stageRect.width - leftEdge,
      rightCardLeft: clampedRightLeft,
    });
  }

  function handleEnter(id: string, el: HTMLElement, hoverScale: number) {
    if (pinnedId && pinnedId !== id) return;
    setActiveId(id);
    computeAnchor(id, el, hoverScale);
  }

  function handleClick(
    e: React.MouseEvent<HTMLElement>,
    id: string,
    hoverScale: number
  ) {
    e.preventDefault();
    if (pinnedId === id) {
      setPinnedId(null);
      setActiveId(null);
      return;
    }
    setPinnedId(id);
    setActiveId(id);
    computeAnchor(id, e.currentTarget, hoverScale);
  }

  function handleQuickAdd(
    e: React.MouseEvent,
    fruit: (typeof items)[number]
  ) {
    e.preventDefault();
    e.stopPropagation();
    if (!fruit.product || !fruit.product.inStock || fruit.price === undefined) return;
    addItem({
      productId: fruit.product.id,
      productName: fruit.product.name,
      slug: fruit.product.slug,
      price: fruit.price,
      currency,
      mode: "permanente",
      image: fruit.product.gradient,
      category: fruit.product.category,
      notes: "",
      quantity: 1,
    });
    setAddedId(fruit.id);
    setTimeout(() => setAddedId(null), 1600);
  }

  return (
    <section className="relative overflow-x-clip border-b border-white/[0.06]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-12 sm:pt-12 sm:pb-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Value Proposition & CTAs (untouched) */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.06] backdrop-blur-md border border-white/[0.14] text-xs font-medium text-[#A1A1AA]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
              <span>NeroStore · Tienda oficial de Blox Fruits</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight leading-[1.06] text-[#F5F5F5]">
              Frutas míticas, gamepasses y servicios{" "}
              <span className="text-accent">al instante.</span>
            </h1>

            <p className="text-[#A1A1AA] text-sm sm:text-base lg:text-[17px] leading-relaxed max-w-xl mx-auto lg:mx-0">
              Equipa tu cuenta en{" "}
              <strong className="text-[#F5F5F5] font-semibold">NeroStore</strong> con
              frutas permanentes o físicas, gamepasses oficiales y farmeo profesional.
              Precios claros en tu moneda y atención directa en cada pedido.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 pt-1">
              <a href="#catalogo" className="btn-primary px-7 py-3.5 text-sm sm:text-[15px]">
                <span>Explorar catálogo</span>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </a>

              {hasOffers && (
                <a
                  href="#ofertas"
                  className="btn-secondary px-7 py-3.5 text-sm sm:text-[15px]"
                >
                  Descubrir ofertas
                </a>
              )}
            </div>

            <div className="pt-5 border-t border-white/[0.08] grid grid-cols-3 gap-3 sm:gap-6 max-w-lg mx-auto lg:mx-0">
              <div>
                <p className="text-base sm:text-lg font-bold text-[#F5F5F5]">100%</p>
                <p className="text-[11px] sm:text-xs text-[#A1A1AA] mt-0.5">
                  Entrega verificada
                </p>
              </div>
              <div>
                <p className="text-base sm:text-lg font-bold text-[#F5F5F5] tabular-nums">
                  PEN · MXN · COP
                </p>
                <p className="text-[11px] sm:text-xs text-[#A1A1AA] mt-0.5">
                  Moneda local
                </p>
              </div>
              <div>
                <p className="text-base sm:text-lg font-bold text-[#F5F5F5]">24/7</p>
                <p className="text-[11px] sm:text-xs text-[#A1A1AA] mt-0.5">
                  Soporte directo
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Exact Orbital Fruit Composition (Reference Image 2) */}
          <div
            className="lg:col-span-6 hidden lg:flex justify-center items-center lg:pr-16 xl:pr-20"
            onMouseLeave={() => {
              if (!pinnedId) setActiveId(null);
            }}
          >
            <div ref={stageRef} className="relative w-96 h-96">
              {/* Background Glow */}
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-full blur-3xl transition-colors duration-500 pointer-events-none"
                style={{
                  background: activeFruit
                    ? activeFruit.glow
                    : "rgba(239, 68, 68, 0.24)",
                }}
              />

              {/* Center: Dragon */}
              {items
                .filter((f) => f.isCenter)
                .map((dragon) => {
                  const isActive = currentId === dragon.id;
                  const dimmed = currentId !== null && !isActive;
                  return (
                    <div
                      key={dragon.id}
                      className="absolute inset-0 flex items-center justify-center pointer-events-none"
                    >
                      <button
                        type="button"
                        onMouseEnter={(e) =>
                          handleEnter(dragon.id, e.currentTarget, dragon.hoverScale)
                        }
                        onClick={(e) => handleClick(e, dragon.id, dragon.hoverScale)}
                        aria-label={`Ver información de ${dragon.name}`}
                        className={`pointer-events-auto relative w-72 h-72 transition-all duration-500 ease-out cursor-pointer focus-ring rounded-full ${
                          isActive
                            ? "scale-120 z-30"
                            : dimmed
                              ? "scale-95 opacity-30 blur-[4px]"
                              : "scale-100 hover:scale-105"
                        }`}
                      >
                        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-accent/40 to-red-900/40 blur-2xl" />
                        <img
                          src={dragon.image}
                          alt={dragon.name}
                          className="relative w-full h-full object-contain drop-shadow-[0_0_30px_rgba(239,68,68,0.5)]"
                        />
                      </button>
                    </div>
                  );
                })}

              {/* Orbiting Satellite Fruits */}
              {items
                .filter((f) => !f.isCenter)
                .map((fruit) => {
                  const isActive = currentId === fruit.id;
                  const dimmed = currentId !== null && !isActive;
                  return (
                    <button
                      key={fruit.id}
                      type="button"
                      onMouseEnter={(e) =>
                        handleEnter(fruit.id, e.currentTarget, fruit.hoverScale)
                      }
                      onClick={(e) => handleClick(e, fruit.id, fruit.hoverScale)}
                      aria-label={`Ver información de ${fruit.name}`}
                      className={`absolute ${fruit.positionClass} rounded-full border flex items-center justify-center backdrop-blur-sm overflow-hidden p-1.5 transition-all duration-500 ease-out cursor-pointer focus-ring ${fruit.ringClass} ${
                        isActive
                          ? "scale-150 z-30 ring-2 ring-white/40 shadow-[0_0_30px_rgba(239,68,68,0.45)]"
                          : dimmed
                            ? "opacity-30 blur-[4px] scale-95"
                            : "hover:scale-125 z-20"
                      }`}
                    >
                      {fruit.image ? (
                        <img
                          src={fruit.image}
                          alt={fruit.name}
                          className="w-full h-full object-contain rounded-full"
                        />
                      ) : (
                        <span
                          aria-hidden="true"
                          className="w-full h-full rounded-full flex items-center justify-center text-2xl select-none"
                          style={{ background: fruit.gradient }}
                        >
                          {fruit.emoji}
                        </span>
                      )}
                    </button>
                  );
                })}

              {/* LEFT FLANKING CARD: Info */}
              <div
                style={
                  cardAnchor
                    ? {
                        top: `${cardAnchor.centerY}px`,
                        right: `${cardAnchor.leftCardRight}px`,
                      }
                    : undefined
                }
                className={`pointer-events-none absolute -translate-y-1/2 z-40 w-52 transition-all duration-300 ease-out ${
                  activeFruit && cardAnchor
                    ? "opacity-100 translate-x-0 scale-100"
                    : "opacity-0 translate-x-4 scale-95"
                }`}
              >
                {activeFruit && (
                  <div className="surface-card p-4 pointer-events-auto">
                    <span
                      className={`inline-block text-[9px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded border ${activeFruit.badgeClass} mb-1.5`}
                    >
                      {activeFruit.rarity}
                    </span>
                    <h2 className="text-lg font-bold text-[#F5F5F5] leading-tight">
                      {activeFruit.name}
                    </h2>
                    <p className="text-xs text-[#A1A1AA] leading-relaxed mt-1 line-clamp-3">
                      {activeFruit.tagline}
                    </p>
                    <Link
                      href={activeFruit.href}
                      className="inline-block text-[11px] font-semibold text-accent hover:text-accent-light mt-2.5"
                    >
                      Ver ficha →
                    </Link>
                  </div>
                )}
              </div>

              {/* RIGHT FLANKING CARD: Price + Action */}
              <div
                style={
                  cardAnchor
                    ? {
                        top: `${cardAnchor.centerY}px`,
                        left: `${cardAnchor.rightCardLeft}px`,
                      }
                    : undefined
                }
                className={`pointer-events-none absolute -translate-y-1/2 z-40 w-44 transition-all duration-300 ease-out ${
                  activeFruit && cardAnchor
                    ? "opacity-100 translate-x-0 scale-100"
                    : "opacity-0 -translate-x-4 scale-95"
                }`}
              >
                {activeFruit && (
                  <div className="surface-card p-4 pointer-events-auto space-y-2.5">
                    <div>
                      <span className="block text-[9px] tracking-[0.16em] uppercase text-[#A1A1AA] mb-1">
                        Precio · {currency}
                      </span>
                      <div className="flex items-baseline gap-2">
                        <span className="text-xl font-bold text-[#F5F5F5] tabular-nums">
                          {activeFruit.price !== undefined
                            ? formatCurrency(activeFruit.price, currency)
                            : "Consultar"}
                        </span>
                        {activeFruit.originalPrice &&
                          activeFruit.price !== undefined &&
                          activeFruit.originalPrice > activeFruit.price && (
                            <span className="text-[11px] text-[#71717A] line-through tabular-nums">
                              {formatCurrency(activeFruit.originalPrice, currency)}
                            </span>
                          )}
                      </div>
                    </div>

                    {activeFruit.product && activeFruit.product.inStock ? (
                      <button
                        type="button"
                        onClick={(e) => handleQuickAdd(e, activeFruit)}
                        className={`w-full py-1.5 px-3 rounded-lg text-xs font-semibold transition-all ${
                          addedId === activeFruit.id
                            ? "bg-[#22C55E] text-[#080808]"
                            : "bg-accent hover:bg-accent-light text-white"
                        }`}
                      >
                        {addedId === activeFruit.id ? "✓ Agregado" : "+ Agregar"}
                      </button>
                    ) : (
                      <Link
                        href={activeFruit.href}
                        className="block w-full text-center py-1.5 px-3 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-all"
                      >
                        Ver →
                      </Link>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
