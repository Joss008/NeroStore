"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import { useCurrency } from "@/lib/currency";
import { formatCurrency } from "@/lib/format";
import type { Product } from "@/lib/products";
import ProductImage from "@/components/ProductImage";
import LiquidGlassCard from "@/components/LiquidGlassCard";

export default function ProductsList({ products }: { products: Product[] }) {
  if (products.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="w-16 h-16 rounded-full bg-scene-900 border border-white/10 flex items-center justify-center mx-auto mb-4 text-3xl">
          📦
        </div>
        <p className="text-white/40 mb-2">No se encontraron productos.</p>
        <p className="text-white/30 text-xs">Intenta con otra búsqueda o categoría.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const currency = useCurrency();
  const [added, setAdded] = useState(false);
  const price = product.prices[currency];
  const originalPrice = product.originalPrices?.[currency];
  const hasDiscount = originalPrice && originalPrice > price;
  const discount = hasDiscount
    ? Math.round(((originalPrice! - price) / originalPrice!) * 100)
    : 0;

  const hasPhysical = !!product.physicalPrices && Object.values(product.physicalPrices).some((v) => typeof v === "number" && v > 0);
  const physicalPrice = hasPhysical ? product.physicalPrices![currency] : undefined;

  function handleAdd(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!product.inStock) return;

    addItem({
      productId: product.id,
      productName: product.name,
      slug: product.slug,
      price,
      currency,
      mode: "permanente",
      image: product.gradient,
      category: product.category,
      notes: "",
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  const rarityClass = `rarity-${product.rarity.toLowerCase()}`;

  return (
    <Link
      href={`/productos/${product.slug}`}
      className={`group block ${!product.inStock ? "opacity-60" : ""}`}
    >
      <LiquidGlassCard className="rounded-3xl overflow-hidden h-full flex flex-col">
        <div className="relative aspect-[4/3] overflow-hidden">
          <ProductImage
            product={product}
            size="md"
            className="group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15" />

          <div className="absolute top-3 left-3 right-3 z-10 flex items-start justify-between gap-2">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full bg-black/35 backdrop-blur-md border border-white/25 text-white">
                {product.rarity}
              </span>
              {hasPhysical && (
                <span className="text-[9px] font-medium tracking-wider uppercase px-2 py-0.5 rounded-full bg-black/35 text-white/90 border border-white/20 backdrop-blur-md">
                  Perm · Físico
                </span>
              )}
            </div>

            {hasDiscount && (
              <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-red-500 text-white shadow-md">
                -{discount}%
              </span>
            )}
          </div>

          {!product.inStock && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-20">
              <span className="text-white font-bold text-xs tracking-widest uppercase px-3.5 py-1.5 rounded-full border border-white/30 bg-black/40">
                Agotado
              </span>
            </div>
          )}
        </div>

        <div className="relative z-10 p-4 flex-1 flex flex-col justify-between border-t border-white/15 bg-white/[0.04]">
          <div>
            <h3 className="text-white text-base font-bold leading-tight mb-1 line-clamp-1">
              {product.name}
            </h3>
            <p className="text-white/65 text-xs line-clamp-2 mb-3.5 leading-relaxed">
              {product.shortDescription}
            </p>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
            <div>
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="text-white font-bold text-base tabular-nums">
                  {formatCurrency(price, currency)}
                </span>
                {hasDiscount && (
                  <span className="text-white/40 text-[11px] line-through tabular-nums">
                    {formatCurrency(originalPrice!, currency)}
                  </span>
                )}
              </div>
              {hasPhysical && physicalPrice && (
                <div className="text-[10px] text-white/60">
                  Físico desde {formatCurrency(physicalPrice, currency)}
                </div>
              )}
            </div>

            {product.inStock && (
              <button
                onClick={handleAdd}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all shadow-md flex-shrink-0 ${
                  added
                    ? "bg-emerald-500 text-white"
                    : "bg-white text-neutral-900 hover:bg-white/90"
                }`}
                aria-label="Agregar al carrito"
              >
                {added ? "✓ Listo" : "Agregar →"}
              </button>
            )}
          </div>
        </div>
      </LiquidGlassCard>
    </Link>
  );
}