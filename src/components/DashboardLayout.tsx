import { useState } from 'react';
import type { ReactNode } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

interface LayoutProps {
  children: ReactNode;
  activeTab?: 'resumen' | 'servicios' | 'inventario';
  setActiveTab?: (tab: 'resumen' | 'servicios' | 'inventario') => void;
}

export const DashboardLayout = ({ children, activeTab = 'resumen', setActiveTab }: LayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleTabChange = (tab: 'resumen' | 'servicios' | 'inventario') => {
    if (setActiveTab) {
      setActiveTab(tab);
    }
    setSidebarOpen(false); // Cierra el menú móvil si está abierto
  };

  return (
    <div className="min-h-screen bg-[#121110] text-[#F5EFE6] flex flex-col lg:flex-row">
      {/* Sidebar Escritorio */}
      <aside className="hidden lg:flex lg:w-64 flex-col border-r border-[#2A2623] bg-[#161412] p-6 justify-between shrink-0">
        <div className="space-y-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#D1B47A]/10 border border-[#D1B47A]/30 flex items-center justify-center font-serif font-bold text-[#D1B47A]">
              R.A
            </div>
            <div>
              <h2 className="font-serif font-semibold text-sm tracking-wider text-[#D1B47A]">
                FUNERARIA R.A
              </h2>
              <p className="text-[10px] text-[#A89F91] uppercase tracking-widest">
                Panel Admin
              </p>
            </div>
          </div>

          <nav className="space-y-1">
            {/* Opción 1: Dashboard / Resumen */}
            <button
              type="button"
              onClick={() => handleTabChange('resumen')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition cursor-pointer ${
                activeTab === 'resumen'
                  ? 'bg-[#D1B47A] text-[#121110] font-semibold shadow-md'
                  : 'text-[#A89F91] hover:text-[#F5EFE6] hover:bg-[#1F1C19]'
              }`}
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
              Dashboard
            </button>

            {/* Opción 2: Servicios Funerarios */}
            <button
              type="button"
              onClick={() => handleTabChange('servicios')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition cursor-pointer ${
                activeTab === 'servicios'
                  ? 'bg-[#D1B47A] text-[#121110] font-semibold shadow-md'
                  : 'text-[#A89F91] hover:text-[#F5EFE6] hover:bg-[#1F1C19]'
              }`}
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              Servicios Funerarios
            </button>

            {/* Opción 3: Inventario */}
            <button
              type="button"
              onClick={() => handleTabChange('inventario')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition cursor-pointer ${
                activeTab === 'inventario'
                  ? 'bg-[#D1B47A] text-[#121110] font-semibold shadow-md'
                  : 'text-[#A89F91] hover:text-[#F5EFE6] hover:bg-[#1F1C19]'
              }`}
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
              Inventario y Kárdex
            </button>

            {/* Opción 4: Reportes */}
            <a href="#reportes" className="flex items-center gap-3 px-4 py-3 rounded-xl text-[#A89F91] hover:text-[#F5EFE6] hover:bg-[#1F1C19] text-sm transition">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              Reportes Financieros
            </a>
          </nav>
        </div>

        <div className="pt-6 border-t border-[#2A2623] space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#2A2623] flex items-center justify-center font-bold text-xs text-[#D1B47A]">
              {usuario?.substring(0, 2).toUpperCase() || 'AD'}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-medium text-[#F5EFE6] truncate">{usuario || 'Usuario'}</p>
              <p className="text-[10px] text-[#A89F91]">Sesión Activa</p>
            </div>
          </div>
          <button 
            type="button"
            onClick={handleLogout} 
            className="w-full py-2 px-3 rounded-lg border border-[#2A2623] hover:bg-red-950/30 hover:border-red-900/50 hover:text-red-300 text-xs text-[#A89F91] transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* Header Móvil */}
      <header className="lg:hidden bg-[#161412] border-b border-[#2A2623] p-4 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#D1B47A]/10 border border-[#D1B47A]/30 flex items-center justify-center font-serif font-bold text-[#D1B47A] text-xs">
            R.A
          </div>
          <span className="font-serif font-semibold text-xs tracking-wider text-[#D1B47A]">FUNERARIA R.A</span>
        </div>
        <button 
          type="button"
          onClick={() => setSidebarOpen(!sidebarOpen)} 
          className="p-2 rounded-lg bg-[#1F1C19] text-[#F5EFE6] border border-[#2A2623]"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={sidebarOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
          </svg>
        </button>
      </header>

      {/* Navigation Drawer en Móvil */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/80 backdrop-blur-sm flex flex-col justify-between p-6">
          <div className="space-y-6">
            <div className="flex justify-between items-center border-b border-[#2A2623] pb-4">
              <span className="font-serif text-[#D1B47A] font-semibold">Menú Principal</span>
              <button type="button" onClick={() => setSidebarOpen(false)} className="text-[#A89F91] p-1">✕</button>
            </div>
            <nav className="space-y-2">
              <button
                type="button"
                onClick={() => handleTabChange('resumen')}
                className={`w-full text-left py-3 px-4 rounded-xl font-semibold text-sm ${
                  activeTab === 'resumen' ? 'bg-[#D1B47A] text-[#121110]' : 'text-[#F5EFE6] hover:bg-[#1F1C19]'
                }`}
              >
                Dashboard
              </button>
              <button
                type="button"
                onClick={() => handleTabChange('servicios')}
                className={`w-full text-left py-3 px-4 rounded-xl font-semibold text-sm ${
                  activeTab === 'servicios' ? 'bg-[#D1B47A] text-[#121110]' : 'text-[#F5EFE6] hover:bg-[#1F1C19]'
                }`}
              >
                Servicios Funerarios
              </button>
              <button
                type="button"
                onClick={() => handleTabChange('inventario')}
                className={`w-full text-left py-3 px-4 rounded-xl font-semibold text-sm ${
                  activeTab === 'inventario' ? 'bg-[#D1B47A] text-[#121110]' : 'text-[#F5EFE6] hover:bg-[#1F1C19]'
                }`}
              >
                Inventario y Kárdex
              </button>
            </nav>
          </div>
          <button 
            type="button"
            onClick={handleLogout} 
            className="w-full py-3 rounded-xl bg-red-950/50 border border-red-800 text-red-300 text-sm font-medium"
          >
            Cerrar Sesión
          </button>
        </div>
      )}

      {/* Contenido Principal */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
};