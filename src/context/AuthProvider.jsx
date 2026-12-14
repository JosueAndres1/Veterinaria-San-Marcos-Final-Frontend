import { useState, useEffect } from 'react';
import { AuthContext } from './AuthContext';
import AuthService from '../services/AuthService';
import { leerSesion, guardarSesion, borrarSesion } from '../services/sesionStorage';

export function AuthProvider({ children }) {
  // Al cargar (o recargar) la página, la sesión se recupera desde localStorage
  const [sesion, setSesion] = useState(() => leerSesion());

  // Si la renovación del token falla (api.js), se cierra la sesión en toda la aplicación
  useEffect(() => {
    const alExpirar = () => setSesion(null);
    window.addEventListener('sesion-expirada', alExpirar);
    return () => window.removeEventListener('sesion-expirada', alExpirar);
  }, []);

  const login = async (username, password) => {
    const respuesta = await AuthService.login(username, password);
    guardarSesion(respuesta.data);
    setSesion(respuesta.data);
  };

  const logout = async () => {
    const refreshToken = leerSesion()?.refreshToken;
    try {
      if (refreshToken) await AuthService.logout(refreshToken);
    } finally {
      borrarSesion();
      setSesion(null);
    }
  };

  const valor = {
    usuario: sesion ? { username: sesion.username, rol: sesion.rol } : null,
    estaAutenticado: !!sesion,
    esAdmin: sesion?.rol === 'ADMIN',
    login,
    logout,
  };

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}
