"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { useCurrency } from "@/lib/currency";
import { formatCurrency } from "@/lib/format";

export default function CartDrawer() {
  const {
    items,
    removeItem,
    updateQuantity,
    totalItems,
    totalPriceByCurrency,
    drawerOpen,
    openDrawer,
    closeDrawer,
    toast,
    dismissToast,
  } = useCart();
  const activeCurrency = useCurrency();

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen, closeDrawer]);

  const cartCurrency = items.length > 0 ? items[0].currency : activeCurrency;
  const totalForCurrency = totalPriceByCurrency[cartCurrency];

  return (
    <>
      {/* Floating Toast Notification on addItem */}
      {toast && !drawerOpen && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[80] max-w-sm w-[calc(100%-2rem)] sm:w-auto surface-elevated p-3.5 sm:p-4 flex items-center gap-3.5 animate-fade-in-up"
        >
          <span className="w-8 h-8 rounded-xl bg-[#22C55E]/15 border border-[#22C55E]/35 text-[#22C55E] flex items-center justify-center shrink-0">
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </span>

          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-[#F5F5F5] truncate">
              {toast.productName}{" "}
              {toast.quantity > 1 ? `(${toast.quantity}×)` : ""}
            </p>
            <p className="text-[11px] text-[#A1A1AA] capitalize">
              Agregado · {toast.mode}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              dismissToast();
              openDrawer();
            }}
            className="text-xs font-semibold text-accent hover:text-accent-light px-2.5 py-1.5 rounded-lg bg-accent/10 border border-accent/25 shrink-0 transition-colors focus-ring"
          >
            Ver carrito
          </button>
        </div>
      )}

      {/* Slide-over Cart Drawer */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Carrito lateral de NeroStore"
          className="fixed inset-0 z-[90] flex justify-end"
        >
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm animate-fade-in"
            onClick={closeDrawer}
          />

          <aside className="relative w-full max-w-md h-full surface-elevated rounded-none sm:rounded-l-2xl flex flex-col justify-between shadow-2xl border-y-0 border-r-0">
            {/* Header */}
            <div className="p-5 border-b border-white/[0.1] flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#F5F5F5]">
                  Tu carrito{" "}
                  <span className="text-sm font-medium text-[#A1A1AA] tabular-nums">
                    ({totalItems})
                  </span>
                </h2>
                <p className="text-xs text-[#A1A1AA]">NeroStore · Resumen rápido</p>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Cerrar carrito"
                className="w-8 h-8 rounded-lg bg-white/[0.06] border border-white/[0.12] text-[#A1A1AA] hover:text-[#F5F5F5] flex items-center justify-center transition-colors focus-ring"
              >
                ✕
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-white/[0.06] border border-white/[0.1] flex items-center justify-center text-[#A1A1AA]">
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <circle cx="9" cy="21" r="1" />
                      <circle cx="20" cy="21" r="1" />
                      <path d="m1 1 4 0 2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                    </svg>
                  </div>
                  <p className="text-sm font-semibold text-[#F5F5F5]">
                    Tu carrito está vacío
                  </p>
                  <p className="text-xs text-[#A1A1AA] max-w-xs">
                    Agrega frutas, gamepasses o servicios desde el catálogo para verlos aquí.
                  </p>
                  <Link
                    href="/productos"
                    onClick={closeDrawer}
                    className="btn-primary text-xs px-5 py-2.5 mt-2"
                  >
                    Explorar catálogo
                  </Link>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={`${item.productId}-${item.mode}`}
                    className="bg-black/30 border border-white/[0.1] rounded-xl p-3.5 flex gap-3"
                  >
                    <Link
                      href={`/productos/${item.slug}`}
                      onClick={closeDrawer}
                      className="w-14 h-14 rounded-lg overflow-hidden shrink-0 border border-white/[0.1]"
                    >
                      <div
                        className="w-full h-full flex items-center justify-center text-lg font-bold text-white"
                        style={{ background: item.image }}
                      >
                        {item.productName.charAt(0)}
                      </div>
                    </Link>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/productos/${item.slug}`}
                          onClick={closeDrawer}
                          className="text-sm font-bold text-[#F5F5F5] hover:text-accent-light truncate"
                        >
                          {item.productName}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeItem(item.productId, item.mode)}
                          aria-label={`Quitar ${item.productName}`}
                          className="text-[#71717A] hover:text-accent text-xs px-1 focus-ring rounded"
                        >
                          ✕
                        </button>
                      </div>

                      <p className="text-[11px] text-[#A1A1AA] capitalize mt-0.5">
                        {item.mode} · {item.currency}
                      </p>

                      <div className="flex items-center justify-between mt-2.5">
                        <div className="flex items-center gap-1 bg-black/40 border border-white/[0.1] rounded-lg p-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.productId, item.mode, item.quantity - 1)
                            }
                            disabled={item.quantity <= 1}
                            aria-label="Disminuir"
                            className="w-6 h-6 rounded flex items-center justify-center text-xs text-[#A1A1AA] hover:text-white disabled:opacity-30"
                          >
                            −
                          </button>
                          <span className="w-6 text-center text-xs font-semibold text-[#F5F5F5] tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.productId, item.mode, item.quantity + 1)
                            }
                            aria-label="Aumentar"
                            className="w-6 h-6 rounded flex items-center justify-center text-xs text-[#A1A1AA] hover:text-white"
                          >
                            +
                          </button>
                        </div>

                        <span className="text-sm font-bold text-[#F5F5F5] tabular-nums">
                          {formatCurrency(item.price * item.quantity, item.currency)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="p-5 border-t border-white/[0.1] space-y-3 bg-black/30">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-medium text-[#A1A1AA]">
                    Subtotal ({cartCurrency})
                  </span>
                  <span className="text-xl font-bold text-[#F5F5F5] tabular-nums">
                    {formatCurrency(totalForCurrency, cartCurrency)}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href="/productos"
                    onClick={closeDrawer}
                    className="btn-secondary py-2.5 text-xs"
                  >
                    Seguir viendo
                  </Link>
                  <Link
                    href="/carrito"
                    onClick={closeDrawer}
                    className="btn-primary py-2.5 text-xs"
                  >
                    Ir al pago →
                  </Link>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );
}
