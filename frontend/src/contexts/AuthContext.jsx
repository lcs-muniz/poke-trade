import { createContext, useContext, useState, useCallback } from 'react';
import { authService } from '../services/authService';
import {
  lerUsuarioSessao,
  salvarSessaoSegura,
  limparSessao,
  obterTokenSessao
} from '../utils/security';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => lerUsuarioSessao());
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');

  const autenticado = Boolean(usuario && obterTokenSessao());

  const iniciarSessao = useCallback((token, dadosUsuario) => {
    const usuarioSanitizado = salvarSessaoSegura(token, dadosUsuario);
    setUsuario(usuarioSanitizado);
  }, []);

  const entrarComGoogle = useCallback(async (credential) => {
    setCarregando(true);
    setErro('');
    try {
      const dados = await authService.loginGoogle(credential);
      const usuarioSanitizado = salvarSessaoSegura(dados.token, dados.usuario);
      setUsuario(usuarioSanitizado);
      return true;
    } catch {
      setErro('Não foi possível entrar com o Google.');
      return false;
    } finally {
      setCarregando(false);
    }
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
        carregando,
        erro,
        iniciarSessao,
        entrarComGoogle,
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