"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { resolveProductPricing, type Product } from "@/lib/products";
import { useCurrency } from "@/lib/currency";
import { formatCurrency } from "@/lib/format";
import { useCart, type ProductMode } from "@/lib/cart";
import ProductImage from "@/components/ProductImage";

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export default function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  const currency = useCurrency();
  const { addItem } = useCart();
  const [mode, setMode] = useState<ProductMode>("fisico");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product) {
      setMode(product.category.endsWith("Fruits") ? "fisico" : "permanente");
    }
    setQuantity(1);
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [product, onClose]);

  if (!product) return null;

  const pricing = resolveProductPricing(product, currency);
  const canTogglePermanent =
    pricing.isFruit && pricing.hasPermanent && typeof pricing.permanentPrice === "number";
  const activeMode: ProductMode = canTogglePermanent
    ? mode
    : pricing.defaultMode;
  const unitPrice =
    activeMode === "permanente" && typeof pricing.permanentPrice === "number"
      ? pricing.permanentPrice
      : pricing.defaultPrice;

  const originalPrice =
    activeMode === pricing.defaultMode ? product.originalPrices?.[currency] : undefined;
  const hasDiscount = typeof originalPrice === "number" && originalPrice > unitPrice;
  const rarityClass = `rarity-${product.rarity.toLowerCase()}`;

  function handleAdd() {
    if (!product || !product.inStock) return;
    addItem({
      productId: product.id,
      productName: product.name,
      slug: product.slug,
      price: unitPrice,
      currency,
      mode: activeMode,
      image: product.gradient,
      category: product.category,
      notes: "",
      quantity,
    });
    onClose();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quickview-title"
      className="fixed inset-0 z-[85] flex items-center justify-center p-4 modal-overlay animate-fade-in"
      onClick={onClose}
    >
      <div
        className="surface-elevated max-w-2xl w-full overflow-hidden animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="grid grid-cols-1 sm:grid-cols-12">
          {/* Left Visual */}
          <div className="sm:col-span-5 relative aspect-[4/3] sm:aspect-auto min-h-[220px] bg-[#0D0D0F]">
            <ProductImage product={product} size="lg" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />
            <span
              className={`absolute top-3 left-3 text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-md border backdrop-blur-md ${rarityClass}`}
            >
              {product.rarity}
            </span>
          </div>

          {/* Right Info */}
          <div className="sm:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-medium text-[#A1A1AA]">
                    {product.category}
                  </p>
                  <h2
                    id="quickview-title"
                    className="text-xl sm:text-2xl font-bold text-[#F5F5F5] mt-0.5"
                  >
                    {product.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Cerrar vista rápida"
                  className="w-8 h-8 rounded-lg bg-white/[0.06] border border-white/[0.12] text-[#A1A1AA] hover:text-[#F5F5F5] flex items-center justify-center shrink-0 focus-ring"
                >
                  ✕
                </button>
              </div>

              <p className="text-xs sm:text-sm text-[#A1A1AA] leading-relaxed line-clamp-3">
                {product.description}
              </p>

              {/* Mode Selector */}
              {canTogglePermanent && (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setMode("fisico")}
                    className={`p-2.5 rounded-xl border text-left transition-all focus-ring ${
                      activeMode === "fisico"
                        ? "bg-accent/15 border-accent text-[#F5F5F5]"
                        : "bg-black/30 border-white/[0.1] text-[#A1A1AA]"
                    }`}
                  >
                    <span className="block text-xs font-bold">Físico</span>
                    <span className="text-[11px] tabular-nums">
                      {formatCurrency(pricing.physicalPrice!, currency)}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("permanente")}
                    className={`p-2.5 rounded-xl border text-left transition-all focus-ring ${
                      activeMode === "permanente"
                        ? "bg-accent/15 border-accent text-[#F5F5F5]"
                        : "bg-black/30 border-white/[0.1] text-[#A1A1AA]"
                    }`}
                  >
                    <span className="block text-xs font-bold">Permanente</span>
                    <span className="text-[11px] tabular-nums">
                      {formatCurrency(pricing.permanentPrice!, currency)}
                    </span>
                  </button>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-white/[0.1] space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                    Total ({currency})
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl font-bold text-[#F5F5F5] tabular-nums">
                      {formatCurrency(unitPrice * quantity, currency)}
                    </span>
                    {hasDiscount && (
                      <span className="text-xs text-[#71717A] line-through tabular-nums">
                        {formatCurrency(originalPrice! * quantity, currency)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 bg-black/40 border border-white/[0.12] rounded-lg p-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    aria-label="Disminuir"
                    className="w-7 h-7 rounded flex items-center justify-center text-[#A1A1AA] hover:text-white disabled:opacity-30"
                  >
                    −
                  </button>
                  <span className="w-6 text-center text-xs font-bold text-[#F5F5F5] tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    aria-label="Aumentar"
                    className="w-7 h-7 rounded flex items-center justify-center text-[#A1A1AA] hover:text-white"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Link
                  href={`/productos/${product.slug}`}
                  onClick={onClose}
                  className="btn-secondary py-2.5 text-xs"
                >
                  Ver ficha completa
                </Link>
                <button
                  type="button"
                  disabled={!product.inStock}
                  onClick={handleAdd}
                  className="btn-primary py-2.5 text-xs"
                >
                  {product.inStock ? "Agregar al carrito" : "Agotado"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
