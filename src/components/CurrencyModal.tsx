"use client";

import { useEffect } from "react";
import CircularCarousel from "./CircularCarousel";
import {
  CURRENCY_COUNTRIES,
  CURRENCY_FLAG_IMAGES,
  CURRENCY_LABELS,
} from "@/lib/format";
import type { Currency } from "@/lib/products";

const CURRENCIES: Currency[] = ["PEN", "MXN", "COP"];

interface CurrencyModalProps {
  open: boolean;
  currency: Currency;
  onSelect: (c: Currency) => void;
  onClose: () => void;
}

export default function CurrencyModal({
  open,
  currency,
  onSelect,
  onClose,
}: CurrencyModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const items = CURRENCIES.map((c) => ({
    src: CURRENCY_FLAG_IMAGES[c],
    alt: `Bandera de ${CURRENCY_COUNTRIES[c]}`,
    title: CURRENCY_COUNTRIES[c],
    subtitle: CURRENCY_LABELS[c],
  }));

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 modal-overlay animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="currency-modal-title"
    >
      <div className="absolute inset-0" onClick={onClose} />
      <div className="relative w-full max-w-xl surface-elevated overflow-hidden animate-scale-in">
        <div className="flex items-start justify-between gap-4 px-6 pt-6">
          <div>
            <h2
              id="currency-modal-title"
              className="text-[#F5F5F5] font-bold text-lg"
            >
              Elige tu país y moneda
            </h2>
            <p className="text-[#A1A1AA] text-sm mt-0.5">
              Los precios en NeroStore se actualizarán a tu moneda local.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar selector de moneda"
            className="shrink-0 w-8 h-8 rounded-lg bg-[#121214] border border-white/[0.1] text-[#A1A1AA] hover:text-[#F5F5F5] hover:border-white/[0.2] transition-colors flex items-center justify-center focus-ring"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        <div className="h-[320px] sm:h-[360px] select-none">
          <CircularCarousel
            items={items}
            initialIndex={CURRENCIES.indexOf(currency)}
            label="Selector de país y moneda"
            preset="orbit"
            intro="rise"
            captions
            aspectRatio={1.5}
            cardWidth={220}
            gap={24}
            speed={10}
            autoplay="drift"
            pauseOnHover
            draggable
            snap
            focusOnClick
            fadeColor="#1B1B1F"
            cornerRadius={14}
            onItemClick={(_, index) => {
              onSelect(CURRENCIES[index]);
              onClose();
            }}
          />
        </div>

        {/* Direct accessible quick-select buttons as keyboard-friendly companion */}
        <div className="px-6 pb-6 pt-2 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {CURRENCIES.map((c) => {
              const active = c === currency;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    onSelect(c);
                    onClose();
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors focus-ring ${
                    active
                      ? "bg-accent/15 border-accent text-[#F5F5F5]"
                      : "bg-[#121214] border-white/[0.08] text-[#A1A1AA] hover:text-[#F5F5F5]"
                  }`}
                >
                  <img
                    src={CURRENCY_FLAG_IMAGES[c]}
                    alt=""
                    className="w-4 h-3 rounded-[2px] object-cover"
                  />
                  <span>{c}</span>
                </button>
              );
            })}
          </div>
          <span className="text-[11px] text-[#71717A]">
            Actual: <strong className="text-[#F5F5F5]">{currency}</strong>
          </span>
        </div>
      </div>
    </div>
  );
}
