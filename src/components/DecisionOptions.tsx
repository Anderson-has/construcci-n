import React, { useState } from 'react';
import './DecisionOptions.css';

interface DecisionOptionsProps {
  onComplete: () => void;
  onBack: () => void;
  hasLearned: boolean;
}

const DecisionOptions: React.FC<DecisionOptionsProps> = ({ onComplete, onBack, hasLearned }) => {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [showResult, setShowResult] = useState(false);

  const options = [
    {
      id: 1,
      title: "🏪 Opción A: Local Fijo",
      description: "Abrir un local pequeño en el barrio con alquiler mensual",
      details: {
        inversionInicial: "$3,000,000",
        alquilerMensual: "$800,000",
        costoEmpanada: "$2,500",
        precioVenta: "$4,000",
        proyeccionVentas: "300 empanadas/mes",
        descripcion: "Local de 20m² en zona comercial del barrio, con cocina básica y mostrador de ventas."
      },
      calculos: {
        puntoEquilibrio: 533, // 800,000 / (4,000 - 2,500)
        gananciaMensual: 150000, // (4,000 - 2,500) * 300 - 800,000
        tiempoRecuperacion: 20 // 3,000,000 / 150,000
      }
    },
    {
      id: 2,
      title: "🚚 Opción B: Empanadas Móviles",
      description: "Vender empanadas en carrito móvil por el barrio",
      details: {
        inversionInicial: "$2,000,000",
        alquilerMensual: "$0",
        costoEmpanada: "$2,200",
        precioVenta: "$3,500",
        proyeccionVentas: "200 empanadas/mes",
        descripcion: "Carrito móvil con cocina portátil, permite vender en diferentes puntos del barrio."
      },
      calculos: {
        puntoEquilibrio: 0, // Sin costos fijos
        gananciaMensual: 260000, // (3,500 - 2,200) * 200
        tiempoRecuperacion: 7.7 // 2,000,000 / 260,000
      }
    }
  ];

  const handleOptionSelect = (optionId: number) => {
    setSelectedOption(optionId);
    setShowAnalysis(true);
  };

  const handleMakeDecision = () => {
    setShowResult(true);
  };

  const selectedOptionData = selectedOption ? options.find(opt => opt.id === selectedOption) : null;

  if (showResult && selectedOptionData) {
    return (
      <div className="decision-result">
        <div className="result-header">
          <h2>🎯 Decisión Tomada</h2>
          <div className="result-icon">✅</div>
        </div>

        <div className="result-content">
          <h3>Has elegido: {selectedOptionData.title}</h3>
          <p className="result-description">{selectedOptionData.description}</p>

          <div className="result-analysis">
            <h4>📊 Análisis de tu Decisión</h4>
            <div className="analysis-grid">
              <div className="analysis-item">
                <h5>💰 Ganancia Mensual Proyectada</h5>
                <p className="highlight">${selectedOptionData.calculos.gananciaMensual.toLocaleString()} COP</p>
              </div>
              <div className="analysis-item">
                <h5>⏱️ Tiempo de Recuperación</h5>
                <p className="highlight">{selectedOptionData.calculos.tiempoRecuperacion} meses</p>
              </div>
              <div className="analysis-item">
                <h5>📈 Punto de Equilibrio</h5>
                <p className="highlight">{selectedOptionData.calculos.puntoEquilibrio} empanadas/mes</p>
              </div>
            </div>
          </div>

          <div className="result-feedback">
            <h4>💡 Retroalimentación</h4>
            {selectedOption === 1 ? (
              <div className="feedback-content">
                <p><strong>Opción A - Local Fijo:</strong> Excelente elección si buscas estabilidad y mayor volumen de ventas. 
                Aunque requiere más inversión inicial, el local fijo te da credibilidad y permite atender más clientes.</p>
                <ul>
                  <li>✅ Mayor capacidad de producción</li>
                  <li>✅ Presencia estable en el barrio</li>
                  <li>⚠️ Requiere más capital inicial</li>
                  <li>⚠️ Costos fijos más altos</li>
                </ul>
              </div>
            ) : (
              <div className="feedback-content">
                <p><strong>Opción B - Empanadas Móviles:</strong> Gran opción para empezar con menos riesgo. 
                Te permite probar el mercado y ajustar tu estrategia antes de hacer una inversión mayor.</p>
                <ul>
                  <li>✅ Menor inversión inicial</li>
                  <li>✅ Flexibilidad de ubicación</li>
                  <li>✅ Menor riesgo financiero</li>
                  <li>⚠️ Volumen de ventas limitado</li>
                </ul>
              </div>
            )}
          </div>

          <div className="result-actions">
            <button className="btn-primary" onClick={onComplete}>
              🏠 Volver al Dashboard
            </button>
            <button className="btn-secondary" onClick={() => setShowResult(false)}>
              🔄 Reconsiderar Decisión
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="decision-options">
      <div className="decision-header">
        <button className="btn-back" onClick={onBack}>
          ← Volver al Aprendizaje
        </button>
        <h2>🤔 Toma tu Decisión</h2>
        <p>Ahora que has aprendido los conceptos necesarios, es hora de ayudar a María a elegir la mejor opción para su emprendimiento.</p>
      </div>

      {!hasLearned && (
        <div className="learning-warning">
          <h3>⚠️ Atención</h3>
          <p>Para tomar una decisión informada, primero debes completar las lecciones de aprendizaje.</p>
          <button className="btn-warning" onClick={onBack}>
            🎓 Ir a las Lecciones
          </button>
        </div>
      )}

      {hasLearned && (
        <>
          <div className="options-grid">
            {options.map((option) => (
              <div 
                key={option.id} 
                className={`option-card ${selectedOption === option.id ? 'selected' : ''}`}
                onClick={() => handleOptionSelect(option.id)}
              >
                <div className="option-header">
                  <h3>{option.title}</h3>
                  <div className="option-icon">
                    {selectedOption === option.id ? '✅' : '⭕'}
                  </div>
                </div>
                
                <p className="option-description">{option.description}</p>
                
                <div className="option-details">
                  <div className="detail-row">
                    <span>💰 Inversión Inicial:</span>
                    <strong>{option.details.inversionInicial}</strong>
                  </div>
                  <div className="detail-row">
                    <span>🏠 Alquiler Mensual:</span>
                    <strong>{option.details.alquilerMensual}</strong>
                  </div>
                  <div className="detail-row">
                    <span>📊 Proyección Ventas:</span>
                    <strong>{option.details.proyeccionVentas}</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {showAnalysis && selectedOptionData && (
            <div className="analysis-section">
              <h3>📊 Análisis Detallado de la Opción Seleccionada</h3>
              
              <div className="analysis-content">
                <div className="analysis-left">
                  <h4>📋 Detalles del Negocio</h4>
                  <p>{selectedOptionData.details.descripcion}</p>
                  
                  <div className="cost-breakdown">
                    <h5>💰 Desglose de Costos</h5>
                    <ul>
                      <li>Costo por empanada: {selectedOptionData.details.costoEmpanada}</li>
                      <li>Precio de venta: {selectedOptionData.details.precioVenta}</li>
                      <li>Ganancia por empanada: ${(parseInt(selectedOptionData.details.precioVenta.replace(/[$,]/g, '')) - parseInt(selectedOptionData.details.costoEmpanada.replace(/[$,]/g, ''))).toLocaleString()}</li>
                    </ul>
                  </div>
                </div>

                <div className="analysis-right">
                  <h4>🧮 Cálculos Financieros</h4>
                  <div className="calculation-card">
                    <h5>⚖️ Punto de Equilibrio</h5>
                    <p className="calculation-result">
                      {selectedOptionData.calculos.puntoEquilibrio} empanadas/mes
                    </p>
                    <small>Punto donde ingresos = costos</small>
                  </div>
                  
                  <div className="calculation-card">
                    <h5>📈 Ganancia Mensual</h5>
                    <p className="calculation-result">
                      ${selectedOptionData.calculos.gananciaMensual.toLocaleString()} COP
                    </p>
                    <small>Con {selectedOptionData.details.proyeccionVentas}</small>
                  </div>
                  
                  <div className="calculation-card">
                    <h5>⏱️ Recuperación de Inversión</h5>
                    <p className="calculation-result">
                      {selectedOptionData.calculos.tiempoRecuperacion} meses
                    </p>
                    <small>Tiempo para recuperar inversión inicial</small>
                  </div>
                </div>
              </div>

              <div className="analysis-actions">
                <button 
                  className="btn-primary"
                  onClick={handleMakeDecision}
                >
                  ✅ Confirmar esta Decisión
                </button>
                <button 
                  className="btn-secondary"
                  onClick={() => setShowAnalysis(false)}
                >
                  🔄 Cambiar Opción
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default DecisionOptions;

