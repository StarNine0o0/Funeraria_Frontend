import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-[#121110] text-[#F5EFE6] overflow-hidden">
      {/* SECCIÓN IZQUIERDA: Marca sobria con animación de entrada */}
      <div className="hidden lg:flex lg:w-3/5 relative overflow-hidden bg-[#151312] items-center justify-center p-12 border-r border-[#2A2623]">
        
        {/* Patrón disperso de iniciales R.A secundarias */}
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden opacity-10">
          <span className="absolute top-[8%] left-[10%] text-3xl font-serif font-bold text-[#D1B47A] -rotate-12">R.A</span>
          <span className="absolute top-[15%] right-[15%] text-2xl font-serif text-[#D1B47A] rotate-45">R.A</span>
          <span className="absolute top-[35%] left-[5%] text-4xl font-serif text-[#D1B47A] -rotate-45">R.A</span>
          <span className="absolute top-[28%] right-[8%] text-3xl font-serif text-[#D1B47A] rotate-12">R.A</span>
          <span className="absolute bottom-[35%] left-[12%] text-2xl font-serif text-[#D1B47A] rotate-12">R.A</span>
          <span className="absolute bottom-[20%] right-[12%] text-4xl font-serif text-[#D1B47A] -rotate-12">R.A</span>
          <span className="absolute bottom-[8%] left-[25%] text-3xl font-serif text-[#D1B47A] rotate-45">R.A</span>
          <span className="absolute bottom-[10%] right-[30%] text-2xl font-serif text-[#D1B47A] -rotate-45">R.A</span>
        </div>

        {/* Logo Central R.A Animado */}
        <div className="relative z-10 flex flex-col items-center justify-center select-none text-center animate-fade-in opacity-0">
          <div className="relative mb-2">
            <span className="text-[13rem] font-serif font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-[#F5EFE6] via-[#D1B47A] to-[#8C7343] -rotate-6 transform block drop-shadow-2xl">
              R.A
            </span>
          </div>

          <div className="-mt-8 space-y-2">
            <h2 className="text-2xl font-serif tracking-[0.25em] text-[#D1B47A] uppercase font-medium">
              Funeraria R.A
            </h2>
            <p className="text-xs text-[#A89F91] tracking-[0.3em] uppercase font-light">
              Sistema de Gestión y Control Financiero
            </p>
          </div>
        </div>
      </div>

      {/* SECCIÓN DERECHA: Formulario Animado en Cascada */}
      <div className="w-full lg:w-2/5 flex flex-col justify-center px-8 sm:px-12 lg:px-16 py-12 bg-[#1A1816]">
        <div className="max-w-md w-full mx-auto space-y-8 animate-fade-in delay-100 opacity-0">
          
          {/* Encabezado */}
          <div className="space-y-2">
            <h1 className="text-3xl font-semibold tracking-tight text-[#F5EFE6]">
              Iniciar Sesión
            </h1>
            <p className="text-sm text-[#A89F91]">
              Bienvenido. Ingrese sus credenciales para acceder al panel de administración.
            </p>
          </div>

          {/* Mensaje de Error */}
          {error && (
            <div className="p-4 rounded-lg bg-red-950/40 border border-red-800/50 text-red-300 text-sm flex items-center gap-3 animate-fade-in">
              <svg className="w-5 h-5 text-red-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          {/* Formulario */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="email" className="block text-xs font-medium uppercase tracking-wider text-[#A89F91]">
                Correo Electrónico
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@funeraria.com"
                className="w-full px-4 py-3 rounded-lg bg-[#121110] border border-[#2A2623] text-[#F5EFE6] placeholder-[#786E63] focus:outline-none focus:border-[#D1B47A] focus:ring-1 focus:ring-[#D1B47A] transition duration-200 text-sm"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="block text-xs font-medium uppercase tracking-wider text-[#A89F91]">
                Contraseña
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-lg bg-[#121110] border border-[#2A2623] text-[#F5EFE6] placeholder-[#786E63] focus:outline-none focus:border-[#D1B47A] focus:ring-1 focus:ring-[#D1B47A] transition duration-200 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-lg bg-[#D1B47A] hover:bg-[#C2A366] active:bg-[#B39355] text-[#121110] font-semibold text-sm tracking-wide transition duration-200 shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-[#121110]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>Iniciando sesión...</span>
                </>
              ) : (
                'Acceder al Sistema'
              )}
            </button>
          </form>

          {/* Pie de página */}
          <div className="pt-6 border-t border-[#2A2623] text-center">
            <p className="text-xs text-[#786E63]">
              Acceso restringido para personal autorizado.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};