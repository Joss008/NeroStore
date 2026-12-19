"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { useAuth } from "@/lib/auth";
import { useCurrencyContext } from "@/lib/currency";
import { CURRENCY_COUNTRIES, CURRENCY_FLAG_IMAGES } from "@/lib/format";
import CurrencyModal from "./CurrencyModal";
import MetallicPaint from "./MetallicPaint";
import LoginModal from "./LoginModal";

const NAV_LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/productos", label: "Catálogo" },
  { href: "/mis-pedidos", label: "Mis Pedidos" },
];

export default function Header() {
  const { totalItems } = useCart();
  const { user, logout, isAuthenticated } = useAuth();
  const { currency, setCurrency } = useCurrencyContext();
  const pathname = usePathname();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
      setScrolled(y > 40);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    document.body.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.body.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        setUserMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen || currencyOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen, currencyOpen]);

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href + "/");
  }

  return (
    <>
      <nav
        aria-label="Navegación principal"
        className={`fixed left-0 right-0 mx-auto z-50 flex items-center justify-between px-4 sm:px-6 md:px-10 transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] ${
          scrolled
            ? "top-2 sm:top-3 md:top-4 w-[calc(100%-1.5rem)] sm:w-[calc(100%-3rem)] max-w-5xl liquid-glass-pill rounded-full h-14 sm:h-16"
            : "top-0 w-full max-w-full bg-transparent border border-transparent rounded-none h-20 sm:h-24"
        }`}
      >
        {/* Logo */}
        <Link
          href="/"
          aria-label="NERONXSTORE - Inicio"
          className="flex items-center group focus:outline-none shrink-0"
        >
          <div
            className={`transition-[width,height,opacity,transform] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover:scale-[1.03] ${
              scrolled
                ? "h-10 w-24 sm:h-11 sm:w-28 opacity-100"
                : "h-12 w-28 sm:h-14 sm:w-36 opacity-95 group-hover:opacity-100"
            }`}
          >
            <div className="relative w-full h-full">
              <img
                src="/logo.png"
                alt=""
                className="absolute inset-0 w-full h-full object-contain"
              />
              <div className="absolute inset-0">
                <MetallicPaint
                  imageSrc="/logo-letters.png"
                  speed={0.85}
                  scale={1}
                  density={3.2}
                  softness={0.14}
                  edgeBend={0.55}
                  mouseTilt={0.5}
                  intro
                  fallback={null}
                />
              </div>
            </div>
          </div>
        </Link>

        {/* Desktop nav centered */}
        <div className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative px-3.5 py-2 text-sm font-medium transition-colors duration-150 ${
                  active ? "text-white" : "text-white/65 hover:text-white"
                }`}
              >
                {link.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-4 h-0.5 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.65)]"
                  />
                )}
              </Link>
            );
          })}
        </div>

        {/* Right cluster: currency + cart + auth + mobile menu */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Currency selector */}
          <button
            type="button"
            onClick={() => setCurrencyOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 rounded-full pl-2 pr-2.5 py-1.5 text-xs text-white/85 transition-colors"
            aria-label="Cambiar país o moneda"
          >
            <img
              src={CURRENCY_FLAG_IMAGES[currency]}
              alt=""
              className="w-4 h-3 rounded-[2px] object-cover ring-1 ring-white/20"
            />
            <span className="font-semibold">{currency}</span>
            <svg
              width="10"
              height="10"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-white/45"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>

          {/* Cart */}
          <Link
            href="/carrito"
            className="relative text-white/70 hover:text-white transition-colors p-2 rounded-full hover:bg-white/[0.08]"
            aria-label="Carrito"
          >
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="m1 1 4 0 2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            {totalItems > 0 && (
              <span className="absolute top-0 right-0 min-w-[17px] h-[17px] px-1 bg-accent text-white text-[10px] font-bold rounded-full flex items-center justify-center glow-red">
                {totalItems > 99 ? "99+" : totalItems}
              </span>
            )}
          </Link>

          {/* User / Login CTA (JAX pill style) */}
          {isAuthenticated && user ? (
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 rounded-full pl-1.5 pr-3 py-1 transition-colors"
              >
                <span className="w-6 h-6 rounded-full bg-white text-neutral-950 flex items-center justify-center text-xs font-bold">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="hidden md:inline text-xs text-white/90 font-medium max-w-[80px] truncate">
                  {user.name.split(" ")[0]}
                </span>
              </button>

              {userMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setUserMenuOpen(false)}
                  />
                  <div className="absolute right-0 top-full mt-2 w-56 liquid-glass rounded-2xl shadow-2xl z-50 overflow-hidden">
                    <div className="p-3.5 border-b border-white/10">
                      <p className="text-white font-semibold text-sm truncate">
                        {user.name}
                      </p>
                      <p className="text-white/50 text-xs truncate">
                        {user.countryFlag} {user.countryCode} {user.phone}
                      </p>
                    </div>
                    <Link
                      href="/mis-pedidos"
                      onClick={() => setUserMenuOpen(false)}
                      className="block px-4 py-2.5 text-sm text-white/80 hover:bg-white/10 hover:text-white transition-colors"
                    >
                      Mis Pedidos
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setUserMenuOpen(false);
                      }}
                      className="w-full text-left px-4 py-2.5 text-sm text-white/75 hover:bg-white/10 hover:text-red-400 transition-colors"
                    >
                      Cerrar sesión
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setLoginOpen(true)}
              className={`hidden sm:inline-flex items-center gap-1.5 bg-white text-neutral-950 rounded-full font-semibold hover:bg-white/90 active:scale-[0.97] transition-[transform,background-color,padding,font-size] duration-200 ease-out shadow-[0_0_24px_rgba(255,255,255,0.18)] ${
                scrolled ? "px-4 py-1.5 text-xs" : "px-5 py-2 text-sm"
              }`}
            >
              <span>Iniciar Sesión</span>
            </button>
          )}

          {/* Mobile toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={mobileOpen}
            className="md:hidden text-white/80 hover:text-white p-2 rounded-full active:scale-[0.95] transition-[transform,color] duration-150 cursor-pointer"
          >
            {mobileOpen ? (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            ) : (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 6h16" />
                <path d="M4 12h16" />
                <path d="M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </nav>

      {/* MOBILE FLOATING CARD MENU (JAX style) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute top-20 left-4 right-4 liquid-glass rounded-2xl p-6 space-y-2 shadow-2xl">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`block py-2.5 px-3 rounded-xl text-base font-medium transition-colors duration-150 ${
                    active
                      ? "bg-white/10 text-white"
                      : "text-white/70 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            <div className="pt-3 border-t border-white/10 space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setCurrencyOpen(true);
                }}
                className="w-full flex items-center justify-between gap-2 bg-white/[0.06] border border-white/15 rounded-full px-3.5 py-2 text-sm text-white/85"
              >
                <span className="flex items-center gap-2">
                  <img
                    src={CURRENCY_FLAG_IMAGES[currency]}
                    alt=""
                    className="w-5 h-3.5 rounded-[2px] object-cover ring-1 ring-white/20"
                  />
                  <span className="font-medium">
                    {CURRENCY_COUNTRIES[currency]}
                  </span>
                </span>
                <span className="text-[11px] text-white/50">
                  {currency} · Cambiar
                </span>
              </button>

              <Link
                href="/carrito"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-2 bg-white text-neutral-950 py-3 rounded-full font-semibold text-sm active:scale-[0.98] transition-transform duration-150"
              >
                <span>Carrito {totalItems > 0 && `(${totalItems})`}</span>
              </Link>

              {!isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setLoginOpen(true);
                  }}
                  className="block w-full border border-white/20 text-white text-center py-2.5 rounded-full font-semibold text-sm hover:bg-white/5 transition-colors"
                >
                  Iniciar Sesión
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="block w-full border border-white/15 text-white/70 text-center py-2.5 rounded-full text-sm hover:text-red-400 transition-colors"
                >
                  Cerrar sesión
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <CurrencyModal
        open={currencyOpen}
        currency={currency}
        onClose={() => setCurrencyOpen(false)}
        onSelect={setCurrency}
      />

      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
    </>
  );
}
