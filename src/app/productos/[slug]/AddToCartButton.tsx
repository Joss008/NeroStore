"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart, type ProductMode } from "@/lib/cart";
import { useCurrency } from "@/lib/currency";
import { formatCurrency } from "@/lib/format";
import type { Currency } from "@/lib/products";

interface Props {
  productId: string;
  productName: string;
  slug: string;
  price: number;
  currency: Currency;
  mode?: ProductMode;
  image: string;
  category: string;
}

export default function AddToCartButton({
  productId,
  productName,
  slug,
  price,
  currency,
  mode = "permanente",
  image,
  category,
}: Props) {
  const router = useRouter();
  const { addItem, items } = useCart();
  const currentCurrency = useCurrency();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const inCart = items.find((i) => i.productId === productId && i.mode === mode);

  function handleAdd() {
    addItem({
      productId,
      productName,
      slug,
      price,
      currency,
      mode,
      image,
      category,
      notes: "",
      quantity,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  function buyNow() {
    addItem({
      productId,
      productName,
      slug,
      price,
      currency,
      mode,
      image,
      category,
      notes: "",
      quantity,
    });
    router.push("/carrito");
  }

  return (
    <div className="space-y-4">
      {/* Quantity & Subtotal */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0D0D0F] border border-white/[0.08] rounded-xl p-3.5">
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-[#A1A1AA]">Cantidad</span>
          <div className="flex items-center gap-1.5 bg-[#121214] border border-white/[0.1] rounded-lg p-1">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
              aria-label="Disminuir cantidad"
              className="w-7 h-7 rounded-md flex items-center justify-center text-[#A1A1AA] hover:text-[#F5F5F5] hover:bg-white/[0.06] disabled:opacity-35 transition-colors focus-ring"
            >
              −
            </button>
            <span className="w-8 text-center text-sm font-bold text-[#F5F5F5] tabular-nums">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(20, q + 1))}
              aria-label="Aumentar cantidad"
              className="w-7 h-7 rounded-md flex items-center justify-center text-[#A1A1AA] hover:text-[#F5F5F5] hover:bg-white/[0.06] transition-colors focus-ring"
            >
              +
            </button>
          </div>
        </div>

        <div className="text-right">
          <span className="block text-[11px] text-[#A1A1AA]">Subtotal</span>
          <span className="text-lg font-bold text-[#F5F5F5] tabular-nums">
            {formatCurrency(price * quantity, currentCurrency)}
          </span>
        </div>
      </div>

      {/* Primary Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={handleAdd}
          className={`py-3.5 px-5 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 active:scale-[0.98] focus-ring ${
            added
              ? "bg-[#22C55E] text-[#080808]"
              : "bg-[#1B1B1F] border border-white/[0.14] text-[#F5F5F5] hover:bg-[#232329] hover:border-white/[0.24]"
          }`}
        >
          {added ? (
            <>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>Agregado al carrito</span>
            </>
          ) : (
            <>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="m1 1 4 0 2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              <span>Agregar al carrito</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={buyNow}
          className="btn-primary py-3.5 px-5"
        >
          Comprar ahora
        </button>
      </div>

      {inCart && (
        <Link
          href="/carrito"
          className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#22C55E]/10 border border-[#22C55E]/25 text-xs text-[#22C55E] hover:bg-[#22C55E]/15 transition-colors focus-ring"
        >
          <span>
            Ya tienes <strong>{inCart.quantity}</strong> en tu carrito ({inCart.mode})
          </span>
          <span className="font-semibold">Ver carrito →</span>
        </Link>
      )}
    </div>
  );
}
