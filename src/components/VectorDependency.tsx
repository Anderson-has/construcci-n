import React, { useState, useRef, useEffect } from 'react';
import './VectorDependency.css';

interface Vector3D {
  x: number;
  y: number;
  z: number;
}

const VectorDependency: React.FC = () => {
  const [vectors, setVectors] = useState<Vector3D[]>([
    { x: 1, y: 2, z: 3 },
    { x: 2, y: 4, z: 6 },
    { x: 3, y: 6, z: 9 }
  ]);
  const [isDependent, setIsDependent] = useState<boolean | null>(null);
  const [calculationMethod, setCalculationMethod] = useState<string>('determinant');
  const [showCalculation, setShowCalculation] = useState(false);
  const [step, setStep] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const updateVector = (index: number, component: keyof Vector3D, value: number) => {
    const newVectors = [...vectors];
    newVectors[index] = { ...newVectors[index], [component]: value };
    setVectors(newVectors);
    setIsDependent(null);
    setShowCalculation(false);
  };

  const addVector = () => {
    if (vectors.length < 4) {
      setVectors([...vectors, { x: 0, y: 0, z: 0 }]);
    }
  };

  const removeVector = (index: number) => {
    if (vectors.length > 2) {
      const newVectors = vectors.filter((_, i) => i !== index);
      setVectors(newVectors);
      setIsDependent(null);
      setShowCalculation(false);
    }
  };

  const calculateDeterminant = (): number => {
    if (vectors.length < 3) return 0;
    
    const [v1, v2, v3] = vectors;
    return v1.x * (v2.y * v3.z - v2.z * v3.y) -
           v1.y * (v2.x * v3.z - v2.z * v3.x) +
           v1.z * (v2.x * v3.y - v2.y * v3.x);
  };

  const calculateRank = (): number => {
    const matrix = vectors.map(v => [v.x, v.y, v.z]);
    let rank = 0;
    const rows = matrix.length;
    const cols = matrix[0].length;
    
    for (let i = 0; i < Math.min(rows, cols); i++) {
      let pivot = -1;
      for (let j = i; j < rows; j++) {
        if (Math.abs(matrix[j][i]) > 1e-10) {
          pivot = j;
          break;
        }
      }
      
      if (pivot !== -1) {
        if (pivot !== i) {
          [matrix[i], matrix[pivot]] = [matrix[pivot], matrix[i]];
        }
        rank++;
        
        for (let j = i + 1; j < rows; j++) {
          const factor = matrix[j][i] / matrix[i][i];
          for (let k = i; k < cols; k++) {
            matrix[j][k] -= factor * matrix[i][k];
          }
        }
      }
    }
    
    return rank;
  };

  const checkDependency = () => {
    if (vectors.length < 2) return;
    
    let dependent = false;
    
    if (calculationMethod === 'determinant' && vectors.length === 3) {
      const det = calculateDeterminant();
      dependent = Math.abs(det) < 1e-10;
    } else if (calculationMethod === 'rank') {
      const rank = calculateRank();
      dependent = rank < vectors.length;
    } else if (calculationMethod === 'gauss') {
      const rank = calculateRank();
      dependent = rank < vectors.length;
    }
    
    setIsDependent(dependent);
    setShowCalculation(true);
    setStep(0);
  };

  const drawVectors = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const scale = 30;
    
    ctx.clearRect(0, 0, width, height);
    
    // Draw axes
    ctx.strokeStyle = '#666';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(width, centerY);
    ctx.moveTo(centerX, 0);
    ctx.lineTo(centerX, height);
    ctx.stroke();
    
    // Draw vectors
    const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4'];
    vectors.forEach((vector, index) => {
      if (vector.x === 0 && vector.y === 0 && vector.z === 0) return;
      
      const x = centerX + vector.x * scale;
      const y = centerY - vector.y * scale;
      
      ctx.strokeStyle = colors[index % colors.length];
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(x, y);
      ctx.stroke();
      
      // Draw arrowhead
      const angle = Math.atan2(y - centerY, x - centerX);
      const arrowLength = 10;
      const arrowAngle = Math.PI / 6;
      
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(
        x - arrowLength * Math.cos(angle - arrowAngle),
        y - arrowLength * Math.sin(angle - arrowAngle)
      );
      ctx.moveTo(x, y);
      ctx.lineTo(
        x - arrowLength * Math.cos(angle + arrowAngle),
        y - arrowLength * Math.sin(angle + arrowAngle)
      );
      ctx.stroke();
      
      // Draw label
      ctx.fillStyle = colors[index % colors.length];
      ctx.font = '14px Arial';
      ctx.fillText(`v${index + 1}`, x + 5, y - 5);
    });
  };

  useEffect(() => {
    drawVectors();
  }, [vectors]);

  const nextStep = () => {
    setStep(prev => prev + 1);
  };

  const prevStep = () => {
    setStep(prev => Math.max(0, prev - 1));
  };

  return (
    <div className="vector-dependency">
      <div className="header">
        <h2>🔗 Dependencia de Vectores</h2>
        <p>Analiza si un conjunto de vectores es linealmente dependiente o independiente</p>
      </div>

      <div className="content">
        <div className="theory-section">
          <h3>📚 Conceptos Teóricos</h3>
          
          <div className="concept-card">
            <h4>¿Qué es la Dependencia Lineal?</h4>
            <p>Un conjunto de vectores es <strong>linealmente dependiente</strong> si al menos uno de ellos puede expresarse como combinación lineal de los otros.</p>
            <div className="formula-box">
              v1, v2, ..., vn son dependientes si existen c1, c2, ..., cn (no todos cero) tales que:<br/>
              c1*v1 + c2*v2 + ... + cn*vn = 0
            </div>
            <p><strong>Ejemplo:</strong> v1 = (1,2,3), v2 = (2,4,6)  v2 = 2*v1</p>
          </div>

          <div className="concept-card">
            <h4>Independencia Lineal</h4>
            <p>Un conjunto de vectores es <strong>linealmente independiente</strong> si ninguno puede expresarse como combinación lineal de los otros.</p>
            <div className="formula-box">
              v1, v2, ..., vn son independientes si:<br/>
              c1*v1 + c2*v2 + ... + cn*vn = 0  c1 = c2 = ... = cn = 0
            </div>
            <p><strong>Ejemplo:</strong> v1 = (1,0,0), v2 = (0,1,0), v3 = (0,0,1)  Ninguno es combinación de los otros</p>
          </div>

          <div className="methods-section">
            <h4>🔍 Métodos de Cálculo</h4>
            
            <div className="method-card">
              <h5>1. Determinante (3 vectores)</h5>
              <p>Para 3 vectores en R³, calcula el determinante de la matriz formada por ellos:</p>
              <div className="formula-box">
                |v1 v2 v3| = 0  Dependientes<br/>
                |v1 v2 v3| != 0  Independientes
              </div>
            </div>

            <div className="method-card">
              <h5>2. Rango de la Matriz</h5>
              <p>El rango de la matriz formada por los vectores indica la dimensión del espacio generado:</p>
              <div className="formula-box">
                rango menor que número de vectores  Dependientes<br/>
                rango igual a número de vectores  Independientes
              </div>
            </div>

            <div className="method-card">
              <h5>3. Eliminación de Gauss</h5>
              <p>Reduce la matriz a forma escalonada y observa las filas nulas:</p>
              <div className="formula-box">
                [v1 v2 v3 | 0]  [I | 0] o [I | *]
              </div>
              <ul>
                <li>Si hay fila de ceros  Dependientes</li>
                <li>Si no hay fila de ceros  Independientes</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="interactive-section">
          <h3>🎮 Simulación Interactiva</h3>
          
          <div className="controls">
            <div className="method-selector">
              <h4>Método de Cálculo</h4>
              <select 
                value={calculationMethod} 
                onChange={(e) => setCalculationMethod(e.target.value)}
              >
                <option value="determinant">Determinante (3 vectores)</option>
                <option value="rank">Rango de Matriz</option>
                <option value="gauss">Eliminación de Gauss</option>
              </select>
            </div>

            <div className="vector-editor">
              <h4>Vectores de Entrada</h4>
              <div className="vectors-grid">
                {vectors.map((vector, index) => (
                  <div key={index} className="vector-input">
                    <h5>Vector {index + 1}</h5>
                    <div className="input-group">
                      <label>X: <input 
                        type="number" 
                        value={vector.x} 
                        onChange={(e) => updateVector(index, 'x', parseFloat(e.target.value) || 0)}
                        step="0.1"
                      /></label>
                      <label>Y: <input 
                        type="number" 
                        value={vector.y} 
                        onChange={(e) => updateVector(index, 'y', parseFloat(e.target.value) || 0)}
                        step="0.1"
                      /></label>
                      <label>Z: <input 
                        type="number" 
                        value={vector.z} 
                        onChange={(e) => updateVector(index, 'z', parseFloat(e.target.value) || 0)}
                        step="0.1"
                      /></label>
                    </div>
                    {vectors.length > 2 && (
                      <button 
                        className="remove-btn"
                        onClick={() => removeVector(index)}
                      >
                        Eliminar
                      </button>
                    )}
                  </div>
                ))}
              </div>
              
              {vectors.length < 4 && (
                <button className="add-btn" onClick={addVector}>
                  + Agregar Vector
                </button>
              )}
            </div>

            <div className="action-buttons">
              <button 
                className="calculate-btn"
                onClick={checkDependency}
                disabled={vectors.length < 2}
              >
                🔍 Analizar Dependencia
              </button>
            </div>
          </div>

          <div className="visualization">
            <h4>Visualización 2D (Proyección XY)</h4>
            <canvas 
              ref={canvasRef}
              width={400}
              height={300}
              className="vector-canvas"
            />
            <p className="canvas-note">
              * Nota: La visualización muestra la proyección XY de los vectores 3D
            </p>
          </div>

          {showCalculation && (
            <div className="calculation-results">
              <h4>📊 Resultados del Análisis</h4>
              
              <div className="result-card">
                <div className={`result-status ${isDependent ? 'dependent' : 'independent'}`}>
                  <h5>
                    {isDependent ? '🔴 Vectores Dependientes' : '🟢 Vectores Independientes'}
                  </h5>
                  <p>
                    {isDependent 
                      ? 'Los vectores son linealmente dependientes. Al menos uno puede expresarse como combinación de los otros.'
                      : 'Los vectores son linealmente independientes. Ninguno puede expresarse como combinación de los otros.'
                    }
                  </p>
                </div>
              </div>

              {calculationMethod === 'determinant' && vectors.length === 3 && (
                <div className="calculation-details">
                  <h5>Detalles del Cálculo</h5>
                  <div className="formula-box">
                    det = {calculateDeterminant().toFixed(6)}
                  </div>
                  <p>
                    {Math.abs(calculateDeterminant()) < 1e-10 
                      ? 'Como det ≈ 0, los vectores son dependientes'
                      : 'Como det ≠ 0, los vectores son independientes'
                    }
                  </p>
                </div>
              )}

              {calculationMethod === 'rank' && (
                <div className="calculation-details">
                  <h5>Detalles del Cálculo</h5>
                  <div className="formula-box">
                    Rango = {calculateRank()}, Número de vectores = {vectors.length}
                  </div>
                  <p>
                    {calculateRank() < vectors.length 
                      ? 'Como rango < número de vectores, son dependientes'
                      : 'Como rango = número de vectores, son independientes'
                    }
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="step-by-step">
          <h3>📝 Explicación Paso a Paso</h3>
          
          <div className="step-navigation">
            <button 
              onClick={prevStep}
              disabled={step === 0}
              className="step-btn"
            >
              ← Anterior
            </button>
            <span className="step-indicator">
              Paso {step + 1} de 4
            </span>
            <button 
              onClick={nextStep}
              disabled={step === 3}
              className="step-btn"
            >
              Siguiente →
            </button>
          </div>

          <div className="step-content">
            {step === 0 && (
              <div className="step-card">
                <h4>Paso 1: Definición</h4>
                <p>Primero, definimos qué significa que vectores sean dependientes o independientes:</p>
                <ul>
                  <li><strong>Dependientes:</strong> Al menos uno es combinación lineal de los otros</li>
                  <li><strong>Independientes:</strong> Ninguno es combinación lineal de los otros</li>
                </ul>
              </div>
            )}

            {step === 1 && (
              <div className="step-card">
                <h4>Paso 2: Método de Cálculo</h4>
                <p>Elegimos el método apropiado según el número de vectores:</p>
                <ul>
                  <li><strong>3 vectores en R³:</strong> Usar determinante</li>
                  <li><strong>Cualquier caso:</strong> Usar rango o Gauss-Jordan</li>
                </ul>
              </div>
            )}

            {step === 2 && (
              <div className="step-card">
                <h4>Paso 3: Cálculos</h4>
                <p>Realizamos los cálculos necesarios:</p>
                <ul>
                <li>det igual a 0  Vectores dependientes</li>
                <li>det diferente de 0  Vectores independientes</li>
                </ul>
              </div>
            )}

            {step === 3 && (
              <div className="step-card">
                <h4>Paso 4: Interpretación</h4>
                <p>Interpretamos los resultados:</p>
                <ul>
                  <li>Si son dependientes, podemos expresar uno en términos de los otros</li>
                  <li>Si son independientes, forman una base del espacio generado</li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VectorDependency;
