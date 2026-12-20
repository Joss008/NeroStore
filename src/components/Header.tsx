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
import SearchModal from "./SearchModal";

const NAV_LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/productos", label: "Catálogo" },
  { href: "/mis-pedidos", label: "Mis Pedidos" },
];

export default function Header() {
  const { totalItems, openDrawer } = useCart();
  const { user, logout, isAuthenticated } = useAuth();
  const { currency, setCurrency } = useCurrencyContext();
  const pathname = usePathname();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y =
        window.scrollY ||
        document.documentElement.scrollTop ||
        document.body.scrollTop ||
        0;
      setScrolled(y > 32);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setUserMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
      if (e.key === "Escape") {
        setMobileOpen(false);
        setUserMenuOpen(false);
        setSearchOpen(false);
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
      <header className="fixed inset-x-0 top-0 z-50 pointer-events-none">
        <nav
          aria-label="Navegación principal de NeroStore"
          className={`pointer-events-auto relative mx-auto flex items-center justify-between transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            scrolled
              ? "mt-2.5 sm:mt-3.5 w-[calc(100%-1.25rem)] sm:w-[calc(100%-2.5rem)] max-w-6xl h-16 sm:h-[68px] px-4 sm:px-7 rounded-full bg-white/[0.09] backdrop-blur-2xl border border-white/[0.24] shadow-[inset_0_1px_1px_rgba(255,255,255,0.42),0_20px_48px_rgba(0,0,0,0.68)]"
              : "mt-0 w-full max-w-full h-20 sm:h-24 px-4 sm:px-8 lg:px-12 bg-transparent border-b border-transparent rounded-none"
          }`}
        >
          {/* Brand Logo (enlarged & anchored cleanly top-left) */}
          <Link
            href="/"
            aria-label="NeroStore - Inicio"
            className="flex items-center group shrink-0 rounded-xl focus-ring -ml-1 sm:-ml-2"
          >
            <div
              className={`relative transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] ${
                scrolled
                  ? "h-12 w-28 sm:h-14 sm:w-36 md:h-[58px] md:w-40"
                  : "h-16 w-36 sm:h-20 sm:w-44 md:h-[84px] md:w-52"
              }`}
            >
              <img
                src="/logo.png"
                alt="NeroStore"
                className="absolute inset-0 w-full h-full object-contain drop-shadow-[0_4px_16px_rgba(0,0,0,0.65)]"
              />
              <div className="absolute inset-0 pointer-events-none">
                <MetallicPaint
                  imageSrc="/logo-letters.png"
                  speed={0.8}
                  scale={1}
                  density={3.4}
                  softness={0.12}
                  edgeBend={0.6}
                  mouseTilt={0.45}
                  intro
                  fallback={null}
                />
              </div>
            </div>
          </Link>

          {/* Primary Desktop Nav (perfectly centered regardless of logo width) */}
          <div className="hidden md:flex items-center gap-1 absolute left-1/2 -translate-x-1/2">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative px-4 py-2 rounded-xl text-sm font-medium transition-colors duration-150 focus-ring ${
                    active
                      ? "text-[#F5F5F5] bg-white/[0.06]"
                      : "text-[#A1A1AA] hover:text-[#F5F5F5] hover:bg-white/[0.04]"
                  }`}
                >
                  {link.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-1 left-1/2 -translate-x-1/2 w-4 h-0.5 rounded-full bg-accent"
                    />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2 shrink-0 ml-auto md:ml-0">
            {/* Global Search Trigger */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Buscar en NeroStore (Ctrl + K)"
              title="Buscar (Ctrl + K)"
              className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#1B1B1F] border border-white/[0.1] text-[#F5F5F5] hover:border-white/[0.22] transition-colors focus-ring"
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </button>

            {/* Currency Selector */}
            <button
              type="button"
              onClick={() => setCurrencyOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 bg-[#1B1B1F] hover:bg-[#232329] border border-white/[0.1] hover:border-white/[0.2] rounded-xl px-2.5 py-2 text-xs text-[#F5F5F5] transition-colors focus-ring"
              aria-label={`Cambiar moneda, actual ${currency}`}
            >
              <img
                src={CURRENCY_FLAG_IMAGES[currency]}
                alt=""
                className="w-4 h-3 rounded-[2px] object-cover ring-1 ring-white/15"
              />
              <span className="font-semibold">{currency}</span>
              <svg
                width="11"
                height="11"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-[#A1A1AA]"
                aria-hidden="true"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            {/* Cart Drawer Trigger */}
            <button
              type="button"
              onClick={openDrawer}
              aria-label={`Abrir carrito, ${totalItems} artículos`}
              className={`relative inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl border transition-colors focus-ring ${
                isActive("/carrito")
                  ? "bg-accent/15 border-accent/40 text-accent"
                  : "bg-[#1B1B1F] border-white/[0.1] text-[#F5F5F5] hover:border-white/[0.22]"
              }`}
            >
              <svg
                width="18"
                height="18"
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
              {totalItems > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 bg-accent text-white text-[10px] font-bold rounded-full flex items-center justify-center tabular-nums shadow-sm">
                  {totalItems > 99 ? "99+" : totalItems}
                </span>
              )}
            </button>

              {/* User Menu / Login */}
              {isAuthenticated && user ? (
                <div className="relative hidden sm:block">
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen((prev) => !prev)}
                    aria-expanded={userMenuOpen}
                    aria-haspopup="menu"
                    className="inline-flex items-center gap-2 bg-[#1B1B1F] hover:bg-[#232329] border border-white/[0.1] hover:border-white/[0.2] rounded-xl pl-1.5 pr-3 py-1.5 transition-colors focus-ring"
                  >
                    <span className="w-6 h-6 rounded-lg bg-accent/15 text-accent border border-accent/30 flex items-center justify-center text-xs font-bold">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                    <span className="hidden lg:inline text-xs font-medium text-[#F5F5F5] max-w-[88px] truncate">
                      {user.name.split(" ")[0]}
                    </span>
                  </button>

                  {userMenuOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setUserMenuOpen(false)}
                      />
                      <div
                        role="menu"
                        className="absolute right-0 top-full mt-2 w-60 surface-elevated z-50 overflow-hidden animate-scale-in"
                      >
                        <div className="p-3.5 border-b border-white/[0.08]">
                          <p className="text-[#F5F5F5] font-semibold text-sm truncate">
                            {user.name}
                          </p>
                          <p className="text-[#A1A1AA] text-xs truncate mt-0.5">
                            {user.countryFlag} {user.countryCode} {user.phone}
                          </p>
                        </div>
                        <div className="p-1.5 space-y-0.5">
                          <Link
                            role="menuitem"
                            href="/mis-pedidos"
                            onClick={() => setUserMenuOpen(false)}
                            className="block px-3 py-2 rounded-lg text-sm text-[#F5F5F5] hover:bg-white/[0.06] transition-colors focus-ring"
                          >
                            Mis Pedidos
                          </Link>
                          <button
                            role="menuitem"
                            type="button"
                            onClick={() => {
                              logout();
                              setUserMenuOpen(false);
                            }}
                            className="w-full text-left px-3 py-2 rounded-lg text-sm text-[#A1A1AA] hover:bg-accent/10 hover:text-accent transition-colors focus-ring"
                          >
                            Cerrar sesión
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setLoginOpen(true)}
                  className="hidden sm:inline-flex items-center justify-center bg-accent hover:bg-accent-light text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition-all active:scale-[0.98] shadow-accent-sm focus-ring"
                >
                  Iniciar Sesión
                </button>
              )}

              {/* Mobile Menu Button */}
              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
                aria-expanded={mobileOpen}
                className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#1B1B1F] border border-white/[0.1] text-[#F5F5F5] hover:border-white/[0.22] transition-colors focus-ring"
              >
                {mobileOpen ? (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                  </svg>
                ) : (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M4 6h16" />
                    <path d="M4 12h16" />
                    <path d="M4 18h16" />
                  </svg>
                )}
              </button>
            </div>
        </nav>
      </header>

      {/* Mobile Navigation Sheet */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menú móvil de NeroStore"
        >
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-sm animate-fade-in"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute top-20 inset-x-4 surface-elevated p-5 space-y-4 animate-scale-in">
            {isAuthenticated && user && (
              <div className="flex items-center gap-3 pb-3.5 border-b border-white/[0.08]">
                <span className="w-9 h-9 rounded-xl bg-accent/15 border border-accent/30 text-accent flex items-center justify-center text-sm font-bold">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#F5F5F5] truncate">
                    {user.name}
                  </p>
                  <p className="text-xs text-[#A1A1AA] truncate">
                    {user.countryFlag} {user.countryCode} {user.phone}
                  </p>
                </div>
              </div>
            )}

            <div className="space-y-1">
              {NAV_LINKS.map((link) => {
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-semibold transition-colors focus-ring ${
                      active
                        ? "bg-accent/15 text-[#F5F5F5] border border-accent/30"
                        : "text-[#A1A1AA] hover:text-[#F5F5F5] hover:bg-white/[0.04]"
                    }`}
                  >
                    <span>{link.label}</span>
                    {active && <span className="w-1.5 h-1.5 rounded-full bg-accent" />}
                  </Link>
                );
              })}
            </div>

            <div className="pt-3.5 border-t border-white/[0.08] space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setCurrencyOpen(true);
                }}
                className="w-full flex items-center justify-between bg-[#121214] border border-white/[0.1] rounded-xl px-3.5 py-2.5 text-sm text-[#F5F5F5] focus-ring"
              >
                <span className="flex items-center gap-2.5">
                  <img
                    src={CURRENCY_FLAG_IMAGES[currency]}
                    alt=""
                    className="w-5 h-3.5 rounded-[2px] object-cover ring-1 ring-white/15"
                  />
                  <span className="font-medium">{CURRENCY_COUNTRIES[currency]}</span>
                </span>
                <span className="text-xs text-[#A1A1AA] font-semibold">
                  {currency} · Cambiar
                </span>
              </button>

              <Link
                href="/carrito"
                onClick={() => setMobileOpen(false)}
                className="btn-primary w-full"
              >
                Ir al carrito {totalItems > 0 && `(${totalItems})`}
              </Link>

              {!isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setLoginOpen(true);
                  }}
                  className="btn-secondary w-full"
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
                  className="w-full text-center py-2.5 rounded-xl text-xs font-medium text-[#A1A1AA] hover:text-accent transition-colors focus-ring"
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

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
