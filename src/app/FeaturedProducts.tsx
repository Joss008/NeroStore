"use client";

import { useMemo } from "react";
import { products as allStaticProducts, type Product } from "@/lib/products";
import { useMergedProducts } from "@/lib/useProducts";
import { useCurrency } from "@/lib/currency";
import ProductCard from "@/components/ProductCard";

interface Props {
  products: Product[];
  type?: "offers" | "popular" | "newArrivals" | "custom";
}

export default function FeaturedProducts({
  products: initialProducts,
  type = "custom",
}: Props) {
  const { products: mergedProducts, loaded } = useMergedProducts(allStaticProducts);
  const currency = useCurrency();

  const displayProducts = useMemo(() => {
    if (!loaded) return initialProducts;

    if (type === "offers") {
      return mergedProducts
        .filter(
          (p) =>
            p.originalPrices &&
            typeof p.originalPrices[currency] === "number" &&
            p.originalPrices[currency]! > p.prices[currency]
        )
        .slice(0, 4);
    }

    if (type === "popular") {
      const popular = mergedProducts.filter((p) => p.popular);
      const discounted = mergedProducts.filter(
        (p) =>
          p.originalPrices &&
          typeof p.originalPrices[currency] === "number" &&
          p.originalPrices[currency]! > p.prices[currency]
      );
      const combined = [...popular, ...discounted];
      const unique = Array.from(new Map(combined.map((p) => [p.id, p])).values());
      return unique.slice(0, 8);
    }

    if (type === "newArrivals") {
      return [...mergedProducts].slice(-4).reverse();
    }

    const mergedMap = new Map(mergedProducts.map((p) => [p.id, p]));
    return initialProducts
      .filter((p) => mergedMap.has(p.id))
      .map((p) => mergedMap.get(p.id)!);
  }, [loaded, mergedProducts, initialProducts, type, currency]);

  if (displayProducts.length === 0) return null;

  return (
    <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
      {displayProducts.map((product, idx) => (
        <ProductCard key={product.id} product={product} index={idx} />
      ))}
    </div>
  );
}
