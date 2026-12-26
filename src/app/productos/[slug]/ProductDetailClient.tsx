"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { products as staticProducts, resolveProductPricing, type Product } from "@/lib/products";
import { useMergedProducts } from "@/lib/useProducts";
import { useCurrency } from "@/lib/currency";
import { formatCurrency } from "@/lib/format";
import AddToCartButton from "./AddToCartButton";
import ProductImage from "@/components/ProductImage";
import ProductCard from "@/components/ProductCard";
import type { ProductMode } from "@/lib/cart";

export default function ProductDetailClient({ slug }: { slug: string }) {
  const { products, loaded } = useMergedProducts(staticProducts);
  const currency = useCurrency();
  const [product, setProduct] = useState<Product | undefined>(undefined);
  const [mode, setMode] = useState<ProductMode>("fisico");

  useEffect(() => {
    if (!loaded) return;
    const found = products.find((p) => p.slug === slug);
    setProduct(found);
    setMode(found?.category.endsWith("Fruits") ? "fisico" : "permanente");
  }, [products, loaded, slug]);

  const hasPhysical = useMemo(() => {
    if (!product?.physicalPrices) return false;
    const p = product.physicalPrices[currency];
    return typeof p === "number" && p > 0;
  }, [product, currency]);

  const related = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.id !== product.id && p.category === product.category)
      .slice(0, 4);
  }, [products, product]);

  if (!loaded) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-6 aspect-square rounded-2xl skeleton-shimmer" />
          <div className="lg:col-span-6 surface-card p-6 sm:p-8 space-y-5">
            <div className="h-5 w-32 rounded-md skeleton-shimmer" />
            <div className="h-10 w-2/3 rounded-md skeleton-shimmer" />
            <div className="h-8 w-40 rounded-md skeleton-shimmer" />
            <div className="h-24 w-full rounded-xl skeleton-shimmer" />
            <div className="h-12 w-full rounded-xl skeleton-shimmer" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center">
        <div className="surface-card p-8 space-y-4">
          <h1 className="text-xl font-bold text-[#F5F5F5]">
            Producto no encontrado
          </h1>
          <p className="text-sm text-[#A1A1AA]">
            El artículo que buscas no está disponible o cambió de ubicación.
          </p>
          <Link href="/productos" className="btn-primary inline-flex">
            Volver al catálogo
          </Link>
        </div>
      </div>
    );
  }

  const pricing = resolveProductPricing(product, currency);
  const canTogglePermanent =
    pricing.isFruit && pricing.hasPermanent && typeof pricing.permanentPrice === "number";
  const activeMode: ProductMode = canTogglePermanent
    ? mode
    : pricing.defaultMode;
  const selectedPrice =
    activeMode === "permanente" && typeof pricing.permanentPrice === "number"
      ? pricing.permanentPrice
      : pricing.defaultPrice;

  const originalPrice =
    activeMode === pricing.defaultMode ? product.originalPrices?.[currency] : undefined;
  const hasDiscount =
    typeof originalPrice === "number" && originalPrice > selectedPrice;
  const discount = hasDiscount
    ? Math.round(((originalPrice - selectedPrice) / originalPrice) * 100)
    : 0;

  const rarityClass = `rarity-${product.rarity.toLowerCase()}`;

  return (
    <div className="min-h-screen">
      {/* Breadcrumb */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-4">
        <nav
          aria-label="Ruta de navegación"
          className="flex items-center gap-2 text-xs text-[#71717A]"
        >
          <Link href="/" className="hover:text-[#F5F5F5] transition-colors focus-ring rounded-sm">
            Inicio
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href="/productos"
            className="hover:text-[#F5F5F5] transition-colors focus-ring rounded-sm"
          >
            Catálogo
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href={`/productos?categoria=${encodeURIComponent(product.category)}`}
            className="hover:text-[#F5F5F5] transition-colors truncate max-w-[140px] sm:max-w-none focus-ring rounded-sm"
          >
            {product.category}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#F5F5F5] truncate">{product.name}</span>
        </nav>
      </div>

      {/* Product Main Layout */}
      <section className="pb-14 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left: Primary Visual */}
            <div className="lg:col-span-6 space-y-4 lg:sticky lg:top-24">
              <div className="relative aspect-square rounded-2xl overflow-hidden surface-card bg-[#0E0E11]">
                <ProductImage product={product} size="xl" />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15 pointer-events-none"
                />

                <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between gap-2">
                  <span
                    className={`text-[11px] font-semibold tracking-wider uppercase px-3 py-1 rounded-lg border backdrop-blur-md ${rarityClass}`}
                  >
                    {product.rarity}
                  </span>

                  {hasDiscount && (
                    <span className="text-xs font-bold px-3 py-1 rounded-lg bg-accent text-white shadow-sm">
                      -{discount}% OFF
                    </span>
                  )}
                </div>

                {!product.inStock && (
                  <div className="absolute inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center z-20">
                    <span className="text-sm font-bold tracking-[0.2em] uppercase text-[#F5F5F5] px-4 py-2 rounded-xl bg-[#121214] border border-white/15">
                      Agotado
                    </span>
                  </div>
                )}
              </div>

              {/* Delivery & Trust Strip */}
              <div className="grid grid-cols-2 gap-3">
                <div className="surface-card p-3.5 flex items-center gap-3">
                  <span className="w-9 h-9 rounded-xl bg-[#1B1B1F] border border-white/[0.08] text-accent flex items-center justify-center shrink-0">
                    <svg
                      width="16"
                      height="16"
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
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-[#F5F5F5]">Entrega segura</p>
                    <p className="text-[11px] text-[#A1A1AA]">Verificada en juego</p>
                  </div>
                </div>

                <div className="surface-card p-3.5 flex items-center gap-3">
                  <span className="w-9 h-9 rounded-xl bg-[#1B1B1F] border border-white/[0.08] text-[#22C55E] flex items-center justify-center shrink-0">
                    <svg
                      width="16"
                      height="16"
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
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-[#F5F5F5]">Soporte directo</p>
                    <p className="text-[11px] text-[#A1A1AA]">WhatsApp 24/7</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Purchase & Info Panel */}
            <div className="lg:col-span-6 surface-card p-6 sm:p-8 space-y-6">
              {/* Metadata & Availability */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#A1A1AA]">
                    {product.category}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg border ${
                      product.inStock
                        ? "bg-[#22C55E]/10 border-[#22C55E]/30 text-[#22C55E]"
                        : "bg-white/[0.05] border-white/10 text-[#A1A1AA]"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        product.inStock ? "bg-[#22C55E]" : "bg-[#71717A]"
                      }`}
                    />
                    {product.inStock ? "Disponible" : "Sin stock"}
                  </span>
                </div>

                <h1 className="text-3xl sm:text-4xl font-bold text-[#F5F5F5] tracking-tight">
                  {product.name}
                </h1>
              </div>

              {/* Price Block */}
              <div className="pb-5 border-b border-white/[0.08]">
                <div className="flex items-baseline gap-3 flex-wrap">
                  <span className="text-3xl sm:text-4xl font-bold text-[#F5F5F5] tabular-nums">
                    {formatCurrency(selectedPrice, currency)}
                  </span>
                  {hasDiscount && (
                    <span className="text-base text-[#71717A] line-through tabular-nums">
                      {formatCurrency(originalPrice, currency)}
                    </span>
                  )}
                  <span className="text-xs font-medium text-[#A1A1AA] uppercase">
                    {currency}
                  </span>
                </div>

                {/* Mode Selector for Fruits */}
                {canTogglePermanent ? (
                  <div className="mt-4 space-y-2.5">
                    <span className="block text-xs font-medium text-[#A1A1AA]">
                      Elige la modalidad de compra
                    </span>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setMode("fisico")}
                        aria-pressed={activeMode === "fisico"}
                        className={`p-3 rounded-xl border text-left transition-all focus-ring ${
                          activeMode === "fisico"
                            ? "bg-accent/12 border-accent text-[#F5F5F5]"
                            : "bg-[#0D0D0F] border-white/[0.08] text-[#A1A1AA] hover:border-white/[0.18]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold text-[#F5F5F5]">
                            Físico
                          </span>
                          <span className="text-xs font-semibold tabular-nums text-[#F5F5F5]">
                            {formatCurrency(pricing.physicalPrice!, currency)}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#A1A1AA] mt-1">
                          Entrega mediante trade en juego
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setMode("permanente")}
                        aria-pressed={activeMode === "permanente"}
                        className={`p-3 rounded-xl border text-left transition-all focus-ring ${
                          activeMode === "permanente"
                            ? "bg-accent/12 border-accent text-[#F5F5F5]"
                            : "bg-[#0D0D0F] border-white/[0.08] text-[#A1A1AA] hover:border-white/[0.18]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold text-[#F5F5F5]">
                            Permanente
                          </span>
                          <span className="text-xs font-semibold tabular-nums text-[#F5F5F5]">
                            {formatCurrency(pricing.permanentPrice!, currency)}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#A1A1AA] mt-1">
                          Queda en tu cuenta para siempre
                        </p>
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-[#A1A1AA] mt-2">
                    Precio en {currency}. Pago mediante métodos verificados en NeroStore.
                  </p>
                )}
              </div>

              {/* Purchase Controls */}
              {product.inStock ? (
                <AddToCartButton
                  productId={product.id}
                  productName={product.name}
                  slug={product.slug}
                  price={selectedPrice}
                  currency={currency}
                  mode={activeMode}
                  image={product.gradient}
                  category={product.category}
                />
              ) : (
                <div className="bg-[#0D0D0F] border border-white/[0.08] rounded-xl p-5 text-center space-y-2">
                  <p className="text-sm font-medium text-[#F5F5F5]">
                    Este producto se encuentra agotado temporalmente.
                  </p>
                  <Link
                    href="/productos"
                    className="inline-block text-xs font-semibold text-accent hover:text-accent-light focus-ring rounded-sm"
                  >
                    Explorar productos disponibles →
                  </Link>
                </div>
              )}

              {/* Description */}
              <div className="pt-5 border-t border-white/[0.08] space-y-2.5">
                <h2 className="text-xs font-semibold tracking-[0.14em] uppercase text-[#A1A1AA]">
                  Descripción
                </h2>
                <p className="text-sm text-[#D4D4D8] leading-relaxed">
                  {product.description}
                </p>
              </div>

              {/* Features */}
              {product.features && product.features.length > 0 && (
                <div className="pt-5 border-t border-white/[0.08] space-y-3">
                  <h2 className="text-xs font-semibold tracking-[0.14em] uppercase text-[#A1A1AA]">
                    Qué incluye
                  </h2>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {product.features.map((feature, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-sm text-[#F5F5F5] bg-[#0D0D0F] border border-white/[0.06] rounded-xl px-3.5 py-2.5"
                      >
                        <span className="w-4 h-4 rounded-full bg-[#22C55E]/15 text-[#22C55E] flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                          ✓
                        </span>
                        <span className="text-xs sm:text-sm leading-snug">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="py-14 px-4 sm:px-6 border-t border-white/[0.06]">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-end justify-between gap-4 mb-7">
              <div>
                <span className="section-eyebrow mb-2">Recomendados</span>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#F5F5F5]">
                  También te puede interesar
                </h2>
              </div>
              <Link
                href={`/productos?categoria=${encodeURIComponent(product.category)}`}
                className="hidden sm:inline-flex text-sm font-semibold text-[#A1A1AA] hover:text-[#F5F5F5] transition-colors focus-ring rounded-sm"
              >
                Ver más →
              </Link>
            </div>
            <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {related.map((p, idx) => (
                <ProductCard key={p.id} product={p} index={idx} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
