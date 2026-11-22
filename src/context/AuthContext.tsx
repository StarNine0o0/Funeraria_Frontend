import { createContext, useContext, useState, type ReactNode } from 'react';
import { api } from '../services/api';

interface AuthContextType {
  token: string | null;
  usuario: string | null;
  rol: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [usuario, setUsuario] = useState<string | null>(localStorage.getItem('usuario'));
  const [rol, setRol] = useState<string | null>(localStorage.getItem('rol'));

  const login = async (email: string, password: string) => {
    // Toda la lógica de infraestructura y manejo de errores vive aquí
    try {
      const response = await api.post('/auth/login', { email, password });
      const { token: newToken, usuario: newUsuario, rol: newRol } = response.data;

      localStorage.setItem('token', newToken);
      localStorage.setItem('usuario', newUsuario);
      localStorage.setItem('rol', newRol);

      setToken(newToken);
      setUsuario(newUsuario);
      setRol(newRol);
    } catch (error: any) {
      if (error.response?.status === 401) {
        throw new Error('Correo o contraseña incorrectos.');
      }
      throw new Error('Ocurrió un error al conectar con el servidor.');
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    localStorage.removeItem('rol');
    setToken(null);
    setUsuario(null);
    setRol(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        usuario,
        rol,
        login,
        logout,
        isAuthenticated: !!token,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
};