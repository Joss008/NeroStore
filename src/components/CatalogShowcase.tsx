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
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="section-eyebrow mb-2">Catálogo NeroStore</span>
            <h2 className="section-title">Explora el inventario</h2>
          </div>

          <div className="flex items-center gap-4 text-xs text-[#A1A1AA]">
            <span className="tabular-nums">
              {loaded ? (
                <>
                  <strong className="text-[#F5F5F5]">{visible.length}</strong> de{" "}
                  <strong className="text-[#F5F5F5]">{filtered.length}</strong> productos
                </>
              ) : (
                "Sincronizando catálogo..."
              )}
            </span>
            <Link
              href="/productos"
              className="text-accent hover:text-accent-light font-semibold transition-colors focus-ring rounded-sm"
            >
              Ver catálogo completo →
            </Link>
          </div>
        </div>

        {/* Unified Filter & Search Toolbar */}
        <div className="surface-card p-3.5 sm:p-4 mb-8 space-y-3.5">
          {/* Categories */}
          <div className="-mx-1 overflow-x-auto scrollbar-hide">
            <div className="flex items-center gap-1.5 px-1 min-w-max">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("ALL");
                  setLimit(8);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap focus-ring ${
                  selectedCategory === "ALL"
                    ? "bg-accent text-white shadow-accent-sm"
                    : "bg-[#1B1B1F] text-[#A1A1AA] border border-white/[0.08] hover:text-[#F5F5F5] hover:border-white/[0.18]"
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
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap focus-ring ${
                      active
                        ? "bg-accent text-white shadow-accent-sm"
                        : "bg-[#1B1B1F] text-[#A1A1AA] border border-white/[0.08] hover:text-[#F5F5F5] hover:border-white/[0.18]"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Search, Filter Toggles & Sort */}
          <div className="flex flex-col md:flex-row gap-2.5">
            <div className="relative flex-1">
              <svg
                className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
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
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por fruta, gamepass, rareza o servicio..."
                aria-label="Buscar productos en el catálogo"
                className="input-base pl-10 pr-9 py-2.5"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md text-[#71717A] hover:text-[#F5F5F5] flex items-center justify-center focus-ring"
                >
                  ×
                </button>
              )}
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
              <button
                type="button"
                onClick={() => setOnlyInStock((v) => !v)}
                aria-pressed={onlyInStock}
                className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap focus-ring ${
                  onlyInStock
                    ? "bg-[#22C55E]/15 border-[#22C55E]/40 text-[#22C55E]"
                    : "bg-[#1B1B1F] border-white/[0.08] text-[#A1A1AA] hover:text-[#F5F5F5]"
                }`}
              >
                Disponibles
              </button>

              <button
                type="button"
                onClick={() => setOnlyOffers((v) => !v)}
                aria-pressed={onlyOffers}
                className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap focus-ring ${
                  onlyOffers
                    ? "bg-[#EAB308]/15 border-[#EAB308]/40 text-[#EAB308]"
                    : "bg-[#1B1B1F] border-white/[0.08] text-[#A1A1AA] hover:text-[#F5F5F5]"
                }`}
              >
                En oferta
              </button>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                aria-label="Ordenar productos"
                className="select-base flex-1 sm:flex-none"
              >
                <option value="popular">Más populares</option>
                <option value="price-asc">Precio: menor a mayor</option>
                <option value="price-desc">Precio: mayor a menor</option>
                <option value="name">Nombre: A - Z</option>
              </select>
            </div>
          </div>
        </div>

        {/* Grid / Loading / Empty State */}
        {!loaded && visible.length === 0 ? (
          <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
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

        {/* Load more / Full catalog actions */}
        {filtered.length > visible.length && (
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
