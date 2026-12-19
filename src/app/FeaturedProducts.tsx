"use client";

import { useMemo } from "react";
import Link from "next/link";
import { products as allStaticProducts, type Product } from "@/lib/products";
import { useMergedProducts } from "@/lib/useProducts";
import { formatCurrency } from "@/lib/format";
import { useCurrency } from "@/lib/currency";
import ProductImage from "@/components/ProductImage";
import LiquidGlassCard from "@/components/LiquidGlassCard";

interface Props {
  products: Product[];
  type?: "offers" | "popular" | "newArrivals" | "custom";
}

export default function FeaturedProducts({ products: initialProducts, type = "custom" }: Props) {
  const { products: mergedProducts, loaded } = useMergedProducts(allStaticProducts);
  const currency = useCurrency();

  const displayProducts = useMemo(() => {
    if (!loaded) return initialProducts;

    if (type === "offers") {
      const discounted = mergedProducts.filter(
        (p) => p.originalPrices && Object.values(p.originalPrices).some((v) => typeof v === "number" && v > 0)
      );
      return discounted.slice(0, 8);
    }

    if (type === "popular") {
      const popular = mergedProducts.filter((p) => p.popular);
      const discounted = mergedProducts.filter(
        (p) => p.originalPrices && Object.values(p.originalPrices).some((v) => typeof v === "number" && v > 0)
      );
      const combined = [...popular, ...discounted];
      const unique = Array.from(new Map(combined.map((p) => [p.id, p])).values());
      return unique.slice(0, 8);
    }

    if (type === "newArrivals") {
      return [...mergedProducts].slice(-8).reverse();
    }

    // Por defecto: mapea los productos iniciales a su versión actualizada en tiempo real
    const mergedMap = new Map(mergedProducts.map((p) => [p.id, p]));
    return initialProducts
      .filter((p) => mergedMap.has(p.id))
      .map((p) => mergedMap.get(p.id)!);
  }, [loaded, mergedProducts, initialProducts, type]);

  if (displayProducts.length === 0) return null;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {displayProducts.map((product) => {
        const price = product.prices[currency];
        const originalPrice = product.originalPrices?.[currency];
        const hasDiscount = originalPrice && originalPrice > price;
        const discount = hasDiscount
          ? Math.round(((originalPrice! - price) / originalPrice!) * 100)
          : 0;

        return (
          <Link
            key={product.id}
            href={`/productos/${product.slug}`}
            className="group block"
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
                  <span className="text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full bg-black/35 backdrop-blur-md border border-white/25 text-white">
                    {product.rarity}
                  </span>

                  {hasDiscount && (
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-red-500 text-white shadow-md">
                      -{discount}%
                    </span>
                  )}
                </div>
              </div>

              <div className="relative z-10 p-4 flex-1 flex flex-col justify-between border-t border-white/15 bg-white/[0.04]">
                <div>
                  <h3 className="text-white text-base font-bold leading-tight mb-1 line-clamp-1">
                    {product.name}
                  </h3>
                  <p className="text-white/65 text-xs line-clamp-1 mb-3">
                    {product.shortDescription}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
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
                  <span className="px-3.5 py-1.5 rounded-full bg-white text-neutral-900 text-xs font-semibold shadow-md">
                    Ver →
                  </span>
                </div>
              </div>
            </LiquidGlassCard>
          </Link>
        );
      })}
    </div>
  );
}
