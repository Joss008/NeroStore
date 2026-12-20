"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { products as staticProducts, type Product } from "@/lib/products";
import { useMergedProducts } from "@/lib/useProducts";
import { useCurrency } from "@/lib/currency";
import { formatCurrency } from "@/lib/format";
import { useCart, type ProductMode } from "@/lib/cart";

interface FeaturedArtifact {
  id: string;
  name: string;
  rarity: string;
  tagline: string;
  image: string;
  glow: string;
  badgeClass: string;
  fallbackHref: string;
}

const FEATURED_ARTIFACTS: FeaturedArtifact[] = [
  {
    id: "dragon",
    name: "Dragon",
    rarity: "Mythical",
    tagline: "Transformación oriental y occidental con fuego masivo y vuelo ilimitado.",
    image: "/hero-dragon.png",
    glow: "rgba(239, 68, 68, 0.28)",
    badgeClass: "rarity-mythical",
    fallbackHref: "/productos/dragon",
  },
  {
    id: "kitsune",
    name: "Kitsune",
    rarity: "Mythical",
    tagline: "Velocidad espectral y combos de fuego azul ideales para dominar PvP.",
    image: "/hero-kitsune.png",
    glow: "rgba(234, 179, 8, 0.24)",
    badgeClass: "rarity-legendary",
    fallbackHref: "/productos?categoria=Mythical+Fruits",
  },
  {
    id: "rumble",
    name: "Rumble",
    rarity: "Legendary",
    tagline: "Descargas eléctricas, movilidad rápida y control de área en combate.",
    image: "/hero-rumble.png",
    glow: "rgba(34, 211, 238, 0.22)",
    badgeClass: "rarity-uncommon",
    fallbackHref: "/productos?categoria=Legendary+Fruits",
  },
  {
    id: "magnet",
    name: "Gravity",
    rarity: "Rare",
    tagline: "Manipulación gravitacional y ataques de impacto para combos de zona.",
    image: "/hero-magnet.png",
    glow: "rgba(168, 85, 247, 0.22)",
    badgeClass: "rarity-rare",
    fallbackHref: "/productos?categoria=Rare+Fruits",
  },
];

const SATELLITE_SLOTS = [
  "top-4 left-4 sm:top-6 sm:left-6",
  "top-4 right-4 sm:top-6 sm:right-6",
  "bottom-4 left-6 sm:bottom-6 sm:left-10",
];

export default function ScrollHero({ hasOffers = true }: { hasOffers?: boolean }) {
  const { products: mergedProducts } = useMergedProducts(staticProducts);
  const currency = useCurrency();
  const { addItem } = useCart();

  const stageRef = useRef<HTMLDivElement>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [mode, setMode] = useState<ProductMode>("permanente");
  const [quantity, setQuantity] = useState(1);
  const [addedId, setAddedId] = useState<string | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const items = useMemo(() => {
    return FEATURED_ARTIFACTS.map((item) => {
      const match: Product | undefined = mergedProducts.find(
        (p) =>
          p.slug.toLowerCase() === item.id ||
          p.name.toLowerCase().includes(item.id)
      );
      return {
        ...item,
        product: match,
        href: match ? `/productos/${match.slug}` : item.fallbackHref,
        tagline: match?.shortDescription || item.tagline,
        price: match ? match.prices[currency] : undefined,
        physicalPrice: match?.physicalPrices?.[currency],
        originalPrice: match?.originalPrices?.[currency],
      };
    });
  }, [mergedProducts, currency]);

  const selectItem = useCallback((idx: number) => {
    setSelectedIndex(idx);
    setMode("permanente");
    setQuantity(1);
  }, []);

  const goPrev = useCallback(() => {
    selectItem(selectedIndex === 0 ? items.length - 1 : selectedIndex - 1);
  }, [selectedIndex, items.length, selectItem]);

  const goNext = useCallback(() => {
    selectItem((selectedIndex + 1) % items.length);
  }, [selectedIndex, items.length, selectItem]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goPrev, goNext]);

  function handleStagePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-ny * 14).toFixed(2)),
      ry: Number((nx * 16).toFixed(2)),
    });
    stageRef.current.style.setProperty("--gx", `${((nx + 0.5) * 100).toFixed(1)}%`);
    stageRef.current.style.setProperty("--gy", `${((ny + 0.5) * 100).toFixed(1)}%`);
  }

  function handleStagePointerLeave() {
    setTilt({ rx: 0, ry: 0 });
  }

  const active = items[selectedIndex];
  const hasPhysical =
    typeof active.physicalPrice === "number" && active.physicalPrice > 0;
  const activeMode: ProductMode = hasPhysical ? mode : "permanente";
  const unitPrice =
    activeMode === "fisico" && active.physicalPrice
      ? active.physicalPrice
      : active.price;
  const hasDiscount =
    activeMode === "permanente" &&
    typeof active.originalPrice === "number" &&
    typeof unitPrice === "number" &&
    active.originalPrice > unitPrice;

  function handleQuickAdd() {
    if (!active.product || !active.product.inStock || unitPrice === undefined) return;
    addItem({
      productId: active.product.id,
      productName: active.product.name,
      slug: active.product.slug,
      price: unitPrice,
      currency,
      mode: activeMode,
      image: active.product.gradient,
      category: active.product.category,
      notes: "",
      quantity,
    });
    setAddedId(active.id);
    setTimeout(() => setAddedId(null), 1600);
  }

  const satellites = items
    .map((item, idx) => ({ item, idx }))
    .filter(({ idx }) => idx !== selectedIndex);

  return (
    <section className="relative overflow-hidden border-b border-white/[0.06]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-12 sm:pt-12 sm:pb-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Value Proposition & CTAs */}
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

          {/* Right Column: Interactive Showcase Card */}
          <div className="lg:col-span-6">
            <div
              ref={stageRef}
              onPointerMove={handleStagePointerMove}
              onPointerLeave={handleStagePointerLeave}
              className="relative"
            >
              {/* Dynamic ambient glow (no card container) */}
              <div
                aria-hidden="true"
                className="absolute -inset-10 transition-all duration-500 pointer-events-none blur-2xl"
                style={{
                  background: `radial-gradient(circle at 50% 32%, ${active.glow}, transparent 58%)`,
                }}
              />

              {/* Top bar */}
              <div className="relative z-10 flex items-center justify-between gap-2 mb-2">
                <span
                  className={`text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-md border ${active.badgeClass}`}
                >
                  {active.rarity}
                </span>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-medium text-[#A1A1AA] tabular-nums">
                    {String(selectedIndex + 1).padStart(2, "0")} /{" "}
                    {String(items.length).padStart(2, "0")}
                  </span>
                </div>
              </div>

              {/* Interactive 3D Stage with Orbiting Satellites & Arrows */}
              <div className="relative z-10 h-64 sm:h-80 flex items-center justify-center my-1 [perspective:900px]">
                {/* Previous Arrow */}
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Producto anterior"
                  className="absolute left-0 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/[0.08] hover:bg-white/[0.16] backdrop-blur-md border border-white/[0.18] text-[#F5F5F5] flex items-center justify-center transition-all active:scale-95 focus-ring"
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polyline points="15 18 9 12 15 6" />
                  </svg>
                </button>

                {/* Next Arrow */}
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Siguiente producto"
                  className="absolute right-0 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/[0.08] hover:bg-white/[0.16] backdrop-blur-md border border-white/[0.18] text-[#F5F5F5] flex items-center justify-center transition-all active:scale-95 focus-ring"
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>

                {/* Floating Orbiting Satellites (hover or click to swap) */}
                {satellites.map(({ item, idx }, slotIdx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectItem(idx)}
                    onMouseEnter={() => selectItem(idx)}
                    aria-label={`Destacar ${item.name}`}
                    className={`hidden sm:flex absolute ${SATELLITE_SLOTS[slotIdx]} z-10 w-11 h-11 rounded-full bg-white/[0.06] hover:bg-white/[0.14] backdrop-blur-md border border-white/[0.16] p-1.5 items-center justify-center opacity-70 hover:opacity-100 hover:scale-125 transition-all duration-300 focus-ring`}
                  >
                    <img
                      src={item.image}
                      alt=""
                      className="w-full h-full object-contain"
                    />
                  </button>
                ))}

                {/* Main 3D-Tilted Product Visual */}
                <Link
                  href={active.href}
                  aria-label={`Ver ${active.name}`}
                  className="relative z-10 flex items-center justify-center transition-transform duration-200 ease-out focus-ring rounded-2xl"
                  style={{
                    transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(16px)`,
                  }}
                >
                  <img
                    key={active.id}
                    src={active.image}
                    alt={`Fruta ${active.name} en NeroStore`}
                    className="w-52 h-52 sm:w-72 sm:h-72 object-contain animate-scale-in drop-shadow-[0_24px_36px_rgba(0,0,0,0.8)] hover:scale-105 transition-transform duration-300"
                  />
                </Link>
              </div>

              {/* Active Item Info + Inline Mode & Quantity */}
              <div className="relative z-10 pt-2 space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-xl sm:text-2xl font-bold text-[#F5F5F5]">
                      {active.name}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#A1A1AA] mt-0.5 line-clamp-2">
                      {active.tagline}
                    </p>
                  </div>

                  {typeof unitPrice === "number" && (
                    <div className="sm:text-right shrink-0">
                      <div className="flex sm:justify-end items-baseline gap-2">
                        <span className="text-xl sm:text-2xl font-bold text-[#F5F5F5] tabular-nums">
                          {formatCurrency(unitPrice * quantity, currency)}
                        </span>
                        {hasDiscount && (
                          <span className="text-xs text-[#71717A] line-through tabular-nums">
                            {formatCurrency(active.originalPrice! * quantity, currency)}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-[#A1A1AA]">
                        {activeMode === "permanente" ? "Permanente" : "Físico"} · {currency}
                      </span>
                    </div>
                  )}
                </div>

                {/* Interactive Mode + Quantity + Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    {hasPhysical && (
                      <div className="inline-flex p-0.5 rounded-xl bg-black/35 border border-white/[0.1]">
                        <button
                          type="button"
                          onClick={() => setMode("permanente")}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
                            activeMode === "permanente"
                              ? "bg-white text-neutral-950"
                              : "text-[#A1A1AA] hover:text-white"
                          }`}
                        >
                          Perm.
                        </button>
                        <button
                          type="button"
                          onClick={() => setMode("fisico")}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
                            activeMode === "fisico"
                              ? "bg-white text-neutral-950"
                              : "text-[#A1A1AA] hover:text-white"
                          }`}
                        >
                          Físico
                        </button>
                      </div>
                    )}

                    <div className="inline-flex items-center gap-1 bg-black/35 border border-white/[0.1] rounded-xl p-0.5">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        disabled={quantity <= 1}
                        aria-label="Disminuir cantidad"
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-xs text-[#A1A1AA] hover:text-white disabled:opacity-30"
                      >
                        −
                      </button>
                      <span className="w-5 text-center text-xs font-bold text-[#F5F5F5] tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                        aria-label="Aumentar cantidad"
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-xs text-[#A1A1AA] hover:text-white"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 ml-auto">
                    <Link
                      href={active.href}
                      className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/[0.07] hover:bg-white/[0.14] text-[#F5F5F5] border border-white/[0.14] transition-colors focus-ring"
                    >
                      Ver detalle
                    </Link>
                    {active.product && active.product.inStock && (
                      <button
                        type="button"
                        onClick={handleQuickAdd}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all focus-ring ${
                          addedId === active.id
                            ? "bg-[#22C55E] text-[#080808]"
                            : "bg-accent hover:bg-accent-light text-white shadow-accent-sm"
                        }`}
                      >
                        {addedId === active.id ? "Agregado ✓" : "+ Agregar"}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Thumbnail Switcher */}
              <div
                className="relative z-10 grid grid-cols-4 gap-2 mt-5"
                role="tablist"
                aria-label="Productos destacados en portada"
              >
                {items.map((item, idx) => {
                  const isSelected = idx === selectedIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => selectItem(idx)}
                      onMouseEnter={() => selectItem(idx)}
                      className={`group flex flex-col items-center gap-1.5 p-2 rounded-xl border transition-all duration-200 focus-ring ${
                        isSelected
                          ? "bg-white/[0.1] border-accent/60 text-[#F5F5F5]"
                          : "bg-black/25 border-white/[0.08] text-[#A1A1AA] hover:border-white/[0.2] hover:text-[#F5F5F5]"
                      }`}
                    >
                      <img
                        src={item.image}
                        alt=""
                        className={`w-9 h-9 sm:w-10 sm:h-10 object-contain transition-transform duration-200 ${
                          isSelected ? "scale-110" : "group-hover:scale-105"
                        }`}
                      />
                      <span className="text-[11px] font-medium truncate max-w-full">
                        {item.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
