import Link from "next/link";

export default function Footer() {
  return (
    <footer className="relative z-10 bg-[#080808]/60 backdrop-blur-2xl border-t border-white/[0.1] mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-8 sm:gap-10">
          {/* Brand Column */}
          <div className="col-span-2 lg:col-span-5 space-y-4">
            <Link
              href="/"
              aria-label="NeroStore - Inicio"
              className="inline-flex items-center gap-2.5 focus-ring rounded-lg"
            >
              <img
                src="/logo.png"
                alt="NeroStore"
                className="h-16 w-auto object-contain"
              />
            </Link>
            <p className="text-[#A1A1AA] text-sm leading-relaxed max-w-sm">
              Tienda digital especializada en frutas Blox Fruits, gamepasses oficiales y
              servicios profesionales de farmeo con soporte directo.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA] bg-[#121214] border border-white/[0.08] px-2.5 py-1 rounded-lg">
                <span>🇵🇪</span> PEN
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA] bg-[#121214] border border-white/[0.08] px-2.5 py-1 rounded-lg">
                <span>🇲🇽</span> MXN
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA] bg-[#121214] border border-white/[0.08] px-2.5 py-1 rounded-lg">
                <span>🇨🇴</span> COP
              </span>
            </div>
          </div>

          {/* Catálogo */}
          <div className="lg:col-span-3">
            <h4 className="text-[#F5F5F5] font-semibold text-sm mb-4">Catálogo</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/productos?categoria=Mythical+Fruits"
                  className="text-[#A1A1AA] hover:text-[#F5F5F5] transition-colors focus-ring rounded-sm"
                >
                  Frutas Míticas
                </Link>
              </li>
              <li>
                <Link
                  href="/productos?categoria=Legendary+Fruits"
                  className="text-[#A1A1AA] hover:text-[#F5F5F5] transition-colors focus-ring rounded-sm"
                >
                  Frutas Legendarias
                </Link>
              </li>
              <li>
                <Link
                  href="/productos?categoria=Rare+Fruits"
                  className="text-[#A1A1AA] hover:text-[#F5F5F5] transition-colors focus-ring rounded-sm"
                >
                  Frutas Raras
                </Link>
              </li>
              <li>
                <Link
                  href="/productos?categoria=Gamepasses"
                  className="text-[#A1A1AA] hover:text-[#F5F5F5] transition-colors focus-ring rounded-sm"
                >
                  Gamepasses
                </Link>
              </li>
              <li>
                <Link
                  href="/productos?categoria=Servicios"
                  className="text-[#A1A1AA] hover:text-[#F5F5F5] transition-colors focus-ring rounded-sm"
                >
                  Servicios
                </Link>
              </li>
            </ul>
          </div>

          {/* Navegación */}
          <div className="lg:col-span-2">
            <h4 className="text-[#F5F5F5] font-semibold text-sm mb-4">Tienda</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/"
                  className="text-[#A1A1AA] hover:text-[#F5F5F5] transition-colors focus-ring rounded-sm"
                >
                  Inicio
                </Link>
              </li>
              <li>
                <Link
                  href="/productos"
                  className="text-[#A1A1AA] hover:text-[#F5F5F5] transition-colors focus-ring rounded-sm"
                >
                  Ver catálogo
                </Link>
              </li>
              <li>
                <Link
                  href="/carrito"
                  className="text-[#A1A1AA] hover:text-[#F5F5F5] transition-colors focus-ring rounded-sm"
                >
                  Carrito
                </Link>
              </li>
              <li>
                <Link
                  href="/mis-pedidos"
                  className="text-[#A1A1AA] hover:text-[#F5F5F5] transition-colors focus-ring rounded-sm"
                >
                  Mis pedidos
                </Link>
              </li>
            </ul>
          </div>

          {/* Atención */}
          <div className="col-span-2 lg:col-span-2">
            <h4 className="text-[#F5F5F5] font-semibold text-sm mb-4">Contacto</h4>
            <ul className="space-y-2.5 text-sm text-[#A1A1AA]">
              <li>
                <a
                  href="https://wa.me/51940085819"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-[#F5F5F5] transition-colors focus-ring rounded-sm"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-accent shrink-0"
                    aria-hidden="true"
                  >
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                  <span className="tabular-nums">940 085 819</span>
                </a>
              </li>
              <li className="flex items-start gap-2">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-[#71717A] shrink-0 mt-0.5"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span>Lun - Dom: 9:00 - 22:00</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#71717A]">
          <p>&copy; {new Date().getFullYear()} NeroStore. Todos los derechos reservados.</p>
          <p>No afiliado con Roblox Corp.</p>
        </div>
      </div>
    </footer>
  );
}
