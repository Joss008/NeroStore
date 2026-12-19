"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  categories,
  products as staticProducts,
  type Category,
  type Product,
} from "@/lib/products";
import { useMergedProducts } from "@/lib/useProducts";
import { useCurrency } from "@/lib/currency";
import { formatCurrency } from "@/lib/format";
import { useCart } from "@/lib/cart";
import ProductImage from "@/components/ProductImage";
import LiquidGlassCard from "@/components/LiquidGlassCard";

type SortKey = "popular" | "price-asc" | "price-desc" | "name";

export default function CatalogShowcase() {
  const { products: mergedProducts } = useMergedProducts(staticProducts);
  const currency = useCurrency();
  const { addItem } = useCart();

  const [selectedCategory, setSelectedCategory] = useState<Category | "ALL">("ALL");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortKey>("popular");
  const [onlyOffers, setOnlyOffers] = useState(false);
  const [limit, setLimit] = useState(12);
  const [addedId, setAddedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let list = [...mergedProducts];

    if (selectedCategory !== "ALL") {
      list = list.filter((p) => p.category === selectedCategory);
    }

    if (onlyOffers) {
      list = list.filter(
        (p) =>
          p.originalPrices &&
          Object.values(p.originalPrices).some((v) => typeof v === "number" && v > 0)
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
  }, [mergedProducts, selectedCategory, onlyOffers, search, sort, currency]);

  const visible = filtered.slice(0, limit);

  function handleQuickAdd(e: React.MouseEvent, product: Product) {
    e.preventDefault();
    e.stopPropagation();
    if (!product.inStock) return;

    addItem({
      productId: product.id,
      productName: product.name,
      slug: product.slug,
      price: product.prices[currency],
      currency,
      mode: "permanente",
      image: product.gradient,
      category: product.category,
      notes: "",
    });
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1500);
  }

  return (
    <section id="catalogo" className="py-12 sm:py-16 px-4 sm:px-6 relative">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-[10px] sm:text-xs font-semibold tracking-[0.22em] uppercase block mb-2 text-accent">
              Catálogo Interactivo
            </span>
            <h2
              className="text-3xl sm:text-4xl font-bold text-white"
              style={{ fontFamily: "var(--font-cormorant)" }}
            >
              Explora todo el inventario
            </h2>
          </div>
          <div className="flex items-center gap-3 text-xs text-white/50">
            <span>
              Mostrando <strong className="text-white">{visible.length}</strong> de{" "}
              <strong className="text-white">{filtered.length}</strong> artículos
            </span>
            <Link
              href="/productos"
              className="text-accent hover:text-accent-light font-semibold transition-colors"
            >
              Vista completa →
            </Link>
          </div>
        </div>

        {/* Liquid Glass Control Bar */}
        <div className="liquid-glass rounded-2xl p-3 sm:p-4 mb-6 space-y-3">
          {/* Category Pills */}
          <div className="-mx-1 overflow-x-auto scrollbar-hide">
            <div className="flex items-center gap-1.5 px-1 min-w-max">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("ALL");
                  setLimit(12);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
                  selectedCategory === "ALL"
                    ? "bg-accent text-white glow-red"
                    : "bg-white/5 text-white/65 border border-white/10 hover:text-white hover:border-white/25"
                }`}
              >
                Todo ({mergedProducts.length})
              </button>
              {categories.map((cat) => {
                const active = selectedCategory === cat.slug;
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat.slug);
                      setLimit(12);
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
                      active
                        ? "bg-accent text-white glow-red"
                        : "bg-white/5 text-white/65 border border-white/10 hover:text-white hover:border-white/25"
                    }`}
                  >
                    {cat.emoji} {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Search + Filters */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <svg
                className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar fruta, gamepass o servicio..."
                className="w-full bg-black/40 border border-white/10 focus:border-accent/60 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:outline-none transition-colors"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setOnlyOffers((v) => !v)}
                className={`px-3.5 py-2.5 rounded-xl text-xs font-medium border transition-all whitespace-nowrap ${
                  onlyOffers
                    ? "bg-amber-500/20 border-amber-400/50 text-amber-300"
                    : "bg-black/40 border-white/10 text-white/65 hover:text-white hover:border-white/20"
                }`}
              >
                🔥 Solo ofertas
              </button>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                aria-label="Ordenar catálogo"
                className="bg-black/50 border border-white/10 focus:border-accent/60 rounded-xl px-3 py-2.5 text-xs text-white/85 focus:outline-none"
              >
                <option value="popular">Más populares</option>
                <option value="price-asc">Precio: menor a mayor</option>
                <option value="price-desc">Precio: mayor a menor</option>
                <option value="name">Nombre: A - Z</option>
              </select>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        {visible.length === 0 ? (
          <LiquidGlassCard className="rounded-3xl p-12 text-center">
            <div className="text-4xl mb-3">🔍</div>
            <p className="text-white/80 font-medium mb-1">
              No encontramos artículos con ese filtro
            </p>
            <p className="text-white/45 text-xs mb-4">
              Prueba limpiando la búsqueda o cambiando de categoría.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("ALL");
                setSearch("");
                setOnlyOffers(false);
              }}
              className="px-4 py-2 rounded-full bg-accent text-white text-xs font-semibold"
            >
              Restablecer filtros
            </button>
          </LiquidGlassCard>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            {visible.map((product) => {
              const price = product.prices[currency];
              const originalPrice = product.originalPrices?.[currency];
              const hasDiscount = !!originalPrice && originalPrice > price;
              const discount = hasDiscount
                ? Math.round(((originalPrice! - price) / originalPrice!) * 100)
                : 0;
              const hasPhysical =
                !!product.physicalPrices &&
                Object.values(product.physicalPrices).some(
                  (v) => typeof v === "number" && v > 0
                );
              const rarityClass = `rarity-${product.rarity.toLowerCase()}`;
              const isAdded = addedId === product.id;

              return (
                <Link
                  key={product.id}
                  href={`/productos/${product.slug}`}
                  className={`block group ${!product.inStock ? "opacity-65" : ""}`}
                >
                  <LiquidGlassCard className="rounded-3xl overflow-hidden h-full flex flex-col">
                    {/* Top Visual Stage (clean, never covered by text) */}
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <ProductImage
                        product={product}
                        size="md"
                        className="group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15" />

                      {/* Top Translucent Pills */}
                      <div className="absolute top-3 left-3 right-3 z-10 flex items-start justify-between gap-2">
                        <span className="text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full bg-black/35 backdrop-blur-md border border-white/25 text-white">
                          {product.rarity}
                        </span>

                        {hasDiscount ? (
                          <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-red-500 text-white shadow-md">
                            -{discount}%
                          </span>
                        ) : (
                          hasPhysical && (
                            <span className="text-[9px] font-medium tracking-wider uppercase px-2 py-1 rounded-full bg-black/35 backdrop-blur-md border border-white/20 text-white/90">
                              Perm · Físico
                            </span>
                          )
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

                    {/* Bottom Liquid Glass Details */}
                    <div className="relative z-10 p-4 flex-1 flex flex-col justify-between border-t border-white/15 bg-white/[0.04]">
                      <div>
                        <h3 className="text-white text-base font-bold leading-tight line-clamp-1 mb-1">
                          {product.name}
                        </h3>
                        <p className="text-white/65 text-xs line-clamp-2 mb-3.5 leading-relaxed">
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

                        {product.inStock && (
                          <button
                            type="button"
                            onClick={(e) => handleQuickAdd(e, product)}
                            aria-label={`Agregar ${product.name} al carrito`}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all shadow-md flex-shrink-0 ${
                              isAdded
                                ? "bg-emerald-500 text-white"
                                : "bg-white text-neutral-900 hover:bg-white/90"
                            }`}
                          >
                            {isAdded ? "✓ Listo" : "Agregar →"}
                          </button>
                        )}
                      </div>
                    </div>
                  </LiquidGlassCard>
                </Link>
              );
            })}
          </div>
        )}

        {/* Load more / Full catalog CTA */}
        {filtered.length > visible.length && (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setLimit((n) => n + 12)}
              className="liquid-glass-pill text-white hover:border-white/30 text-sm font-semibold px-6 py-2.5 rounded-full transition-all"
            >
              Cargar más ({filtered.length - visible.length} restantes)
            </button>
            <Link
              href="/productos"
              className="bg-accent hover:bg-accent-light text-white text-sm font-semibold px-6 py-2.5 rounded-full transition-all glow-red"
            >
              Ir al catálogo completo →
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
