export default function LoadingScreen({ mensagem = 'Carregando PokéTrade...' }) {
  return (
    <div
      style={{
        minHeight: '60vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 14,
        padding: 32
      }}
    >
      <div
        style={{
          width: 42,
          height: 42,
          borderRadius: '50%',
          border: '3px solid rgba(20, 184, 166, 0.2)',
          borderTopColor: '#14b8a6',
          animation: 'pt-spin 0.75s linear infinite'
        }}
      />
      <span style={{ fontSize: '0.86rem', color: '#94a3b8', fontWeight: 600 }}>
        {mensagem}
      </span>
    </div>
  );
}