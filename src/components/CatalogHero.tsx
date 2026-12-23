"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { products as staticProducts, type Product } from "@/lib/products";
import { useMergedProducts } from "@/lib/useProducts";
import { useCurrency } from "@/lib/currency";
import { formatCurrency } from "@/lib/format";
import { useCart } from "@/lib/cart";

interface HeroFruit {
  id: string;
  name: string;
  kicker: string;
  rarity: string;
  tagline: string;
  image?: string;
  emoji?: string;
  gradient?: string;
  accentHex: string;
  bgGradient: string;
  glow: string;
  fallbackHref: string;
}

const HERO_FRUITS: HeroFruit[] = [
  {
    id: "dragon",
    name: "Dragon",
    kicker: "FUEGO MÍTICO. VUELO ILIMITADO.",
    rarity: "Mythical",
    tagline:
      "Transformación oriental y occidental con fuego masivo y dominio total del mapa.",
    image: "/hero-dragon.png",
    accentHex: "#EF4444",
    bgGradient:
      "radial-gradient(ellipse 85% 75% at 50% 45%, rgba(220, 38, 38, 0.42) 0%, rgba(127, 29, 29, 0.28) 45%, rgba(8, 8, 10, 0.94) 100%)",
    glow: "rgba(239, 68, 68, 0.42)",
    fallbackHref: "/productos/dragon",
  },
  {
    id: "kitsune",
    name: "Kitsune",
    kicker: "VELOCIDAD ESPECTRAL. FUEGO AZUL.",
    rarity: "Mythical",
    tagline:
      "Movilidad extrema y combos letales ideales para dominar cualquier combate PvP.",
    image: "/hero-kitsune.png",
    accentHex: "#38BDF8",
    bgGradient:
      "radial-gradient(ellipse 85% 75% at 50% 45%, rgba(56, 189, 248, 0.36) 0%, rgba(30, 58, 138, 0.30) 45%, rgba(8, 8, 10, 0.94) 100%)",
    glow: "rgba(56, 189, 248, 0.40)",
    fallbackHref: "/productos/kitsune",
  },
  {
    id: "magnet",
    name: "Gravity",
    kicker: "IMPACTO BRUTAL. CONTROL DE ZONA.",
    rarity: "Rare",
    tagline:
      "Manipulación gravitacional y meteoros devastadores para combates de área.",
    image: "/hero-magnet.png",
    accentHex: "#A855F7",
    bgGradient:
      "radial-gradient(ellipse 85% 75% at 50% 45%, rgba(168, 85, 247, 0.38) 0%, rgba(88, 28, 135, 0.30) 45%, rgba(8, 8, 10, 0.94) 100%)",
    glow: "rgba(168, 85, 247, 0.40)",
    fallbackHref: "/productos?categoria=Rare+Fruits",
  },
  {
    id: "rumble",
    name: "Rumble",
    kicker: "DESCARGAS ELÉCTRICAS. ALTA MOVILIDAD.",
    rarity: "Legendary",
    tagline:
      "Desplazamientos instantáneos, aturdimientos y control eléctrico de campo.",
    image: "/hero-rumble.png",
    accentHex: "#22D3EE",
    bgGradient:
      "radial-gradient(ellipse 85% 75% at 50% 45%, rgba(34, 211, 238, 0.35) 0%, rgba(14, 116, 144, 0.28) 45%, rgba(8, 8, 10, 0.94) 100%)",
    glow: "rgba(34, 211, 238, 0.38)",
    fallbackHref: "/productos/rumble",
  },
];

const PARTICLES = [
  { top: "16%", left: "22%", size: 8, delay: "0s" },
  { top: "24%", left: "78%", size: 10, delay: "0.7s" },
  { top: "68%", left: "18%", size: 7, delay: "1.4s" },
  { top: "74%", left: "82%", size: 9, delay: "2.1s" },
  { top: "40%", left: "12%", size: 6, delay: "1.1s" },
  { top: "36%", left: "86%", size: 6, delay: "1.9s" },
];

export default function CatalogHero({ hasOffers = false }: { hasOffers?: boolean }) {
  const { products: mergedProducts } = useMergedProducts(staticProducts);
  const currency = useCurrency();
  const { addItem } = useCart();

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [mode, setMode] = useState<"permanente" | "fisico">("permanente");
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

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
        physicalPrice: match?.physicalPrices?.[currency],
        originalPrice: match?.originalPrices?.[currency],
      };
    });

    const usedSlugs = new Set(["dragon", "kitsune", "magnet", "gravity", "rumble"]);
    const candidates = mergedProducts.filter(
      (p) => !usedSlugs.has(p.slug.toLowerCase()) && p.category.includes("Fruits")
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
        kicker: "EDICIÓN DESTACADA. STOCK ACTIVO.",
        rarity: extraProduct.rarity,
        tagline: extraProduct.shortDescription,
        image: extraProduct.imageData || extraProduct.imageUrl,
        emoji: extraProduct.emoji,
        gradient: extraProduct.gradient,
        accentHex: "#F59E0B",
        bgGradient:
          "radial-gradient(ellipse 85% 75% at 50% 45%, rgba(245, 158, 11, 0.36) 0%, rgba(146, 64, 14, 0.28) 45%, rgba(8, 8, 10, 0.94) 100%)",
        glow: "rgba(245, 158, 11, 0.38)",
        fallbackHref: `/productos/${extraProduct.slug}`,
        product: extraProduct,
        href: `/productos/${extraProduct.slug}`,
        price: extraProduct.prices[currency],
        physicalPrice: extraProduct.physicalPrices?.[currency],
        originalPrice: extraProduct.originalPrices?.[currency],
      });
    }

    return baseItems;
  }, [mergedProducts, currency]);

  const safeIndex = selectedIndex < items.length ? selectedIndex : 0;
  const activeFruit = items[safeIndex] ?? items[0];

  function selectFruit(idx: number) {
    const normalized = ((idx % items.length) + items.length) % items.length;
    setSelectedIndex(normalized);
    setQuantity(1);
    setAddedFeedback(false);
    const next = items[normalized];
    if (!next?.physicalPrice) {
      setMode("permanente");
    }
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowRight") selectFruit(safeIndex + 1);
      if (e.key === "ArrowLeft") selectFruit(safeIndex - 1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const hasPhysical =
    typeof activeFruit.physicalPrice === "number" && activeFruit.physicalPrice > 0;
  const effectiveMode = mode === "fisico" && hasPhysical ? "fisico" : "permanente";
  const unitPrice =
    effectiveMode === "fisico" && hasPhysical
      ? activeFruit.physicalPrice!
      : activeFruit.price ?? 0;
  const totalPrice = unitPrice * quantity;

  const hasDiscount =
    effectiveMode === "permanente" &&
    typeof activeFruit.originalPrice === "number" &&
    activeFruit.originalPrice > unitPrice;

  function handleAddToCart() {
    if (!activeFruit.product || unitPrice <= 0) return;
    for (let i = 0; i < quantity; i++) {
      addItem({
        productId: activeFruit.product.id,
        productName: activeFruit.product.name,
        slug: activeFruit.product.slug,
        price: unitPrice,
        currency,
        mode: effectiveMode,
        image: activeFruit.product.gradient,
        category: activeFruit.product.category,
        notes: "",
      });
    }
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  }

  const dialRotation = safeIndex * 72;

  return (
    <section
      aria-label="Vitrina interactiva de catálogo NeroStore"
      className="relative min-h-[calc(100svh-4.5rem)] flex flex-col justify-center overflow-hidden border-b border-white/[0.08]"
    >
      {/* Fullscreen Dynamic Color Atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-700 ease-out"
        style={{ background: activeFruit.bgGradient }}
      />

      {/* Ambient Floating Particles */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {PARTICLES.map((p, i) => (
          <span
            key={i}
            className="absolute rounded-full blur-[1px] animate-hero-float transition-colors duration-700"
            style={{
              top: p.top,
              left: p.left,
              width: `${p.size}px`,
              height: `${p.size}px`,
              backgroundColor: activeFruit.accentHex,
              opacity: 0.45,
              animationDelay: p.delay,
            }}
          />
        ))}
      </div>

      {/* Giant Full-Width Watermark Typography */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden select-none"
      >
        <span
          key={`wm-${activeFruit.id}`}
          className="text-[22vw] sm:text-[18vw] lg:text-[15vw] font-black uppercase tracking-[-0.05em] text-white/[0.055] leading-none whitespace-nowrap animate-fade-in"
        >
          {activeFruit.name}
        </span>
      </div>

      <div className="relative z-10 w-full max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-12 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
          {/* LEFT COLUMN: Title, Kicker, Price & Actions */}
          <div className="lg:col-span-4 space-y-5 text-center lg:text-left order-2 lg:order-1">
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
              <span
                className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border text-[11px] font-bold uppercase tracking-[0.18em] backdrop-blur-md transition-colors duration-500"
                style={{
                  borderColor: `${activeFruit.accentHex}66`,
                  backgroundColor: `${activeFruit.accentHex}22`,
                  color: "#F5F5F5",
                }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full animate-pulse"
                  style={{ backgroundColor: activeFruit.accentHex }}
                />
                {activeFruit.rarity}
              </span>
              <span className="text-xs font-mono text-white/50">
                0{safeIndex + 1} / 0{items.length}
              </span>
            </div>

            <div key={`copy-${activeFruit.id}`} className="animate-fade-in space-y-2.5">
              <h1 className="text-4xl sm:text-5xl xl:text-6xl font-black tracking-[-0.03em] leading-[1.0] text-[#F5F5F5]">
                {activeFruit.name}
              </h1>
              <p
                className="text-xs sm:text-[13px] font-extrabold tracking-[0.18em] uppercase transition-colors duration-500"
                style={{ color: activeFruit.accentHex }}
              >
                {activeFruit.kicker}
              </p>
              <p className="text-sm sm:text-[15px] text-white/75 leading-relaxed max-w-md mx-auto lg:mx-0">
                {activeFruit.tagline}
              </p>
            </div>

            {/* Large Dynamic Price */}
            {unitPrice > 0 && (
              <div className="flex items-baseline justify-center lg:justify-start gap-3 pt-1">
                <span className="text-4xl sm:text-5xl font-black text-white tabular-nums tracking-tight">
                  {formatCurrency(unitPrice, currency)}
                </span>
                {hasDiscount && activeFruit.originalPrice && (
                  <span className="text-base text-white/45 line-through tabular-nums">
                    {formatCurrency(activeFruit.originalPrice, currency)}
                  </span>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
              <a
                href="#catalogo-grid"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold text-white shadow-lg transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] focus-ring"
                style={{
                  backgroundColor: activeFruit.accentHex,
                }}
              >
                <span>Ver todo el catálogo</span>
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <polyline points="19 12 12 19 5 12" />
                </svg>
              </a>

              {hasOffers && (
                <a href="#ofertas" className="btn-secondary px-5 py-3.5 text-sm">
                  Ofertas
                </a>
              )}
            </div>
          </div>

          {/* CENTER COLUMN: Big Floating Fruit + Rotating Dial + Arrows & Picker */}
          <div className="lg:col-span-4 flex flex-col items-center justify-center order-1 lg:order-2">
            <div className="relative w-72 h-72 sm:w-96 sm:h-96 lg:w-[410px] lg:h-[410px] flex items-center justify-center">
              {/* Rotating Concentric Dial SVG */}
              <svg
                viewBox="0 0 400 400"
                aria-hidden="true"
                className="absolute inset-0 w-full h-full transition-transform duration-700 ease-out pointer-events-none"
                style={{ transform: `rotate(${dialRotation}deg)` }}
              >
                <defs>
                  <path
                    id="catalog-dial-text-path"
                    d="M 200, 200 m -166, 0 a 166,166 0 1,1 332,0 a 166,166 0 1,1 -332,0"
                  />
                </defs>
                <circle
                  cx="200"
                  cy="200"
                  r="190"
                  fill="none"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="1"
                  strokeDasharray="3 8"
                />
                <circle
                  cx="200"
                  cy="200"
                  r="150"
                  fill="none"
                  stroke={activeFruit.accentHex}
                  strokeOpacity="0.6"
                  strokeWidth="2"
                  strokeDasharray="130 820"
                />
                <circle
                  cx="200"
                  cy="200"
                  r="116"
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="1"
                />
                <text
                  fill="rgba(255,255,255,0.42)"
                  fontSize="10"
                  fontWeight="700"
                  letterSpacing="3.8"
                >
                  <textPath href="#catalog-dial-text-path" startOffset="0%">
                    NEROSTORE · BLOX FRUITS · VERIFIED · COLLECTION ·
                  </textPath>
                </text>
              </svg>

              {/* Intense Halo Glow */}
              <div
                aria-hidden="true"
                className="absolute w-64 h-64 sm:w-72 sm:h-72 rounded-full blur-3xl transition-colors duration-700 pointer-events-none"
                style={{ backgroundColor: activeFruit.glow }}
              />

              {/* Protagonist Floating Fruit */}
              <div
                key={`stage-${activeFruit.id}`}
                className="relative z-10 w-56 h-56 sm:w-72 sm:h-72 lg:w-80 lg:h-80 flex items-center justify-center animate-scale-in"
              >
                <div className="w-full h-full flex items-center justify-center animate-hero-float">
                  {activeFruit.image ? (
                    <img
                      src={activeFruit.image}
                      alt={activeFruit.name}
                      className="w-full h-full object-contain drop-shadow-[0_28px_48px_rgba(0,0,0,0.75)] transition-transform duration-500 hover:scale-105"
                    />
                  ) : (
                    <div
                      className="w-44 h-44 sm:w-52 sm:h-52 rounded-3xl flex items-center justify-center border border-white/20 shadow-2xl"
                      style={{ background: activeFruit.gradient }}
                    >
                      <span className="text-8xl select-none">{activeFruit.emoji}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Controls: Prev + Circular Picker + Next */}
            <div className="mt-4 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => selectFruit(safeIndex - 1)}
                aria-label="Fruta anterior"
                className="w-10 h-10 rounded-full bg-black/45 hover:bg-black/70 backdrop-blur-xl border border-white/15 text-white/80 hover:text-white flex items-center justify-center transition-all hover:scale-105 active:scale-95 focus-ring"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>

              <div className="inline-flex items-center gap-2 p-1.5 rounded-full bg-black/45 backdrop-blur-2xl border border-white/[0.14] shadow-xl">
                {items.map((item, idx) => {
                  const isSelected = idx === safeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectFruit(idx)}
                      aria-label={`Seleccionar ${item.name}`}
                      title={item.name}
                      className={`relative w-11 h-11 rounded-full flex items-center justify-center overflow-hidden transition-all duration-300 focus-ring ${
                        isSelected
                          ? "scale-110 ring-2 ring-white shadow-lg"
                          : "opacity-55 hover:opacity-100 hover:scale-105 bg-white/[0.06]"
                      }`}
                      style={
                        isSelected
                          ? { backgroundColor: `${item.accentHex}38` }
                          : undefined
                      }
                    >
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-8 h-8 object-contain"
                        />
                      ) : (
                        <span className="text-lg select-none">{item.emoji}</span>
                      )}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => selectFruit(safeIndex + 1)}
                aria-label="Siguiente fruta"
                className="w-10 h-10 rounded-full bg-black/45 hover:bg-black/70 backdrop-blur-xl border border-white/15 text-white/80 hover:text-white flex items-center justify-center transition-all hover:scale-105 active:scale-95 focus-ring"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN: Liquid Glass Customizer ("Make it yours") */}
          <div className="lg:col-span-4 order-3">
            <div className="rounded-3xl bg-black/40 backdrop-blur-2xl border border-white/[0.14] shadow-[0_24px_60px_rgba(0,0,0,0.55)] p-6 sm:p-7 space-y-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-white/60">
                    Personaliza tu compra
                  </span>
                  <h2 className="text-lg sm:text-xl font-black text-white mt-0.5">
                    {activeFruit.name}
                  </h2>
                </div>
                <span
                  className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border"
                  style={{
                    borderColor: `${activeFruit.accentHex}66`,
                    backgroundColor: `${activeFruit.accentHex}22`,
                    color: "#F5F5F5",
                  }}
                >
                  Stock activo
                </span>
              </div>

              {/* Mode Selector */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-white/60">
                  Modalidad
                </span>
                <div
                  className={`grid gap-2.5 ${
                    hasPhysical ? "grid-cols-2" : "grid-cols-1"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setMode("permanente")}
                    className={`p-3.5 rounded-2xl border text-left transition-all duration-200 focus-ring ${
                      effectiveMode === "permanente"
                        ? "bg-white/[0.12] border-white/40 text-white shadow-sm"
                        : "bg-white/[0.03] border-white/[0.08] text-white/60 hover:text-white hover:bg-white/[0.06]"
                    }`}
                  >
                    <p className="text-xs font-bold">Permanente</p>
                    {typeof activeFruit.price === "number" && (
                      <p className="text-xs text-white/75 mt-0.5 tabular-nums font-semibold">
                        {formatCurrency(activeFruit.price, currency)}
                      </p>
                    )}
                  </button>

                  {hasPhysical && (
                    <button
                      type="button"
                      onClick={() => setMode("fisico")}
                      className={`p-3.5 rounded-2xl border text-left transition-all duration-200 focus-ring ${
                        effectiveMode === "fisico"
                          ? "bg-white/[0.12] border-white/40 text-white shadow-sm"
                          : "bg-white/[0.03] border-white/[0.08] text-white/60 hover:text-white hover:bg-white/[0.06]"
                      }`}
                    >
                      <p className="text-xs font-bold">Físico (Trade)</p>
                      <p className="text-xs text-white/75 mt-0.5 tabular-nums font-semibold">
                        {formatCurrency(activeFruit.physicalPrice!, currency)}
                      </p>
                    </button>
                  )}
                </div>
              </div>

              {/* Quantity & Total */}
              <div className="flex items-center justify-between gap-4 pt-3 border-t border-white/[0.1]">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-white/60 block mb-2">
                    Cantidad
                  </span>
                  <div className="inline-flex items-center rounded-xl bg-black/45 border border-white/[0.12] p-1">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Reducir cantidad"
                      className="w-8 h-8 rounded-lg text-white/70 hover:text-white hover:bg-white/[0.08] flex items-center justify-center transition-colors focus-ring"
                    >
                      −
                    </button>
                    <span className="w-9 text-center text-sm font-bold text-white tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                      aria-label="Aumentar cantidad"
                      className="w-8 h-8 rounded-lg text-white/70 hover:text-white hover:bg-white/[0.08] flex items-center justify-center transition-colors focus-ring"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-white/60 block">
                    Total ({currency})
                  </span>
                  <span className="text-2xl sm:text-3xl font-black text-white tabular-nums">
                    {unitPrice > 0 ? formatCurrency(totalPrice, currency) : "—"}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={!activeFruit.product}
                  className="w-full py-3.5 px-5 rounded-2xl text-sm font-extrabold text-white shadow-lg transition-all duration-200 hover:brightness-110 active:scale-[0.98] flex items-center justify-center gap-2 focus-ring disabled:opacity-50"
                  style={{
                    backgroundColor: addedFeedback
                      ? "#22C55E"
                      : activeFruit.accentHex,
                  }}
                >
                  {addedFeedback ? (
                    <>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <span>Agregado al carrito</span>
                    </>
                  ) : (
                    <>
                      <span>Agregar al carrito</span>
                      <span aria-hidden="true">→</span>
                    </>
                  )}
                </button>

                <Link
                  href={activeFruit.href}
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-white/75 hover:text-white bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.1] transition-colors flex items-center justify-center gap-1.5 focus-ring"
                >
                  <span>Ver ficha completa</span>
                  <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
