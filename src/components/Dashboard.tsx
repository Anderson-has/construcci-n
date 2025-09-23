import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import EntrepreneurshipCase from './EntrepreneurshipCase';
import CartesianPlane from './CartesianPlane';
import './Dashboard.css';

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [showEntrepreneurshipCase, setShowEntrepreneurshipCase] = useState(false);
  const [showCartesianPlane, setShowCartesianPlane] = useState(false);

  const handleStartEntrepreneurshipCase = () => {
    setShowEntrepreneurshipCase(true);
  };

  const handleCompleteEntrepreneurshipCase = () => {
    setShowEntrepreneurshipCase(false);
  };

  const handleStartCartesianPlane = () => {
    setShowCartesianPlane(true);
  };

  const handleCompleteCartesianPlane = () => {
    setShowCartesianPlane(false);
  };

  if (showEntrepreneurshipCase) {
    return (
      <EntrepreneurshipCase onComplete={handleCompleteEntrepreneurshipCase} />
    );
  }

  if (showCartesianPlane) {
    return (
      <CartesianPlane onComplete={handleCompleteCartesianPlane} />
    );
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="header-content">
          <div className="logo-section">
            <div className="empanada-icon">🥟</div>
            <h1>Empanadas del Saber</h1>
          </div>
          <div className="user-section">
            <span className="welcome-text">¡Hola, {user?.fullName}!</span>
            <button onClick={logout} className="logout-button">
              Cerrar Sesión
            </button>
          </div>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="welcome-card">
          <h2>¡Bienvenido al Tablero de Álgebra!</h2>
          <p>Hola <strong>{user?.fullName}</strong>, estudiante de <strong>{user?.semester}° Semestre</strong>.</p>
          <p>Aquí podrás practicar y aprender álgebra de manera divertida con nuestro tema de empanadas, adaptado a tu nivel académico.</p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">📚</div>
            <h3>Lecciones</h3>
            <p>Aprende conceptos básicos de álgebra paso a paso</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">📐</div>
            <h3>Plano Cartesiano</h3>
            <p>Simulación interactiva con vectores y coordenadas</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">🧮</div>
            <h3>Ejercicios</h3>
            <p>Practica con ejercicios interactivos y divertidos</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">🏆</div>
            <h3>Progreso</h3>
            <p>Rastrea tu avance y desbloquea nuevas empanadas</p>
          </div>
        </div>

        <div className="quick-actions">
          <h3>Acciones Rápidas</h3>
          <div className="action-buttons">
            <button 
              className="action-button primary"
              onClick={handleStartEntrepreneurshipCase}
            >
              🏢 Caso de Emprendimiento
            </button>
            <button 
              className="action-button primary"
              onClick={handleStartCartesianPlane}
            >
              📐 Plano Cartesiano
            </button>
            <button className="action-button secondary">
              Comenzar Lección
            </button>
            <button className="action-button tertiary">
              Ver Progreso
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
