"use client";

import { useEffect, useState } from "react";
import CircularCarousel from "./CircularCarousel";
import {
  CURRENCY_COUNTRIES,
  CURRENCY_FLAG_IMAGES,
  CURRENCY_LABELS,
  CURRENCY_SYMBOLS,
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
  const [focusedIndex, setFocusedIndex] = useState(() =>
    Math.max(0, CURRENCIES.indexOf(currency))
  );

  useEffect(() => {
    if (!open) return;
    setFocusedIndex(Math.max(0, CURRENCIES.indexOf(currency)));
  }, [open, currency]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const focusedCurrency = CURRENCIES[focusedIndex] ?? currency;
  const isCurrentActive = focusedCurrency === currency;

  const items = CURRENCIES.map((c) => ({
    src: CURRENCY_FLAG_IMAGES[c],
    alt: `Bandera de ${CURRENCY_COUNTRIES[c]}`,
    title: CURRENCY_COUNTRIES[c],
    subtitle: `${CURRENCY_SYMBOLS[c]} · ${CURRENCY_LABELS[c]}`,
  }));

  function confirmSelection(selected: Currency) {
    onSelect(selected);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 modal-overlay animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="currency-modal-title"
    >
      <div className="absolute inset-0" onClick={onClose} />
      <div className="relative w-full max-w-xl surface-elevated overflow-hidden animate-scale-in">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 pt-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-accent-light mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-accent" />
              Moneda local
            </span>
            <h2
              id="currency-modal-title"
              className="text-[#F5F5F5] font-bold text-lg sm:text-xl"
            >
              Elige tu país y moneda
            </h2>
            <p className="text-[#A1A1AA] text-xs sm:text-sm mt-0.5">
              Gira el carrusel o selecciona tu país para actualizar todos los precios.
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

        {/* 3D Orbital Carousel Stage */}
        <div className="relative h-[300px] sm:h-[340px] select-none">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-16 top-10 bottom-10 rounded-full bg-accent/10 blur-3xl"
          />
          <CircularCarousel
            items={items}
            initialIndex={Math.max(0, CURRENCIES.indexOf(currency))}
            label="Selector de país y moneda"
            preset="orbit"
            intro="rise"
            captions
            aspectRatio={1.5}
            cardWidth={230}
            gap={28}
            autoplay="off"
            draggable
            snap
            focusOnClick
            focusOnHover
            parallax={0.65}
            depthFade={0.45}
            fadeColor="#1B1B1F"
            cornerRadius={16}
            onChange={(index) => setFocusedIndex(index)}
            onItemClick={(_, index) => {
              if (index === focusedIndex) {
                confirmSelection(CURRENCIES[index]);
              } else {
                setFocusedIndex(index);
              }
            }}
          />
        </div>

        {/* Focused preview + quick pills */}
        <div className="px-6 pb-6 pt-4 border-t border-white/[0.08] bg-[#121214]/60 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <img
                src={CURRENCY_FLAG_IMAGES[focusedCurrency]}
                alt={CURRENCY_COUNTRIES[focusedCurrency]}
                className="w-9 h-6 rounded object-cover border border-white/[0.15]"
              />
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[#F5F5F5]">
                    {CURRENCY_COUNTRIES[focusedCurrency]}
                  </span>
                  {isCurrentActive && (
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                      Activa
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#A1A1AA]">
                  {CURRENCY_LABELS[focusedCurrency]} ({CURRENCY_SYMBOLS[focusedCurrency]})
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => confirmSelection(focusedCurrency)}
              className="btn-primary px-4 py-2 text-xs sm:text-sm"
            >
              {isCurrentActive ? `Mantener ${focusedCurrency}` : `Usar ${focusedCurrency}`}
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/[0.06]">
            <div className="flex items-center gap-2">
              {CURRENCIES.map((c) => {
                const active = c === currency;
                const focused = c === focusedCurrency;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => confirmSelection(c)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors focus-ring ${
                      focused
                        ? "bg-accent/15 border-accent text-[#F5F5F5]"
                        : active
                          ? "bg-[#1B1B1F] border-white/[0.2] text-[#F5F5F5]"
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
            <span className="hidden sm:inline text-[11px] text-[#71717A]">
              Arrastra o haz clic en la bandera central
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
