import React, { useState, useRef, useEffect } from 'react';

interface Vector3D {
  x: number;
  y: number;
  z: number;
  label: string;
}

interface VectorOperationsNewProps {
  onBack?: () => void;
}

const VectorOperationsNew: React.FC<VectorOperationsNewProps> = ({ onBack }) => {
  const [vectors, setVectors] = useState<Vector3D[]>([
    { x: 3, y: 4, z: 0, label: 'A' },
    { x: 1, y: 2, z: 0, label: 'B' }
  ]);
  const [scalar, setScalar] = useState(2);
  const [operation, setOperation] = useState('sum');
  const [show3D, setShow3D] = useState(false);
  const [result, setResult] = useState<Vector3D | null>(null);
  const [error, setError] = useState<string | null>(null);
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
    setError(null);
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
      setError(null);
    }
  };

  const validateOperation = () => {
    setError(null);
    
    if (vectors.length < 2) {
      setError("Se necesitan al menos 2 vectores para realizar operaciones");
      return false;
    }

    if (operation === 'scalar' && scalar === 0) {
      setError("El escalar no puede ser cero para la multiplicación");
      return false;
    }

    if (operation === 'cross' && !show3D && vectors.length < 2) {
      setError("El producto cruz en 2D requiere exactamente 2 vectores");
      return false;
    }

    return true;
  };

  const calculateOperation = () => {
    if (!validateOperation()) return;

    let resultVector: Vector3D;

    try {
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
    } catch (error) {
      setError("Error en el cálculo. Verifica los valores de entrada.");
    }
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
    const scale = 20;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Draw axes
    ctx.strokeStyle = '#666';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(width, centerY);
    ctx.moveTo(centerX, 0);
    ctx.lineTo(centerX, height);
    ctx.stroke();

    // Draw grid
    ctx.strokeStyle = '#eee';
    ctx.lineWidth = 1;
    for (let i = 0; i < width; i += 20) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, height);
      ctx.stroke();
    }
    for (let i = 0; i < height; i += 20) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(width, i);
      ctx.stroke();
    }

    // Draw vectors
    const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57'];
    
    vectors.forEach((vector, index) => {
      if (!vector || (vector.x === 0 && vector.y === 0 && vector.z === 0)) return;

      const x = centerX + vector.x * scale;
      const y = centerY - vector.y * scale;

      ctx.strokeStyle = colors[index % colors.length];
      ctx.lineWidth = 3;
      ctx.setLineDash([]);
      
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(x, y);
      ctx.stroke();

      // Draw arrowhead
      const angle = Math.atan2(y - centerY, x - centerX);
      const arrowLength = 8;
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
      ctx.font = 'bold 12px Arial';
      ctx.fillText(vector.label, x + 5, y - 5);
    });

    // Draw result vector (only for vector operations, not scalar results)
    if (result && operation !== 'dot') {
      const x = centerX + result.x * scale;
      const y = centerY - result.y * scale;

      ctx.strokeStyle = '#ff6b6b';
      ctx.lineWidth = 4;
      ctx.setLineDash([5, 5]);
      
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(x, y);
      ctx.stroke();

      // Draw arrowhead for result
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

      // Draw result label
      ctx.fillStyle = '#ff6b6b';
      ctx.font = 'bold 14px Arial';
      ctx.fillText(result.label, x + 10, y - 10);
    }

    ctx.setLineDash([]);
  };

  // Redraw canvas when vectors or result change
  useEffect(() => {
    drawVectors();
  }, [vectors, result, show3D, operation]);

  return (
    <div style={{ 
      padding: '20px', 
      backgroundColor: '#f8f9fa', 
      minHeight: '100vh',
      fontFamily: 'Arial, sans-serif'
    }}>
      <div style={{ 
        backgroundColor: 'white', 
        borderRadius: '10px', 
        padding: '30px', 
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
        marginBottom: '20px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '20px' }}>
          <button 
            onClick={onBack || (() => window.history.back())}
            style={{
              padding: '10px 20px',
              backgroundColor: '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer',
              fontSize: '14px',
              marginRight: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: '5px'
            }}
          >
            ← Volver
          </button>
          <h1 style={{ color: '#2c3e50', margin: '0' }}>➡️ Operaciones con Vectores</h1>
        </div>
        <p style={{ color: '#666', marginBottom: '30px' }}>Realiza operaciones básicas con vectores en 2D y 3D</p>
        
        {/* Theory Section */}
        <div style={{ marginBottom: '30px' }}>
          <h3 style={{ color: '#2c3e50', marginBottom: '20px' }}>📚 Conceptos Teóricos</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
            <div style={{ 
              backgroundColor: '#e8f5e8', 
              padding: '20px', 
              borderRadius: '8px',
              borderLeft: '4px solid #27ae60'
            }}>
              <h4 style={{ color: '#27ae60', marginBottom: '10px' }}>➕ Suma de Vectores</h4>
              <p style={{ marginBottom: '10px' }}>La suma de dos vectores se realiza componente a componente:</p>
              <div style={{ 
                backgroundColor: '#2c3e50', 
                color: 'white', 
                padding: '10px', 
                borderRadius: '5px',
                fontFamily: 'monospace',
                textAlign: 'center'
              }}>
                A + B = (x1 + x2, y1 + y2{show3D ? ', z1 + z2' : ''})
              </div>
              <p style={{ fontSize: '14px', marginTop: '10px' }}>
                <strong>Ejemplo:</strong> A = (3, 4), B = (1, 2) → A + B = (3+1, 4+2) = (4, 6)
              </p>
            </div>

            <div style={{ 
              backgroundColor: '#fdf2e9', 
              padding: '20px', 
              borderRadius: '8px',
              borderLeft: '4px solid #e67e22'
            }}>
              <h4 style={{ color: '#e67e22', marginBottom: '10px' }}>➖ Resta de Vectores</h4>
              <p style={{ marginBottom: '10px' }}>La resta de vectores se realiza componente a componente:</p>
              <div style={{ 
                backgroundColor: '#2c3e50', 
                color: 'white', 
                padding: '10px', 
                borderRadius: '5px',
                fontFamily: 'monospace',
                textAlign: 'center'
              }}>
                A - B = (x1 - x2, y1 - y2{show3D ? ', z1 - z2' : ''})
              </div>
              <p style={{ fontSize: '14px', marginTop: '10px' }}>
                <strong>Ejemplo:</strong> A = (3, 4), B = (1, 2) → A - B = (3-1, 4-2) = (2, 2)
              </p>
            </div>

            <div style={{ 
              backgroundColor: '#e3f2fd', 
              padding: '20px', 
              borderRadius: '8px',
              borderLeft: '4px solid #2196f3'
            }}>
              <h4 style={{ color: '#2196f3', marginBottom: '10px' }}>🔢 Multiplicación por Escalar</h4>
              <p style={{ marginBottom: '10px' }}>Multiplicar un vector por un escalar cambia su magnitud:</p>
              <div style={{ 
                backgroundColor: '#2c3e50', 
                color: 'white', 
                padding: '10px', 
                borderRadius: '5px',
                fontFamily: 'monospace',
                textAlign: 'center'
              }}>
                k * v = (k * x, k * y{show3D ? ', k * z' : ''})
              </div>
              <p style={{ fontSize: '14px', marginTop: '10px' }}>
                <strong>Ejemplo:</strong> Si v = (3, 4) y k = 2, entonces 2 * v = (6, 8)
              </p>
            </div>

            <div style={{ 
              backgroundColor: '#f3e5f5', 
              padding: '20px', 
              borderRadius: '8px',
              borderLeft: '4px solid #9c27b0'
            }}>
              <h4 style={{ color: '#9c27b0', marginBottom: '10px' }}>• Producto Punto</h4>
              <p style={{ marginBottom: '10px' }}>El producto punto de dos vectores es un número:</p>
              <div style={{ 
                backgroundColor: '#2c3e50', 
                color: 'white', 
                padding: '10px', 
                borderRadius: '5px',
                fontFamily: 'monospace',
                textAlign: 'center'
              }}>
                v1 • v2 = x1 * x2 + y1 * y2{show3D ? ' + z1 * z2' : ''}
              </div>
              <p style={{ fontSize: '14px', marginTop: '10px' }}>
                <strong>Ejemplo:</strong> Si v1 = (3, 4) y v2 = (1, 2), entonces v1 • v2 = 3*1 + 4*2 = 11
              </p>
            </div>

            <div style={{ 
              backgroundColor: '#e0f2f1', 
              padding: '20px', 
              borderRadius: '8px',
              borderLeft: '4px solid #009688'
            }}>
              <h4 style={{ color: '#009688', marginBottom: '10px' }}>× Producto Cruz</h4>
              <p style={{ marginBottom: '10px' }}>El producto cruz es un vector perpendicular a ambos:</p>
              <div style={{ 
                backgroundColor: '#2c3e50', 
                color: 'white', 
                padding: '10px', 
                borderRadius: '5px',
                fontFamily: 'monospace',
                textAlign: 'center'
              }}>
                {show3D ? 'v1 × v2 = (y1z2-z1y2, z1x2-x1z2, x1y2-y1x2)' : 'v1 × v2 = x1y2 - y1x2'}
              </div>
              <p style={{ fontSize: '14px', marginTop: '10px' }}>
                <strong>Resultado:</strong> Vector perpendicular a ambos vectores
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Section */}
        <div>
          <h3 style={{ color: '#2c3e50', marginBottom: '20px' }}>🎮 Simulación Interactiva</h3>
          
          <div style={{ display: 'flex', gap: '20px', marginBottom: '20px', flexWrap: 'wrap' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                Operación:
              </label>
              <select 
                value={operation} 
                onChange={(e) => setOperation(e.target.value)}
                style={{ 
                  padding: '8px', 
                  borderRadius: '5px', 
                  border: '1px solid #ccc',
                  fontSize: '14px'
                }}
              >
                <option value="sum">Suma (A + B)</option>
                <option value="subtract">Resta (A - B)</option>
                <option value="scalar">Multiplicación por Escalar</option>
                <option value="dot">Producto Punto (A • B)</option>
                <option value="cross">Producto Cruz (A × B)</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <input 
                  type="checkbox" 
                  checked={show3D} 
                  onChange={(e) => setShow3D(e.target.checked)}
                />
                Modo 3D
              </label>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '20px', marginBottom: '20px', flexWrap: 'wrap' }}>
            {vectors.map((vector, index) => (
              <div key={index} style={{ 
                border: '1px solid #ddd', 
                padding: '15px', 
                borderRadius: '8px',
                backgroundColor: '#f9f9f9',
                minWidth: '200px'
              }}>
                <h4 style={{ margin: '0 0 10px 0', color: '#2c3e50' }}>Vector {vector.label}</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '2px', fontSize: '14px' }}>
                      X:
                    </label>
                    <input 
                      type="number" 
                      value={vector.x} 
                      onChange={(e) => updateVector(index, 'x', parseFloat(e.target.value) || 0)}
                      style={{ 
                        width: '100%', 
                        padding: '5px', 
                        border: '1px solid #ccc', 
                        borderRadius: '3px'
                      }}
                      step="0.1"
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '2px', fontSize: '14px' }}>
                      Y:
                    </label>
                    <input 
                      type="number" 
                      value={vector.y} 
                      onChange={(e) => updateVector(index, 'y', parseFloat(e.target.value) || 0)}
                      style={{ 
                        width: '100%', 
                        padding: '5px', 
                        border: '1px solid #ccc', 
                        borderRadius: '3px'
                      }}
                      step="0.1"
                    />
                  </div>
                  {show3D && (
                    <div>
                      <label style={{ display: 'block', marginBottom: '2px', fontSize: '14px' }}>
                        Z:
                      </label>
                      <input 
                        type="number" 
                        value={vector.z || 0} 
                        onChange={(e) => updateVector(index, 'z', parseFloat(e.target.value) || 0)}
                        style={{ 
                          width: '100%', 
                          padding: '5px', 
                          border: '1px solid #ccc', 
                          borderRadius: '3px'
                        }}
                        step="0.1"
                      />
                    </div>
                  )}
                  <div>
                    <label style={{ display: 'block', marginBottom: '2px', fontSize: '14px' }}>
                      Etiqueta:
                    </label>
                    <input 
                      type="text" 
                      value={vector.label} 
                      onChange={(e) => updateVector(index, 'label', e.target.value)}
                      style={{ 
                        width: '100%', 
                        padding: '5px', 
                        border: '1px solid #ccc', 
                        borderRadius: '3px'
                      }}
                      maxLength={2}
                    />
                  </div>
                </div>
                {vectors.length > 2 && (
                  <button 
                    onClick={() => removeVector(index)}
                    style={{
                      marginTop: '10px',
                      padding: '5px 10px',
                      backgroundColor: '#e74c3c',
                      color: 'white',
                      border: 'none',
                      borderRadius: '3px',
                      cursor: 'pointer',
                      fontSize: '12px'
                    }}
                  >
                    Eliminar
                  </button>
                )}
              </div>
            ))}
          </div>
          
          {vectors.length < 4 && (
            <button 
              onClick={addVector}
              style={{
                marginBottom: '20px',
                padding: '8px 16px',
                backgroundColor: '#27ae60',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer'
              }}
            >
              + Agregar Vector
            </button>
          )}

          {operation === 'scalar' && (
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                Escalar (k):
              </label>
              <input 
                type="number" 
                value={scalar} 
                onChange={(e) => setScalar(parseFloat(e.target.value) || 0)}
                style={{ 
                  padding: '8px', 
                  border: '1px solid #ccc', 
                  borderRadius: '5px',
                  width: '100px'
                }}
                step="0.1"
              />
            </div>
          )}

          <button 
            onClick={calculateOperation}
            disabled={vectors.length < 2}
            style={{ 
              padding: '12px 24px', 
              backgroundColor: vectors.length < 2 ? '#bdc3c7' : '#3498db', 
              color: 'white', 
              border: 'none', 
              borderRadius: '5px',
              cursor: vectors.length < 2 ? 'not-allowed' : 'pointer',
              fontSize: '16px',
              fontWeight: 'bold'
            }}
          >
            {operation === 'sum' && 'Calcular A + B'}
            {operation === 'subtract' && 'Calcular A - B'}
            {operation === 'scalar' && 'Calcular k * A'}
            {operation === 'dot' && 'Calcular A • B'}
            {operation === 'cross' && 'Calcular A × B'}
          </button>

          {error && (
            <div style={{
              marginTop: '15px',
              padding: '10px',
              backgroundColor: '#f8d7da',
              color: '#721c24',
              border: '1px solid #f5c6cb',
              borderRadius: '5px'
            }}>
              ⚠️ {error}
            </div>
          )}
        </div>
      </div>

      {/* Canvas Visualization */}
      <div style={{ 
        backgroundColor: 'white', 
        borderRadius: '10px', 
        padding: '20px', 
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
        marginBottom: '20px'
      }}>
        <h4 style={{ marginBottom: '15px', color: '#2c3e50' }}>
          Visualización {show3D ? '3D (Proyección XY)' : '2D'}
        </h4>
        <canvas 
          ref={canvasRef}
          width={600}
          height={400}
          style={{ 
            border: '1px solid #ddd', 
            borderRadius: '5px',
            backgroundColor: '#fafafa'
          }}
        />
        <p style={{ 
          fontSize: '12px', 
          color: '#666', 
          marginTop: '10px',
          fontStyle: 'italic'
        }}>
          * Nota: {show3D ? 'La visualización muestra la proyección XY de los vectores 3D' : 'Visualización 2D de los vectores'}
        </p>
      </div>

      {/* Results */}
      {result && (
        <div style={{ 
          backgroundColor: 'white', 
          borderRadius: '10px', 
          padding: '20px', 
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        }}>
          <h4 style={{ color: '#2c3e50', marginBottom: '15px' }}>📊 Resultado</h4>
          <div style={{ 
            backgroundColor: '#f8f9fa', 
            padding: '15px', 
            borderRadius: '8px',
            borderLeft: '4px solid #3498db'
          }}>
            <h5 style={{ margin: '0 0 10px 0', color: '#2c3e50' }}>
              Vector Resultante: {result.label}
            </h5>
            <div style={{ display: 'flex', gap: '15px', marginBottom: '10px', flexWrap: 'wrap' }}>
              <span style={{ 
                backgroundColor: '#3498db', 
                color: 'white', 
                padding: '5px 10px', 
                borderRadius: '15px',
                fontSize: '14px'
              }}>
                X: {result.x.toFixed(2)}
              </span>
              <span style={{ 
                backgroundColor: '#3498db', 
                color: 'white', 
                padding: '5px 10px', 
                borderRadius: '15px',
                fontSize: '14px'
              }}>
                Y: {result.y.toFixed(2)}
              </span>
              {show3D && (
                <span style={{ 
                  backgroundColor: '#3498db', 
                  color: 'white', 
                  padding: '5px 10px', 
                  borderRadius: '15px',
                  fontSize: '14px'
                }}>
                  Z: {result.z.toFixed(2)}
                </span>
              )}
            </div>
            {operation === 'dot' ? (
              <div style={{ 
                backgroundColor: '#e8f5e8', 
                padding: '10px', 
                borderRadius: '5px',
                textAlign: 'center'
              }}>
                <strong style={{ color: '#27ae60' }}>
                  Producto Punto: {result.x.toFixed(2)}
                </strong>
              </div>
            ) : (
              <div style={{ color: '#666' }}>
                <strong>
                  Magnitud: {Math.sqrt(result.x**2 + result.y**2 + (result.z || 0)**2).toFixed(2)}
                </strong>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default VectorOperationsNew;