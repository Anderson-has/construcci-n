import React, { useState, useRef, useEffect } from 'react';
import './VectorOperations.css';

// Importar las clases de negocio
import { Vector3D } from '../models/Vector3D';
import { VectorSet } from '../models/VectorSet';
import { VectorOperationsService } from '../services/VectorOperationsService';
import { VectorPersistence } from '../services/VectorPersistence';
import { VectorRenderer } from '../services/VectorRenderer';

const VectorOperationsRefactored: React.FC = () => {
  // Estado de presentación únicamente
  const [vectors, setVectors] = useState<Vector3D[]>([
    new Vector3D(3, 4, 0, 'A'),
    new Vector3D(1, 2, 0, 'B')
  ]);
  const [scalar, setScalar] = useState(2);
  const [operation, setOperation] = useState('sum');
  const [show3D, setShow3D] = useState(false);
  const [result, setResult] = useState<Vector3D | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  // Referencias
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const vectorRendererRef = useRef<VectorRenderer | null>(null);
  const vectorPersistenceRef = useRef<VectorPersistence | null>(null);

  // Inicializar servicios
  useEffect(() => {
    if (canvasRef.current) {
      vectorRendererRef.current = new VectorRenderer(canvasRef.current);
      vectorPersistenceRef.current = new VectorPersistence();
    }
  }, []);

  // Actualizar vector
  const updateVector = (index: number, component: keyof Vector3D, value: number | string) => {
    const newVectors = [...vectors];
    if (component === 'label') {
      newVectors[index] = new Vector3D(newVectors[index].x, newVectors[index].y, newVectors[index].z, value as string);
    } else {
      const newVector = new Vector3D(newVectors[index].x, newVectors[index].y, newVectors[index].z, newVectors[index].label);
      newVector[component] = value as number;
      newVectors[index] = newVector;
    }
    setVectors(newVectors);
    setResult(null);
  };

  // Agregar vector
  const addVector = () => {
    if (vectors.length < 4) {
      const newVector = new Vector3D(0, 0, 0, String.fromCharCode(65 + vectors.length));
      setVectors([...vectors, newVector]);
    }
  };

  // Eliminar vector
  const removeVector = (index: number) => {
    if (vectors.length > 2) {
      const newVectors = vectors.filter((_, i) => i !== index);
      setVectors(newVectors);
      setResult(null);
    }
  };

  // Calcular operación usando el servicio
  const calculateOperation = async () => {
    if (vectors.length < 2) {
      setResult(null);
      return;
    }

    setIsLoading(true);
    
    try {
      let resultVector: Vector3D;

      switch (operation) {
        case 'sum':
          resultVector = VectorOperationsService.add(vectors[0], vectors[1]);
          break;
        case 'subtract':
          resultVector = VectorOperationsService.subtract(vectors[0], vectors[1]);
          break;
        case 'scalar':
          resultVector = VectorOperationsService.scalarMultiply(vectors[0], scalar);
          break;
        case 'dot':
          const dotProduct = VectorOperationsService.dotProduct(vectors[0], vectors[1]);
          resultVector = new Vector3D(dotProduct, 0, 0, `${vectors[0].label} • ${vectors[1].label}`);
          break;
        case 'cross':
          resultVector = VectorOperationsService.crossProduct(vectors[0], vectors[1]);
          break;
        default:
          setResult(null);
          return;
      }

      setResult(resultVector);
      
      // Guardar en persistencia
      if (vectorPersistenceRef.current) {
        const vectorSet = new VectorSet(vectors);
        vectorPersistenceRef.current.saveVectorSet(vectorSet);
      }
    } catch (error) {
      console.error('Error en cálculo:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Renderizar vectores en canvas
  const renderVectors = () => {
    if (!vectorRendererRef.current) return;

    const renderer = vectorRendererRef.current;
    renderer.clear();
    renderer.drawAxes();
    renderer.drawGrid();

    // Dibujar vectores de entrada
    renderer.drawVectors(vectors, {
      colors: ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4']
    });

    // Dibujar resultado si existe
    if (result && operation !== 'dot') {
      renderer.drawOperationResult(result, operation, {
        resultColor: '#ff6b6b',
        lineWidth: 4,
        dashPattern: [5, 5]
      });
    }
  };

  // Efectos
  useEffect(() => {
    if (vectors.length >= 2) {
      calculateOperation();
    }
  }, [vectors, scalar, operation, show3D]);

  useEffect(() => {
    renderVectors();
  }, [vectors, result, show3D, operation]);

  return (
    <div className="vector-operations">
      <div className="header">
        <h2>➡️ Operaciones con Vectores (Refactorizado)</h2>
        <p>Componente React solo para presentación - Lógica de negocio en clases JavaScript</p>
      </div>

      <div className="content">
        <div className="theory-section">
          <h3>📚 Conceptos Teóricos</h3>
          
          <div className="operation-cards">
            <div className="operation-card">
              <h4>➕ Suma de Vectores</h4>
              <p>La suma de dos vectores se realiza componente a componente:</p>
              <div className="formula-box">
                A + B = (x1 + x2, y1 + y2{show3D ? ', z1 + z2' : ''})
              </div>
              <p><strong>Ejemplo:</strong> A = (3, 4), B = (1, 2) → A + B = (3+1, 4+2) = (4, 6)</p>
            </div>

            <div className="operation-card">
              <h4>➖ Resta de Vectores</h4>
              <p>La resta de vectores se realiza componente a componente:</p>
              <div className="formula-box">
                A - B = (x1 - x2, y1 - y2{show3D ? ', z1 - z2' : ''})
              </div>
              <p><strong>Ejemplo:</strong> A = (3, 4), B = (1, 2) → A - B = (3-1, 4-2) = (2, 2)</p>
            </div>

            <div className="operation-card">
              <h4>🔢 Multiplicación por Escalar</h4>
              <p>Multiplicar un vector por un escalar (número) cambia su magnitud pero mantiene su dirección:</p>
              <div className="formula-box">
                k * v = (k * x, k * y{show3D ? ', k * z' : ''})
              </div>
              <p><strong>Ejemplo:</strong> Si v = (3, 4) y k = 2, entonces 2 * v = (2*3, 2*4) = (6, 8)</p>
            </div>

            <div className="operation-card">
              <h4>• Producto Punto</h4>
              <p>El producto punto (escalar) de dos vectores es un número:</p>
              <div className="formula-box">
                v1 • v2 = x1 * x2 + y1 * y2{show3D ? ' + z1 * z2' : ''}
              </div>
              <p><strong>Ejemplo:</strong> Si v1 = (3, 4) y v2 = (1, 2), entonces v1 • v2 = 3*1 + 4*2 = 3 + 8 = 11</p>
            </div>

            <div className="operation-card">
              <h4>× Producto Cruz</h4>
              <p>El producto cruz de dos vectores es un vector perpendicular a ambos:</p>
              {show3D ? (
                <div className="formula-box">
                  v1 × v2 = (y1z2 - z1y2, z1x2 - x1z2, x1y2 - y1x2)
                </div>
              ) : (
                <div className="formula-box">
                  v1 × v2 = x1y2 - y1x2 (magnitud del vector perpendicular)
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="interactive-section">
          <h3>🎮 Simulación Interactiva</h3>
          
          <div className="controls">
            <div className="operation-selector">
              <h4>Operación</h4>
              <select 
                value={operation} 
                onChange={(e) => setOperation(e.target.value)}
              >
                <option value="sum">Suma (A + B)</option>
                <option value="subtract">Resta (A - B)</option>
                <option value="scalar">Multiplicación por Escalar</option>
                <option value="dot">Producto Punto (A • B)</option>
                <option value="cross">Producto Cruz (A × B)</option>
              </select>
            </div>

            <div className="dimension-toggle">
              <label>
                <input 
                  type="checkbox" 
                  checked={show3D} 
                  onChange={(e) => setShow3D(e.target.checked)}
                />
                Modo 3D
              </label>
            </div>

            <div className="vector-editor">
              <h4>Vectores de Entrada</h4>
              <div className="vectors-grid">
                {vectors.map((vector, index) => (
                  <div key={index} className="vector-input">
                    <h5>Vector {vector.label}</h5>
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
                      {show3D && <label>Z: <input 
                        type="number" 
                        value={vector.z} 
                        onChange={(e) => updateVector(index, 'z', parseFloat(e.target.value) || 0)}
                        step="0.1"
                      /></label>}
                      <label>Etiqueta: <input 
                        type="text" 
                        value={vector.label} 
                        onChange={(e) => updateVector(index, 'label', e.target.value)}
                        maxLength={2}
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

            {operation === 'scalar' && (
              <div className="scalar-control">
                <h4>Escalar (k)</h4>
                <input 
                  type="number" 
                  value={scalar} 
                  onChange={(e) => setScalar(parseFloat(e.target.value) || 0)}
                  step="0.1"
                />
              </div>
            )}

            <div className="action-buttons">
              <button 
                className="calculate-btn"
                onClick={calculateOperation}
                disabled={vectors.length < 2 || isLoading}
              >
                {isLoading ? '⏳ Calculando...' : 
                  operation === 'sum' ? 'Calcular A + B' :
                  operation === 'subtract' ? 'Calcular A - B' :
                  operation === 'scalar' ? 'Calcular k * A' :
                  operation === 'dot' ? 'Calcular A • B' :
                  'Calcular A × B'
                }
              </button>
            </div>
          </div>

          <div className="visualization">
            <h4>Visualización {show3D ? '3D (Proyección XY)' : '2D'}</h4>
            <canvas 
              ref={canvasRef}
              width={500}
              height={400}
              className="vector-canvas"
            />
            <p className="canvas-note">
              * Nota: {show3D ? 'La visualización muestra la proyección XY de los vectores 3D' : 'Visualización 2D de los vectores'}
            </p>
          </div>

          {result && (
            <div className="result-section">
              <h4>📊 Resultado</h4>
              <div className="result-card">
                <div className="result-vector">
                  <h5>Vector Resultante: {result.label}</h5>
                  <div className="vector-components">
                    <span>X: {result.x.toFixed(2)}</span>
                    <span>Y: {result.y.toFixed(2)}</span>
                    {show3D && <span>Z: {result.z.toFixed(2)}</span>}
                  </div>
                  {operation === 'dot' ? (
                    <div className="scalar-result">
                      <strong>Producto Punto: {result.x.toFixed(2)}</strong>
                    </div>
                  ) : (
                    <div className="vector-magnitude">
                      <strong>Magnitud: {VectorOperationsService.magnitude(result).toFixed(2)}</strong>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VectorOperationsRefactored;
