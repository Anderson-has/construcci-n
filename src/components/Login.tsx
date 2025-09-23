import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import './Login.css';

interface LoginProps {
  onSwitchToRegister: () => void;
}

const Login: React.FC<LoginProps> = ({ onSwitchToRegister }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, isLoading } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!username || !password) {
      setError('Por favor completa todos los campos');
      return;
    }

    const success = await login(username, password);
    if (!success) {
      setError('Usuario o contraseña incorrectos');
    }
  };

  return (
    <div className="login-container">
      <div className="empanada-header">
        <div className="empanada-icon">🥟</div>
        <h1>Empanadas del Saber</h1>
        <p>¡Bienvenido! Ingresa para acceder a tu tablero de álgebra</p>
      </div>
      
      <div className="login-form-container">
        <form onSubmit={handleSubmit} className="login-form">
          <h2>Iniciar Sesión</h2>
          
          <div className="form-group">
            <label htmlFor="username">Usuario</label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Ingresa tu usuario"
              disabled={isLoading}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password">Contraseña</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Ingresa tu contraseña"
              disabled={isLoading}
            />
          </div>
          
          {error && <div className="error-message">{error}</div>}
          
          <button 
            type="submit" 
            className="login-button"
            disabled={isLoading}
          >
            {isLoading ? 'Iniciando sesión...' : 'Ingresar'}
          </button>
        </form>
        
        <div className="switch-form">
          <p>¿No tienes cuenta?</p>
          <button 
            onClick={onSwitchToRegister}
            className="switch-button"
            disabled={isLoading}
          >
            Regístrate aquí
          </button>
        </div>
        
        <div className="demo-credentials">
          <h3>🔑 Credenciales de prueba:</h3>
          <div className="credential-options">
            <div className="credential-item">
              <strong>Usuario:</strong> admin | <strong>Contraseña:</strong> admin
            </div>
            <div className="credential-item">
              <strong>Usuario:</strong> user | <strong>Contraseña:</strong> user
            </div>
            <div className="credential-item">
              <strong>Usuario:</strong> test | <strong>Contraseña:</strong> test
            </div>
            <div className="credential-item">
              <strong>Usuario:</strong> demo | <strong>Contraseña:</strong> demo
            </div>
          </div>
          <p className="credential-note">💡 Usa cualquiera de estas credenciales para acceder</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
