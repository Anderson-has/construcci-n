import React, { useState } from 'react';
import './VectorOperations.css';

interface Vector3D {
  x: number;
  y: number;
  z: number;
  label: string;
}

const VectorOperationsSimple: React.FC = () => {
  const [vectors, setVectors] = useState<Vector3D[]>([
    { x: 3, y: 4, z: 0, label: 'A' },
    { x: 1, y: 2, z: 0, label: 'B' }
  ]);
  const [scalar, setScalar] = useState(2);
  const [operation, setOperation] = useState('sum');
  const [show3D, setShow3D] = useState(false);
  const [result, setResult] = useState<Vector3D | null>(null);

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

  const calculateOperation = () => {
    if (vectors.length < 2) {
      setResult(null);
      return;
    }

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
          label: `${vectors[0].label} • ${vectors[1].label}`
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
            label: `${vectors[0].label} × ${vectors[1].label}`
          };
        } else {
          const crossProduct = vectors[0].x * vectors[1].y - vectors[0].y * vectors[1].x;
          resultVector = {
            x: 0,
            y: 0,
            z: crossProduct,
            label: `${vectors[0].label} × ${vectors[1].label}`
          };
        }
        break;

      default:
        setResult(null);
        return;
    }

    setResult(resultVector);
  };

  return (
    <div className="vector-operations">
      <div className="header">
        <h2>➡️ Operaciones con Vectores</h2>
        <p>Realiza operaciones básicas con vectores en 2D y 3D</p>
      </div>

      <div className="content">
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
                  </div>
                ))}
              </div>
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

export default VectorOperationsSimple;



