"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/lib/cart";
import { useCurrency } from "@/lib/currency";
import { formatCurrency } from "@/lib/format";
import { resolveProductPricing, type Product } from "@/lib/products";
import ProductImage from "@/components/ProductImage";
import QuickViewModal from "@/components/QuickViewModal";

interface ProductCardProps {
  product: Product;
  index?: number;
}

export default function ProductCard({ product, index }: ProductCardProps) {
  const { addItem } = useCart();
  const currency = useCurrency();
  const cardRef = useRef<HTMLElement>(null);
  const [added, setAdded] = useState(false);
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "40px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  function handlePointerMove(e: React.PointerEvent<HTMLElement>) {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    el.style.setProperty("--gx", `${x.toFixed(1)}%`);
    el.style.setProperty("--gy", `${y.toFixed(1)}%`);
  }

  const pricing = resolveProductPricing(product, currency);
  const price = pricing.defaultPrice;
  const originalPrice = product.originalPrices?.[currency];
  const hasDiscount = typeof originalPrice === "number" && originalPrice > price;
  const discount = hasDiscount
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0;

  const hasSecondaryPermanent =
    pricing.isFruit && pricing.hasPermanent && typeof pricing.permanentPrice === "number";
  const rarityClass = `rarity-${product.rarity.toLowerCase()}`;
  const detailHref = `/productos/${product.slug}`;

  function handleAddToCart() {
    if (!product.inStock) return;
    addItem({
      productId: product.id,
      productName: product.name,
      slug: product.slug,
      price,
      currency,
      mode: pricing.defaultMode,
      image: product.gradient,
      category: product.category,
      notes: "",
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  }

  const staggerDelay =
    typeof index === "number" ? `${Math.min(index, 7) * 45}ms` : "0ms";

  return (
    <>
      <article
        ref={cardRef}
        onPointerMove={handlePointerMove}
        className={`group relative surface-card surface-card-interactive overflow-hidden flex flex-col transition-all duration-500 ease-out hover:-translate-y-1.5 hover:border-white/[0.28] hover:shadow-card-hover ${
          inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
        } ${!product.inStock ? "opacity-75" : ""}`}
        style={{ transitionDelay: inView ? staggerDelay : "0ms" }}
      >
        {/* Subtle rarity-tinted backdrop inspired by Video 2 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-35 group-hover:opacity-55 transition-opacity duration-500"
          style={{ background: product.gradient }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/20 via-[#121214]/75 to-[#0E0E11]/95"
        />

        {/* Visual link to product detail (no nested interactive controls inside Link) */}
        <div className="relative z-10 aspect-[4/3] w-full overflow-hidden">
          <Link
            href={detailHref}
            className="block w-full h-full focus-ring"
            aria-label={`Ver detalles de ${product.name}`}
          >
            <ProductImage
              product={product}
              size="md"
              className="transition-transform duration-500 ease-out group-hover:scale-[1.07]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#121214]/85 via-transparent to-black/25 pointer-events-none"
            />
          </Link>

          {/* Top bar: Rarity + Discount */}
          <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-2 pointer-events-none">
            <span
              className={`text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-md border backdrop-blur-md ${rarityClass}`}
            >
              {product.rarity}
            </span>

            {hasDiscount && (
              <span className="text-[10px] font-bold tracking-wide px-2 py-1 rounded-md bg-accent text-white shadow-sm">
                -{discount}%
              </span>
            )}
          </div>

          {/* Quick View Trigger (sibling to Link, never nested) */}
          <button
            type="button"
            onClick={() => setQuickViewOpen(true)}
            aria-label={`Vista rápida de ${product.name}`}
            title="Vista rápida"
            className="absolute bottom-2.5 right-2.5 z-10 w-8 h-8 rounded-lg bg-black/55 hover:bg-black/80 backdrop-blur-md border border-white/20 text-white/85 hover:text-white flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all duration-200 focus-ring"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </button>

          {/* Out of stock veil */}
          {!product.inStock && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex items-center justify-center z-10 pointer-events-none">
              <span className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#F5F5F5] px-3 py-1.5 rounded-lg bg-[#121214]/90 border border-white/15">
                Agotado
              </span>
            </div>
          )}
        </div>

        {/* Card Body */}
        <div className="relative z-10 p-4 flex-1 flex flex-col justify-between gap-3.5">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span
                className={`inline-flex items-center gap-1.5 font-medium ${
                  product.inStock ? "text-[#22C55E]" : "text-[#A1A1AA]"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    product.inStock ? "bg-[#22C55E]" : "bg-[#71717A]"
                  }`}
                />
                {product.inStock ? "Disponible" : "Sin stock"}
              </span>

              {hasSecondaryPermanent && (
                <span className="text-[10px] text-[#A1A1AA] font-medium">
                  Físico · Perm.
                </span>
              )}
            </div>

            <h3 className="text-[15px] sm:text-base font-bold text-[#F5F5F5] leading-snug line-clamp-1">
              <Link
                href={detailHref}
                className="hover:text-accent-light transition-colors focus-ring rounded-sm"
              >
                {product.name}
              </Link>
            </h3>

            <p className="text-xs text-[#A1A1AA] line-clamp-2 leading-relaxed min-h-[2.25rem]">
              {product.shortDescription}
            </p>
          </div>

          {/* Price + Circular Add to Cart Button (Video 2 style) */}
          <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="text-lg sm:text-xl font-black text-[#F5F5F5] tabular-nums tracking-tight">
                  {formatCurrency(price, currency)}
                </span>
                {hasDiscount && (
                  <span className="text-xs text-[#71717A] line-through tabular-nums">
                    {formatCurrency(originalPrice, currency)}
                  </span>
                )}
              </div>
              {hasSecondaryPermanent && (
                <p className="text-[11px] text-[#A1A1AA] mt-0.5 tabular-nums truncate">
                  Perm. {formatCurrency(pricing.permanentPrice!, currency)}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!product.inStock}
              aria-label={
                product.inStock
                  ? `Agregar ${product.name} al carrito`
                  : `${product.name} agotado`
              }
              title={product.inStock ? "Agregar al carrito" : "Agotado"}
              className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 active:scale-95 focus-ring ${
                !product.inStock
                  ? "bg-white/[0.04] text-[#71717A] border border-white/[0.08] cursor-not-allowed"
                  : added
                    ? "bg-[#22C55E] text-[#080808] shadow-md scale-105"
                    : "bg-white text-[#080808] hover:bg-accent hover:text-white shadow-md"
              }`}
            >
              {added ? (
                <svg
                  width="16"
                  height="16"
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
              ) : (
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </article>

      <QuickViewModal
        product={quickViewOpen ? product : null}
        onClose={() => setQuickViewOpen(false)}
      />
    </>
  );
}

export function ProductCardSkeleton() {
  return (
    <div
      className="surface-card overflow-hidden flex flex-col"
      aria-hidden="true"
    >
      <div className="aspect-[4/3] w-full skeleton-shimmer" />
      <div className="p-4 space-y-3">
        <div className="h-3 w-20 rounded-md skeleton-shimmer" />
        <div className="h-4 w-3/4 rounded-md skeleton-shimmer" />
        <div className="h-3 w-full rounded-md skeleton-shimmer" />
        <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between">
          <div className="h-5 w-16 rounded-md skeleton-shimmer" />
          <div className="h-8 w-20 rounded-xl skeleton-shimmer" />
        </div>
      </div>
    </div>
  );
}
