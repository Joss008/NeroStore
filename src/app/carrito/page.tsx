"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { useAuth } from "@/lib/auth";
import { useCurrency } from "@/lib/currency";
import { createOrder } from "@/lib/orders";
import { formatCurrency, CURRENCY_CODES } from "@/lib/format";
import { usePaymentMethods, type PaymentMethod } from "@/lib/paymentMethods";
import type { Currency } from "@/lib/products";
import LoginModal from "@/components/LoginModal";

const MAX_RECEIPT_BYTES = 2 * 1024 * 1024;
const CURRENCY_BY_COUNTRY: Record<string, string> = { PE: "PEN", MX: "MXN", CO: "COP" };

function methodHasDetails(m: PaymentMethod | null): boolean {
  return !!(m && (m.accountNumber || m.imageData || m.imageUrl));
}

const RECEIPT_MAX_DIMENSION = 1200;
const RECEIPT_JPEG_QUALITY = 0.7;

async function compressReceipt(dataUrl: string): Promise<string> {
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("No se pudo leer la imagen"));
      el.src = dataUrl;
    });
    const scale = Math.min(1, RECEIPT_MAX_DIMENSION / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) return dataUrl;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const out = canvas.toDataURL("image/jpeg", RECEIPT_JPEG_QUALITY);
    return out.length < dataUrl.length ? out : dataUrl;
  } catch {
    return dataUrl;
  }
}

function CheckoutSteps({ current }: { current: 1 | 2 | 3 }) {
  const steps = [
    { num: 1, label: "Carrito" },
    { num: 2, label: "Pago" },
    { num: 3, label: "Confirmación" },
  ] as const;

  return (
    <ol className="flex items-center gap-2 sm:gap-3 text-xs" aria-label="Progreso de compra">
      {steps.map((step, idx) => {
        const active = step.num === current;
        const done = step.num < current;
        return (
          <li key={step.num} className="flex items-center gap-2">
            <span
              className={`w-6 h-6 rounded-lg flex items-center justify-center text-[11px] font-bold tabular-nums border ${
                done
                  ? "bg-[#22C55E]/15 border-[#22C55E]/40 text-[#22C55E]"
                  : active
                    ? "bg-accent border-accent text-white"
                    : "bg-[#121214] border-white/[0.1] text-[#71717A]"
              }`}
            >
              {done ? "✓" : step.num}
            </span>
            <span
              className={`font-medium ${
                active ? "text-[#F5F5F5]" : done ? "text-[#A1A1AA]" : "text-[#71717A]"
              }`}
            >
              {step.label}
            </span>
            {idx < steps.length - 1 && (
              <span className="w-4 sm:w-6 h-px bg-white/[0.1]" aria-hidden="true" />
            )}
          </li>
        );
      })}
    </ol>
  );
}

export default function CarritoPage() {
  const {
    items,
    removeItem,
    updateQuantity,
    updateNotes,
    clearCart,
    totalItems,
    totalPriceByCurrency,
  } = useCart();
  const { isAuthenticated, user } = useAuth();
  const currency = useCurrency();
  const { methods } = usePaymentMethods();

  const [loginOpen, setLoginOpen] = useState(false);
  const [notes, setNotes] = useState("");
  const [payStep, setPayStep] = useState<"cart" | "pay">("cart");
  const [paymentMethodId, setPaymentMethodId] = useState<string | null>(null);
  const [receiptData, setReceiptData] = useState<string | null>(null);
  const [paymentError, setPaymentError] = useState("");
  const [qrLightbox, setQrLightbox] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ code: string } | null>(null);

  const visibleMethods = methods.filter((m) => m.enabled !== false);
  const userCurrency = user ? CURRENCY_BY_COUNTRY[user.countryCode] : undefined;
  const countryMethods = userCurrency
    ? visibleMethods.filter((m) => !m.currency || m.currency === userCurrency)
    : visibleMethods;
  const checkoutMethods = countryMethods.length > 0 ? countryMethods : visibleMethods;
  const selectedMethod =
    checkoutMethods.find((m) => m.id === paymentMethodId) || checkoutMethods[0] || null;
  const selectedHasDetails = methodHasDetails(selectedMethod);

  useEffect(() => {
    if (!qrLightbox) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setQrLightbox(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [qrLightbox]);

  async function submitOrder(receipt: string | null) {
    if (items.length === 0 || !user || submitting) return;
    setPaymentError("");
    setSubmitting(true);
    try {
      const order = await createOrder(
        {
          name: user.name,
          phone: user.phone,
          countryCode: user.countryCode,
          countryFlag: user.countryFlag,
        },
        items,
        selectedMethod?.name || "Otro (a coordinar)",
        notes,
        {
          paymentMethodId: selectedMethod?.id,
          receiptImageData: receipt || undefined,
        }
      );
      setResult({ code: order.code });
      clearCart();
      setNotes("");
      setReceiptData(null);
    } catch {
      setPaymentError("No se pudo enviar el pedido. Intenta de nuevo.");
    } finally {
      setSubmitting(false);
    }
  }

  function handlePagar(e: React.FormEvent) {
    e.preventDefault();
    if (items.length === 0 || !user || !selectedMethod) return;
    setPaymentError("");
    setPayStep("pay");
  }

  function handleReceiptUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setPaymentError("El comprobante debe ser una imagen (PNG, JPG, etc).");
      return;
    }
    if (file.size > MAX_RECEIPT_BYTES) {
      setPaymentError(
        "La imagen es muy grande (máx. 2 MB). Comprime la imagen e inténtalo de nuevo."
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const data = reader.result;
      if (typeof data === "string") {
        const compressed = await compressReceipt(data);
        setReceiptData(compressed);
        setPaymentError("");
        submitOrder(compressed);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  async function copyNumber(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  }

  const hasItems = items.length > 0;
  const cartCurrency: Currency = hasItems ? items[0].currency : currency;
  const totalForCurrency = totalPriceByCurrency[cartCurrency];

  /* STEP 3: ORDER CONFIRMED */
  if (result) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
        <div className="max-w-lg w-full">
          <div className="mb-6 flex justify-center">
            <CheckoutSteps current={3} />
          </div>
          <div className="surface-card p-7 sm:p-10 text-center space-y-6 animate-fade-in-up">
            <div className="w-16 h-16 rounded-2xl bg-[#22C55E]/15 border border-[#22C55E]/35 text-[#22C55E] flex items-center justify-center mx-auto">
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F5F5]">
                Pedido registrado
              </h1>
              <p className="text-sm text-[#A1A1AA] mt-2 leading-relaxed">
                Recibimos tu solicitud en NeroStore. Validaremos el pago y nos pondremos en
                contacto contigo para coordinar la entrega.
              </p>
            </div>

            <div className="bg-[#0D0D0F] border border-white/[0.1] rounded-xl p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA] mb-1.5">
                Código de seguimiento
              </p>
              <p className="text-3xl sm:text-4xl font-bold text-[#F5F5F5] tracking-wider tabular-nums break-all">
                {result.code}
              </p>
              <p className="text-xs text-[#71717A] mt-2">
                Guarda este código para consultar el estado en Mis Pedidos.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-1">
              <Link href="/mis-pedidos" className="btn-primary flex-1">
                Ver mis pedidos
              </Link>
              <Link href="/productos" className="btn-secondary flex-1">
                Seguir comprando
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* STEP 2: PAYMENT */
  if (payStep === "pay" && selectedMethod) {
    return (
      <div className="min-h-screen">
        <section className="py-10 sm:py-12 px-4 sm:px-6 border-b border-white/[0.06]">
          <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="section-eyebrow mb-2">Finalizar compra</span>
              <h1 className="text-3xl sm:text-4xl font-bold text-[#F5F5F5]">
                Realiza tu pago
              </h1>
            </div>
            <CheckoutSteps current={2} />
          </div>
        </section>

        <div className="max-w-lg mx-auto px-4 py-8 sm:py-12">
          <div className="surface-card p-6 sm:p-8 space-y-6 animate-fade-in-up">
            {/* Payment summary header */}
            <div className="flex items-center justify-between gap-4 pb-5 border-b border-white/[0.08]">
              <div>
                <p className="text-xs text-[#A1A1AA]">Método seleccionado</p>
                <p className="text-lg font-bold text-[#F5F5F5] mt-0.5">
                  {selectedMethod.name}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-[#A1A1AA]">Total a pagar</p>
                <p className="text-xl font-bold text-[#F5F5F5] tabular-nums mt-0.5">
                  {formatCurrency(totalForCurrency, cartCurrency)}
                </p>
              </div>
            </div>

            {/* QR Code */}
            {(selectedMethod.imageData || selectedMethod.imageUrl) && (
              <div className="text-center">
                <button
                  type="button"
                  onClick={() =>
                    setQrLightbox(selectedMethod.imageData || selectedMethod.imageUrl!)
                  }
                  className="inline-block group cursor-zoom-in focus-ring rounded-2xl"
                  title="Haz clic para ampliar el código QR"
                >
                  <img
                    src={selectedMethod.imageData || selectedMethod.imageUrl}
                    alt={`QR ${selectedMethod.name}`}
                    className="w-56 h-56 sm:w-64 sm:h-64 object-contain rounded-2xl bg-white p-3 border border-white/15 transition-transform duration-200 group-hover:scale-[1.02]"
                  />
                  <span className="text-xs text-[#A1A1AA] mt-2 block">
                    Toca la imagen para ampliar
                  </span>
                </button>
              </div>
            )}

            {/* Account Number */}
            {selectedMethod.accountNumber ? (
              <div className="flex items-center justify-between gap-3 bg-[#0D0D0F] border border-white/[0.1] rounded-xl px-4 py-3.5">
                <div className="min-w-0">
                  {selectedMethod.accountHolder && (
                    <p className="text-[11px] text-[#A1A1AA] mb-0.5">
                      Titular: {selectedMethod.accountHolder}
                    </p>
                  )}
                  <p className="text-[#F5F5F5] font-mono text-sm font-semibold break-all">
                    {selectedMethod.accountNumber}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => copyNumber(selectedMethod.accountNumber!)}
                  className="px-3 py-1.5 rounded-lg bg-[#1B1B1F] border border-white/[0.1] text-xs font-semibold text-[#F5F5F5] hover:border-white/[0.25] shrink-0 transition-colors focus-ring"
                >
                  {copied ? "✓ Copiado" : "Copiar"}
                </button>
              </div>
            ) : (
              !selectedMethod.imageData &&
              !selectedMethod.imageUrl && (
                <p className="text-xs text-[#A1A1AA] text-center bg-[#0D0D0F] border border-white/[0.08] rounded-xl px-4 py-3.5">
                  Coordinaremos los datos de pago contigo directamente después de confirmar el
                  pedido.
                </p>
              )
            )}

            {/* Receipt Upload */}
            <div className="border-t border-white/[0.08] pt-5 space-y-3.5">
              <div>
                <p className="text-sm font-semibold text-[#F5F5F5]">
                  Adjuntar comprobante de pago
                </p>
                <p className="text-xs text-[#A1A1AA] mt-1">
                  Sube la captura del pago realizado (PNG o JPG, máx. 2 MB) para enviar tu
                  pedido automáticamente.
                </p>
              </div>

              {receiptData ? (
                <div className="flex items-center gap-3 p-3 rounded-xl bg-[#22C55E]/10 border border-[#22C55E]/30">
                  <img
                    src={receiptData}
                    alt="Comprobante adjunto"
                    className="w-14 h-14 rounded-lg object-cover border border-white/10"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#22C55E]">
                      Comprobante adjunto
                    </p>
                    <p className="text-xs text-[#A1A1AA]">
                      {submitting ? "Registrando pedido..." : "Listo para verificación"}
                    </p>
                  </div>
                </div>
              ) : (
                <label
                  className={`btn-primary w-full py-3.5 cursor-pointer ${
                    submitting ? "opacity-55 pointer-events-none" : ""
                  }`}
                >
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleReceiptUpload}
                    className="hidden"
                  />
                  <span>
                    {submitting ? "Enviando pedido..." : "Subir captura del comprobante"}
                  </span>
                </label>
              )}

              {paymentError && (
                <p
                  role="alert"
                  className="text-xs text-[#FCA5A5] bg-accent/10 border border-accent/30 rounded-xl px-3.5 py-2.5 text-center"
                >
                  {paymentError}
                </p>
              )}

              {!selectedHasDetails && !submitting && (
                <button
                  type="button"
                  onClick={() => submitOrder(null)}
                  className="btn-secondary w-full"
                >
                  Confirmar pedido sin comprobante
                </button>
              )}

              <button
                type="button"
                onClick={() => setPayStep("cart")}
                disabled={submitting}
                className="btn-ghost w-full text-xs"
              >
                ← Volver al carrito
              </button>
            </div>
          </div>
        </div>

        {qrLightbox && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Código QR ampliado"
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 cursor-zoom-out"
            onClick={() => setQrLightbox(null)}
          >
            <img
              src={qrLightbox}
              alt="Código QR de pago"
              className="max-h-[85vh] max-w-full rounded-2xl shadow-2xl bg-white p-3"
              onClick={(e) => e.stopPropagation()}
            />
            <button
              type="button"
              onClick={() => setQrLightbox(null)}
              className="absolute top-4 right-4 w-10 h-10 rounded-xl bg-[#1B1B1F] border border-white/15 text-[#F5F5F5] hover:border-white/30 flex items-center justify-center transition-colors focus-ring"
              aria-label="Cerrar vista ampliada"
            >
              ✕
            </button>
          </div>
        )}
      </div>
    );
  }

  /* EMPTY CART */
  if (!hasItems) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-16">
        <div className="surface-card p-8 sm:p-10 text-center max-w-md w-full space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-[#1B1B1F] border border-white/[0.1] flex items-center justify-center mx-auto text-[#A1A1AA]">
            <svg
              width="24"
              height="24"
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
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#F5F5F5]">
              Tu carrito está vacío
            </h1>
            <p className="text-sm text-[#A1A1AA] mt-2 leading-relaxed">
              Explora el catálogo de NeroStore y agrega frutas, gamepasses o servicios de
              farmeo para comenzar tu pedido.
            </p>
          </div>
          <Link href="/productos" className="btn-primary w-full">
            Explorar catálogo
          </Link>
        </div>
      </div>
    );
  }

  const multipleCurrencies =
    Object.values(totalPriceByCurrency).filter((v) => v > 0).length > 1;

  /* STEP 1: CART & CHECKOUT SUMMARY */
  return (
    <div className="min-h-screen">
      <section className="py-10 sm:py-12 px-4 sm:px-6 border-b border-white/[0.06]">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="section-eyebrow mb-2">NeroStore Checkout</span>
            <h1 className="text-3xl sm:text-4xl font-bold text-[#F5F5F5]">
              Tu carrito{" "}
              <span className="text-[#A1A1AA] font-medium text-2xl tabular-nums">
                ({totalItems})
              </span>
            </h1>
          </div>
          <CheckoutSteps current={1} />
        </div>
      </section>

      <section className="py-8 sm:py-12 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          {!isAuthenticated && (
            <div className="surface-elevated border-accent/30 p-4 sm:p-5 mb-6 flex flex-col sm:flex-row items-start sm:items-center gap-4 justify-between">
              <div>
                <p className="text-[#F5F5F5] font-semibold text-sm">
                  Inicia sesión para completar tu compra
                </p>
                <p className="text-[#A1A1AA] text-xs mt-1">
                  Solo necesitamos tu nombre y WhatsApp para registrar y dar seguimiento a tu
                  pedido.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLoginOpen(true)}
                className="btn-primary px-5 py-2.5 text-xs w-full sm:w-auto shrink-0"
              >
                Iniciar sesión
              </button>
            </div>
          )}

          {multipleCurrencies && (
            <div className="bg-[#EAB308]/10 border border-[#EAB308]/30 rounded-2xl p-4 mb-6 text-sm">
              <p className="text-[#FDE047] font-semibold mb-2">
                Tu carrito contiene artículos en distintas monedas
              </p>
              <div className="space-y-1 text-xs text-[#F5F5F5]">
                {Object.entries(totalPriceByCurrency).map(([c, total]) =>
                  total > 0 ? (
                    <div key={c} className="flex justify-between">
                      <span className="text-[#A1A1AA]">
                        {CURRENCY_CODES[c as Currency]}:
                      </span>
                      <span className="font-semibold tabular-nums">
                        {formatCurrency(total, c as Currency)}
                      </span>
                    </div>
                  ) : null
                )}
              </div>
            </div>
          )}

          <form onSubmit={handlePagar}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              {/* Left: Cart Items */}
              <div className="lg:col-span-7 space-y-3.5">
                {items.map((item) => (
                  <div
                    key={`${item.productId}-${item.mode}`}
                    className="surface-card p-4 sm:p-5"
                  >
                    <div className="flex gap-4">
                      <Link
                        href={`/productos/${item.slug}`}
                        className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden shrink-0 border border-white/[0.08] focus-ring"
                      >
                        <div
                          className="w-full h-full flex items-center justify-center text-2xl font-bold text-white"
                          style={{ background: item.image }}
                        >
                          {item.productName.charAt(0)}
                        </div>
                      </Link>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/productos/${item.slug}`}
                            className="text-[#F5F5F5] font-bold text-sm sm:text-base hover:text-accent-light transition-colors truncate focus-ring rounded-sm"
                          >
                            {item.productName}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeItem(item.productId, item.mode)}
                            className="text-[#71717A] hover:text-accent transition-colors p-1 rounded-lg focus-ring shrink-0"
                            aria-label={`Eliminar ${item.productName}`}
                          >
                            <svg
                              width="15"
                              height="15"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <line x1="18" y1="6" x2="6" y2="18" />
                              <line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                          <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#1B1B1F] text-[#A1A1AA] border border-white/[0.08]">
                            {item.category}
                          </span>
                          <span
                            className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                              item.mode === "permanente"
                                ? "bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/30"
                                : "bg-[#EAB308]/10 text-[#EAB308] border-[#EAB308]/30"
                            }`}
                          >
                            {item.mode === "permanente" ? "Permanente" : "Físico"}
                          </span>
                          <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#1B1B1F] text-[#A1A1AA]">
                            {item.currency}
                          </span>
                        </div>

                        <div className="flex items-center justify-between mt-3.5">
                          <div className="flex items-center gap-1.5 bg-[#0D0D0F] border border-white/[0.08] rounded-lg p-1">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.productId, item.mode, item.quantity - 1)
                              }
                              disabled={item.quantity <= 1}
                              className="w-7 h-7 rounded-md flex items-center justify-center text-[#A1A1AA] hover:text-[#F5F5F5] hover:bg-white/[0.06] disabled:opacity-30 transition-colors focus-ring"
                              aria-label="Disminuir cantidad"
                            >
                              −
                            </button>
                            <span className="w-7 text-center text-[#F5F5F5] text-sm font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.productId, item.mode, item.quantity + 1)
                              }
                              className="w-7 h-7 rounded-md flex items-center justify-center text-[#A1A1AA] hover:text-[#F5F5F5] hover:bg-white/[0.06] transition-colors focus-ring"
                              aria-label="Aumentar cantidad"
                            >
                              +
                            </button>
                          </div>

                          <span className="text-[#F5F5F5] font-bold text-base tabular-nums">
                            {formatCurrency(item.price * item.quantity, item.currency)}
                          </span>
                        </div>

                        <div className="mt-3">
                          <input
                            type="text"
                            value={item.notes}
                            onChange={(e) =>
                              updateNotes(item.productId, item.mode, e.target.value)
                            }
                            className="w-full bg-[#0D0D0F] border border-white/[0.08] focus:border-accent rounded-lg px-3 py-2 text-xs text-[#F5F5F5] placeholder:text-[#71717A] focus:outline-none transition-colors"
                            placeholder="Nota para este artículo (ej. tu usuario de Roblox)..."
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                <div className="flex items-center justify-between pt-1">
                  <Link
                    href="/productos"
                    className="text-xs font-medium text-[#A1A1AA] hover:text-[#F5F5F5] transition-colors focus-ring rounded-sm"
                  >
                    ← Seguir explorando catálogo
                  </Link>
                  <button
                    type="button"
                    onClick={clearCart}
                    className="text-xs font-medium text-[#71717A] hover:text-accent transition-colors focus-ring rounded-sm"
                  >
                    Vaciar carrito
                  </button>
                </div>
              </div>

              {/* Right: Sticky Summary & Payment Method */}
              <div className="lg:col-span-5">
                <div className="sticky top-24 space-y-4">
                  <div className="surface-card p-5 sm:p-6 space-y-4">
                    <h2 className="text-base font-bold text-[#F5F5F5]">
                      Resumen del pedido
                    </h2>

                    <div className="space-y-2.5 text-sm">
                      <div className="flex justify-between text-[#A1A1AA]">
                        <span>Artículos ({totalItems})</span>
                        <span className="tabular-nums text-[#F5F5F5]">
                          {formatCurrency(totalForCurrency, cartCurrency)}
                        </span>
                      </div>
                      <div className="flex justify-between text-[#A1A1AA]">
                        <span>Entrega</span>
                        <span className="text-[#22C55E] font-medium">
                          Verificada en juego
                        </span>
                      </div>
                      <div className="border-t border-white/[0.08] pt-3.5 flex justify-between items-baseline">
                        <span className="text-[#F5F5F5] font-bold">Total</span>
                        <span className="text-2xl font-bold text-[#F5F5F5] tabular-nums">
                          {formatCurrency(totalForCurrency, cartCurrency)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {isAuthenticated && user && (
                    <div className="surface-card p-5 sm:p-6 space-y-5">
                      <div className="pb-4 border-b border-white/[0.08]">
                        <h2 className="text-base font-bold text-[#F5F5F5]">
                          Datos del comprador
                        </h2>
                        <p className="text-xs text-[#A1A1AA] mt-1">
                          <span className="text-[#F5F5F5] font-medium">{user.name}</span> ·{" "}
                          {user.countryFlag} {user.countryCode} {user.phone}
                        </p>
                      </div>

                      <div>
                        <label className="label-base">
                          Método de pago ({user.countryFlag} {user.countryCode})
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {checkoutMethods.length === 0 ? (
                            <div className="col-span-full bg-[#0D0D0F] border border-dashed border-white/[0.14] rounded-xl px-4 py-5 text-center">
                              <p className="text-xs text-[#A1A1AA]">
                                No hay medios de pago disponibles en este momento.
                              </p>
                            </div>
                          ) : (
                            checkoutMethods.map((m) => {
                              const isSelected = selectedMethod?.id === m.id;
                              return (
                                <button
                                  key={m.id}
                                  type="button"
                                  onClick={() => {
                                    setPaymentMethodId(m.id);
                                    setPaymentError("");
                                  }}
                                  aria-pressed={isSelected}
                                  className={`text-left rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm transition-all focus-ring ${
                                    isSelected
                                      ? "border-accent bg-accent/12 text-[#F5F5F5]"
                                      : "border-white/[0.08] bg-[#0D0D0F] text-[#A1A1AA] hover:border-white/[0.2] hover:text-[#F5F5F5]"
                                  }`}
                                >
                                  <span className="flex items-center justify-between gap-2">
                                    <span className="font-medium truncate">{m.name}</span>
                                    {m.currency && (
                                      <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded-md bg-[#1B1B1F] text-[#A1A1AA] shrink-0">
                                        {m.currency}
                                      </span>
                                    )}
                                  </span>
                                </button>
                              );
                            })
                          )}
                        </div>
                      </div>

                      <div>
                        <label htmlFor="order-notes" className="label-base">
                          Notas del pedido (opcional)
                        </label>
                        <textarea
                          id="order-notes"
                          rows={3}
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          className="input-base resize-none"
                          placeholder="Tu nombre de usuario en Roblox, horario de entrega, etc."
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={checkoutMethods.length === 0 || !selectedMethod}
                        className="btn-primary w-full py-3.5"
                      >
                        Continuar al pago · {formatCurrency(totalForCurrency, cartCurrency)}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </form>
        </div>
      </section>

      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
    </div>
  );
}
