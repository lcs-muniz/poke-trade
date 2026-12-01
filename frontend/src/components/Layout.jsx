import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Navbar from './Navbar';

export default function Layout() {
  const [usuario, setUsuario] = useState(null);
  const [modalAnunciarAberto, setModalAnunciarAberto] = useState(false);
  const navigate = useNavigate();

  const abrirModalAnunciar = () => {
    if (!usuario) {
      alert('Clique em "Entrar (Teste)" no topo direito para simular um treinador logado.');
      return;
    }
    navigate('/');
    setModalAnunciarAberto(true);
  };

  return (
    <>
      <Navbar
        usuario={usuario}
        onAnunciar={abrirModalAnunciar}
        onEntrar={() => setUsuario({ id: 1, nome: 'Pokegenio (ID 1)', contato: '41999999999' })}
        onSair={() => setUsuario(null)}
      />
      <Outlet context={{ usuario, modalAnunciarAberto, setModalAnunciarAberto }} />
    </>
  );
}