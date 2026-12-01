import { NavLink } from 'react-router-dom';
export default function Navbar({ usuario, onAnunciar, onEntrar, onSair }) {
  return (
    <nav className="navbar">
      <div className="brand">
        <span className="pokeball-dot" />
        PokéTrade
      </div>

      <div className="nav-links">
        <NavLink to="/" end>Início</NavLink>
        <NavLink to="/login">Login</NavLink>
        <NavLink to="/minhas-cartas">Minhas Cartas</NavLink>
        <NavLink to="/perfil">Perfil</NavLink>
        </div>    

      <div className="nav-actions">
        <button className="btn btn-primary" onClick={onAnunciar}>
          + Anunciar Carta
        </button>

        {usuario ? (
          <div className="user-pill">
            <span>{usuario.nome}</span>
            <button
              onClick={onSair}
              style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', fontWeight: 700 }}
            >
              Sair
            </button>
          </div>
        ) : (
          <button className="btn btn-outline" onClick={onEntrar}>
            Entrar (Teste)
          </button>
        )}
      </div>
    </nav>
  );
}