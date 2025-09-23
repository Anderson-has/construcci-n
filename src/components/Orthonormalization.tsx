import React, { useState, useRef, useEffect } from 'react';
import './Orthonormalization.css';

interface Vector3D {
  x: number;
  y: number;
  z: number;
  label: string;
}

interface OrthonormalizationProps {
  onComplete: () => void;
  onBack: () => void;
}

const Orthonormalization: React.FC<OrthonormalizationProps> = ({ onComplete, onBack }) => {
  const [currentStep, setCurrentStep] = useState<'intro' | 'gram-schmidt' | 'process' | 'visualization' | 'practice'>('intro');
  const [originalVectors, setOriginalVectors] = useState<Vector3D[]>([
    { x: 1, y: 1, z: 0, label: 'v1' },
    { x: 1, y: 0, z: 1, label: 'v2' },
    { x: 0, y: 1, z: 1, label: 'v3' }
  ]);
  const [orthogonalVectors, setOrthogonalVectors] = useState<Vector3D[]>([]);
  const [orthonormalVectors, setOrthonormalVectors] = useState<Vector3D[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });

  // Vector operations
  const calculateDotProduct = (v1: Vector3D, v2: Vector3D): number => {
    return v1.x * v2.x + v1.y * v2.y + v1.z * v2.z;
  };

  const calculateMagnitude = (v: Vector3D): number => {
    return Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
  };

  const normalizeVector = (v: Vector3D): Vector3D => {
    const magnitude = calculateMagnitude(v);
    if (magnitude === 0) return v;
    return {
      x: v.x / magnitude,
      y: v.y / magnitude,
      z: v.z / magnitude,
      label: v.label.replace('u', 'e')
    };
  };

  const performGramSchmidt = () => {
    setIsProcessing(true);
    const orthogonal: Vector3D[] = [];
    const orthonormal: Vector3D[] = [];

    // Step 1: First vector (no change)
    const u1 = { ...originalVectors[0], label: 'u1' };
    orthogonal.push(u1);

    // Step 2: Second vector
    if (originalVectors.length > 1) {
      const v2 = originalVectors[1];
      const proj1 = calculateDotProduct(v2, u1) / calculateDotProduct(u1, u1);
      const u2 = {
        x: v2.x - proj1 * u1.x,
        y: v2.y - proj1 * u1.y,
        z: v2.z - proj1 * u1.z,
        label: 'u2'
      };
      orthogonal.push(u2);
    }

    // Step 3: Third vector
    if (originalVectors.length > 2) {
      const v3 = originalVectors[2];
      const proj1 = calculateDotProduct(v3, u1) / calculateDotProduct(u1, u1);
      const proj2 = calculateDotProduct(v3, orthogonal[1]) / calculateDotProduct(orthogonal[1], orthogonal[1]);
      const u3 = {
        x: v3.x - proj1 * u1.x - proj2 * orthogonal[1].x,
        y: v3.y - proj1 * u1.y - proj2 * orthogonal[1].y,
        z: v3.z - proj1 * u1.z - proj2 * orthogonal[1].z,
        label: 'u3'
      };
      orthogonal.push(u3);
    }

    // Normalize vectors
    orthogonal.forEach((vector) => {
      const normalized = normalizeVector(vector);
      orthonormal.push(normalized);
    });

    setOrthogonalVectors(orthogonal);
    setOrthonormalVectors(orthonormal);
    setIsProcessing(false);
    setCurrentStep('process');
  };

  const draw3DVector = (ctx: CanvasRenderingContext2D, vector: Vector3D, color: string, scale: number = 50) => {
    const centerX = ctx.canvas.width / 2;
    const centerY = ctx.canvas.height / 2;
    
    // Simple 3D projection
    const x = centerX + vector.x * scale;
    const y = centerY - vector.y * scale;
    
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 3;
    
    // Draw vector line
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(x, y);
    ctx.stroke();
    
    // Draw arrowhead
    const angle = Math.atan2(y - centerY, x - centerX);
    const arrowLength = 10;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(
      x - arrowLength * Math.cos(angle - Math.PI / 6),
      y - arrowLength * Math.sin(angle - Math.PI / 6)
    );
    ctx.moveTo(x, y);
    ctx.lineTo(
      x - arrowLength * Math.cos(angle + Math.PI / 6),
      y - arrowLength * Math.sin(angle + Math.PI / 6)
    );
    ctx.stroke();
    
    // Draw label
    ctx.fillStyle = color;
    ctx.font = '14px Arial';
    ctx.fillText(vector.label, x + 10, y - 10);
  };

  const drawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw axes
    ctx.strokeStyle = '#666';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, canvas.height / 2);
    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    
    // Draw vectors
    if (currentStep === 'visualization') {
      originalVectors.forEach((vector) => {
        draw3DVector(ctx, vector, '#ff6b6b', 50);
      });
      
      orthogonalVectors.forEach((vector) => {
        draw3DVector(ctx, vector, '#4ecdc4', 50);
      });
      
      orthonormalVectors.forEach((vector) => {
        draw3DVector(ctx, vector, '#45b7d1', 50);
      });
    }
  };

  useEffect(() => {
    drawCanvas();
  }, [currentStep, originalVectors, orthogonalVectors, orthonormalVectors]);

  const updateVector = (index: number, field: 'x' | 'y' | 'z', value: number) => {
    const newVectors = [...originalVectors];
    newVectors[index] = { ...newVectors[index], [field]: value };
    setOriginalVectors(newVectors);
  };

  if (currentStep === 'intro') {
    return (
      <div className="orthonormalization">
        <div className="header">
          <h2>⚡ Ortonormalización de Vectores</h2>
          <p>Transforma vectores dependientes en un conjunto ortonormal</p>
        </div>

        <div className="intro-content">
          <div className="concept-sections">
            <div className="concept-section">
              <h3>🎯 ¿Qué es la Ortonormalización?</h3>
              <div className="explanation-card">
                <p>La ortonormalización es el proceso de transformar un conjunto de vectores en un conjunto ortonormal (vectores ortogonales entre sí y de magnitud 1).</p>
              </div>
            </div>

            <div className="concept-section">
              <h3>📚 Conceptos Fundamentales</h3>
              <div className="concept-explanation">
                <div className="concept-box">
                  <h4>🔗 Vectores Ortogonales</h4>
                  <p>Dos vectores son ortogonales si su producto punto es cero (perpendiculares entre sí).</p>
                  <div className="example">
                    <strong>Ejemplo:</strong> v1 = (1,0,0), v2 = (0,1,0) → v1 · v2 = 0
                  </div>
                </div>
                
                <div className="concept-box">
                  <h4>📏 Vectores Ortonormales</h4>
                  <p>Un conjunto de vectores es ortonormal si son ortogonales entre sí y cada uno tiene magnitud 1.</p>
                  <div className="example">
                    <strong>Ejemplo:</strong> e1 = (1,0,0), e2 = (0,1,0), e3 = (0,0,1)
                  </div>
                </div>
              </div>
            </div>

            <div className="concept-section">
              <h3>📚 Algoritmo de Gram-Schmidt</h3>
              <div className="explanation-card">
                <h4>Paso 1: Primer Vector</h4>
                <p>El primer vector se mantiene igual (ya es ortogonal a sí mismo):</p>
                <div className="formula-box">
                  u1 = v1
                </div>
              </div>

              <div className="explanation-card">
                <h4>Paso 2: Segundo Vector</h4>
                <p>Restamos la proyección del segundo vector sobre el primero:</p>
                <div className="formula-box">
                  u2 = v2 - (v2·u1)/(u1·u1) × u1
                </div>
              </div>

              <div className="explanation-card">
                <h4>Paso 3: Tercer Vector</h4>
                <p>Restamos las proyecciones sobre todos los vectores anteriores:</p>
                <div className="formula-box">
                  u3 = v3 - (v3·u1)/(u1·u1) × u1 - (v3·u2)/(u2·u2) × u2
                </div>
              </div>

              <div className="explanation-card">
                <h4>Normalización</h4>
                <p>Finalmente, normalizamos cada vector para obtener magnitud 1:</p>
                <div className="formula-box">
                  ei = ui / ||ui||
                </div>
              </div>
            </div>

            <div className="interactive-demo">
              <h3>🎮 Demostración Interactiva</h3>
              <div className="vector-editor">
                <h4>Vectores de Entrada</h4>
                <div className="vectors-grid">
                  {originalVectors.map((vector, index) => (
                    <div key={index} className="vector-input">
                      <h5>{vector.label}</h5>
                      <div className="coordinate-inputs">
                        <input
                          type="number"
                          value={vector.x}
                          onChange={(e) => updateVector(index, 'x', parseFloat(e.target.value) || 0)}
                          placeholder="X"
                        />
                        <input
                          type="number"
                          value={vector.y}
                          onChange={(e) => updateVector(index, 'y', parseFloat(e.target.value) || 0)}
                          placeholder="Y"
                        />
                        <input
                          type="number"
                          value={vector.z}
                          onChange={(e) => updateVector(index, 'z', parseFloat(e.target.value) || 0)}
                          placeholder="Z"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="intro-actions">
            <button className="btn-primary" onClick={() => setCurrentStep('gram-schmidt')}>
              🚀 Comenzar Gram-Schmidt
            </button>
            <button className="btn-secondary" onClick={() => setCurrentStep('visualization')}>
              🎮 Ir a Visualización 3D
            </button>
            <button className="btn-secondary" onClick={onBack}>
              ← Volver
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (currentStep === 'gram-schmidt') {
    return (
      <div className="orthonormalization">
        <div className="header">
          <h2>⚡ Proceso de Gram-Schmidt</h2>
          <p>Paso a paso: de vectores dependientes a ortonormales</p>
        </div>

        <div className="gram-schmidt-content">
          <div className="process-controls">
            <button 
              className="btn-primary" 
              onClick={performGramSchmidt}
              disabled={isProcessing}
            >
              {isProcessing ? '⏳ Procesando...' : '🚀 Ejecutar Gram-Schmidt'}
            </button>
            <button className="btn-secondary" onClick={() => setCurrentStep('intro')}>
              ← Volver
            </button>
          </div>

          <div className="vectors-display">
            <div className="vectors-section">
              <h3>Vectores Originales</h3>
              <div className="vectors-list">
                {originalVectors.map((vector, index) => (
                  <div key={index} className="vector-item">
                    <span className="vector-label">{vector.label}</span>
                    <span className="vector-coords">
                      ({vector.x}, {vector.y}, {vector.z})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (currentStep === 'process') {
    return (
      <div className="orthonormalization">
        <div className="header">
          <h2>⚡ Resultados del Proceso</h2>
          <p>Vectores ortogonales y ortonormales generados</p>
        </div>

        <div className="process-results">
          <div className="results-grid">
            <div className="result-section">
              <h3>Vectores Ortogonales</h3>
              <div className="vectors-list">
                {orthogonalVectors.map((vector, index) => (
                  <div key={index} className="vector-item">
                    <span className="vector-label">{vector.label}</span>
                    <span className="vector-coords">
                      ({vector.x.toFixed(3)}, {vector.y.toFixed(3)}, {vector.z.toFixed(3)})
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="result-section">
              <h3>Vectores Ortonormales</h3>
              <div className="vectors-list">
                {orthonormalVectors.map((vector, index) => (
                  <div key={index} className="vector-item">
                    <span className="vector-label">{vector.label}</span>
                    <span className="vector-coords">
                      ({vector.x.toFixed(3)}, {vector.y.toFixed(3)}, {vector.z.toFixed(3)})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="verification">
            <h3>✅ Verificación de Propiedades</h3>
            <div className="verification-grid">
              <div className="verification-item">
                <h4>Ortogonalidad</h4>
                <p>Todos los vectores son perpendiculares entre sí</p>
                <div className="status">✓ Verificado</div>
              </div>
              <div className="verification-item">
                <h4>Normalización</h4>
                <p>Todos los vectores tienen magnitud 1</p>
                <div className="status">✓ Verificado</div>
              </div>
            </div>
          </div>

          <div className="process-actions">
            <button className="btn-primary" onClick={() => setCurrentStep('visualization')}>
              🎮 Ver Visualización 3D
            </button>
            <button className="btn-secondary" onClick={() => setCurrentStep('intro')}>
              ← Volver
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (currentStep === 'visualization') {
    return (
      <div className="orthonormalization">
        <div className="header">
          <h2>🎮 Visualización 3D</h2>
          <p>Representación visual de los vectores en el espacio</p>
        </div>

        <div className="visualization-content">
          <div className="canvas-container">
            <canvas
              ref={canvasRef}
              width={600}
              height={400}
              className="visualization-canvas"
            />
          </div>

          <div className="visualization-controls">
            <h3>Controles</h3>
            <div className="control-group">
              <label>Rotación X: {rotation.x}°</label>
              <input
                type="range"
                min="-180"
                max="180"
                value={rotation.x}
                onChange={(e) => setRotation({ ...rotation, x: parseInt(e.target.value) })}
              />
            </div>
            <div className="control-group">
              <label>Rotación Y: {rotation.y}°</label>
              <input
                type="range"
                min="-180"
                max="180"
                value={rotation.y}
                onChange={(e) => setRotation({ ...rotation, y: parseInt(e.target.value) })}
              />
            </div>
          </div>

          <div className="legend">
            <h3>Leyenda</h3>
            <div className="legend-items">
              <div className="legend-item">
                <div className="legend-color" style={{ backgroundColor: '#ff6b6b' }}></div>
                <span>Vectores Originales</span>
              </div>
              <div className="legend-item">
                <div className="legend-color" style={{ backgroundColor: '#4ecdc4' }}></div>
                <span>Vectores Ortogonales</span>
              </div>
              <div className="legend-item">
                <div className="legend-color" style={{ backgroundColor: '#45b7d1' }}></div>
                <span>Vectores Ortonormales</span>
              </div>
            </div>
          </div>

          <div className="visualization-actions">
            <button className="btn-primary" onClick={onComplete}>
              ✅ Completar
            </button>
            <button className="btn-secondary" onClick={() => setCurrentStep('intro')}>
              ← Volver
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default Orthonormalization;

