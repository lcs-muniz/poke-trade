import { createContext, useContext, useState, useCallback } from 'react';
import {
  lerUsuarioSessao,
  salvarSessaoSegura,
  limparSessao,
  obterTokenSessao
} from '../utils/security';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => lerUsuarioSessao());

  const autenticado = Boolean(usuario && obterTokenSessao());

  const iniciarSessao = useCallback((token, dadosUsuario) => {
    const usuarioSanitizado = salvarSessaoSegura(token, dadosUsuario);
    setUsuario(usuarioSanitizado);
  }, []);

  const sincronizarUsuario = useCallback((dadosAtualizados) => {
    setUsuario((anterior) => {
      const combinado = { ...anterior, ...dadosAtualizados };
      const tokenAtual = obterTokenSessao();
      return salvarSessaoSegura(tokenAtual, combinado);
    });
  }, []);

  const encerrarSessao = useCallback(() => {
    limparSessao();
    setUsuario(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        usuario,
        autenticado,
        iniciarSessao,
        sincronizarUsuario,
        encerrarSessao
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser utilizado dentro de um AuthProvider.');
  }
  return context;
}