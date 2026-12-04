import { useState, useEffect, type ReactNode } from 'react';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from './BrandLogo';

export type TabKey = 'resumen' | 'servicios' | 'inventario' | 'reportes';

interface DashboardLayoutProps {
  children: ReactNode;
  activeTab: TabKey;
  setActiveTab: (tab: TabKey) => void;
}

interface NavItem {
  id: TabKey;
  label: string;
  icon: ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'resumen',
    label: 'Dashboard',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
      </svg>
    ),
  },
  {
    id: 'servicios',
    label: 'Servicios Funerarios',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
  {
    id: 'inventario',
    label: 'Inventario y Kárdex',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
      </svg>
    ),
  },
  {
    id: 'reportes',
    label: 'Reportes Financieros',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
];

export const DashboardLayout = ({
  children,
  activeTab,
  setActiveTab,
}: DashboardLayoutProps) => {
  const { logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Bloquea el scroll del fondo y habilita cierre con tecla Escape
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const handleSelectTab = (tab: TabKey) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#121110] text-[#F5EFE6] flex flex-col lg:flex-row">
      {/* HEADER SUPERIOR MÓVIL / TABLET (< 1024px) */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-5 py-4 bg-[#161412]/95 backdrop-blur-md border-b border-[#2A2623]">
       <div className="flex items-center gap-3">
  <BrandLogo className="h-8 w-auto drop-shadow-[0_2px_6px_rgba(209,180,122,0.18)]" />
  <span className="font-serif font-bold text-base text-[#F5EFE6] tracking-wide">
    Funeraria R.A
  </span>
</div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Abrir menú principal"
          aria-expanded={mobileMenuOpen}
          className="p-2 rounded-xl bg-[#1A1816] border border-[#2A2623] text-[#F5EFE6] hover:border-[#D1B47A]/50 active:scale-95 transition-all duration-200 cursor-pointer"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </header>

      {/* OVERLAY + DRAWER DESLIZABLE MÓVIL / IPAD (< 1024px) */}
      <div
        aria-hidden={!mobileMenuOpen}
        className={`lg:hidden fixed inset-0 z-50 transition-visibility duration-300 ${
          mobileMenuOpen ? 'pointer-events-auto visible' : 'pointer-events-none invisible'
        }`}
      >
        {/* Backdrop con fundido y desenfoque */}
        <div
          onClick={() => setMobileMenuOpen(false)}
          className={`fixed inset-0 bg-[#0D0C0B]/80 backdrop-blur-sm transition-opacity duration-300 ease-out ${
            mobileMenuOpen ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Panel lateral con deslizamiento fluido */}
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Menú Principal"
          className={`relative z-10 h-full w-72 max-w-[82vw] bg-[#161412] border-r border-[#2A2623] shadow-2xl shadow-black/80 flex flex-col justify-between p-6 transform transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div>
            <div className="flex items-center justify-between pb-5 border-b border-[#2A2623]">
              <div className="flex items-center gap-3">
                <BrandLogo className="h-8 w-auto" />
                <h2 className="font-serif font-bold text-lg text-[#D1B47A]">
                  Menú Principal
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Cerrar menú principal"
                className="p-2 rounded-lg text-[#A89F91] hover:text-[#F5EFE6] hover:bg-[#1A1816] active:scale-95 transition-all duration-200 cursor-pointer"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <nav aria-label="Navegación móvil" className="mt-6 space-y-2">
              {NAV_ITEMS.map((item, idx) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    tabIndex={mobileMenuOpen ? 0 : -1}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleSelectTab(item.id)}
                    style={{
                      transitionDelay: mobileMenuOpen ? `${70 + idx * 45}ms` : '0ms',
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-medium transition-all duration-300 cursor-pointer ${
                      mobileMenuOpen
                        ? 'opacity-100 translate-x-0'
                        : 'opacity-0 -translate-x-3'
                    } ${
                      isActive
                        ? 'bg-[#D1B47A] text-[#121110] font-semibold shadow-md shadow-[#D1B47A]/15'
                        : 'text-[#F5EFE6] hover:bg-[#1A1816] hover:text-[#D1B47A]'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <button
            type="button"
            tabIndex={mobileMenuOpen ? 0 : -1}
            onClick={logout}
            className="w-full py-3 px-4 rounded-xl border border-[#2A2623] text-xs font-semibold text-[#A89F91] hover:text-red-300 hover:border-red-900/50 active:scale-[0.99] transition-all duration-200 cursor-pointer"
          >
            Cerrar Sesión
          </button>
        </aside>
      </div>

      {/* SIDEBAR FIJO DE ESCRITORIO (>= 1024px) */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#161412] border-r border-[#2A2623] p-6 justify-between">
        <div className="space-y-8">
          <div className="flex items-center gap-3.5 pb-5 border-b border-[#2A2623]">
            <BrandLogo className="h-11 w-auto drop-shadow-[0_2px_10px_rgba(209,180,122,0.2)]" />
            <div>
              <p className="font-serif font-bold text-base text-[#F5EFE6] leading-tight">
                Funeraria R.A
              </p>
              <p className="text-[11px] text-[#A89F91] mt-0.5">Panel Ejecutivo</p>
            </div>
          </div>

          <nav aria-label="Navegación principal" className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => handleSelectTab(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-[#D1B47A] text-[#121110] font-semibold shadow-md'
                      : 'text-[#A89F91] hover:bg-[#1A1816] hover:text-[#F5EFE6]'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={logout}
          className="w-full py-2.5 px-4 rounded-xl border border-[#2A2623] text-xs font-semibold text-[#A89F91] hover:text-red-300 hover:border-red-900/50 transition cursor-pointer"
        >
          Cerrar Sesión
        </button>
      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <main className="flex-1 lg:pl-64 p-4 sm:p-6 lg:p-8">
        {children}
      </main>
    </div>
  );
};