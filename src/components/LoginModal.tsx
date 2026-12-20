"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { COUNTRY_CODES, type CountryCode } from "@/lib/countries";

interface LoginModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function LoginModal({ open, onClose, onSuccess }: LoginModalProps) {
  const { login } = useAuth();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState<CountryCode>(COUNTRY_CODES[0]);
  const [countryOpen, setCountryOpen] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  function validate() {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = "Tu nombre es requerido";
    else if (name.trim().length < 2) e.name = "Ingresa un nombre válido";
    if (!phone.trim()) e.phone = "Tu teléfono es requerido";
    else {
      const cleaned = phone.replace(/\D/g, "");
      if (cleaned.length < 7)
        e.phone = "Ingresa un teléfono válido (mínimo 7 dígitos)";
    }
    return e;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const v = validate();
    setErrors(v);
    if (Object.keys(v).length > 0) return;

    setSubmitting(true);
    setTimeout(() => {
      login(name, phone, country.dial, country.flag);
      setSubmitting(false);
      setName("");
      setPhone("");
      setErrors({});
      onClose();
      onSuccess?.();
    }, 350);
  }

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 modal-overlay animate-fade-in"
      onClick={onClose}
    >
      <div
        className="surface-elevated max-w-md w-full p-6 sm:p-7 animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h2
              id="login-modal-title"
              className="text-xl font-bold text-[#F5F5F5]"
            >
              Iniciar sesión en NeroStore
            </h2>
            <p className="text-[#A1A1AA] text-xs mt-1">
              Necesario para registrar y consultar tus pedidos.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="w-8 h-8 rounded-lg bg-[#121214] border border-white/[0.1] text-[#A1A1AA] hover:text-[#F5F5F5] hover:border-white/[0.2] flex items-center justify-center transition-colors focus-ring shrink-0"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-name" className="label-base">
              Nombre completo *
            </label>
            <input
              id="login-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setErrors((p) => ({ ...p, name: "" }));
              }}
              placeholder="Ej. Carlos Mendoza"
              className="input-base"
              autoFocus
            />
            {errors.name && (
              <p role="alert" className="text-accent-light text-xs mt-1.5">
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="login-phone" className="label-base">
              Teléfono / WhatsApp *
            </label>
            <div className="flex gap-2">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setCountryOpen((v) => !v)}
                  aria-label="Seleccionar código de país"
                  aria-expanded={countryOpen}
                  className="h-full bg-[#0D0D0F] border border-white/[0.1] hover:border-white/[0.2] rounded-xl px-3 py-3 text-sm text-[#F5F5F5] flex items-center gap-2 transition-colors min-w-[104px] focus-ring"
                >
                  <span className="text-base leading-none">{country.flag}</span>
                  <span className="font-medium tabular-nums">{country.dial}</span>
                  <svg
                    width="10"
                    height="10"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-[#71717A] ml-auto"
                    aria-hidden="true"
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>
                {countryOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setCountryOpen(false)}
                    />
                    <div className="absolute left-0 top-full mt-2 w-64 max-h-64 overflow-y-auto surface-elevated z-50">
                      <div className="p-2 border-b border-white/[0.08] sticky top-0 bg-[#1B1B1F]">
                        <p className="text-[10px] font-semibold text-[#71717A] uppercase tracking-wider px-2 py-1">
                          País
                        </p>
                      </div>
                      {COUNTRY_CODES.map((c) => (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => {
                            setCountry(c);
                            setCountryOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 text-sm flex items-center gap-2 transition-colors ${
                            country.code === c.code
                              ? "bg-accent/15 text-[#F5F5F5]"
                              : "text-[#A1A1AA] hover:bg-white/[0.05] hover:text-[#F5F5F5]"
                          }`}
                        >
                          <span className="text-base">{c.flag}</span>
                          <span className="font-medium tabular-nums">{c.dial}</span>
                          <span className="text-[#71717A] text-xs flex-1 truncate">
                            {c.label}
                          </span>
                          {country.code === c.code && (
                            <span className="text-accent text-xs font-bold">✓</span>
                          )}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
              <input
                id="login-phone"
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setErrors((p) => ({ ...p, phone: "" }));
                }}
                placeholder="987654321"
                className="input-base flex-1"
              />
            </div>
            {errors.phone && (
              <p role="alert" className="text-accent-light text-xs mt-1.5">
                {errors.phone}
              </p>
            )}
            <p className="text-[#71717A] text-[11px] mt-1.5 tabular-nums">
              {country.flag} {country.label} · {country.dial} {phone || "987654321"}
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full py-3 mt-2"
          >
            {submitting ? "Ingresando..." : "Continuar"}
          </button>

          <p className="text-[#71717A] text-xs text-center pt-1">
            No solicitamos contraseñas. Tu sesión se guarda localmente en este dispositivo.
          </p>
        </form>
      </div>
    </div>
  );
}
