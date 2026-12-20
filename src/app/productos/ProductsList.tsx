"use client";

import type { Product } from "@/lib/products";
import ProductCard, { ProductCardSkeleton } from "@/components/ProductCard";

interface ProductsListProps {
  products: Product[];
  loading?: boolean;
  onResetFilters?: () => void;
}

export default function ProductsList({
  products,
  loading = false,
  onResetFilters,
}: ProductsListProps) {
  if (loading && products.length === 0) {
    return (
      <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {Array.from({ length: 8 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="surface-card p-12 text-center max-w-md mx-auto my-6">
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
            Limpiar filtros
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
      {products.map((product, idx) => (
        <ProductCard key={product.id} product={product} index={idx} />
      ))}
    </div>
  );
}
