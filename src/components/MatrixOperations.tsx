import React, { useState } from 'react';
import './MatrixOperations.css';

interface Matrix {
  data: number[][];
  rows: number;
  cols: number;
  label: string;
}

interface MatrixOperationsProps {
  onComplete: () => void;
  onBack: () => void;
}

const MatrixOperations: React.FC<MatrixOperationsProps> = ({ onComplete, onBack }) => {
  const [currentStep, setCurrentStep] = useState<'intro' | 'basics' | 'operations' | 'gauss' | 'practice'>('intro');
  const [matrices, setMatrices] = useState<Matrix[]>([
    {
      data: [[1, 2], [3, 4]],
      rows: 2,
      cols: 2,
      label: 'A'
    },
    {
      data: [[5, 6], [7, 8]],
      rows: 2,
      cols: 2,
      label: 'B'
    }
  ]);
  const [result, setResult] = useState<Matrix | number | null>(null);
  const [scalar, setScalar] = useState<number>(2);
  const [selectedMatrix, setSelectedMatrix] = useState<number>(0);

  const createMatrix = (rows: number, cols: number, label: string): Matrix => {
    const data = Array(rows).fill(null).map(() => Array(cols).fill(0));
    return { data, rows, cols, label };
  };

  const updateMatrix = (index: number, row: number, col: number, value: number) => {
    const newMatrices = [...matrices];
    newMatrices[index].data[row][col] = value;
    setMatrices(newMatrices);
    setResult(null);
  };

  const addMatrices = (a: Matrix, b: Matrix): Matrix => {
    if (a.rows !== b.rows || a.cols !== b.cols) {
      throw new Error('Las matrices deben tener las mismas dimensiones para sumar');
    }
    
    const data = a.data.map((row, i) => 
      row.map((val, j) => val + b.data[i][j])
    );
    
    return { data, rows: a.rows, cols: a.cols, label: `${a.label} + ${b.label}` };
  };

  const subtractMatrices = (a: Matrix, b: Matrix): Matrix => {
    if (a.rows !== b.rows || a.cols !== b.cols) {
      throw new Error('Las matrices deben tener las mismas dimensiones para restar');
    }
    
    const data = a.data.map((row, i) => 
      row.map((val, j) => val - b.data[i][j])
    );
    
    return { data, rows: a.rows, cols: a.cols, label: `${a.label} - ${b.label}` };
  };

  const scalarMultiply = (matrix: Matrix, scalar: number): Matrix => {
    const data = matrix.data.map(row => 
      row.map(val => val * scalar)
    );
    
    return { data, rows: matrix.rows, cols: matrix.cols, label: `${scalar} × ${matrix.label}` };
  };

  const multiplyMatrices = (a: Matrix, b: Matrix): Matrix => {
    if (a.cols !== b.rows) {
      throw new Error('El número de columnas de A debe ser igual al número de filas de B');
    }
    
    const data = Array(a.rows).fill(null).map(() => Array(b.cols).fill(0));
    
    for (let i = 0; i < a.rows; i++) {
      for (let j = 0; j < b.cols; j++) {
        for (let k = 0; k < a.cols; k++) {
          data[i][j] += a.data[i][k] * b.data[k][j];
        }
      }
    }
    
    return { data, rows: a.rows, cols: b.cols, label: `${a.label} × ${b.label}` };
  };

  const transpose = (matrix: Matrix): Matrix => {
    const data = Array(matrix.cols).fill(null).map(() => Array(matrix.rows).fill(0));
    
    for (let i = 0; i < matrix.rows; i++) {
      for (let j = 0; j < matrix.cols; j++) {
        data[j][i] = matrix.data[i][j];
      }
    }
    
    return { data, rows: matrix.cols, cols: matrix.rows, label: `${matrix.label}^T` };
  };

  const determinant = (matrix: Matrix): number => {
    if (matrix.rows !== matrix.cols) {
      throw new Error('La matriz debe ser cuadrada para calcular el determinante');
    }
    
    if (matrix.rows === 1) {
      return matrix.data[0][0];
    }
    
    if (matrix.rows === 2) {
      return matrix.data[0][0] * matrix.data[1][1] - matrix.data[0][1] * matrix.data[1][0];
    }
    
    // Para matrices 3x3 o mayores, usar expansión por cofactores
    let det = 0;
    for (let i = 0; i < matrix.rows; i++) {
      const cofactor = Math.pow(-1, i) * matrix.data[0][i];
      const submatrix = createSubmatrix(matrix, 0, i);
      det += cofactor * determinant(submatrix);
    }
    
    return det;
  };

  const createSubmatrix = (matrix: Matrix, row: number, col: number): Matrix => {
    const data = matrix.data
      .filter((_, i) => i !== row)
      .map(row => row.filter((_, j) => j !== col));
    
    return { data, rows: matrix.rows - 1, cols: matrix.cols - 1, label: 'Sub' };
  };

  const handleOperation = (operation: string) => {
    try {
      switch (operation) {
        case 'add':
          setResult(addMatrices(matrices[0], matrices[1]));
          break;
        case 'subtract':
          setResult(subtractMatrices(matrices[0], matrices[1]));
          break;
        case 'scalar':
          setResult(scalarMultiply(matrices[selectedMatrix], scalar));
          break;
        case 'multiply':
          setResult(multiplyMatrices(matrices[0], matrices[1]));
          break;
        case 'transpose':
          setResult(transpose(matrices[selectedMatrix]));
          break;
        case 'determinant':
          setResult(determinant(matrices[selectedMatrix]));
          break;
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
      alert(`Error: ${errorMessage}`);
    }
  };

  const addNewMatrix = () => {
    const newMatrix = createMatrix(2, 2, `M${matrices.length + 1}`);
    setMatrices([...matrices, newMatrix]);
  };

  const removeMatrix = (index: number) => {
    if (matrices.length > 1) {
      const newMatrices = matrices.filter((_, i) => i !== index);
      setMatrices(newMatrices);
      if (selectedMatrix >= newMatrices.length) {
        setSelectedMatrix(0);
      }
    }
  };

  const resizeMatrix = (index: number, rows: number, cols: number) => {
    const newMatrices = [...matrices];
    newMatrices[index] = createMatrix(rows, cols, newMatrices[index].label);
    setMatrices(newMatrices);
  };

  if (currentStep === 'intro') {
    return (
      <div className="matrix-operations">
        <div className="operations-header">
          <button className="btn-back" onClick={onBack}>
            ← Volver a Operaciones con Vectores
          </button>
          <h2>🔢 Operaciones con Matrices</h2>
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

  if (currentStep === 'basics') {
    return (
      <div className="matrix-operations">
        <div className="operations-header">
          <button className="btn-back" onClick={() => setCurrentStep('intro')}>
            ← Volver a Introducción
          </button>
          <h2>📚 Conceptos Básicos de Matrices</h2>
        </div>

        <div className="lesson-content">
          <div className="concept-sections">
            <div className="concept-section">
              <h3>📏 Dimensiones de una Matriz</h3>
              <div className="explanation-card">
                <p>Una matriz de <strong>m × n</strong> tiene:</p>
                <ul>
                  <li><strong>m filas</strong> (horizontal)</li>
                  <li><strong>n columnas</strong> (vertical)</li>
                </ul>
                <div className="example-matrix">
                  <p>Ejemplo: Matriz 3×2</p>
                  <div className="matrix-display small">
                    <div className="matrix-brackets">[</div>
                    <div className="matrix-content">
                      <div className="matrix-row">1 2</div>
                      <div className="matrix-row">3 4</div>
                      <div className="matrix-row">5 6</div>
                    </div>
                    <div className="matrix-brackets">]</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="concept-section">
              <h3>🔢 Elementos de una Matriz</h3>
              <div className="explanation-card">
                <p>Los elementos se identifican por su posición (fila, columna):</p>
                <div className="matrix-example">
                  <div className="matrix-display">
                    <div className="matrix-brackets">[</div>
                    <div className="matrix-content">
                      <div className="matrix-row">
                        <span className="highlight">a₁₁</span> <span className="highlight">a₁₂</span>
                      </div>
                      <div className="matrix-row">
                        <span className="highlight">a₂₁</span> <span className="highlight">a₂₂</span>
                      </div>
                    </div>
                    <div className="matrix-brackets">]</div>
                  </div>
                  <p>aᵢⱼ = elemento en la fila i, columna j</p>
                </div>
              </div>
            </div>

            <div className="concept-section">
              <h3>⚖️ Igualdad de Matrices</h3>
              <div className="explanation-card">
                <p>Dos matrices son iguales si:</p>
                <ul>
                  <li>Tienen las mismas dimensiones</li>
                  <li>Todos los elementos correspondientes son iguales</li>
                </ul>
                <div className="equality-example">
                  <div className="matrix-display small">
                    <div className="matrix-brackets">[</div>
                    <div className="matrix-content">
                      <div className="matrix-row">1 2</div>
                      <div className="matrix-row">3 4</div>
                    </div>
                    <div className="matrix-brackets">]</div>
                  </div>
                  <span className="equals">=</span>
                  <div className="matrix-display small">
                    <div className="matrix-brackets">[</div>
                    <div className="matrix-content">
                      <div className="matrix-row">1 2</div>
                      <div className="matrix-row">3 4</div>
                    </div>
                    <div className="matrix-brackets">]</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lesson-actions">
            <button className="btn-nav" onClick={() => setCurrentStep('intro')}>
              ← Anterior
            </button>
            <button className="btn-nav primary" onClick={() => setCurrentStep('operations')}>
              Siguiente: Operaciones →
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (currentStep === 'operations') {
    return (
      <div className="matrix-operations">
        <div className="operations-header">
          <button className="btn-back" onClick={() => setCurrentStep('basics')}>
            ← Volver a Conceptos Básicos
          </button>
          <h2>🔧 Operaciones con Matrices</h2>
        </div>

        <div className="lesson-content">
          <div className="operation-sections">
            <div className="operation-section">
              <h3>➕ Suma de Matrices</h3>
              <div className="explanation-card">
                <p>Para sumar dos matrices, sumamos los elementos correspondientes:</p>
                <div className="formula-box">
                  (A + B)ᵢⱼ = Aᵢⱼ + Bᵢⱼ
                </div>
                <p><strong>Condición:</strong> Las matrices deben tener las mismas dimensiones</p>
                <div className="example-calculation">
                  <div className="matrix-display small">
                    <div className="matrix-brackets">[</div>
                    <div className="matrix-content">
                      <div className="matrix-row">1 2</div>
                      <div className="matrix-row">3 4</div>
                    </div>
                    <div className="matrix-brackets">]</div>
                  </div>
                  <span className="operator">+</span>
                  <div className="matrix-display small">
                    <div className="matrix-brackets">[</div>
                    <div className="matrix-content">
                      <div className="matrix-row">5 6</div>
                      <div className="matrix-row">7 8</div>
                    </div>
                    <div className="matrix-brackets">]</div>
                  </div>
                  <span className="equals">=</span>
                  <div className="matrix-display small">
                    <div className="matrix-brackets">[</div>
                    <div className="matrix-content">
                      <div className="matrix-row">6 8</div>
                      <div className="matrix-row">10 12</div>
                    </div>
                    <div className="matrix-brackets">]</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="operation-section">
              <h3>🔢 Multiplicación por Escalar</h3>
              <div className="explanation-card">
                <p>Multiplicamos cada elemento de la matriz por el escalar:</p>
                <div className="formula-box">
                  (kA)ᵢⱼ = k × Aᵢⱼ
                </div>
                <div className="example-calculation">
                  <span className="scalar">2 ×</span>
                  <div className="matrix-display small">
                    <div className="matrix-brackets">[</div>
                    <div className="matrix-content">
                      <div className="matrix-row">1 2</div>
                      <div className="matrix-row">3 4</div>
                    </div>
                    <div className="matrix-brackets">]</div>
                  </div>
                  <span className="equals">=</span>
                  <div className="matrix-display small">
                    <div className="matrix-brackets">[</div>
                    <div className="matrix-content">
                      <div className="matrix-row">2 4</div>
                      <div className="matrix-row">6 8</div>
                    </div>
                    <div className="matrix-brackets">]</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="operation-section">
              <h3>× Multiplicación de Matrices</h3>
              <div className="explanation-card">
                <p>El elemento (i,j) del producto se calcula como:</p>
                <div className="formula-box">
                  (AB)ᵢⱼ = Σ(Aᵢₖ × Bₖⱼ)
                </div>
                <p><strong>Condición:</strong> El número de columnas de A debe ser igual al número de filas de B</p>
                <div className="example-calculation">
                  <div className="matrix-display small">
                    <div className="matrix-brackets">[</div>
                    <div className="matrix-content">
                      <div className="matrix-row">1 2</div>
                      <div className="matrix-row">3 4</div>
                    </div>
                    <div className="matrix-brackets">]</div>
                  </div>
                  <span className="operator">×</span>
                  <div className="matrix-display small">
                    <div className="matrix-brackets">[</div>
                    <div className="matrix-content">
                      <div className="matrix-row">5 6</div>
                      <div className="matrix-row">7 8</div>
                    </div>
                    <div className="matrix-brackets">]</div>
                  </div>
                  <span className="equals">=</span>
                  <div className="matrix-display small">
                    <div className="matrix-brackets">[</div>
                    <div className="matrix-content">
                      <div className="matrix-row">19 22</div>
                      <div className="matrix-row">43 50</div>
                    </div>
                    <div className="matrix-brackets">]</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lesson-actions">
            <button className="btn-nav" onClick={() => setCurrentStep('basics')}>
              ← Anterior
            </button>
            <button className="btn-nav primary" onClick={() => setCurrentStep('gauss')}>
              Siguiente: Gauss-Jordan →
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (currentStep === 'gauss') {
    return (
      <div className="matrix-operations">
        <div className="operations-header">
          <button className="btn-back" onClick={() => setCurrentStep('operations')}>
            ← Volver a Operaciones
          </button>
          <h2>🔧 Método de Gauss-Jordan</h2>
        </div>

        <div className="lesson-content">
          <div className="gauss-explanation">
            <h3>📚 ¿Qué es Gauss-Jordan?</h3>
            <div className="explanation-card">
              <p>
                El método de Gauss-Jordan es un algoritmo para resolver sistemas de ecuaciones lineales 
                y encontrar la matriz inversa. Transforma la matriz en forma escalonada reducida.
              </p>
              
              <h4>Pasos del Método:</h4>
              <ol>
                <li><strong>Formar la matriz aumentada</strong> [A|I] para inversa o [A|b] para sistemas</li>
                <li><strong>Intercambiar filas</strong> si es necesario para tener un 1 en la diagonal</li>
                <li><strong>Hacer ceros</strong> debajo del elemento pivote</li>
                <li><strong>Hacer ceros</strong> arriba del elemento pivote</li>
                <li><strong>Repetir</strong> para cada fila</li>
              </ol>
            </div>

            <div className="gauss-example">
              <h4>Ejemplo: Encontrar la inversa de una matriz 2×2</h4>
              <div className="step-by-step">
                <div className="step">
                  <h5>Paso 1: Matriz original</h5>
                  <div className="matrix-display">
                    <div className="matrix-brackets">[</div>
                    <div className="matrix-content">
                      <div className="matrix-row">2 1</div>
                      <div className="matrix-row">3 4</div>
                    </div>
                    <div className="matrix-brackets">]</div>
                  </div>
                </div>

                <div className="step">
                  <h5>Paso 2: Matriz aumentada [A|I]</h5>
                  <div className="augmented-matrix">
                    <div className="matrix-brackets">[</div>
                    <div className="matrix-content">
                      <div className="matrix-row">2 1 | 1 0</div>
                      <div className="matrix-row">3 4 | 0 1</div>
                    </div>
                    <div className="matrix-brackets">]</div>
                  </div>
                </div>

                <div className="step">
                  <h5>Paso 3: Después de Gauss-Jordan</h5>
                  <div className="augmented-matrix">
                    <div className="matrix-brackets">[</div>
                    <div className="matrix-content">
                      <div className="matrix-row">1 0 | 0.8 -0.2</div>
                      <div className="matrix-row">0 1 | -0.6 0.4</div>
                    </div>
                    <div className="matrix-brackets">]</div>
                  </div>
                </div>

                <div className="step">
                  <h5>Resultado: Matriz inversa</h5>
                  <div className="matrix-display">
                    <div className="matrix-brackets">[</div>
                    <div className="matrix-content">
                      <div className="matrix-row">0.8 -0.2</div>
                      <div className="matrix-row">-0.6 0.4</div>
                    </div>
                    <div className="matrix-brackets">]</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lesson-actions">
            <button className="btn-nav" onClick={() => setCurrentStep('operations')}>
              ← Anterior
            </button>
            <button className="btn-nav primary" onClick={() => setCurrentStep('practice')}>
              Ir a la Práctica →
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
          <button className="btn-back" onClick={() => setCurrentStep('gauss')}>
            ← Volver a Gauss-Jordan
          </button>
          <h2>🎯 Práctica con Matrices</h2>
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
                <button onClick={() => handleOperation('add')} className="op-btn add">
                  A + B
                </button>
                <button onClick={() => handleOperation('subtract')} className="op-btn subtract">
                  A - B
                </button>
                <button onClick={() => handleOperation('scalar')} className="op-btn scalar">
                  k × A
                </button>
                <button onClick={() => handleOperation('multiply')} className="op-btn multiply">
                  A × B
                </button>
                <button onClick={() => handleOperation('transpose')} className="op-btn transpose">
                  A^T
                </button>
                <button onClick={() => handleOperation('determinant')} className="op-btn determinant">
                  |A|
                </button>
              </div>
            </div>
          </div>

          <div className="results-panel">
            <h3>📊 Resultado</h3>
            {result !== null ? (
              <div className="result-display">
                {typeof result === 'number' ? (
                  <div className="scalar-result">
                    <h4>Determinante</h4>
                    <span className="result-value">{result.toFixed(4)}</span>
                  </div>
                ) : (
                  <div className="matrix-result">
                    <h4>Matriz: {result.label}</h4>
                    <div className="matrix-display">
                      <div className="matrix-brackets">[</div>
                      <div className="matrix-content">
                        {result.data.map((row, i) => (
                          <div key={i} className="matrix-row">
                            {row.map((cell, j) => (
                              <span key={j} className="matrix-cell">{cell.toFixed(2)}</span>
                            ))}
                          </div>
                        ))}
                      </div>
                      <div className="matrix-brackets">]</div>
                    </div>
                    <div className="matrix-info">
                      <span>Dimensiones: {result.rows}×{result.cols}</span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="no-result">
                <p>Selecciona una operación para ver el resultado</p>
              </div>
            )}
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

export default MatrixOperations;

