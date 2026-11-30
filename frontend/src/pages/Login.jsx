import { Link } from 'react-router-dom';

export default function Login() {
    return (
        <main className="container" style={{ paddingTop: 32}}>
            <div className='empty-state'>
                <h2>Entrar</h2>
                <p>Login em breve.</p>
                <Link to="/">Voltar para a vitrine</Link>
            </div>
        </main>    
            
    );
}