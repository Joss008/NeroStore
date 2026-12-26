"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import type { Product, Category } from "@/lib/products";
import { useMergedProducts } from "@/lib/useProducts";
import { useCurrency } from "@/lib/currency";
import ProductLineup, {
  CatalogViewSwitcher,
  type CatalogViewMode,
} from "@/components/ProductLineup";
import ProductsList from "./ProductsList";

type SortOption = "popular" | "precio-asc" | "precio-desc" | "nombre";

interface Props {
  staticProducts: Product[];
  categoria?: Category;
  buscar?: string;
  categories: { slug: Category; label: string; emoji: string; description: string }[];
}

export default function ProductosClient({
  staticProducts,
  categoria,
  buscar,
  categories,
}: Props) {
  const { products, loaded } = useMergedProducts(staticProducts);
  const currency = useCurrency();
  const [search, setSearch] = useState(buscar || "");
  const [sort, setSort] = useState<SortOption>("popular");
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [onlyOffers, setOnlyOffers] = useState(false);
  const [viewMode, setViewMode] = useState<CatalogViewMode>("fila");

  const filtered = useMemo(() => {
    let result = [...products];

    if (categoria) {
      result = result.filter((p) => p.category === categoria);
    }

    if (onlyInStock) {
      result = result.filter((p) => p.inStock);
    }

    if (onlyOffers) {
      result = result.filter(
        (p) =>
          p.originalPrices &&
          typeof p.originalPrices[currency] === "number" &&
          p.originalPrices[currency]! > p.prices[currency]
      );
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.rarity.toLowerCase().includes(q)
      );
    }

    switch (sort) {
      case "precio-asc":
        result.sort((a, b) => a.prices[currency] - b.prices[currency]);
        break;
      case "precio-desc":
        result.sort((a, b) => b.prices[currency] - a.prices[currency]);
        break;
      case "nombre":
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "popular":
      default:
        result.sort((a, b) => Number(!!b.popular) - Number(!!a.popular));
        break;
    }

    return result;
  }, [products, categoria, onlyInStock, onlyOffers, search, sort, currency]);

  const currentCategory = categories.find((c) => c.slug === categoria);
  const hasActiveFilters = Boolean(search.trim() || onlyInStock || onlyOffers);

  function handleResetFilters() {
    setSearch("");
    setOnlyInStock(false);
    setOnlyOffers(false);
    setSort("popular");
  }

  return (
    <div className="min-h-[calc(100svh-4.5rem)] flex flex-col justify-start py-5 sm:py-7 px-3 sm:px-6 lg:px-10">
      <div className="w-full max-w-[1600px] mx-auto space-y-4 sm:space-y-5">
        {/* Compact Editorial Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div className="flex items-center gap-3">
            <nav
              aria-label="Ruta de navegación"
              className="flex items-center gap-1.5 text-xs text-[#71717A]"
            >
              <Link
                href="/"
                className="hover:text-[#F5F5F5] transition-colors focus-ring rounded-sm"
              >
                Inicio
              </Link>
              <span aria-hidden="true">/</span>
              <Link
                href="/productos"
                className={
                  currentCategory
                    ? "hover:text-[#F5F5F5] transition-colors focus-ring rounded-sm"
                    : "text-[#F5F5F5] font-semibold"
                }
              >
                Catálogo
              </Link>
              {currentCategory && (
                <>
                  <span aria-hidden="true">/</span>
                  <span className="text-[#F5F5F5] font-semibold">
                    {currentCategory.label}
                  </span>
                </>
              )}
            </nav>

            <span className="hidden sm:inline-block w-1 h-1 rounded-full bg-white/20" />

            <span className="hidden sm:inline text-xs text-[#A1A1AA] tabular-nums">
              {loaded ? (
                <>
                  <strong className="text-[#F5F5F5]">{filtered.length}</strong>{" "}
                  {filtered.length === 1 ? "artículo" : "artículos"}
                </>
              ) : (
                "Sincronizando..."
              )}
            </span>
          </div>

          <CatalogViewSwitcher mode={viewMode} onChange={setViewMode} />
        </div>

        {/* Minimal Floating Filter Dock (Liquid Glass) */}
        <div className="rounded-3xl liquid-glass p-2.5 sm:p-3 space-y-2.5">
          <div className="flex flex-col lg:flex-row lg:items-center gap-2.5">
            {/* Category Pills (Horizontal Scroll) */}
            <div className="flex-1 overflow-x-auto scrollbar-hide">
              <div className="flex items-center gap-1.5 min-w-max">
                <Link
                  href="/productos"
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap focus-ring ${
                    !categoria
                      ? "bg-[#F5F5F5] text-[#080808] shadow-sm"
                      : "bg-white/[0.04] text-[#A1A1AA] border border-white/[0.07] hover:text-[#F5F5F5] hover:bg-white/[0.08]"
                  }`}
                >
                  Todos
                </Link>
                {categories.map((cat) => {
                  const active = categoria === cat.slug;
                  return (
                    <Link
                      key={cat.slug}
                      href={`/productos?categoria=${encodeURIComponent(cat.slug)}`}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap focus-ring ${
                        active
                          ? "bg-[#F5F5F5] text-[#080808] shadow-sm"
                          : "bg-white/[0.04] text-[#A1A1AA] border border-white/[0.07] hover:text-[#F5F5F5] hover:bg-white/[0.08]"
                      }`}
                    >
                      {cat.label}
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Right Controls: Search + Quick Toggles + Sort */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 lg:shrink-0">
              {/* Minimal Search Pill */}
              <div className="relative flex-1 sm:w-56 lg:w-60">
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
                  aria-label="Buscar productos"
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

              {/* Filter Chips */}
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
                onChange={(e) => setSort(e.target.value as SortOption)}
                aria-label="Ordenar productos"
                className="rounded-full bg-white/[0.05] border border-white/[0.09] px-3 py-1.5 text-xs font-semibold text-[#F5F5F5] focus:outline-none focus:border-white/30 cursor-pointer"
              >
                <option value="popular" className="bg-[#121216]">
                  Populares
                </option>
                <option value="precio-asc" className="bg-[#121216]">
                  Menor precio
                </option>
                <option value="precio-desc" className="bg-[#121216]">
                  Mayor precio
                </option>
                <option value="nombre" className="bg-[#121216]">
                  A - Z
                </option>
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-2.5 py-1.5 rounded-full text-[11px] font-semibold text-accent hover:text-accent-light transition-colors whitespace-nowrap focus-ring"
                >
                  Limpiar
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Full-Bleed Borderless Catalog Stage */}
      <section
        id="catalogo-grid"
        aria-label="Catálogo interactivo NeroStore"
        className="w-full flex-1 mt-2"
      >
        {viewMode !== "tarjetas" && (loaded || filtered.length > 0) ? (
          <ProductLineup
            products={filtered}
            viewMode={viewMode}
            fullscreen
            onResetFilters={hasActiveFilters ? handleResetFilters : undefined}
          />
        ) : (
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4">
            <ProductsList
              products={filtered}
              loading={!loaded}
              onResetFilters={hasActiveFilters ? handleResetFilters : undefined}
            />
          </div>
        )}
      </section>
    </div>
  );
}