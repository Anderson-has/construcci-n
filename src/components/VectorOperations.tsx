import React, { useState, useRef, useEffect } from 'react';
import './VectorOperations.css';

interface Vector3D {
  x: number;
  y: number;
  z: number;
  label: string;
}

const VectorOperations: React.FC = () => {
  const [vectors, setVectors] = useState<Vector3D[]>([
    { x: 3, y: 4, z: 0, label: 'A' },
    { x: 1, y: 2, z: 0, label: 'B' }
  ]);
  const [scalar, setScalar] = useState(2);
  const [operation, setOperation] = useState('sum');
  const [show3D, setShow3D] = useState(false);
  const [result, setResult] = useState<Vector3D | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const updateVector = (index: number, component: keyof Vector3D, value: number | string) => {
    const newVectors = [...vectors];
    if (component === 'label') {
      newVectors[index] = { ...newVectors[index], [component]: value as string };
    } else {
      newVectors[index] = { ...newVectors[index], [component]: value as number };
    }
    setVectors(newVectors);
    setResult(null);
  };

  const addVector = () => {
    if (vectors.length < 4) {
      const newVector: Vector3D = {
        x: 0,
        y: 0,
        z: 0,
        label: String.fromCharCode(65 + vectors.length)
      };
      setVectors([...vectors, newVector]);
    }
  };

  const removeVector = (index: number) => {
    if (vectors.length > 2) {
      const newVectors = vectors.filter((_, i) => i !== index);
      setVectors(newVectors);
      setResult(null);
    }
  };

  const calculateOperation = () => {
    if (vectors.length < 2) return;

    let resultVector: Vector3D;

    switch (operation) {
      case 'sum':
        resultVector = {
          x: vectors[0].x + vectors[1].x,
          y: vectors[0].y + vectors[1].y,
          z: show3D ? (vectors[0].z || 0) + (vectors[1].z || 0) : 0,
          label: `${vectors[0].label} + ${vectors[1].label}`
        };
        break;

      case 'subtract':
        resultVector = {
          x: vectors[0].x - vectors[1].x,
          y: vectors[0].y - vectors[1].y,
          z: show3D ? (vectors[0].z || 0) - (vectors[1].z || 0) : 0,
          label: `${vectors[0].label} - ${vectors[1].label}`
        };
        break;

      case 'scalar':
        resultVector = {
          x: vectors[0].x * scalar,
          y: vectors[0].y * scalar,
          z: show3D ? (vectors[0].z || 0) * scalar : 0,
          label: `${scalar} * ${vectors[0].label}`
        };
        break;

      case 'dot':
        const dotProduct = vectors[0].x * vectors[1].x + 
                          vectors[0].y * vectors[1].y + 
                          (show3D ? (vectors[0].z || 0) * (vectors[1].z || 0) : 0);
        resultVector = {
          x: dotProduct,
          y: 0,
          z: 0,
          label: `${vectors[0].label} * ${vectors[1].label}`
        };
        break;

      case 'cross':
        if (show3D) {
          const v1 = vectors[0];
          const v2 = vectors[1];
          resultVector = {
            x: (v1.y || 0) * (v2.z || 0) - (v1.z || 0) * (v2.y || 0),
            y: (v1.z || 0) * (v2.x || 0) - (v1.x || 0) * (v2.z || 0),
            z: (v1.x || 0) * (v2.y || 0) - (v1.y || 0) * (v2.x || 0),
            label: `${vectors[0].label} x ${vectors[1].label}`
          };
        } else {
          // 2D cross product (magnitude only)
          const crossProduct = vectors[0].x * vectors[1].y - vectors[0].y * vectors[1].x;
          resultVector = {
            x: 0,
            y: 0,
            z: crossProduct,
            label: `${vectors[0].label} x ${vectors[1].label}`
          };
        }
        break;

      default:
        return;
    }

    setResult(resultVector);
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

    // Draw grid
    ctx.strokeStyle = '#eee';
    ctx.lineWidth = 0.5;
    for (let i = 0; i < width; i += 30) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, height);
      ctx.stroke();
    }
    for (let i = 0; i < height; i += 30) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(width, i);
      ctx.stroke();
    }

    // Draw vectors
    const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57'];
    [...vectors, result].filter(v => v).forEach((vector, index) => {
      if (!vector || (vector.x === 0 && vector.y === 0 && vector.z === 0)) return;

      const x = centerX + vector.x * scale;
      const y = centerY - vector.y * scale;

      ctx.strokeStyle = colors[index % colors.length];
      ctx.lineWidth = index === vectors.length ? 4 : 3;
      ctx.setLineDash(index === vectors.length ? [5, 5] : []);
      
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
      ctx.font = 'bold 14px Arial';
      ctx.fillText(vector.label, x + 5, y - 5);
    });

    ctx.setLineDash([]);
  };

  useEffect(() => {
    drawVectors();
  }, [vectors, result, show3D]);

  useEffect(() => {
    calculateOperation();
  }, [vectors, scalar, operation, show3D]);

  return (
    <div className="vector-operations">
      <div className="header">
        <h2>➡️ Operaciones con Vectores</h2>
        <p>Realiza operaciones básicas con vectores en 2D y 3D</p>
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
              <p><strong>Propiedades:</strong></p>
              <ul>
                <li>Si k mayor que 1: el vector se alarga</li>
                <li>Si 0 menor que k menor que 1: el vector se acorta</li>
                <li>Si k menor que 0: el vector cambia de dirección</li>
              </ul>
            </div>

            <div className="operation-card">
              <h4>• Producto Punto</h4>
              <p>El producto punto (escalar) de dos vectores es un número:</p>
              <div className="formula-box">
                v1 • v2 = x1 * x2 + y1 * y2{show3D ? ' + z1 * z2' : ''}
              </div>
              <p><strong>Ejemplo:</strong> Si v1 = (3, 4) y v2 = (1, 2), entonces v1 • v2 = 3*1 + 4*2 = 3 + 8 = 11</p>
              <p><strong>Propiedades:</strong></p>
              <ul>
                <li>v1 • v2 = v2 • v1 (conmutativo)</li>
                <li>v1 • (v2 + v3) = v1 • v2 + v1 • v3 (distributivo)</li>
                <li>k(v1 • v2) = (kv1) • v2 = v1 • (kv2)</li>
              </ul>
              <p>También se usa para calcular el ángulo entre vectores: cos(θ) = (v1 • v2) / (|v1| * |v2|)</p>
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
              <p><strong>Propiedades:</strong></p>
              <ul>
                <li>La magnitud es |v1| * |v2| * sin(θ)</li>
                <li>v1 × v2 = -(v2 × v1) (no es conmutativo)</li>
                <li>v1 × (v2 + v3) = v1 × v2 + v1 × v3 (distributivo)</li>
              </ul>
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
                        value={vector.z || 0} 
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
                disabled={vectors.length < 2}
              >
                {operation === 'sum' && 'Calcular A + B'}
                {operation === 'subtract' && 'Calcular A - B'}
                {operation === 'scalar' && 'Calcular k * A'}
                {operation === 'dot' && 'Calcular A • B'}
                {operation === 'cross' && 'Calcular A × B'}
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
                      <strong>Magnitud: {Math.sqrt(result.x**2 + result.y**2 + (result.z || 0)**2).toFixed(2)}</strong>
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

export default VectorOperations;
