import React, { useState, useRef, useEffect } from 'react';
import './Orthonormalization.css';

// Importar las clases de negocio
import { Vector3D } from '../models/Vector3D.js';
import { VectorSet } from '../models/VectorSet.js';
import { OrthonormalizationService } from '../services/OrthonormalizationService.js';
import { VectorPersistence } from '../persistence/VectorPersistence.js';
import { VectorRenderer } from '../presentation/VectorRenderer.js';

interface OrthonormalizationProps {
  onComplete: () => void;
  onBack: () => void;
}

const OrthonormalizationRefactored: React.FC<OrthonormalizationProps> = ({ onComplete, onBack }) => {
  // Estado de presentación únicamente
  const [currentStep, setCurrentStep] = useState<'intro' | 'gram-schmidt' | 'process' | 'visualization' | 'practice'>('intro');
  const [originalVectors, setOriginalVectors] = useState<Vector3D[]>([
    new Vector3D(1, 1, 0, 'v1'),
    new Vector3D(1, 0, 1, 'v2'),
    new Vector3D(0, 1, 1, 'v3')
  ]);
  const [orthogonalVectors, setOrthogonalVectors] = useState<Vector3D[]>([]);
  const [orthonormalVectors, setOrthonormalVectors] = useState<Vector3D[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  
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
  const updateVector = (index: number, field: 'x' | 'y' | 'z', value: number) => {
    const newVectors = [...originalVectors];
    const updatedVector = new Vector3D(newVectors[index].x, newVectors[index].y, newVectors[index].z, newVectors[index].label);
    updatedVector[field] = value;
    newVectors[index] = updatedVector;
    setOriginalVectors(newVectors);
  };

  // Realizar Gram-Schmidt usando el servicio
  const performGramSchmidt = async () => {
    setIsProcessing(true);
    
    try {
      const result = OrthonormalizationService.orthonormalize(originalVectors);
      
      setOrthogonalVectors(result.orthogonal);
      setOrthonormalVectors(result.orthonormal);
      
      // Guardar en persistencia
      if (vectorPersistenceRef.current) {
        const vectorSet = new VectorSet(originalVectors);
        vectorPersistenceRef.current.saveVectorSet(vectorSet);
      }
      
      setCurrentStep('process');
    } catch (error) {
      console.error('Error en Gram-Schmidt:', error);
      alert('Error en el proceso de ortonormalización: ' + (error instanceof Error ? error.message : 'Error desconocido'));
    } finally {
      setIsProcessing(false);
    }
  };

  // Renderizar vectores en canvas
  const renderVectors = () => {
    if (!vectorRendererRef.current) return;

    const renderer = vectorRendererRef.current;
    renderer.clear();
    renderer.drawAxes();
    renderer.drawGrid();

    if (currentStep === 'visualization') {
      // Dibujar vectores originales
      renderer.drawVectors(originalVectors, {
        colors: ['#ff6b6b', '#ff6b6b', '#ff6b6b']
      });
      
      // Dibujar vectores ortogonales
      renderer.drawVectors(orthogonalVectors, {
        colors: ['#4ecdc4', '#4ecdc4', '#4ecdc4']
      });
      
      // Dibujar vectores ortonormales
      renderer.drawVectors(orthonormalVectors, {
        colors: ['#45b7d1', '#45b7d1', '#45b7d1']
      });
    }
  };

  // Efectos
  useEffect(() => {
    renderVectors();
  }, [currentStep, originalVectors, orthogonalVectors, orthonormalVectors]);

  if (currentStep === 'intro') {
    return (
      <div className="orthonormalization">
        <div className="header">
          <h2>⚡ Ortonormalización de Vectores (Refactorizado)</h2>
          <p>Componente React solo para presentación - Lógica de negocio en clases JavaScript</p>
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
          <h2>⚡ Proceso de Gram-Schmidt (Refactorizado)</h2>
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
          <h2>⚡ Resultados del Proceso (Refactorizado)</h2>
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
                <div className="status">
                  {OrthonormalizationService.isOrthogonal(orthogonalVectors) ? '✓ Verificado' : '✗ Error'}
                </div>
              </div>
              <div className="verification-item">
                <h4>Normalización</h4>
                <p>Todos los vectores tienen magnitud 1</p>
                <div className="status">
                  {OrthonormalizationService.isOrthonormal(orthonormalVectors) ? '✓ Verificado' : '✗ Error'}
                </div>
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
          <h2>🎮 Visualización 3D (Refactorizado)</h2>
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

export default OrthonormalizationRefactored;
