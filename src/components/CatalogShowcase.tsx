"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  categories,
  products as staticProducts,
  type Category,
} from "@/lib/products";
import { useMergedProducts } from "@/lib/useProducts";
import { useCurrency } from "@/lib/currency";
import ProductCard, { ProductCardSkeleton } from "@/components/ProductCard";
import ProductLineup, {
  CatalogViewSwitcher,
  type CatalogViewMode,
} from "@/components/ProductLineup";

type SortKey = "popular" | "price-asc" | "price-desc" | "name";

export default function CatalogShowcase() {
  const { products: mergedProducts, loaded } = useMergedProducts(staticProducts);
  const currency = useCurrency();

  const [selectedCategory, setSelectedCategory] = useState<Category | "ALL">("ALL");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortKey>("popular");
  const [onlyOffers, setOnlyOffers] = useState(false);
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [limit, setLimit] = useState(8);
  const [viewMode, setViewMode] = useState<CatalogViewMode>("fila");

  const filtered = useMemo(() => {
    let list = [...mergedProducts];

    if (selectedCategory !== "ALL") {
      list = list.filter((p) => p.category === selectedCategory);
    }

    if (onlyInStock) {
      list = list.filter((p) => p.inStock);
    }

    if (onlyOffers) {
      list = list.filter(
        (p) =>
          p.originalPrices &&
          typeof p.originalPrices[currency] === "number" &&
          p.originalPrices[currency]! > p.prices[currency]
      );
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.rarity.toLowerCase().includes(q)
      );
    }

    switch (sort) {
      case "price-asc":
        list.sort((a, b) => a.prices[currency] - b.prices[currency]);
        break;
      case "price-desc":
        list.sort((a, b) => b.prices[currency] - a.prices[currency]);
        break;
      case "name":
        list.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "popular":
      default:
        list.sort((a, b) => Number(!!b.popular) - Number(!!a.popular));
        break;
    }

    return list;
  }, [mergedProducts, selectedCategory, onlyInStock, onlyOffers, search, sort, currency]);

  const visible = filtered.slice(0, limit);
  const hasActiveFilters =
    selectedCategory !== "ALL" || search.trim() !== "" || onlyOffers || onlyInStock;

  function resetFilters() {
    setSelectedCategory("ALL");
    setSearch("");
    setOnlyOffers(false);
    setOnlyInStock(false);
    setLimit(8);
  }

  return (
    <section id="catalogo" className="py-14 sm:py-20 px-4 sm:px-6 scroll-mt-24">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="section-eyebrow mb-2">Catálogo NeroStore</span>
            <h2 className="section-title">Explora el inventario</h2>
          </div>

          <div className="flex flex-wrap items-center justify-between md:justify-end gap-3 sm:gap-4 text-xs text-[#A1A1AA]">
            <CatalogViewSwitcher mode={viewMode} onChange={setViewMode} />

            <div className="flex items-center gap-3">
              <span className="tabular-nums">
                {loaded ? (
                  viewMode === "tarjetas" ? (
                    <>
                      <strong className="text-[#F5F5F5]">{visible.length}</strong> de{" "}
                      <strong className="text-[#F5F5F5]">{filtered.length}</strong> productos
                    </>
                  ) : (
                    <>
                      <strong className="text-[#F5F5F5]">{filtered.length}</strong>{" "}
                      {filtered.length === 1 ? "producto" : "productos"}
                    </>
                  )
                ) : (
                  "Sincronizando catálogo..."
                )}
              </span>
              <Link
                href="/productos"
                className="text-accent hover:text-accent-light font-semibold transition-colors focus-ring rounded-sm"
              >
                Catálogo completo →
              </Link>
            </div>
          </div>
        </div>

        {/* Unified Floating Filter Dock */}
        <div className="rounded-2xl bg-[#0D0D11]/85 backdrop-blur-2xl border border-white/[0.08] p-2.5 sm:p-3 mb-6 shadow-[0_12px_40px_rgba(0,0,0,0.45)]">
          <div className="flex flex-col lg:flex-row lg:items-center gap-2.5">
            {/* Categories */}
            <div className="flex-1 overflow-x-auto scrollbar-hide">
              <div className="flex items-center gap-1.5 min-w-max">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("ALL");
                    setLimit(8);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap focus-ring ${
                    selectedCategory === "ALL"
                      ? "bg-[#F5F5F5] text-[#080808] shadow-sm"
                      : "bg-white/[0.04] text-[#A1A1AA] border border-white/[0.07] hover:text-[#F5F5F5] hover:bg-white/[0.08]"
                  }`}
                >
                  Todos ({mergedProducts.length})
                </button>
                {categories.map((cat) => {
                  const active = selectedCategory === cat.slug;
                  return (
                    <button
                      key={cat.slug}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat.slug);
                        setLimit(8);
                      }}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap focus-ring ${
                        active
                          ? "bg-[#F5F5F5] text-[#080808] shadow-sm"
                          : "bg-white/[0.04] text-[#A1A1AA] border border-white/[0.07] hover:text-[#F5F5F5] hover:bg-white/[0.08]"
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Search, Filter Toggles & Sort */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 lg:shrink-0">
              <div className="relative flex-1 sm:w-52 lg:w-56">
                <svg
                  className="w-3.5 h-3.5 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar fruta o ítem..."
                  aria-label="Buscar productos en el catálogo"
                  className="w-full rounded-full bg-white/[0.05] border border-white/[0.09] pl-8 pr-7 py-1.5 text-xs text-[#F5F5F5] placeholder:text-[#71717A] focus:outline-none focus:border-white/30 focus:bg-white/[0.08] transition-colors"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Limpiar búsqueda"
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full text-[#71717A] hover:text-[#F5F5F5] flex items-center justify-center focus-ring"
                  >
                    ×
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setOnlyInStock((v) => !v)}
                aria-pressed={onlyInStock}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all whitespace-nowrap focus-ring ${
                  onlyInStock
                    ? "bg-[#22C55E]/15 border-[#22C55E]/50 text-[#22C55E]"
                    : "bg-white/[0.04] border-white/[0.08] text-[#A1A1AA] hover:text-[#F5F5F5]"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    onlyInStock ? "bg-[#22C55E]" : "bg-[#71717A]"
                  }`}
                />
                En stock
              </button>

              <button
                type="button"
                onClick={() => setOnlyOffers((v) => !v)}
                aria-pressed={onlyOffers}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all whitespace-nowrap focus-ring ${
                  onlyOffers
                    ? "bg-[#EAB308]/15 border-[#EAB308]/50 text-[#EAB308]"
                    : "bg-white/[0.04] border-white/[0.08] text-[#A1A1AA] hover:text-[#F5F5F5]"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    onlyOffers ? "bg-[#EAB308]" : "bg-[#71717A]"
                  }`}
                />
                Ofertas
              </button>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                aria-label="Ordenar productos"
                className="rounded-full bg-white/[0.05] border border-white/[0.09] px-3 py-1.5 text-xs font-semibold text-[#F5F5F5] focus:outline-none focus:border-white/30 cursor-pointer"
              >
                <option value="popular" className="bg-[#121216]">
                  Populares
                </option>
                <option value="price-asc" className="bg-[#121216]">
                  Menor precio
                </option>
                <option value="price-desc" className="bg-[#121216]">
                  Mayor precio
                </option>
                <option value="name" className="bg-[#121216]">
                  A - Z
                </option>
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-2.5 py-1.5 rounded-full text-[11px] font-semibold text-accent hover:text-accent-light transition-colors whitespace-nowrap focus-ring"
                >
                  Limpiar
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Lineup / Floating Rows / Cards Grid */}
        {!loaded && filtered.length === 0 ? (
          <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : viewMode !== "tarjetas" ? (
          <ProductLineup
            products={filtered}
            viewMode={viewMode}
            onResetFilters={hasActiveFilters ? resetFilters : undefined}
          />
        ) : visible.length === 0 ? (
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
              Sin resultados
            </h3>
            <p className="text-sm text-[#A1A1AA] mb-5">
              No encontramos productos que coincidan con tus filtros actuales.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="btn-primary px-5 py-2.5 text-xs"
              >
                Restablecer filtros
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {visible.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        )}

        {/* Load more / Full catalog actions (for Cards view) */}
        {viewMode === "tarjetas" && filtered.length > visible.length && (
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setLimit((n) => n + 8)}
              className="btn-secondary"
            >
              Mostrar más ({filtered.length - visible.length} restantes)
            </button>
            <Link href="/productos" className="btn-primary">
              Ver catálogo completo →
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
