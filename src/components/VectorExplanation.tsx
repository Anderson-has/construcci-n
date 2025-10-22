import React, { useState } from 'react';
import './VectorExplanation.css';

interface VectorExplanationProps {
  onComplete: () => void;
  onBack: () => void;
}

const VectorExplanation: React.FC<VectorExplanationProps> = ({ onComplete, onBack }) => {
  const [currentLesson, setCurrentLesson] = useState(0);
  const [completedLessons, setCompletedLessons] = useState<number[]>([]);

  const lessons = [
    {
      id: 1,
      title: "🎯 ¿Qué es un Vector?",
      content: {
        definition: "Un vector se define como un segmento orientado que representa una magnitud física o matemática que no solo depende del valor numérico (como un número escalar), sino también de hacia dónde y en qué dirección actúa.",
        characteristics: [
          "Tiene un punto inicial (origen)",
          "Tiene un punto final (destino)", 
          "Tiene una dirección específica",
          "Tiene una magnitud (longitud)",
          "Se representa como v⃗ = (x, y) donde x y y son sus componentes"
        ],
        example: "En física, una fuerza, una velocidad o una aceleración son vectores, porque no solo importa cuánto valen, sino hacia dónde se aplican. En el plano cartesiano, un vector puede representarse como v⃗ = (x, y) donde x y y son sus componentes en los ejes.",
        visual: "➡️ (flecha que apunta hacia la derecha)"
      }
    },
    {
      id: 2,
      title: "📐 Componentes de un Vector",
      content: {
        definition: "Los vectores se pueden descomponer en sus componentes horizontal (x) y vertical (y).",
        characteristics: [
          "Componente x: proyección sobre el eje horizontal",
          "Componente y: proyección sobre el eje vertical",
          "Se representan como (vx, vy)",
          "La magnitud se calcula con el teorema de Pitágoras"
        ],
        example: "Vector v = (3, 4) significa: 3 unidades hacia la derecha, 4 unidades hacia arriba",
        formula: "|v| = √(vx² + vy²) = √(3² + 4²) = √25 = 5"
      }
    },
    {
      id: 3,
      title: "➕ Suma de Vectores",
      content: {
        definition: "La suma de vectores se hace sumando sus componentes correspondientes.",
        characteristics: [
          "Suma componente x con componente x",
          "Suma componente y con componente y",
          "El resultado es un nuevo vector",
          "Se puede hacer gráficamente o algebraicamente"
        ],
        example: "v1 = (2, 3) y v2 = (1, 4) → v1 + v2 = (2+1, 3+4) = (3, 7)",
        visual: "Método gráfico: colocar el origen del segundo vector en el final del primero"
      }
    },
    {
      id: 4,
      title: "🔢 Producto Escalar",
      content: {
        definition: "El producto escalar (o punto) de dos vectores es un número, no un vector.",
        characteristics: [
          "Se calcula multiplicando las componentes correspondientes",
          "Luego se suman los resultados",
          "El resultado es un escalar (número)",
          "Se usa para calcular ángulos entre vectores"
        ],
        example: "v1 = (2, 3) y v2 = (4, 1) → v1 · v2 = (2×4) + (3×1) = 8 + 3 = 11",
        formula: "v1 · v2 = v1x × v2x + v1y × v2y"
      }
    },
    {
      id: 5,
      title: "📏 Magnitud y Dirección",
      content: {
        definition: "La magnitud es la longitud del vector y la dirección es el ángulo que forma con el eje x.",
        characteristics: [
          "Magnitud: |v| = √(x² + y²)",
          "Dirección: θ = arctan(y/x)",
          "Se mide en grados o radianes",
          "El ángulo se mide desde el eje x positivo"
        ],
        example: "Vector (3, 4): magnitud = 5, dirección = 53.13°",
        formula: "θ = arctan(4/3) = 53.13°"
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
    <div className="vector-explanation">
      <div className="explanation-header">
        <button className="btn-back" onClick={onBack}>
          ← Volver al Plano Cartesiano
        </button>
        <h2>🎯 Aprendiendo sobre Vectores</h2>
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
          <div className="definition-card">
            <h4>📖 Definición</h4>
            <p>{currentLessonData.content.definition}</p>
          </div>

          <div className="characteristics-card">
            <h4>🔍 Características</h4>
            <ul>
              {currentLessonData.content.characteristics.map((char, index) => (
                <li key={index}>{char}</li>
              ))}
            </ul>
          </div>

          {currentLessonData.content.example && (
            <div className="example-card">
              <h4>💡 Ejemplo</h4>
              <p>{currentLessonData.content.example}</p>
            </div>
          )}

          {currentLessonData.content.formula && (
            <div className="formula-card">
              <h4>🧮 Fórmula</h4>
              <div className="formula-box">
                {currentLessonData.content.formula}
              </div>
            </div>
          )}

          {currentLessonData.content.visual && (
            <div className="visual-card">
              <h4>👁️ Representación Visual</h4>
              <div className="visual-content">
                {currentLessonData.content.visual}
              </div>
            </div>
          )}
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
              {currentLesson === lessons.length - 1 ? 'Continuar a Coordenadas' : 'Siguiente →'}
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
            🎉 ¡Excelente! Has dominado los conceptos de vectores. 
            Ahora puedes trabajar con sistemas de coordenadas.
          </div>
        )}
      </div>

      <div className="interactive-demo">
        <h4>🎮 Demostración Interactiva</h4>
        <div className="demo-content">
          <div className="vector-demo">
            <div className="demo-vector">
              <div className="vector-arrow">➡️</div>
              <div className="vector-info">
                <p><strong>Vector v = (3, 4)</strong></p>
                <p>Magnitud: 5 unidades</p>
                <p>Dirección: 53.13°</p>
              </div>
            </div>
          </div>
          
          <div className="demo-explanation">
            <p>
              Este vector se mueve 3 unidades hacia la derecha y 4 unidades hacia arriba. 
              Su magnitud es 5 unidades y forma un ángulo de 53.13° con el eje horizontal.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VectorExplanation;

