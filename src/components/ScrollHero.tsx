"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { products as staticProducts, resolveProductPricing, type Product } from "@/lib/products";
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
      const pricing = match ? resolveProductPricing(match, currency) : undefined;
      return {
        ...item,
        image: match?.imageData || match?.imageUrl || item.image,
        emoji: match?.emoji,
        gradient: match?.gradient,
        product: match,
        href: match ? `/productos/${match.slug}` : item.fallbackHref,
        tagline: match?.shortDescription || item.tagline,
        price: pricing?.defaultPrice,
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
        price: resolveProductPricing(extraProduct, currency).defaultPrice,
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

  function handleEnter(id: string, targetEl: HTMLElement, hoverScale: number) {
    if (pinnedId && pinnedId !== id) return;
    setActiveId(id);
    computeAnchor(id, targetEl, hoverScale);
  }

  function handleClick(
    e: React.MouseEvent<HTMLButtonElement>,
    id: string,
    hoverScale: number
  ) {
    e.stopPropagation();
    if (pinnedId === id) {
      setPinnedId(null);
      setActiveId(null);
    } else {
      setPinnedId(id);
      setActiveId(id);
      computeAnchor(id, e.currentTarget, hoverScale);
    }
  }

  function handleQuickAdd(fruit: (typeof items)[number]) {
    if (!fruit.product) return;
    const pricing = resolveProductPricing(fruit.product, currency);
    addItem({
      productId: fruit.product.id,
      productName: fruit.product.name,
      slug: fruit.product.slug,
      price: pricing.defaultPrice,
      currency,
      mode: pricing.defaultMode,
      image: fruit.product.gradient,
      category: fruit.product.category,
      notes: "",
    });
    setAddedId(fruit.id);
    setTimeout(() => setAddedId(null), 1500);
  }

  return (
    <section
      aria-label="Presentación NeroStore"
      className="relative overflow-hidden border-b border-white/[0.06]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(239,68,68,0.14),transparent_70%)]"
      />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-14 sm:pt-14 sm:pb-20 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Column: Copy, CTAs & Trust Strip */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#121214] border border-white/[0.1] text-xs font-medium text-[#A1A1AA]">
              <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
              <span>Tienda verificada de Blox Fruits</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-[-0.03em] leading-[1.06] text-[#F5F5F5]">
              Frutas míticas,{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F87171] to-[#EF4444]">
                Gamepasses
              </span>{" "}
              y farmeo al instante.
            </h1>

            <p className="text-base sm:text-lg text-[#A1A1AA] leading-relaxed max-w-xl mx-auto lg:mx-0">
              Compra en modalidad{" "}
              <strong className="text-[#F5F5F5] font-semibold">Permanente</strong> o{" "}
              <strong className="text-[#F5F5F5] font-semibold">Físico</strong> con
              precios en tu moneda local, seguimiento en vivo y entrega coordinada por
              WhatsApp.
            </p>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
              <a
                href="#catalogo"
                className="btn-primary px-7 py-3.5 text-sm sm:text-[15px]"
              >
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

          {/* Right Column: Orbital Fruit Composition */}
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
                      className={`inline-block text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded border mb-2 ${activeFruit.badgeClass}`}
                    >
                      {activeFruit.rarity}
                    </span>
                    <h3 className="text-sm font-bold text-[#F5F5F5] leading-tight">
                      {activeFruit.name}
                    </h3>
                    <p className="text-[11px] text-[#A1A1AA] mt-1 leading-relaxed line-clamp-3">
                      {activeFruit.tagline}
                    </p>
                    <Link
                      href={activeFruit.href}
                      className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-accent hover:text-accent-light transition-colors focus-ring rounded-sm"
                    >
                      Ver ficha <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                )}
              </div>

              {/* RIGHT FLANKING CARD: Price */}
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
                  <div className="surface-card p-4 pointer-events-auto">
                    <span className="block text-[9px] font-semibold uppercase tracking-widest text-[#A1A1AA] mb-1">
                      Precio · {currency}
                    </span>
                    <div className="flex items-baseline gap-1.5 flex-wrap">
                      <span className="text-xl font-black text-[#F5F5F5] tabular-nums">
                        {typeof activeFruit.price === "number"
                          ? formatCurrency(activeFruit.price, currency)
                          : "—"}
                      </span>
                      {typeof activeFruit.originalPrice === "number" &&
                        typeof activeFruit.price === "number" &&
                        activeFruit.originalPrice > activeFruit.price && (
                          <span className="text-[11px] text-[#71717A] line-through tabular-nums">
                            {formatCurrency(activeFruit.originalPrice, currency)}
                          </span>
                        )}
                    </div>
                    {activeFruit.product && (
                      <button
                        type="button"
                        onClick={() => handleQuickAdd(activeFruit)}
                        className={`mt-3 w-full py-2 px-2.5 rounded-lg text-[11px] font-semibold transition-all duration-200 focus-ring ${
                          addedId === activeFruit.id
                            ? "bg-[#22C55E] text-[#080808]"
                            : "bg-accent hover:bg-accent-hover text-white"
                        }`}
                      >
                        {addedId === activeFruit.id ? "✓ Agregado" : "+ Agregar"}
                      </button>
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
