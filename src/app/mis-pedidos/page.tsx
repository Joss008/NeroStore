"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import {
  fetchOrders,
  statusLabels,
  statusColors,
  formatOrderDate,
  type Order,
} from "@/lib/orders";
import { formatCurrency } from "@/lib/format";
import type { Currency } from "@/lib/products";
import LoginModal from "@/components/LoginModal";

export default function MisPedidosPage() {
  const { user, isAuthenticated } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!user) {
        if (!cancelled) {
          setOrders([]);
          setLoaded(true);
        }
        return;
      }
      setLoaded(false);
      const remote = await fetchOrders(user.phone);
      if (!cancelled) {
        setOrders(remote);
        setLoaded(true);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-16">
        <div className="surface-card p-8 sm:p-10 text-center max-w-md w-full space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-[#1B1B1F] border border-white/[0.1] flex items-center justify-center mx-auto text-[#A1A1AA]">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#F5F5F5]">
              Inicia sesión para ver tus pedidos
            </h1>
            <p className="text-sm text-[#A1A1AA] mt-2 leading-relaxed">
              Ingresa con tu nombre y teléfono para consultar el estado y el historial de
              tus compras en NeroStore.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={() => setLoginOpen(true)}
              className="btn-primary flex-1"
            >
              Iniciar sesión
            </button>
            <Link href="/productos" className="btn-secondary flex-1">
              Ver catálogo
            </Link>
          </div>
        </div>
        <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <section className="py-10 sm:py-14 px-4 sm:px-6 border-b border-white/[0.06]">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="section-eyebrow mb-2">NeroStore · Cuenta</span>
            <h1 className="text-3xl sm:text-4xl font-bold text-[#F5F5F5]">
              Mis pedidos
            </h1>
            <p className="text-[#A1A1AA] text-sm mt-1.5 break-words">
              {user?.name} · {user?.countryFlag} {user?.countryCode} {user?.phone}
            </p>
          </div>

          {loaded && (
            <span className="text-xs sm:text-sm text-[#A1A1AA] tabular-nums">
              <strong className="text-[#F5F5F5]">{orders.length}</strong>{" "}
              {orders.length === 1 ? "pedido registrado" : "pedidos registrados"}
            </span>
          )}
        </div>
      </section>

      {/* Orders List */}
      <section className="py-8 sm:py-12 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          {!loaded ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="surface-card p-6 space-y-4">
                  <div className="flex justify-between">
                    <div className="h-6 w-36 rounded-md skeleton-shimmer" />
                    <div className="h-6 w-24 rounded-md skeleton-shimmer" />
                  </div>
                  <div className="h-14 w-full rounded-xl skeleton-shimmer" />
                </div>
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="surface-card p-10 text-center max-w-md mx-auto space-y-4">
              <h2 className="text-lg font-bold text-[#F5F5F5]">
                Aún no tienes pedidos
              </h2>
              <p className="text-sm text-[#A1A1AA] leading-relaxed">
                Cuando completes tu primera compra en NeroStore, aparecerá aquí con su
                código de seguimiento y estado actualizado.
              </p>
              <Link href="/productos" className="btn-primary inline-flex">
                Explorar catálogo
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const currencies = Object.entries(order.totalsByCurrency || {});
                return (
                  <article key={order.code} className="surface-card p-5 sm:p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-white/[0.08]">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2.5 mb-1">
                          <h2 className="text-lg sm:text-xl font-bold text-[#F5F5F5] tracking-wide tabular-nums break-all">
                            {order.code}
                          </h2>
                          <span
                            className={`text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-md border ${statusColors[order.status]}`}
                          >
                            {statusLabels[order.status]}
                          </span>
                        </div>
                        <p className="text-xs text-[#71717A]">
                          {formatOrderDate(order.createdAt)}
                        </p>
                      </div>

                      <div className="sm:text-right">
                        <p className="text-[11px] uppercase tracking-wider text-[#71717A]">
                          Total
                        </p>
                        {currencies.length > 0 ? (
                          currencies.map(([c, total]) => (
                            <p
                              key={c}
                              className="text-lg sm:text-xl font-bold text-[#F5F5F5] tabular-nums"
                            >
                              {formatCurrency(total, c as Currency)}
                            </p>
                          ))
                        ) : (
                          <p className="text-lg sm:text-xl font-bold text-[#F5F5F5] tabular-nums">
                            {formatCurrency(order.total, order.currency as Currency)}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      {order.items.map((item, idx) => (
                        <div
                          key={`${item.productId}-${idx}`}
                          className="flex items-center justify-between text-sm py-1.5 gap-3"
                        >
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <span className="text-xs font-semibold text-[#A1A1AA] bg-[#1B1B1F] px-2 py-0.5 rounded-md tabular-nums shrink-0">
                              {item.quantity}×
                            </span>
                            <span className="text-[#F5F5F5] font-medium truncate">
                              {item.productName}
                            </span>
                            <span className="text-[10px] uppercase text-[#71717A] shrink-0">
                              {item.currency}
                            </span>
                          </div>
                          <span className="text-[#A1A1AA] text-xs font-medium tabular-nums shrink-0">
                            {formatCurrency(item.subtotal, item.currency)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {order.notes && (
                      <div className="mt-4 pt-3.5 border-t border-white/[0.06]">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A] mb-1">
                          Notas
                        </p>
                        <p className="text-xs text-[#A1A1AA] break-words">{order.notes}</p>
                      </div>
                    )}

                    <div className="mt-4 pt-3.5 border-t border-white/[0.06] flex items-center justify-between text-xs text-[#71717A]">
                      <span>
                        Método de pago:{" "}
                        <strong className="text-[#F5F5F5] font-medium">
                          {order.paymentMethod.replace(/-/g, " ")}
                        </strong>
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
