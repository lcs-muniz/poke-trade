import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { erro: null };
  }

  static getDerivedStateFromError(error) {
    return { erro: error };
  }

  render() {
    if (this.state.erro) {
      return (
        <div
          style={{
            minHeight: '100vh',
            background: '#0b0f1a',
            color: '#fda4af',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
            textAlign: 'center'
          }}
        >
          <h2>Algo inesperado aconteceu ao carregar esta página.</h2>
          <p style={{ color: '#94a3b8', marginTop: 8, maxWidth: 480 }}>
            {this.state.erro.message}
          </p>
          <button
            className="pt-btn pt-btn-primary"
            style={{ marginTop: 18 }}
            onClick={() => window.location.assign('/')}
          >
            Recarregar Vitrine
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}