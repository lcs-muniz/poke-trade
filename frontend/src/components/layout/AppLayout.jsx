import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import './AppLayout.css';

export default function AppLayout() {
  const { usuario, autenticado, encerrarSessao } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    encerrarSessao();
    navigate('/login', { replace: true });
  };

  return (
    <div className="pt-layout">
      <aside className="pt-rail">
        <Link to="/" className="pt-rail-logo" title="PokéTrade Vitrine">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="9" stroke="#061018" strokeWidth="2.4" />
            <path d="M3 12H21" stroke="#061018" strokeWidth="2.4" />
            <circle cx="12" cy="12" r="3" fill="#f8fafc" stroke="#061018" strokeWidth="2" />
          </svg>
        </Link>

        <nav className="pt-rail-nav">
          <NavLink to="/" end className={({ isActive }) => `pt-rail-item ${isActive ? 'active' : ''}`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M7 10l5-6 5 6M17 14l-5 6-5-6" />
            </svg>
            <span>Vitrine</span>
          </NavLink>

          <NavLink to="/colecao" className={({ isActive }) => `pt-rail-item ${isActive ? 'active' : ''}`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="4" y="3" width="16" height="18" rx="2" />
              <path d="M8 7h8M8 11h8M8 15h5" />
            </svg>
            <span>Coleção</span>
          </NavLink>

          <NavLink to="/propostas" className={({ isActive }) => `pt-rail-item ${isActive ? 'active' : ''}`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            <span>Propostas</span>
          </NavLink>

          <NavLink to="/perfil" className={({ isActive }) => `pt-rail-item ${isActive ? 'active' : ''}`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c1.5-4 14.5-4 16 0" />
            </svg>
            <span>Perfil</span>
          </NavLink>
        </nav>
      </aside>

      <div className="pt-main">
        <header className="pt-topbar">
          <Link to="/" className="pt-topbar-brand">
            <h1>PokéTrade</h1>
            <span className="pt-version-pill">TCG Market & Trade</span>
          </Link>

          <div className="pt-topbar-actions">
            <Link to="/propostas" className="pt-icon-btn" title="Central de Propostas">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              <span className="pt-notif-dot" />
            </Link>

            {autenticado && usuario ? (
              <div className="pt-user-chip">
                <Link to="/perfil" className="pt-user-profile-link" title="Ir para o Perfil">
                  <div className="pt-user-avatar" style={{ overflow: 'hidden' }}>
                    {usuario.foto ? (
                      <img
                        src={usuario.foto}
                        alt={usuario.nome}
                        referrerPolicy="no-referrer"
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      usuario.nome?.charAt(0).toUpperCase() || 'T'
                    )}
                  </div>
                  <span>{usuario.nome}</span>
                  {usuario.estado_uf && <span className="pt-uf-badge">• {usuario.estado_uf}</span>}
                </Link>
                <button type="button" className="pt-logout-btn" onClick={handleLogout}>
                  Sair
                </button>
              </div>
            ) : (
              <Link to="/login" className="pt-btn pt-btn-primary">
                Entrar / Cadastrar
              </Link>
            )}
          </div>
        </header>

        <main className="pt-page-container">
          <Outlet />
        </main>
      </div>
    </div>
  );
}