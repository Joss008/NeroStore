"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { Product } from "@/lib/products";
import { useCurrency } from "@/lib/currency";
import { formatCurrency } from "@/lib/format";
import { useCart } from "@/lib/cart";
import QuickViewModal from "@/components/QuickViewModal";

export type CatalogViewMode = "fila" | "pasarela" | "tarjetas";

const STATIC_FRUIT_IMAGES: Record<string, string> = {
  dragon: "/hero-dragon.png",
  kitsune: "/hero-kitsune.png",
  rumble: "/hero-rumble.png",
  magnet: "/hero-magnet.png",
  gravity: "/hero-magnet.png",
};

const SLUG_ACCENTS: Record<string, string> = {
  dragon: "#EF4444",
  kitsune: "#38BDF8",
  leopard: "#F59E0B",
  tiger: "#F59E0B",
  dough: "#FBBF24",
  shadow: "#8B5CF6",
  venom: "#A855F7",
  control: "#60A5FA",
  spirit: "#EC4899",
  phoenix: "#38BDF8",
  buddha: "#EAB308",
  magma: "#EA580C",
  quake: "#38BDF8",
  light: "#FDE047",
  dark: "#9333EA",
  sand: "#D97706",
  flame: "#F97316",
  ice: "#67E8F9",
  rumble: "#22D3EE",
  magnet: "#A855F7",
  gravity: "#A855F7",
  diamond: "#60A5FA",
};

const RARITY_ACCENTS: Record<string, string> = {
  Mythical: "#EF4444",
  Legendary: "#F59E0B",
  Rare: "#A855F7",
  Uncommon: "#22D3EE",
  Common: "#94A3B8",
  Gamepass: "#F43F5E",
  Servicio: "#FB7185",
};

export function getProductAccent(product: Product): string {
  const slugKey = product.slug.toLowerCase();
  return (
    SLUG_ACCENTS[slugKey] ||
    SLUG_ACCENTS[product.id.toLowerCase()] ||
    RARITY_ACCENTS[product.rarity] ||
    "#EF4444"
  );
}

export function getProductImageSrc(product: Product): string | undefined {
  return (
    product.imageData ||
    product.imageUrl ||
    STATIC_FRUIT_IMAGES[product.slug.toLowerCase()] ||
    STATIC_FRUIT_IMAGES[product.id.toLowerCase()]
  );
}

function FloatingProductVisual({
  product,
  accent,
  size = "center",
  packing = false,
}: {
  product: Product;
  accent: string;
  size?: "center" | "neighbor" | "grid";
  packing?: boolean;
}) {
  const src = getProductImageSrc(product);

  const dims =
    size === "center"
      ? "w-44 h-44 sm:w-56 sm:h-56 lg:w-64 lg:h-64"
      : size === "grid"
        ? "w-28 h-28 sm:w-32 sm:h-32"
        : "w-32 h-32 sm:w-40 sm:h-40";

  const orbDims =
    size === "center"
      ? "w-36 h-36 sm:w-44 sm:h-44 lg:w-48 lg:h-48 text-6xl sm:text-7xl lg:text-8xl"
      : size === "grid"
        ? "w-24 h-24 sm:w-28 sm:h-28 text-4xl sm:text-5xl"
        : "w-28 h-28 sm:w-32 sm:h-32 text-5xl sm:text-6xl";

  return (
    <div className={`relative ${dims} flex items-center justify-center select-none`}>
      {src ? (
        <img
          src={src}
          alt={product.name}
          draggable={false}
          className={`w-full h-full object-contain transition-transform duration-500 ${
            packing ? "scale-90" : ""
          }`}
          style={{
            filter: `drop-shadow(0 20px 30px rgba(0,0,0,0.72)) drop-shadow(0 0 26px ${accent}44)`,
          }}
        />
      ) : (
        <div
          className={`relative ${orbDims} rounded-[32%] flex items-center justify-center transition-transform duration-500 ${
            packing ? "scale-90" : ""
          }`}
          style={{
            background: product.gradient,
            boxShadow: `0 22px 40px rgba(0,0,0,0.68), 0 0 32px ${accent}40, inset 0 2px 6px rgba(255,255,255,0.35), inset 0 -10px 20px rgba(0,0,0,0.55)`,
            border: `1.5px solid ${accent}75`,
          }}
        >
          {/* Top-left glossy specular highlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[32%]"
            style={{
              background:
                "radial-gradient(circle at 30% 22%, rgba(255,255,255,0.38) 0%, rgba(255,255,255,0.06) 36%, transparent 65%)",
            }}
          />
          <span
            aria-hidden="true"
            className="relative z-10 drop-shadow-[0_10px_18px_rgba(0,0,0,0.6)]"
          >
            {product.emoji}
          </span>
        </div>
      )}

      {/* NeroStore Capsule Pack-Up Overlay (homage to video shoebox pack animation) */}
      {packing && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 sm:inset-3 rounded-3xl border-2 flex flex-col items-center justify-between p-3 animate-scale-in backdrop-blur-md"
          style={{
            borderColor: accent,
            background: `linear-gradient(160deg, ${accent}35 0%, rgba(12,12,16,0.88) 70%)`,
            boxShadow: `0 0 40px ${accent}80, inset 0 0 24px ${accent}40`,
          }}
        >
          <span className="text-[9px] font-black uppercase tracking-[0.26em] text-white/90 px-2 py-0.5 rounded bg-black/50 border border-white/15">
            NEROSTORE
          </span>
          <div className="w-10 h-10 rounded-full bg-[#22C55E] text-[#080808] flex items-center justify-center shadow-lg">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#22C55E]">
            EN TU CARRITO
          </span>
        </div>
      )}
    </div>
  );
}

export function CatalogViewSwitcher({
  mode,
  onChange,
}: {
  mode: CatalogViewMode;
  onChange: (m: CatalogViewMode) => void;
}) {
  const options: { id: CatalogViewMode; label: string; icon: React.ReactNode }[] = [
    {
      id: "fila",
      label: "Fila 3D",
      icon: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <circle cx="4.5" cy="12" r="2" />
          <circle cx="19.5" cy="12" r="2" />
        </svg>
      ),
    },
    {
      id: "pasarela",
      label: "Filas",
      icon: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <line x1="3" y1="7" x2="21" y2="7" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="17" x2="21" y2="17" />
        </svg>
      ),
    },
    {
      id: "tarjetas",
      label: "Tarjetas",
      icon: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      ),
    },
  ];

  return (
    <div
      role="tablist"
      aria-label="Modo de visualización del catálogo"
      className="inline-flex items-center gap-1 p-1 rounded-full liquid-glass-chip"
    >
      {options.map((opt) => {
        const active = mode === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-200 focus-ring ${
              active
                ? "bg-white/95 text-[#080808] shadow-[0_2px_10px_rgba(255,255,255,0.28)]"
                : "text-white/70 hover:text-white"
            }`}
          >
            {opt.icon}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

interface ProductLineupProps {
  products: Product[];
  viewMode: "fila" | "pasarela";
  fullscreen?: boolean;
  onResetFilters?: () => void;
}

export default function ProductLineup({
  products,
  viewMode,
  fullscreen = false,
  onResetFilters,
}: ProductLineupProps) {
  const currency = useCurrency();
  const { addItem } = useCart();

  const [activeIndex, setActiveIndex] = useState(0);
  const [purchaseMode, setPurchaseMode] = useState<"permanente" | "fisico">("permanente");
  const [packingId, setPackingId] = useState<string | null>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [spotlightProduct, setSpotlightProduct] = useState<Product | null>(null);

  // Drag / Swipe & responsive stage width state for "fila" mode
  const stageRef = useRef<HTMLDivElement>(null);
  const dragStartX = useRef<number | null>(null);
  const isDraggingRef = useRef(false);
  const [dragPx, setDragPx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [stageWidth, setStageWidth] = useState(1024);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    setStageWidth(el.clientWidth || 1024);
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect?.width;
      if (w) setStageWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [viewMode]);

  // Keep activeIndex valid when filters change
  useEffect(() => {
    if (activeIndex >= products.length) {
      setActiveIndex(0);
    }
  }, [products.length, activeIndex]);

  // Close spotlight if filtered out or Esc pressed
  useEffect(() => {
    if (!spotlightProduct) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setSpotlightProduct(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [spotlightProduct]);

  const safeIndex = products.length > 0 ? Math.min(activeIndex, products.length - 1) : 0;
  const activeProduct = products[safeIndex] ?? null;

  const activeAccent = useMemo(
    () => (activeProduct ? getProductAccent(activeProduct) : "#EF4444"),
    [activeProduct]
  );

  function goToIndex(nextIdx: number) {
    if (products.length === 0) return;
    const wrapped = ((nextIdx % products.length) + products.length) % products.length;
    setActiveIndex(wrapped);
    const nextProd = products[wrapped];
    if (!nextProd?.physicalPrices?.[currency]) {
      setPurchaseMode("permanente");
    }
  }

  function triggerAddToCart(product: Product, chosenMode?: "permanente" | "fisico") {
    if (!product.inStock) return;
    const phys = product.physicalPrices?.[currency];
    const hasPhys = typeof phys === "number" && phys > 0;
    const finalMode = chosenMode === "fisico" && hasPhys ? "fisico" : "permanente";
    const unitPrice = finalMode === "fisico" && hasPhys ? phys! : product.prices[currency];

    addItem({
      productId: product.id,
      productName: product.name,
      slug: product.slug,
      price: unitPrice,
      currency,
      mode: finalMode,
      image: product.gradient,
      category: product.category,
      notes: "",
    });

    setPackingId(product.id);
    setTimeout(() => {
      setPackingId((curr) => (curr === product.id ? null : curr));
    }, 1300);
  }

  // Pointer drag handlers for horizontal lineup
  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest("button, a, input, select")) return;
    dragStartX.current = e.clientX;
    isDraggingRef.current = false;
    setIsDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    if (Math.abs(dx) > 6) {
      isDraggingRef.current = true;
    }
    setDragPx(dx);
  }

  function handlePointerEnd() {
    if (dragStartX.current === null) return;
    const threshold = 55;
    if (Math.abs(dragPx) >= threshold && products.length > 1) {
      const steps = Math.round(-dragPx / 180) || (dragPx < 0 ? 1 : -1);
      goToIndex(safeIndex + steps);
    }
    dragStartX.current = null;
    setDragPx(0);
    setIsDragging(false);
    setTimeout(() => {
      isDraggingRef.current = false;
    }, 40);
  }

  if (products.length === 0) {
    return (
      <div className="surface-card p-12 text-center max-w-md mx-auto">
        <div className="w-12 h-12 rounded-xl bg-[#1B1B1F] border border-white/[0.1] flex items-center justify-center mx-auto mb-4 text-[#A1A1AA]">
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
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
        </div>
        <h3 className="text-base font-bold text-[#F5F5F5] mb-1">
          No se encontraron productos
        </h3>
        <p className="text-sm text-[#A1A1AA] mb-5">
          Prueba con otra búsqueda, categoría o limpia los filtros activos.
        </p>
        {onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="btn-primary px-5 py-2.5 text-xs"
          >
            Restablecer filtros
          </button>
        )}
      </div>
    );
  }

  /* ========================================================================
     MODE 2: "PASARELA" — Borderless Floating Rows + Click-to-Spotlight (0:30-0:36)
     ======================================================================== */
  if (viewMode === "pasarela") {
    const spotAccent = spotlightProduct ? getProductAccent(spotlightProduct) : "#EF4444";
    const spotPhys = spotlightProduct?.physicalPrices?.[currency];
    const spotHasPhys = typeof spotPhys === "number" && spotPhys > 0;
    const spotMode = purchaseMode === "fisico" && spotHasPhys ? "fisico" : "permanente";
    const spotPrice = spotlightProduct
      ? spotMode === "fisico" && spotHasPhys
        ? spotPhys!
        : spotlightProduct.prices[currency]
      : 0;
    const spotIdx = spotlightProduct
      ? products.findIndex((p) => p.id === spotlightProduct.id)
      : -1;

    return (
      <>
        <div className="relative py-4 sm:py-6">
          <div className="relative z-10 flex items-center justify-between gap-3 mb-8 pb-3 border-b border-white/[0.08]">
            <p className="text-xs text-[#A1A1AA]">
              Haz clic en cualquier artículo de la fila para inspeccionarlo en el pedestal.
            </p>
            <span className="text-xs font-mono text-[#71717A] tabular-nums">
              {products.length} {products.length === 1 ? "ítem" : "ítems"}
            </span>
          </div>

          {/* Borderless Floating Rows Matrix */}
          <div
            className={`relative z-10 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-5 gap-y-10 transition-all duration-500 ${
              spotlightProduct ? "opacity-20 blur-[3px] scale-[0.99] pointer-events-none" : ""
            }`}
          >
            {products.map((item) => {
              const itemAccent = getProductAccent(item);
              const price = item.prices[currency];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setPurchaseMode("permanente");
                    setSpotlightProduct(item);
                  }}
                  className="group relative flex flex-col items-center text-center focus-ring rounded-2xl p-2 transition-transform duration-300 hover:-translate-y-2"
                >
                  {/* Floating Item */}
                  <div className="relative flex items-center justify-center">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-2 rounded-full blur-2xl opacity-0 group-hover:opacity-60 transition-opacity duration-300"
                      style={{ backgroundColor: itemAccent }}
                    />
                    <FloatingProductVisual
                      product={item}
                      accent={itemAccent}
                      size="grid"
                      packing={packingId === item.id}
                    />
                  </div>

                  {/* Floor Contact Pedestal Ring */}
                  <div
                    aria-hidden="true"
                    className="w-20 h-3.5 -mt-1 rounded-full transition-all duration-300 group-hover:w-24"
                    style={{
                      background: `radial-gradient(ellipse at center, ${itemAccent}55 0%, rgba(0,0,0,0.65) 60%, transparent 100%)`,
                    }}
                  />

                  {/* Minimal Caption */}
                  <div className="mt-2.5 space-y-0.5">
                    <div className="inline-flex items-center gap-1.5">
                      <span
                        className="w-1.5 h-1.5 rounded-full"
                        style={{ backgroundColor: itemAccent }}
                      />
                      <span className="text-[13px] font-bold text-[#F5F5F5] group-hover:text-white line-clamp-1">
                        {item.name}
                      </span>
                    </div>
                    <p className="text-xs font-extrabold text-[#A1A1AA] group-hover:text-[#F5F5F5] tabular-nums transition-colors">
                      {formatCurrency(price, currency)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Centered Spotlight Zoom Capsule */}
          {spotlightProduct && (
            <div
              className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/65 backdrop-blur-md animate-fade-in"
              onClick={() => setSpotlightProduct(null)}
            >
              <div
                className="relative w-full max-w-md rounded-[32px] liquid-glass overflow-hidden p-6 sm:p-7 text-center animate-scale-in"
                style={{
                  boxShadow: `inset 0 1.5px 1px 0 rgba(255, 255, 255, 0.56), inset 0 -1px 1.5px 0 rgba(255, 255, 255, 0.18), 0 30px 80px rgba(0, 0, 0, 0.8), 0 0 42px -10px ${spotAccent}44`,
                }}
                onClick={(e) => e.stopPropagation()}
              >
                {/* Dynamic Caustic Reflection */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: `radial-gradient(80% 70% at 50% 0%, ${spotAccent}24 0%, transparent 65%)`,
                  }}
                />

                <button
                  type="button"
                  onClick={() => setSpotlightProduct(null)}
                  aria-label="Cerrar vista enfocada"
                  className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full liquid-glass-chip hover:bg-white/[0.18] text-white/85 hover:text-white flex items-center justify-center transition-colors focus-ring"
                >
                  ×
                </button>

                {/* Prev / Next arrows inside spotlight */}
                {products.length > 1 && spotIdx >= 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setSpotlightProduct(
                          products[(spotIdx - 1 + products.length) % products.length]
                        )
                      }
                      aria-label="Producto anterior"
                      className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full liquid-glass-chip hover:bg-white/[0.18] text-white flex items-center justify-center transition-colors focus-ring"
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSpotlightProduct(products[(spotIdx + 1) % products.length])
                      }
                      aria-label="Siguiente producto"
                      className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full liquid-glass-chip hover:bg-white/[0.18] text-white flex items-center justify-center transition-colors focus-ring"
                    >
                      ›
                    </button>
                  </>
                )}

                <span
                  className="relative z-10 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.18em] border backdrop-blur-md"
                  style={{
                    borderColor: `${spotAccent}66`,
                    backgroundColor: `${spotAccent}22`,
                    color: "#F5F5F5",
                  }}
                >
                  {spotlightProduct.rarity}
                </span>

                <div className="relative z-10 my-4 flex flex-col items-center justify-center">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute w-44 h-44 rounded-full blur-3xl opacity-45"
                    style={{ backgroundColor: spotAccent }}
                  />
                  <div className="animate-hero-float">
                    <FloatingProductVisual
                      product={spotlightProduct}
                      accent={spotAccent}
                      size="center"
                      packing={packingId === spotlightProduct.id}
                    />
                  </div>
                  {/* Mini 3D Pedestal */}
                  <div
                    aria-hidden="true"
                    className="w-44 h-7 -mt-3 rounded-[100%] border"
                    style={{
                      borderColor: `${spotAccent}88`,
                      background: `radial-gradient(ellipse at center, ${spotAccent}45 0%, rgba(18,18,22,0.95) 75%)`,
                      boxShadow: `0 8px 0 ${spotAccent}44, 0 18px 34px rgba(0,0,0,0.8)`,
                    }}
                  />
                </div>

                <h3 className="relative z-10 text-2xl font-black text-white mt-3">
                  {spotlightProduct.name}
                </h3>
                {spotlightProduct.shortDescription &&
                  spotlightProduct.shortDescription.trim().toLowerCase() !==
                    spotlightProduct.name.trim().toLowerCase() && (
                    <p className="relative z-10 text-xs text-white/70 mt-1 line-clamp-2 max-w-xs mx-auto">
                      {spotlightProduct.shortDescription}
                    </p>
                  )}

                {spotHasPhys && (
                  <div className="relative z-10 inline-flex items-center gap-1 p-1 rounded-full bg-white/[0.08] border border-white/[0.2] shadow-[inset_0_1px_2px_rgba(0,0,0,0.28)] mt-4">
                    <button
                      type="button"
                      onClick={() => setPurchaseMode("permanente")}
                      className={`px-3.5 py-1 rounded-full text-xs font-bold transition-all ${
                        spotMode === "permanente"
                          ? "bg-white/95 text-[#080808] shadow-[0_2px_10px_rgba(255,255,255,0.28)]"
                          : "text-white/70 hover:text-white"
                      }`}
                    >
                      Permanente
                    </button>
                    <button
                      type="button"
                      onClick={() => setPurchaseMode("fisico")}
                      className={`px-3.5 py-1 rounded-full text-xs font-bold transition-all ${
                        spotMode === "fisico"
                          ? "bg-white/95 text-[#080808] shadow-[0_2px_10px_rgba(255,255,255,0.28)]"
                          : "text-white/70 hover:text-white"
                      }`}
                    >
                      Físico
                    </button>
                  </div>
                )}

                <div className="relative z-10 mt-4 text-2xl font-black text-white tabular-nums drop-shadow-[0_2px_12px_rgba(0,0,0,0.3)]">
                  {formatCurrency(spotPrice, currency)}
                </div>

                <div className="relative z-10 mt-4 flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={!spotlightProduct.inStock}
                    onClick={() => triggerAddToCart(spotlightProduct, spotMode)}
                    className="flex-1 py-3 px-4 rounded-full text-xs sm:text-sm font-extrabold text-white transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-40 focus-ring"
                    style={{
                      background: !spotlightProduct.inStock
                        ? "rgba(255, 255, 255, 0.06)"
                        : packingId === spotlightProduct.id
                          ? "linear-gradient(135deg, rgba(34, 197, 94, 0.92), rgba(22, 163, 74, 0.82))"
                          : `linear-gradient(135deg, ${spotAccent}EB 0%, ${spotAccent}B8 100%)`,
                      border: "1px solid rgba(255, 255, 255, 0.32)",
                      boxShadow: !spotlightProduct.inStock
                        ? "none"
                        : `inset 0 1.5px 1px rgba(255, 255, 255, 0.48), inset 0 -1px 1px rgba(0, 0, 0, 0.22), 0 10px 24px -6px ${
                            packingId === spotlightProduct.id
                              ? "rgba(34, 197, 94, 0.55)"
                              : `${spotAccent}66`
                          }`,
                    }}
                  >
                    {!spotlightProduct.inStock
                      ? "Agotado"
                      : packingId === spotlightProduct.id
                        ? "¡Empacado en carrito!"
                        : "Empacar al carrito"}
                  </button>
                  <Link
                    href={`/productos/${spotlightProduct.slug}`}
                    className="py-3 px-4 rounded-full text-xs sm:text-sm font-bold text-white/90 hover:text-white bg-white/[0.09] hover:bg-white/[0.16] border border-white/[0.24] shadow-[inset_0_1px_1px_rgba(255,255,255,0.4)] transition-all focus-ring"
                  >
                    Ver ficha
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </>
    );
  }

  /* ========================================================================
     MODE 1: "FILA" — Horizontal Sneaker-Style Lineup on 3D Pedestal (0:14-0:21)
     ======================================================================== */
  const physPrice = activeProduct.physicalPrices?.[currency];
  const hasPhysical = typeof physPrice === "number" && physPrice > 0;
  const effectiveMode =
    purchaseMode === "fisico" && hasPhysical ? "fisico" : "permanente";
  const unitPrice =
    effectiveMode === "fisico" && hasPhysical
      ? physPrice!
      : activeProduct.prices[currency];
  const origPrice =
    effectiveMode === "permanente"
      ? activeProduct.originalPrices?.[currency]
      : undefined;
  const hasDiscount = typeof origPrice === "number" && origPrice > unitPrice;
  const discountPct = hasDiscount
    ? Math.round(((origPrice! - unitPrice) / origPrice!) * 100)
    : 0;

  const isLongTitle = activeProduct.name.length > 9;
  const primarySlot = stageWidth < 520 ? 148 : stageWidth < 900 ? 205 : 255;
  const secondarySlot = stageWidth < 520 ? 112 : stageWidth < 900 ? 155 : 195;
  const dragShiftItems = -dragPx / primarySlot;

  const rawDesc = (activeProduct.shortDescription || "").trim();
  const hasDistinctDesc =
    rawDesc.length > 0 &&
    rawDesc.toLowerCase() !== activeProduct.name.trim().toLowerCase();
  const displaySubtitle = hasDistinctDesc
    ? rawDesc
    : effectiveMode === "fisico"
      ? "Intercambio directo en juego (Trade)"
      : "Entrega permanente verificada";

  return (
    <>
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        className={`relative select-none ${isDragging ? "cursor-grabbing" : "cursor-grab"}`}
        style={{ touchAction: "pan-y" }}
      >
        {/* Subtle Ambient Spotlight (blends seamlessly with GhostFibers) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-6 -inset-y-4 transition-all duration-700"
          style={{
            background: `radial-gradient(ellipse 56% 52% at 50% 46%, ${activeAccent}24 0%, rgba(239, 68, 68, 0.04) 46%, transparent 72%)`,
          }}
        />

        {/* Top Bar: Active Badges & Position Counter */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-1 sm:px-2 pt-2">
          <div className="flex items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.18em] border backdrop-blur-md transition-colors duration-500"
              style={{
                borderColor: `${activeAccent}66`,
                backgroundColor: `${activeAccent}20`,
                color: "#F5F5F5",
              }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: activeAccent }}
              />
              {activeProduct.rarity}
            </span>

            <span className="text-[11px] font-medium text-white/60 hidden xs:inline">
              {activeProduct.category}
            </span>

            {hasDiscount && (
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-accent text-white shadow-sm">
                -{discountPct}%
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 text-xs text-white/60">
            <span className="hidden sm:inline text-[11px]">
              Arrastra la fila o haz clic en un producto
            </span>
            <span className="font-mono font-bold text-white/90 tabular-nums px-3 py-1 rounded-full liquid-glass-chip">
              {String(safeIndex + 1).padStart(2, "0")} /{" "}
              {String(products.length).padStart(2, "0")}
            </span>
          </div>
        </div>

        {/* MAIN RUNWAY STAGE: Giant Typography + 3D Pedestal + Horizontal Row */}
        <div
          className={`relative flex items-center justify-center overflow-hidden ${
            fullscreen
              ? "h-[360px] sm:h-[440px] lg:h-[500px]"
              : "h-[320px] sm:h-[390px] lg:h-[430px]"
          }`}
          style={{
            maskImage:
              "linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)",
          }}
        >
          {/* Subtle Perspective Runway Floor Horizon Line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-[63%] h-px bg-gradient-to-r from-transparent via-white/[0.12] to-transparent"
          />

          {/* GIANT BOLD BACKGROUND TYPOGRAPHY */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-2 top-[38%] -translate-y-1/2 flex items-center justify-center overflow-hidden"
          >
            <span
              key={`bg-word-${activeProduct.id}`}
              className={`font-black uppercase tracking-[-0.055em] leading-[0.84] text-center whitespace-nowrap animate-fade-in transition-colors duration-500 ${
                isLongTitle
                  ? "text-[13vw] sm:text-[10vw] lg:text-[7.4vw]"
                  : "text-[21vw] sm:text-[16vw] lg:text-[11.5vw]"
              }`}
              style={{
                backgroundImage: `linear-gradient(180deg, ${activeAccent}D9 0%, ${activeAccent}55 58%, transparent 100%)`,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                opacity: 0.72,
              }}
            >
              {activeProduct.name}
            </span>
          </div>

          {/* CENTER 3D CIRCULAR PEDESTAL PLATFORM (Video 0:14 - 0:21) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[65%] left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center z-10"
          >
            {/* Ambient Floor Glow */}
            <div
              className="absolute w-64 sm:w-80 lg:w-96 h-20 rounded-[100%] blur-2xl transition-colors duration-500"
              style={{ backgroundColor: `${activeAccent}55` }}
            />
            {/* 3D Extruded Cylinder Disc */}
            <div
              className="relative w-52 sm:w-72 lg:w-80 h-12 sm:h-16 rounded-[100%] transition-all duration-500 flex items-center justify-center"
              style={{
                background: `radial-gradient(ellipse at 50% 42%, #23232B 0%, #121217 65%, ${activeAccent}55 100%)`,
                border: `2px solid ${activeAccent}`,
                boxShadow: `0 10px 0 ${activeAccent}99, 0 12px 0 rgba(0,0,0,0.7), 0 26px 50px rgba(0,0,0,0.9), inset 0 2px 14px ${activeAccent}66`,
              }}
            >
              {/* Inner Concentric Pedestal Ring */}
              <div
                className="w-[78%] h-[68%] rounded-[100%] border transition-colors duration-500"
                style={{
                  borderColor: `${activeAccent}66`,
                  background:
                    "radial-gradient(ellipse at center, rgba(0,0,0,0.55) 0%, transparent 75%)",
                }}
              />
            </div>
          </div>

          {/* HORIZONTAL PRODUCT ROW ("LA FILA") */}
          <div className="relative z-20 w-full h-full flex items-center justify-center">
            {products.map((item, idx) => {
              // Shortest circular or linear offset; linear feels natural with ruler ticks!
              const rawOffset = idx - safeIndex;
              const visualOffset = rawOffset - dragShiftItems;

              if (Math.abs(visualOffset) > 3.6) return null;

              const absOff = Math.abs(visualOffset);
              const isCenter = idx === safeIndex && Math.abs(dragShiftItems) < 0.45;
              const itemAccent = getProductAccent(item);

              // Responsive horizontal spacing along the row
              const stepPercent =
                absOff <= 1
                  ? visualOffset * primarySlot
                  : Math.sign(visualOffset) *
                    (primarySlot + (absOff - 1) * secondarySlot);

              const scale = Math.max(0.36, 1.14 - absOff * 0.34);
              const liftY = isCenter ? -34 : 12 + absOff * 5;
              const opacity = Math.max(0.18, 1 - absOff * 0.24);
              const zIndex = Math.round(40 - absOff * 10);

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (isDraggingRef.current) return;
                    if (idx === safeIndex) {
                      setQuickViewProduct(item);
                    } else {
                      goToIndex(idx);
                    }
                  }}
                  aria-label={
                    idx === safeIndex
                      ? `Inspeccionar ${item.name}`
                      : `Mover ${item.name} al pedestal central`
                  }
                  style={{
                    transform: `translate3d(${stepPercent}px, ${liftY}px, 0) scale(${scale.toFixed(
                      3
                    )})`,
                    opacity,
                    zIndex,
                  }}
                  className={`absolute flex flex-col items-center justify-center focus-ring rounded-3xl ${
                    isDragging
                      ? "transition-none"
                      : "transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  } ${!isCenter ? "hover:brightness-115" : ""}`}
                >
                  <div className={isCenter && !isDragging ? "animate-hero-float" : ""}>
                    <FloatingProductVisual
                      product={item}
                      accent={itemAccent}
                      size={idx === safeIndex ? "center" : "neighbor"}
                      packing={packingId === item.id}
                    />
                  </div>

                  {/* Subtle floor shadow for side neighbors */}
                  {!isCenter && (
                    <div
                      aria-hidden="true"
                      className="w-20 h-3 mt-1 rounded-full bg-black/65 blur-sm"
                    />
                  )}

                  {/* Neighbor mini label on desktop */}
                  {!isCenter && absOff <= 2.2 && (
                    <span className="hidden sm:inline-block mt-1.5 px-2.5 py-0.5 rounded-full liquid-glass-chip text-[11px] font-bold text-white/85 whitespace-nowrap">
                      {item.name}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Left / Right Row Navigation Arrows (Liquid Glass Droplets) */}
          {products.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => goToIndex(safeIndex - 1)}
                aria-label="Producto anterior en la fila"
                className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-11 sm:h-11 rounded-full liquid-glass-chip hover:bg-white/[0.18] text-white/90 hover:text-white flex items-center justify-center transition-all hover:scale-105 active:scale-95 focus-ring"
              >
                <svg
                  width="18"
                  height="18"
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

              <button
                type="button"
                onClick={() => goToIndex(safeIndex + 1)}
                aria-label="Siguiente producto en la fila"
                className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-11 sm:h-11 rounded-full liquid-glass-chip hover:bg-white/[0.18] text-white/90 hover:text-white flex items-center justify-center transition-all hover:scale-105 active:scale-95 focus-ring"
              >
                <svg
                  width="18"
                  height="18"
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
            </>
          )}
        </div>

        {/* FRAMELESS STAGE SCRUBBER: Natural Luminous Ticks Beneath Pedestal */}
        <div className="relative z-20 -mt-3 sm:-mt-4 mb-3.5 flex justify-center">
          <div
            role="slider"
            aria-label="Posición en la fila del catálogo"
            aria-valuemin={1}
            aria-valuemax={products.length}
            aria-valuenow={safeIndex + 1}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") goToIndex(safeIndex + 1);
              if (e.key === "ArrowLeft") goToIndex(safeIndex - 1);
            }}
            className="inline-flex items-end justify-center gap-1.5 sm:gap-2 h-6 px-3 overflow-x-auto max-w-full scrollbar-hide focus-ring rounded-full"
          >
            {products.map((item, idx) => {
              const dist = Math.abs(idx - safeIndex);
              const isCurrent = dist === 0;
              const tickHeight = isCurrent
                ? 20
                : dist === 1
                  ? 13
                  : dist === 2
                    ? 9
                    : 6;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goToIndex(idx)}
                  title={`${item.name} (${formatCurrency(item.prices[currency], currency)})`}
                  aria-label={`Ir a ${item.name}`}
                  className="group/tick px-[2px] h-full flex items-end focus:outline-none"
                >
                  <span
                    className="w-[2.5px] rounded-full transition-all duration-300 group-hover/tick:bg-white"
                    style={{
                      height: `${tickHeight}px`,
                      backgroundColor: isCurrent
                        ? activeAccent
                        : dist <= 2
                          ? "rgba(255, 255, 255, 0.5)"
                          : "rgba(255, 255, 255, 0.22)",
                      boxShadow: isCurrent ? `0 0 10px ${activeAccent}` : "none",
                    }}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* BOTTOM HUD: Sculpted Liquid Glass Floating Capsule */}
        <div
          className="relative z-20 mx-auto w-full max-w-[460px] sm:max-w-xl lg:max-w-4xl rounded-[30px] lg:rounded-full liquid-glass px-4 sm:px-6 py-3.5 lg:py-3 overflow-hidden transition-all duration-500"
          style={{
            boxShadow: `inset 0 1.5px 1px 0 rgba(255, 255, 255, 0.58), inset 0 -1px 1.5px 0 rgba(255, 255, 255, 0.18), 0 22px 52px -12px rgba(0, 0, 0, 0.68), 0 0 38px -10px ${activeAccent}3D`,
          }}
        >
          {/* Dynamic Chromatic Caustic Reflection from the Active Product */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-all duration-700"
            style={{
              background: `radial-gradient(65% 120% at 14% 0%, ${activeAccent}28 0%, transparent 64%), radial-gradient(50% 100% at 88% 100%, ${activeAccent}18 0%, transparent 64%)`,
            }}
          />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 lg:gap-5">
            {/* Price + Subtitle (+ Mobile Modality Pill aligned naturally side-by-side) */}
            <div className="flex items-center justify-between lg:justify-start gap-3 min-w-0">
              <div className="min-w-0">
                <span className="block text-[11px] font-semibold text-white/70 truncate lg:hidden">
                  {activeProduct.name} ·{" "}
                  {effectiveMode === "fisico" ? "Trade físico" : "Permanente"}
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-[26px] sm:text-3xl font-black text-white tabular-nums tracking-tight leading-none drop-shadow-[0_2px_12px_rgba(0,0,0,0.32)]">
                    {formatCurrency(unitPrice, currency)}
                  </span>
                  {hasDiscount && origPrice && (
                    <span className="text-xs sm:text-sm text-white/45 line-through tabular-nums">
                      {formatCurrency(origPrice, currency)}
                    </span>
                  )}
                </div>
                {hasDistinctDesc && (
                  <p className="text-[11px] text-white/60 line-clamp-1 mt-0.5 lg:hidden">
                    {rawDesc}
                  </p>
                )}
              </div>

              {/* Desktop Vertical Specular Divider + Info */}
              <div
                aria-hidden="true"
                className="hidden lg:block h-8 w-px bg-gradient-to-b from-transparent via-white/25 to-transparent shrink-0"
              />
              <div className="hidden lg:block min-w-0 max-w-[240px] xl:max-w-xs">
                <p className="text-xs font-bold text-white/95 truncate">
                  {activeProduct.name}
                </p>
                <p className="text-[11px] text-white/65 line-clamp-1">
                  {displaySubtitle}
                </p>
              </div>

              {/* Mobile / Tablet Liquid Glass Segmented Switch */}
              {hasPhysical ? (
                <div className="lg:hidden inline-flex items-center p-1 rounded-full bg-white/[0.08] border border-white/[0.2] shadow-[inset_0_1px_2px_rgba(0,0,0,0.28)] shrink-0">
                  <button
                    type="button"
                    onClick={() => setPurchaseMode("permanente")}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-all duration-200 focus-ring ${
                      effectiveMode === "permanente"
                        ? "bg-white/95 text-[#080808] shadow-[0_2px_10px_rgba(255,255,255,0.28)]"
                        : "text-white/70 hover:text-white"
                    }`}
                  >
                    Permanente
                  </button>
                  <button
                    type="button"
                    onClick={() => setPurchaseMode("fisico")}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-all duration-200 focus-ring ${
                      effectiveMode === "fisico"
                        ? "bg-white/95 text-[#080808] shadow-[0_2px_10px_rgba(255,255,255,0.28)]"
                        : "text-white/70 hover:text-white"
                    }`}
                  >
                    Físico
                  </button>
                </div>
              ) : (
                <span className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-white/[0.08] border border-white/[0.18] text-white/85 shrink-0">
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{
                      backgroundColor: activeProduct.inStock ? "#22C55E" : "#71717A",
                    }}
                  />
                  {activeProduct.inStock ? "Disponible" : "Sin stock"}
                </span>
              )}
            </div>

            {/* Delicate Specular Hairline on Mobile */}
            <div
              aria-hidden="true"
              className="h-px w-full bg-gradient-to-r from-transparent via-white/[0.2] to-transparent lg:hidden"
            />

            {/* Actions (+ Desktop Modality Switch) */}
            <div className="flex items-center justify-between lg:justify-end gap-2.5 shrink-0">
              {hasPhysical && (
                <div className="hidden lg:inline-flex items-center p-1 rounded-full bg-white/[0.08] border border-white/[0.2] shadow-[inset_0_1px_2px_rgba(0,0,0,0.28)]">
                  <button
                    type="button"
                    onClick={() => setPurchaseMode("permanente")}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-200 focus-ring ${
                      effectiveMode === "permanente"
                        ? "bg-white/95 text-[#080808] shadow-[0_2px_10px_rgba(255,255,255,0.28)]"
                        : "text-white/70 hover:text-white"
                    }`}
                  >
                    Permanente
                  </button>
                  <button
                    type="button"
                    onClick={() => setPurchaseMode("fisico")}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-200 focus-ring ${
                      effectiveMode === "fisico"
                        ? "bg-white/95 text-[#080808] shadow-[0_2px_10px_rgba(255,255,255,0.28)]"
                        : "text-white/70 hover:text-white"
                    }`}
                  >
                    Físico · {formatCurrency(physPrice!, currency)}
                  </button>
                </div>
              )}

              {/* Liquid-Gloss Add to Cart Pill */}
              <button
                type="button"
                disabled={!activeProduct.inStock}
                onClick={() => triggerAddToCart(activeProduct, effectiveMode)}
                className="flex-1 lg:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-extrabold text-white transition-all duration-200 hover:brightness-110 active:scale-[0.97] disabled:opacity-45 disabled:cursor-not-allowed focus-ring"
                style={{
                  background: !activeProduct.inStock
                    ? "rgba(255, 255, 255, 0.06)"
                    : packingId === activeProduct.id
                      ? "linear-gradient(135deg, rgba(34, 197, 94, 0.92), rgba(22, 163, 74, 0.82))"
                      : `linear-gradient(135deg, ${activeAccent}EB 0%, ${activeAccent}B8 100%)`,
                  border: "1px solid rgba(255, 255, 255, 0.32)",
                  boxShadow: !activeProduct.inStock
                    ? "none"
                    : `inset 0 1.5px 1px rgba(255, 255, 255, 0.48), inset 0 -1px 1px rgba(0, 0, 0, 0.22), 0 10px 24px -6px ${
                        packingId === activeProduct.id
                          ? "rgba(34, 197, 94, 0.55)"
                          : `${activeAccent}66`
                      }`,
                }}
              >
                {!activeProduct.inStock ? (
                  <span>Agotado</span>
                ) : packingId === activeProduct.id ? (
                  <>
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span>¡Empacado!</span>
                  </>
                ) : (
                  <>
                    <span>Agregar al carrito</span>
                    <span aria-hidden="true">+</span>
                  </>
                )}
              </button>

              {/* Frosted Liquid Glass Detail Pill */}
              <Link
                href={`/productos/${activeProduct.slug}`}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-bold text-white/90 hover:text-white bg-white/[0.09] hover:bg-white/[0.16] border border-white/[0.24] shadow-[inset_0_1px_1px_rgba(255,255,255,0.4)] transition-all duration-200 active:scale-[0.97] focus-ring"
              >
                <span>Ver ficha</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </>
  );
}
