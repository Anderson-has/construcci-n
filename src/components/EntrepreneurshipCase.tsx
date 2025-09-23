import React, { useState } from 'react';
import LearningSection from './LearningSection';
import DecisionOptions from './DecisionOptions';
import './EntrepreneurshipCase.css';

interface EntrepreneurshipCaseProps {
  onComplete: () => void;
}

const EntrepreneurshipCase: React.FC<EntrepreneurshipCaseProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState<'intro' | 'learning' | 'decision'>('intro');
  const [hasLearned, setHasLearned] = useState(false);

  const handleStartLearning = () => {
    setCurrentStep('learning');
  };

  const handleLearningComplete = () => {
    setHasLearned(true);
    setCurrentStep('decision');
  };

  const handleDecisionMade = () => {
    onComplete();
  };

  if (currentStep === 'intro') {
    return (
      <div className="entrepreneurship-case">
        <div className="case-intro">
          <div className="case-header">
            <h2>🥟 Caso de Emprendimiento: "Empanadas del Barrio"</h2>
            <div className="case-icon">👨‍🍳</div>
          </div>
          
          <div className="case-scenario">
            <h3>📋 El Escenario</h3>
            <p>
              María es una joven emprendedora de 25 años que vive en un barrio popular de la ciudad. 
              Ha trabajado en varios restaurantes y ha desarrollado una receta secreta de empanadas 
              que todos sus amigos y familiares adoran.
            </p>
            
            <p>
              María está considerando abrir su propio negocio de empanadas, pero tiene dudas sobre 
              la viabilidad de su proyecto. Ha ahorrado $5,000,000 pesos colombianos y está 
              evaluando dos opciones principales para su emprendimiento.
            </p>
            
            <div className="case-details">
              <div className="detail-card">
                <h4>💰 Capital Disponible</h4>
                <p>$5,000,000 COP</p>
              </div>
              <div className="detail-card">
                <h4>🎯 Objetivo</h4>
                <p>Crear un negocio sostenible de empanadas</p>
              </div>
              <div className="detail-card">
                <h4>📍 Ubicación</h4>
                <p>Barrio popular de la ciudad</p>
              </div>
            </div>
          </div>

          <div className="learning-requirement">
            <h3>📚 Antes de Decidir...</h3>
            <p>
              Para tomar la mejor decisión sobre su emprendimiento, necesitas aprender algunos 
              conceptos fundamentales de álgebra que te ayudarán a analizar la viabilidad 
              financiera de cada opción.
            </p>
            
            <div className="concepts-preview">
              <h4>Conceptos que aprenderás:</h4>
              <ul>
                <li>📊 Análisis de costos y gastos</li>
                <li>📈 Cálculo de ingresos y ganancias</li>
                <li>⚖️ Punto de equilibrio</li>
                <li>📉 Proyecciones financieras</li>
              </ul>
            </div>
          </div>

          <div className="action-buttons">
            <button 
              className="btn-primary"
              onClick={handleStartLearning}
            >
              🎓 Comenzar Aprendizaje
            </button>
            <button 
              className="btn-secondary"
              onClick={onComplete}
            >
              ⏭️ Saltar al Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (currentStep === 'learning') {
    return (
      <LearningSection 
        onComplete={handleLearningComplete}
        onBack={() => setCurrentStep('intro')}
      />
    );
  }

  if (currentStep === 'decision') {
    return (
      <DecisionOptions 
        onComplete={handleDecisionMade}
        onBack={() => setCurrentStep('learning')}
        hasLearned={hasLearned}
      />
    );
  }

  return null;
};

export default EntrepreneurshipCase;

