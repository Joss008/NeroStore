"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { products as staticProducts } from "@/lib/products";
import { useMergedProducts } from "@/lib/useProducts";
import { useCurrency } from "@/lib/currency";
import { formatCurrency } from "@/lib/format";
import ProductImage from "@/components/ProductImage";

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
}

export default function SearchModal({ open, onClose }: SearchModalProps) {
  const { products } = useMergedProducts(staticProducts);
  const currency = useCurrency();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.filter((p) => p.popular).slice(0, 6);
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.rarity.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [products, query]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Buscador global de NeroStore"
      className="fixed inset-0 z-[95] flex items-start justify-center pt-16 sm:pt-24 p-4 modal-overlay animate-fade-in"
      onClick={onClose}
    >
      <div
        className="surface-elevated max-w-xl w-full overflow-hidden animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 border-b border-white/[0.1] flex items-center gap-3">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-[#A1A1AA] shrink-0"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar fruta, gamepass o servicio en NeroStore..."
            aria-label="Buscar en NeroStore"
            className="w-full bg-transparent text-sm sm:text-base text-[#F5F5F5] placeholder:text-[#71717A] focus:outline-none"
            autoFocus
          />
          <button
            type="button"
            onClick={onClose}
            className="text-[11px] font-mono text-[#A1A1AA] bg-white/[0.06] border border-white/[0.12] px-2 py-1 rounded-md hover:text-white focus-ring"
          >
            ESC
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3 space-y-1.5">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#71717A] px-2 py-1">
            {query.trim() ? `Resultados (${results.length})` : "Populares en NeroStore"}
          </p>

          {results.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#A1A1AA]">
              No encontramos coincidencias para &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map((item) => (
              <Link
                key={item.id}
                href={`/productos/${item.slug}`}
                onClick={onClose}
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/[0.07] transition-colors focus-ring"
              >
                <div className="relative w-11 h-11 rounded-lg overflow-hidden shrink-0 border border-white/[0.1]">
                  <ProductImage product={item} size="sm" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-[#F5F5F5] truncate">
                    {item.name}
                  </p>
                  <p className="text-[11px] text-[#A1A1AA] truncate">
                    {item.rarity} · {item.category}
                  </p>
                </div>
                <span className="text-sm font-bold text-[#F5F5F5] tabular-nums shrink-0">
                  {formatCurrency(item.prices[currency], currency)}
                </span>
              </Link>
            ))
          )}
        </div>

        <div className="px-4 py-2.5 border-t border-white/[0.08] flex items-center justify-between text-[11px] text-[#71717A]">
          <span>Atajo: Ctrl + K</span>
          <Link
            href={query.trim() ? `/productos?buscar=${encodeURIComponent(query)}` : "/productos"}
            onClick={onClose}
            className="text-accent hover:text-accent-light font-semibold"
          >
            Ver todo en catálogo →
          </Link>
        </div>
      </div>
    </div>
  );
}
