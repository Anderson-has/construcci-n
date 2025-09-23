import React, { useState } from 'react';
import './LearningSection.css';

interface LearningSectionProps {
  onComplete: () => void;
  onBack: () => void;
}

const LearningSection: React.FC<LearningSectionProps> = ({ onComplete, onBack }) => {
  const [currentLesson, setCurrentLesson] = useState(0);
  const [completedLessons, setCompletedLessons] = useState<number[]>([]);

  const lessons = [
    {
      id: 1,
      title: "📊 Análisis de Costos y Gastos",
      content: {
        concept: "Los costos son los gastos necesarios para producir un producto o servicio.",
        formula: "Costo Total = Costos Fijos + Costos Variables",
        explanation: "Los costos fijos no cambian con la cantidad producida (alquiler, salarios), mientras que los costos variables sí cambian (ingredientes, empaques).",
        example: "Si María paga $500,000 de alquiler (fijo) y $2,000 por cada empanada en ingredientes (variable), para 100 empanadas: Costo Total = $500,000 + ($2,000 × 100) = $700,000"
      }
    },
    {
      id: 2,
      title: "📈 Cálculo de Ingresos y Ganancias",
      content: {
        concept: "Los ingresos son el dinero que entra al negocio por las ventas.",
        formula: "Ingresos = Precio de Venta × Cantidad Vendida",
        explanation: "Las ganancias son la diferencia entre los ingresos y los costos totales.",
        example: "Si María vende cada empanada a $3,500 y vende 100 empanadas: Ingresos = $3,500 × 100 = $350,000. Ganancia = $350,000 - $700,000 = -$350,000 (pérdida)"
      }
    },
    {
      id: 3,
      title: "⚖️ Punto de Equilibrio",
      content: {
        concept: "El punto de equilibrio es cuando los ingresos igualan a los costos totales.",
        formula: "Punto de Equilibrio = Costos Fijos ÷ (Precio de Venta - Costo Variable por Unidad)",
        explanation: "En este punto, el negocio no gana ni pierde dinero. Es crucial para saber cuánto debe vender para ser rentable.",
        example: "Con los datos anteriores: Punto de Equilibrio = $500,000 ÷ ($3,500 - $2,000) = $500,000 ÷ $1,500 = 333.33 empanadas"
      }
    },
    {
      id: 4,
      title: "📉 Proyecciones Financieras",
      content: {
        concept: "Las proyecciones nos ayudan a prever el comportamiento financiero futuro del negocio.",
        formula: "Ganancia Mensual = (Precio - Costo Variable) × Ventas Mensuales - Costos Fijos",
        explanation: "Estas proyecciones nos permiten tomar decisiones informadas sobre la viabilidad del negocio.",
        example: "Si María proyecta vender 500 empanadas al mes: Ganancia = ($3,500 - $2,000) × 500 - $500,000 = $1,500 × 500 - $500,000 = $250,000 mensuales"
      }
    }
  ];

  const handleLessonComplete = (lessonId: number) => {
    if (!completedLessons.includes(lessonId)) {
      setCompletedLessons([...completedLessons, lessonId]);
    }
  };

  const handleNext = () => {
    if (currentLesson < lessons.length - 1) {
      setCurrentLesson(currentLesson + 1);
    } else {
      onComplete();
    }
  };

  const handlePrevious = () => {
    if (currentLesson > 0) {
      setCurrentLesson(currentLesson - 1);
    }
  };

  const currentLessonData = lessons[currentLesson];
  const isLessonCompleted = completedLessons.includes(currentLessonData.id);
  const allLessonsCompleted = completedLessons.length === lessons.length;

  return (
    <div className="learning-section">
      <div className="learning-header">
        <button className="btn-back" onClick={onBack}>
          ← Volver al Caso
        </button>
        <h2>🎓 Aprendiendo Conceptos de Álgebra para Emprendimiento</h2>
        <div className="progress-indicator">
          Lección {currentLesson + 1} de {lessons.length}
        </div>
      </div>

      <div className="lesson-content">
        <div className="lesson-header">
          <h3>{currentLessonData.title}</h3>
          <div className="lesson-status">
            {isLessonCompleted ? (
              <span className="status-completed">✅ Completada</span>
            ) : (
              <span className="status-pending">⏳ En progreso</span>
            )}
          </div>
        </div>

        <div className="lesson-body">
          <div className="concept-card">
            <h4>💡 Concepto</h4>
            <p>{currentLessonData.content.concept}</p>
          </div>

          <div className="formula-card">
            <h4>🧮 Fórmula</h4>
            <div className="formula-box">
              {currentLessonData.content.formula}
            </div>
          </div>

          <div className="explanation-card">
            <h4>📝 Explicación</h4>
            <p>{currentLessonData.content.explanation}</p>
          </div>

          <div className="example-card">
            <h4>📊 Ejemplo Práctico</h4>
            <p>{currentLessonData.content.example}</p>
          </div>
        </div>

        <div className="lesson-actions">
          {!isLessonCompleted && (
            <button 
              className="btn-complete"
              onClick={() => handleLessonComplete(currentLessonData.id)}
            >
              ✅ Marcar como Completada
            </button>
          )}
          
          <div className="navigation-buttons">
            <button 
              className="btn-nav"
              onClick={handlePrevious}
              disabled={currentLesson === 0}
            >
              ← Anterior
            </button>
            
            <button 
              className="btn-nav primary"
              onClick={handleNext}
            >
              {currentLesson === lessons.length - 1 ? 'Finalizar' : 'Siguiente →'}
            </button>
          </div>
        </div>
      </div>

      <div className="progress-summary">
        <h4>Progreso del Aprendizaje</h4>
        <div className="progress-bar">
          <div 
            className="progress-fill" 
            style={{ width: `${(completedLessons.length / lessons.length) * 100}%` }}
          ></div>
        </div>
        <p>{completedLessons.length} de {lessons.length} lecciones completadas</p>
        
        {allLessonsCompleted && (
          <div className="completion-message">
            🎉 ¡Excelente! Has completado todas las lecciones. 
            Ahora estás listo para tomar una decisión informada.
          </div>
        )}
      </div>
    </div>
  );
};

export default LearningSection;

