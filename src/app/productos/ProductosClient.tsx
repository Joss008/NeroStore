"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import type { Product, Category } from "@/lib/products";
import { useMergedProducts } from "@/lib/useProducts";
import { useCurrency } from "@/lib/currency";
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

  function handleResetFilters() {
    setSearch("");
    setOnlyInStock(false);
    setOnlyOffers(false);
    setSort("popular");
  }

  return (
    <div className="min-h-screen">
      {/* Page Header */}
      <section className="relative py-10 sm:py-14 px-4 sm:px-6 border-b border-white/[0.06]">
        <div className="max-w-6xl mx-auto">
          <nav
            aria-label="Ruta de navegación"
            className="flex items-center gap-2 text-xs text-[#71717A] mb-4"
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
            {currentCategory && (
              <>
                <span aria-hidden="true">/</span>
                <span className="text-[#F5F5F5]">{currentCategory.label}</span>
              </>
            )}
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="section-eyebrow mb-2">
                {currentCategory ? currentCategory.label : "NeroStore"}
              </span>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F5F5F5] tracking-tight">
                {currentCategory?.label || (categoria ? categoria : "Catálogo completo")}
              </h1>
              <p className="text-[#A1A1AA] max-w-xl text-sm sm:text-base mt-2">
                {currentCategory?.description ||
                  "Explora todas las frutas de Blox Fruits, gamepasses oficiales y servicios de farmeo disponibles en NeroStore."}
              </p>
            </div>

            <div className="text-xs sm:text-sm text-[#A1A1AA] tabular-nums shrink-0">
              {loaded ? (
                <span>
                  <strong className="text-[#F5F5F5]">{filtered.length}</strong>{" "}
                  {filtered.length === 1 ? "producto" : "productos"}
                </span>
              ) : (
                "Cargando inventario..."
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Catalog Controls & Grid */}
      <section className="py-8 sm:py-10 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="surface-card p-3.5 sm:p-4 mb-8 space-y-3.5">
            {/* Categories */}
            <div className="-mx-1 overflow-x-auto scrollbar-hide">
              <div className="flex gap-1.5 px-1 min-w-max">
                <Link
                  href="/productos"
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap focus-ring ${
                    !categoria
                      ? "bg-accent text-white shadow-accent-sm"
                      : "bg-[#1B1B1F] text-[#A1A1AA] border border-white/[0.08] hover:text-[#F5F5F5] hover:border-white/[0.18]"
                  }`}
                >
                  Todos
                </Link>
                {categories.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/productos?categoria=${encodeURIComponent(cat.slug)}`}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap focus-ring ${
                      categoria === cat.slug
                        ? "bg-accent text-white shadow-accent-sm"
                        : "bg-[#1B1B1F] text-[#A1A1AA] border border-white/[0.08] hover:text-[#F5F5F5] hover:border-white/[0.18]"
                    }`}
                  >
                    {cat.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Search + Filters + Sort */}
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
                  placeholder="Buscar productos, rarezas o categorías..."
                  aria-label="Buscar productos"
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
                  onChange={(e) => setSort(e.target.value as SortOption)}
                  aria-label="Ordenar productos"
                  className="select-base flex-1 sm:flex-none"
                >
                  <option value="popular">Más populares</option>
                  <option value="precio-asc">Menor precio</option>
                  <option value="precio-desc">Mayor precio</option>
                  <option value="nombre">Nombre: A - Z</option>
                </select>
              </div>
            </div>
          </div>

          <ProductsList
            products={filtered}
            loading={!loaded}
            onResetFilters={
              search || onlyInStock || onlyOffers ? handleResetFilters : undefined
            }
          />
        </div>
      </section>
    </div>
  );
}
