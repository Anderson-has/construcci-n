import React, { useState, useEffect } from 'react';
import './MatrixOperations.css';

// Importar las clases de negocio
import { Matrix } from '../models/Matrix.js';
import { MatrixOperationsService } from '../services/MatrixOperationsService.js';
import { MatrixPersistence } from '../persistence/MatrixPersistence.js';
import { MatrixRenderer } from '../presentation/MatrixRenderer.js';

interface MatrixOperationsProps {
  onComplete: () => void;
  onBack: () => void;
}

const MatrixOperationsRefactored: React.FC<MatrixOperationsProps> = ({ onComplete, onBack }) => {
  // Estado de presentación únicamente
  const [currentStep, setCurrentStep] = useState<'intro' | 'basics' | 'operations' | 'gauss' | 'practice'>('intro');
  const [matrices, setMatrices] = useState<Matrix[]>([
    new Matrix(2, 2, [[1, 2], [3, 4]], 'A'),
    new Matrix(2, 2, [[5, 6], [7, 8]], 'B')
  ]);
  const [result, setResult] = useState<Matrix | number | null>(null);
  const [scalar, setScalar] = useState<number>(2);
  const [selectedMatrix, setSelectedMatrix] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);
  
  // Referencias
  const matrixRendererRef = useRef<MatrixRenderer | null>(null);
  const matrixPersistenceRef = useRef<MatrixPersistence | null>(null);
  const resultContainerRef = useRef<HTMLDivElement>(null);

  // Inicializar servicios
  useEffect(() => {
    matrixPersistenceRef.current = new MatrixPersistence();
    if (resultContainerRef.current) {
      matrixRendererRef.current = new MatrixRenderer(resultContainerRef.current);
    }
  }, []);

  // Crear matriz
  const createMatrix = (rows: number, cols: number, label: string): Matrix => {
    const data = Array(rows).fill(null).map(() => Array(cols).fill(0));
    return new Matrix(rows, cols, data, label);
  };

  // Actualizar matriz
  const updateMatrix = (index: number, row: number, col: number, value: number) => {
    const newMatrices = [...matrices];
    newMatrices[index].setElement(row, col, value);
    setMatrices(newMatrices);
    setResult(null);
  };

  // Manejar operación usando el servicio
  const handleOperation = async (operation: string) => {
    setIsLoading(true);
    
    try {
      switch (operation) {
        case 'add':
          setResult(MatrixOperationsService.add(matrices[0], matrices[1]));
          break;
        case 'subtract':
          setResult(MatrixOperationsService.subtract(matrices[0], matrices[1]));
          break;
        case 'scalar':
          setResult(MatrixOperationsService.scalarMultiply(matrices[selectedMatrix], scalar));
          break;
        case 'multiply':
          setResult(MatrixOperationsService.multiply(matrices[0], matrices[1]));
          break;
        case 'transpose':
          setResult(MatrixOperationsService.transpose(matrices[selectedMatrix]));
          break;
        case 'determinant':
          setResult(MatrixOperationsService.determinant(matrices[selectedMatrix]));
          break;
      }
      
      // Guardar en persistencia
      if (matrixPersistenceRef.current) {
        matrixPersistenceRef.current.saveMatrixSet(matrices, 'current');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
      alert(`Error: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Agregar nueva matriz
  const addNewMatrix = () => {
    const newMatrix = createMatrix(2, 2, `M${matrices.length + 1}`);
    setMatrices([...matrices, newMatrix]);
  };

  // Eliminar matriz
  const removeMatrix = (index: number) => {
    if (matrices.length > 1) {
      const newMatrices = matrices.filter((_, i) => i !== index);
      setMatrices(newMatrices);
      if (selectedMatrix >= newMatrices.length) {
        setSelectedMatrix(0);
      }
    }
  };

  // Redimensionar matriz
  const resizeMatrix = (index: number, rows: number, cols: number) => {
    const newMatrices = [...matrices];
    newMatrices[index] = createMatrix(rows, cols, newMatrices[index].label);
    setMatrices(newMatrices);
  };

  // Renderizar resultado
  const renderResult = () => {
    if (!matrixRendererRef.current || !result) return;

    const renderer = matrixRendererRef.current;
    
    if (typeof result === 'number') {
      renderer.clear();
      const scalarElement = document.createElement('div');
      scalarElement.className = 'scalar-result';
      scalarElement.innerHTML = `
        <h4>Determinante</h4>
        <span class="result-value">${result.toFixed(4)}</span>
      `;
      resultContainerRef.current?.appendChild(scalarElement);
    } else {
      renderer.renderResult(result, result.label, {
        showBrackets: true,
        showDimensions: true,
        precision: 2
      });
    }
  };

  // Efecto para renderizar resultado
  useEffect(() => {
    renderResult();
  }, [result]);

  if (currentStep === 'intro') {
    return (
      <div className="matrix-operations">
        <div className="operations-header">
          <button className="btn-back" onClick={onBack}>
            ← Volver a Operaciones con Vectores
          </button>
          <h2>🔢 Operaciones con Matrices (Refactorizado)</h2>
        </div>

        <div className="intro-content">
          <div className="intro-card">
            <h3>📚 ¿Qué son las Matrices?</h3>
            <p>
              Una matriz es un arreglo rectangular de números organizados en filas y columnas. 
              Las matrices son fundamentales en álgebra lineal y tienen muchas aplicaciones 
              en matemáticas, física, ingeniería y ciencias de la computación.
            </p>
            
            <div className="matrix-example">
              <h4>Ejemplo de Matriz 2×3:</h4>
              <div className="matrix-display">
                <div className="matrix-brackets">[</div>
                <div className="matrix-content">
                  <div className="matrix-row">1 2 3</div>
                  <div className="matrix-row">4 5 6</div>
                </div>
                <div className="matrix-brackets">]</div>
              </div>
            </div>
          </div>

          <div className="learning-objectives">
            <h3>🎯 Objetivos de Aprendizaje</h3>
            <div className="objectives-grid">
              <div className="objective-item">
                <div className="objective-icon">➕</div>
                <h4>Operaciones Básicas</h4>
                <p>Suma, resta y multiplicación por escalar</p>
              </div>
              <div className="objective-item">
                <div className="objective-icon">×</div>
                <h4>Multiplicación</h4>
                <p>Multiplicación entre matrices</p>
              </div>
              <div className="objective-item">
                <div className="objective-icon">↔️</div>
                <h4>Transpuesta</h4>
                <p>Intercambiar filas y columnas</p>
              </div>
              <div className="objective-item">
                <div className="objective-icon">|A|</div>
                <h4>Determinante</h4>
                <p>Valor escalar de matrices cuadradas</p>
              </div>
            </div>
          </div>

          <div className="intro-actions">
            <button className="btn-primary" onClick={() => setCurrentStep('basics')}>
              🚀 Comenzar con Conceptos Básicos
            </button>
            <button className="btn-secondary" onClick={() => setCurrentStep('practice')}>
              🎯 Ir Directo a la Práctica
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (currentStep === 'practice') {
    return (
      <div className="matrix-operations">
        <div className="operations-header">
          <button className="btn-back" onClick={() => setCurrentStep('intro')}>
            ← Volver a Introducción
          </button>
          <h2>🎯 Práctica con Matrices (Refactorizado)</h2>
        </div>

        <div className="practice-content">
          <div className="matrix-controls">
            <div className="matrix-selector">
              <h3>📊 Seleccionar Matriz</h3>
              <div className="matrix-list">
                {matrices.map((matrix, index) => (
                  <div 
                    key={index} 
                    className={`matrix-item ${selectedMatrix === index ? 'selected' : ''}`}
                    onClick={() => setSelectedMatrix(index)}
                  >
                    <span className="matrix-label">{matrix.label}</span>
                    <span className="matrix-size">{matrix.rows}×{matrix.cols}</span>
                    <button 
                      className="remove-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeMatrix(index);
                      }}
                    >
                      ×
                    </button>
                  </div>
                ))}
                <button className="add-matrix-btn" onClick={addNewMatrix}>
                  + Agregar Matriz
                </button>
              </div>
            </div>

            <div className="matrix-editor">
              <h3>✏️ Editar Matriz {matrices[selectedMatrix]?.label}</h3>
              <div className="matrix-input">
                <div className="matrix-input-header">
                  <div className="size-controls">
                    <label>
                      Filas: 
                      <input 
                        type="number" 
                        min="1" 
                        max="5" 
                        value={matrices[selectedMatrix]?.rows || 2}
                        onChange={(e) => resizeMatrix(selectedMatrix, parseInt(e.target.value), matrices[selectedMatrix]?.cols || 2)}
                      />
                    </label>
                    <label>
                      Columnas: 
                      <input 
                        type="number" 
                        min="1" 
                        max="5" 
                        value={matrices[selectedMatrix]?.cols || 2}
                        onChange={(e) => resizeMatrix(selectedMatrix, matrices[selectedMatrix]?.rows || 2, parseInt(e.target.value))}
                      />
                    </label>
                  </div>
                </div>
                
                <div className="matrix-grid">
                  {matrices[selectedMatrix]?.data.map((row, i) => 
                    row.map((cell, j) => (
                      <input
                        key={`${i}-${j}`}
                        type="number"
                        value={cell}
                        onChange={(e) => updateMatrix(selectedMatrix, i, j, parseFloat(e.target.value) || 0)}
                        className="matrix-cell"
                      />
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="operations-panel">
            <h3>🔧 Operaciones</h3>
            <div className="operation-controls">
              <div className="scalar-control">
                <label>Escalar (k):</label>
                <input 
                  type="number" 
                  value={scalar} 
                  onChange={(e) => setScalar(parseFloat(e.target.value) || 0)}
                  step="0.1"
                />
              </div>

              <div className="operation-buttons">
                <button onClick={() => handleOperation('add')} className="op-btn add" disabled={isLoading}>
                  A + B
                </button>
                <button onClick={() => handleOperation('subtract')} className="op-btn subtract" disabled={isLoading}>
                  A - B
                </button>
                <button onClick={() => handleOperation('scalar')} className="op-btn scalar" disabled={isLoading}>
                  k × A
                </button>
                <button onClick={() => handleOperation('multiply')} className="op-btn multiply" disabled={isLoading}>
                  A × B
                </button>
                <button onClick={() => handleOperation('transpose')} className="op-btn transpose" disabled={isLoading}>
                  A^T
                </button>
                <button onClick={() => handleOperation('determinant')} className="op-btn determinant" disabled={isLoading}>
                  |A|
                </button>
              </div>
            </div>
          </div>

          <div className="results-panel">
            <h3>📊 Resultado</h3>
            <div ref={resultContainerRef} className="result-display">
              {result === null && (
                <div className="no-result">
                  <p>Selecciona una operación para ver el resultado</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="practice-actions">
          <button className="btn-secondary" onClick={() => setCurrentStep('intro')}>
            🔄 Reiniciar
          </button>
          <button className="btn-primary" onClick={onComplete}>
            ✅ Continuar a Segmentos de Recta
          </button>
        </div>
      </div>
    );
  }

  return null;
};

export default MatrixOperationsRefactored;
