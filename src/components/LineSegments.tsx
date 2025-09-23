import React, { useState, useRef, useEffect } from 'react';
import VectorDependency from './VectorDependency';
import Orthonormalization from './Orthonormalization';
import './LineSegments.css';

interface Point3D {
  x: number;
  y: number;
  z: number;
  label: string;
}

interface LineSegment {
  start: Point3D;
  end: Point3D;
  label: string;
  color: string;
}

interface LineSegmentsProps {
  onComplete: () => void;
  onBack: () => void;
}

const LineSegments: React.FC<LineSegmentsProps> = ({ onComplete, onBack }) => {
  const [currentStep, setCurrentStep] = useState<'intro' | 'concepts' | 'equations' | 'practice' | 'visualization' | 'dependency' | 'orthonormalization'>('intro');
  const [points, setPoints] = useState<Point3D[]>([
    { x: 0, y: 0, z: 0, label: 'A' },
    { x: 3, y: 4, z: 2, label: 'B' }
  ]);
  const [lineSegments, setLineSegments] = useState<LineSegment[]>([]);
  const [selectedPoint, setSelectedPoint] = useState<Point3D | null>(null);
  const [showGrid, setShowGrid] = useState(true);
  const [showAxes, setShowAxes] = useState(true);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const colors = ['#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6', '#1abc9c'];

  useEffect(() => {
    draw3DScene();
  }, [points, lineSegments, showGrid, showAxes, rotation]);

  const draw3DScene = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const scale = 30;

    // Project 3D point to 2D screen coordinates
    const project3D = (point: Point3D) => {
      const cosX = Math.cos(rotation.x);
      const sinX = Math.sin(rotation.x);
      const cosY = Math.cos(rotation.y);
      const sinY = Math.sin(rotation.y);

      // Rotate around X axis
      let y = point.y * cosX - point.z * sinX;
      let z = point.y * sinX + point.z * cosX;

      // Rotate around Y axis
      const x = point.x * cosY + z * sinY;
      z = -point.x * sinY + z * cosY;

      // Project to 2D
      const screenX = centerX + x * scale;
      const screenY = centerY - y * scale;

      return { x: screenX, y: screenY, z };
    };

    // Draw grid
    if (showGrid) {
      ctx.strokeStyle = '#ecf0f1';
      ctx.lineWidth = 1;
      
      // Draw grid lines
      for (let i = -5; i <= 5; i++) {
        // X-Y plane
        const p1 = project3D({ x: i, y: -5, z: 0, label: '' });
        const p2 = project3D({ x: i, y: 5, z: 0, label: '' });
        if (p1.z > 0 && p2.z > 0) {
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }

        const p3 = project3D({ x: -5, y: i, z: 0, label: '' });
        const p4 = project3D({ x: 5, y: i, z: 0, label: '' });
        if (p3.z > 0 && p4.z > 0) {
          ctx.beginPath();
          ctx.moveTo(p3.x, p3.y);
          ctx.lineTo(p4.x, p4.y);
          ctx.stroke();
        }
      }
    }

    // Draw axes
    if (showAxes) {
      ctx.strokeStyle = '#2c3e50';
      ctx.lineWidth = 2;
      
      // X axis (red)
      const xStart = project3D({ x: -5, y: 0, z: 0, label: '' });
      const xEnd = project3D({ x: 5, y: 0, z: 0, label: '' });
      if (xStart.z > 0 && xEnd.z > 0) {
        ctx.strokeStyle = '#e74c3c';
        ctx.beginPath();
        ctx.moveTo(xStart.x, xStart.y);
        ctx.lineTo(xEnd.x, xEnd.y);
        ctx.stroke();
        ctx.fillText('X', xEnd.x + 5, xEnd.y);
      }

      // Y axis (green)
      const yStart = project3D({ x: 0, y: -5, z: 0, label: '' });
      const yEnd = project3D({ x: 0, y: 5, z: 0, label: '' });
      if (yStart.z > 0 && yEnd.z > 0) {
        ctx.strokeStyle = '#2ecc71';
        ctx.beginPath();
        ctx.moveTo(yStart.x, yStart.y);
        ctx.lineTo(yEnd.x, yEnd.y);
        ctx.stroke();
        ctx.fillText('Y', yEnd.x, yEnd.y - 5);
      }

      // Z axis (blue)
      const zStart = project3D({ x: 0, y: 0, z: -5, label: '' });
      const zEnd = project3D({ x: 0, y: 0, z: 5, label: '' });
      if (zStart.z > 0 && zEnd.z > 0) {
        ctx.strokeStyle = '#3498db';
        ctx.beginPath();
        ctx.moveTo(zStart.x, zStart.y);
        ctx.lineTo(zEnd.x, zEnd.y);
        ctx.stroke();
        ctx.fillText('Z', zEnd.x + 5, zEnd.y);
      }
    }

    // Draw line segments
    lineSegments.forEach((segment) => {
      const start2D = project3D(segment.start);
      const end2D = project3D(segment.end);

      if (start2D.z > 0 && end2D.z > 0) {
        ctx.strokeStyle = segment.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(start2D.x, start2D.y);
        ctx.lineTo(end2D.x, end2D.y);
        ctx.stroke();

        // Draw segment label
        const midX = (start2D.x + end2D.x) / 2;
        const midY = (start2D.y + end2D.y) / 2;
        ctx.fillStyle = segment.color;
        ctx.font = 'bold 12px Arial';
        ctx.fillText(segment.label, midX, midY - 5);
      }
    });

    // Draw points
    points.forEach((point) => {
      const point2D = project3D(point);
      
      if (point2D.z > 0) {
        ctx.fillStyle = selectedPoint?.label === point.label ? '#e74c3c' : '#3498db';
        ctx.beginPath();
        ctx.arc(point2D.x, point2D.y, 6, 0, 2 * Math.PI);
        ctx.fill();
        
        // Draw point label
        ctx.fillStyle = '#2c3e50';
        ctx.font = '12px Arial';
        ctx.fillText(point.label, point2D.x + 10, point2D.y - 5);
      }
    });
  };

  const addPoint = (x: number, y: number, z: number, label: string) => {
    const newPoint: Point3D = { x, y, z, label };
    setPoints([...points, newPoint]);
  };

  const addLineSegment = (start: Point3D, end: Point3D) => {
    const newSegment: LineSegment = {
      start,
      end,
      label: `L${lineSegments.length + 1}`,
      color: colors[lineSegments.length % colors.length]
    };
    setLineSegments([...lineSegments, newSegment]);
  };

  const calculateDistance = (p1: Point3D, p2: Point3D): number => {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const dz = p2.z - p1.z;
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  };

  const calculateMidpoint = (p1: Point3D, p2: Point3D): Point3D => {
    return {
      x: (p1.x + p2.x) / 2,
      y: (p1.y + p2.y) / 2,
      z: (p1.z + p2.z) / 2,
      label: `M${points.length + 1}`
    };
  };

  const getLineEquation = (p1: Point3D, p2: Point3D): string => {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const dz = p2.z - p1.z;
    
    return `r = (${p1.x}, ${p1.y}, ${p1.z}) + t(${dx}, ${dy}, ${dz})`;
  };

  const getParametricEquations = (p1: Point3D, p2: Point3D): { x: string, y: string, z: string } => {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const dz = p2.z - p1.z;
    
    return {
      x: `x = ${p1.x} + ${dx}t`,
      y: `y = ${p1.y} + ${dy}t`,
      z: `z = ${p1.z} + ${dz}t`
    };
  };

  if (currentStep === 'dependency') {
    return (
      <div>
        <button onClick={() => setCurrentStep('intro')} className="btn-back">
          ← Volver
        </button>
        <button onClick={() => setCurrentStep('orthonormalization')} className="btn-primary">
          Continuar →
        </button>
        <VectorDependency />
      </div>
    );
  }

  if (currentStep === 'orthonormalization') {
    return (
      <Orthonormalization 
        onComplete={() => setCurrentStep('intro')}
        onBack={() => setCurrentStep('dependency')}
      />
    );
  }

  if (currentStep === 'intro') {
    return (
      <div className="line-segments">
        <div className="segments-header">
          <button className="btn-back" onClick={onBack}>
            ← Volver a Operaciones con Matrices
          </button>
          <h2>📏 Segmentos de Recta en el Espacio</h2>
        </div>

        <div className="intro-content">
          <div className="intro-card">
            <h3>🌐 ¿Qué son los Segmentos de Recta en el Espacio?</h3>
            <p>
              Un segmento de recta en el espacio 3D es la porción de una línea recta que conecta 
              dos puntos específicos. A diferencia de las rectas en 2D, en el espacio 3D tenemos 
              una dimensión adicional (Z) que nos permite representar objetos tridimensionales.
            </p>
            
            <div className="space-visualization">
              <h4>Representación en el Espacio 3D</h4>
              <div className="coordinate-system-3d">
                <div className="axis x-axis">X</div>
                <div className="axis y-axis">Y</div>
                <div className="axis z-axis">Z</div>
                <div className="line-segment-example">
                  <div className="point start">A</div>
                  <div className="line"></div>
                  <div className="point end">B</div>
                </div>
              </div>
            </div>
          </div>

          <div className="learning-objectives">
            <h3>🎯 Objetivos de Aprendizaje</h3>
            <div className="objectives-grid">
              <div className="objective-item">
                <div className="objective-icon">📐</div>
                <h4>Ecuaciones Paramétricas</h4>
                <p>Representar rectas en 3D con parámetros</p>
              </div>
              <div className="objective-item">
                <div className="objective-icon">📏</div>
                <h4>Distancia y Punto Medio</h4>
                <p>Calcular propiedades geométricas</p>
              </div>
              <div className="objective-item">
                <div className="objective-icon">🔗</div>
                <h4>Dependencia de Vectores</h4>
                <p>Analizar vectores dependientes e independientes</p>
              </div>
              <div className="objective-item">
                <div className="objective-icon">⚡</div>
                <h4>Ortonormalización</h4>
                <p>Convertir vectores en ortonormales</p>
              </div>
              <div className="objective-item">
                <div className="objective-icon">🎮</div>
                <h4>Visualización 3D</h4>
                <p>Interactuar con objetos en el espacio</p>
              </div>
              <div className="objective-item">
                <div className="objective-icon">🔧</div>
                <h4>Operaciones</h4>
                <p>Manipular segmentos y puntos</p>
              </div>
            </div>
          </div>

          <div className="intro-actions">
            <button className="btn-primary" onClick={() => setCurrentStep('concepts')}>
              🚀 Comenzar con Conceptos
            </button>
            <button className="btn-primary" onClick={() => setCurrentStep('dependency')}>
              🔗 Dependencia de Vectores
            </button>
            <button className="btn-primary" onClick={() => setCurrentStep('orthonormalization')}>
              ⚡ Ortonormalización
            </button>
            <button className="btn-secondary" onClick={() => setCurrentStep('visualization')}>
              🎮 Ir a Visualización 3D
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (currentStep === 'concepts') {
    return (
      <div className="line-segments">
        <div className="segments-header">
          <button className="btn-back" onClick={() => setCurrentStep('intro')}>
            ← Volver a Introducción
          </button>
          <h2>📚 Conceptos de Segmentos de Recta</h2>
        </div>

        <div className="lesson-content">
          <div className="concept-sections">
            <div className="concept-section">
              <h3>📍 Puntos en el Espacio 3D</h3>
              <div className="explanation-card">
                <p>Un punto en el espacio 3D se representa con tres coordenadas (x, y, z):</p>
                <div className="point-example">
                  <div className="coordinate-display">
                    P = (x, y, z)
                  </div>
                  <p><strong>Ejemplo:</strong> A = (2, 3, 4) significa 2 unidades en X, 3 en Y, 4 en Z</p>
                </div>
              </div>
            </div>

            <div className="concept-section">
              <h3>📏 Distancia entre Puntos</h3>
              <div className="explanation-card">
                <p>La distancia entre dos puntos en el espacio 3D se calcula con:</p>
                <div className="formula-box">
                  d = √[(x₂-x₁)² + (y₂-y₁)² + (z₂-z₁)²]
                </div>
                <p><strong>Ejemplo:</strong> Distancia entre A(1,2,3) y B(4,6,8):</p>
                <div className="calculation">
                  d = √[(4-1)² + (6-2)² + (8-3)²] = √[3² + 4² + 5²] = √[9 + 16 + 25] = √50 ≈ 7.07
                </div>
              </div>
            </div>

            <div className="concept-section">
              <h3>🎯 Punto Medio</h3>
              <div className="explanation-card">
                <p>El punto medio de un segmento se calcula promediando las coordenadas:</p>
                <div className="formula-box">
                  M = ((x₁+x₂)/2, (y₁+y₂)/2, (z₁+z₂)/2)
                </div>
                <p><strong>Ejemplo:</strong> Punto medio entre A(1,2,3) y B(5,6,9):</p>
                <div className="calculation">
                  M = ((1+5)/2, (2+6)/2, (3+9)/2) = (3, 4, 6)
                </div>
              </div>
            </div>

            <div className="concept-section">
              <h3>📐 Vector Director</h3>
              <div className="explanation-card">
                <p>El vector director de una recta es la diferencia entre dos puntos:</p>
                <div className="formula-box">
                  v = (x₂-x₁, y₂-y₁, z₂-z₁)
                </div>
                <p><strong>Ejemplo:</strong> Vector director de A(1,2,3) a B(4,6,8):</p>
                <div className="calculation">
                  v = (4-1, 6-2, 8-3) = (3, 4, 5)
                </div>
              </div>
            </div>
          </div>

          <div className="lesson-actions">
            <button className="btn-nav" onClick={() => setCurrentStep('intro')}>
              ← Anterior
            </button>
            <button className="btn-nav primary" onClick={() => setCurrentStep('equations')}>
              Siguiente: Ecuaciones →
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (currentStep === 'equations') {
    return (
      <div className="line-segments">
        <div className="segments-header">
          <button className="btn-back" onClick={() => setCurrentStep('concepts')}>
            ← Volver a Conceptos
          </button>
          <h2>📐 Ecuaciones de Rectas en el Espacio</h2>
        </div>

        <div className="lesson-content">
          <div className="equation-sections">
            <div className="equation-section">
              <h3>🔢 Ecuación Vectorial</h3>
              <div className="explanation-card">
                <p>La ecuación vectorial de una recta que pasa por el punto P₀ y tiene vector director v:</p>
                <div className="formula-box">
                  r = P₀ + tv
                </div>
                <p>Donde t es un parámetro real que varía de -∞ a +∞</p>
                <div className="example">
                  <p><strong>Ejemplo:</strong> Recta que pasa por A(1,2,3) con vector director v(2,1,4):</p>
                  <div className="formula-box">
                    r = (1,2,3) + t(2,1,4)
                  </div>
                </div>
              </div>
            </div>

            <div className="equation-section">
              <h3>📊 Ecuaciones Paramétricas</h3>
              <div className="explanation-card">
                <p>Las ecuaciones paramétricas separan la ecuación vectorial en componentes:</p>
                <div className="formula-box">
                  x = x₀ + tvₓ<br/>
                  y = y₀ + tvᵧ<br/>
                  z = z₀ + tvᵧ
                </div>
                <div className="example">
                  <p><strong>Ejemplo:</strong> Para la recta anterior:</p>
                  <div className="formula-box">
                    x = 1 + 2t<br/>
                    y = 2 + t<br/>
                    z = 3 + 4t
                  </div>
                </div>
              </div>
            </div>

            <div className="equation-section">
              <h3>🎯 Ecuaciones Simétricas</h3>
              <div className="explanation-card">
                <p>Si todas las componentes del vector director son diferentes de cero:</p>
                <div className="formula-box">
                  (x-x₀)/vₓ = (y-y₀)/vᵧ = (z-z₀)/vᵧ = t
                </div>
                <div className="example">
                  <p><strong>Ejemplo:</strong> Para la recta anterior:</p>
                  <div className="formula-box">
                    (x-1)/2 = (y-2)/1 = (z-3)/4
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="interactive-example">
            <h3>🎮 Ejemplo Interactivo</h3>
            <div className="example-controls">
              <div className="point-inputs">
                <div className="point-input">
                  <h4>Punto A</h4>
                  <div className="coordinate-inputs">
                    <label>X: <input type="number" value={points[0].x} onChange={(e) => {
                      const newPoints = [...points];
                      newPoints[0].x = parseFloat(e.target.value) || 0;
                      setPoints(newPoints);
                    }} /></label>
                    <label>Y: <input type="number" value={points[0].y} onChange={(e) => {
                      const newPoints = [...points];
                      newPoints[0].y = parseFloat(e.target.value) || 0;
                      setPoints(newPoints);
                    }} /></label>
                    <label>Z: <input type="number" value={points[0].z} onChange={(e) => {
                      const newPoints = [...points];
                      newPoints[0].z = parseFloat(e.target.value) || 0;
                      setPoints(newPoints);
                    }} /></label>
                  </div>
                </div>
                
                <div className="point-input">
                  <h4>Punto B</h4>
                  <div className="coordinate-inputs">
                    <label>X: <input type="number" value={points[1].x} onChange={(e) => {
                      const newPoints = [...points];
                      newPoints[1].x = parseFloat(e.target.value) || 0;
                      setPoints(newPoints);
                    }} /></label>
                    <label>Y: <input type="number" value={points[1].y} onChange={(e) => {
                      const newPoints = [...points];
                      newPoints[1].y = parseFloat(e.target.value) || 0;
                      setPoints(newPoints);
                    }} /></label>
                    <label>Z: <input type="number" value={points[1].z} onChange={(e) => {
                      const newPoints = [...points];
                      newPoints[1].z = parseFloat(e.target.value) || 0;
                      setPoints(newPoints);
                    }} /></label>
                  </div>
                </div>
              </div>

              <div className="equation-results">
                <h4>Ecuaciones de la Recta AB</h4>
                <div className="equation-display">
                  <div className="equation-type">
                    <strong>Vectorial:</strong>
                    <div className="equation">{getLineEquation(points[0], points[1])}</div>
                  </div>
                  <div className="equation-type">
                    <strong>Paramétricas:</strong>
                    <div className="equations">
                      <div className="equation">{getParametricEquations(points[0], points[1]).x}</div>
                      <div className="equation">{getParametricEquations(points[0], points[1]).y}</div>
                      <div className="equation">{getParametricEquations(points[0], points[1]).z}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lesson-actions">
            <button className="btn-nav" onClick={() => setCurrentStep('concepts')}>
              ← Anterior
            </button>
            <button className="btn-nav primary" onClick={() => setCurrentStep('practice')}>
              Siguiente: Práctica →
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (currentStep === 'practice') {
    return (
      <div className="line-segments">
        <div className="segments-header">
          <button className="btn-back" onClick={() => setCurrentStep('equations')}>
            ← Volver a Ecuaciones
          </button>
          <h2>🎯 Práctica con Segmentos de Recta</h2>
        </div>

        <div className="practice-content">
          <div className="practice-panel">
            <h3>📊 Calculadora de Segmentos</h3>
            <div className="calculator">
              <div className="point-inputs">
                <div className="point-input">
                  <h4>Punto A</h4>
                  <div className="coordinate-inputs">
                    <label>X: <input type="number" value={points[0].x} onChange={(e) => {
                      const newPoints = [...points];
                      newPoints[0].x = parseFloat(e.target.value) || 0;
                      setPoints(newPoints);
                    }} /></label>
                    <label>Y: <input type="number" value={points[0].y} onChange={(e) => {
                      const newPoints = [...points];
                      newPoints[0].y = parseFloat(e.target.value) || 0;
                      setPoints(newPoints);
                    }} /></label>
                    <label>Z: <input type="number" value={points[0].z} onChange={(e) => {
                      const newPoints = [...points];
                      newPoints[0].z = parseFloat(e.target.value) || 0;
                      setPoints(newPoints);
                    }} /></label>
                  </div>
                </div>
                
                <div className="point-input">
                  <h4>Punto B</h4>
                  <div className="coordinate-inputs">
                    <label>X: <input type="number" value={points[1].x} onChange={(e) => {
                      const newPoints = [...points];
                      newPoints[1].x = parseFloat(e.target.value) || 0;
                      setPoints(newPoints);
                    }} /></label>
                    <label>Y: <input type="number" value={points[1].y} onChange={(e) => {
                      const newPoints = [...points];
                      newPoints[1].y = parseFloat(e.target.value) || 0;
                      setPoints(newPoints);
                    }} /></label>
                    <label>Z: <input type="number" value={points[1].z} onChange={(e) => {
                      const newPoints = [...points];
                      newPoints[1].z = parseFloat(e.target.value) || 0;
                      setPoints(newPoints);
                    }} /></label>
                  </div>
                </div>
              </div>

              <div className="operation-buttons">
                <button onClick={() => addLineSegment(points[0], points[1])} className="op-btn add">
                  Crear Segmento AB
                </button>
                <button onClick={() => {
                  const midpoint = calculateMidpoint(points[0], points[1]);
                  addPoint(midpoint.x, midpoint.y, midpoint.z, midpoint.label);
                }} className="op-btn midpoint">
                  Calcular Punto Medio
                </button>
              </div>
            </div>
          </div>

          <div className="results-panel">
            <h3>📊 Resultados</h3>
            <div className="results-display">
              <div className="result-item">
                <h4>Distancia AB</h4>
                <span className="result-value">{calculateDistance(points[0], points[1]).toFixed(4)}</span>
              </div>
              
              <div className="result-item">
                <h4>Punto Medio</h4>
                <div className="midpoint-result">
                  <span>X: {((points[0].x + points[1].x) / 2).toFixed(2)}</span>
                  <span>Y: {((points[0].y + points[1].y) / 2).toFixed(2)}</span>
                  <span>Z: {((points[0].z + points[1].z) / 2).toFixed(2)}</span>
                </div>
              </div>

              <div className="result-item">
                <h4>Vector Director</h4>
                <div className="vector-result">
                  <span>X: {(points[1].x - points[0].x).toFixed(2)}</span>
                  <span>Y: {(points[1].y - points[0].y).toFixed(2)}</span>
                  <span>Z: {(points[1].z - points[0].z).toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="practice-actions">
          <button className="btn-secondary" onClick={() => setCurrentStep('intro')}>
            🔄 Reiniciar
          </button>
          <button className="btn-primary" onClick={() => setCurrentStep('visualization')}>
            🎮 Ir a Visualización 3D
          </button>
        </div>
      </div>
    );
  }

  if (currentStep === 'visualization') {
    return (
      <div className="line-segments">
        <div className="segments-header">
          <button className="btn-back" onClick={() => setCurrentStep('practice')}>
            ← Volver a Práctica
          </button>
          <h2>🎮 Visualización 3D Interactiva</h2>
        </div>

        <div className="visualization-content">
          <div className="controls-panel">
            <h3>🎛️ Controles</h3>
            <div className="control-group">
              <label>
                <input 
                  type="checkbox" 
                  checked={showGrid} 
                  onChange={(e) => setShowGrid(e.target.checked)}
                />
                Mostrar Cuadrícula
              </label>
              <label>
                <input 
                  type="checkbox" 
                  checked={showAxes} 
                  onChange={(e) => setShowAxes(e.target.checked)}
                />
                Mostrar Ejes
              </label>
            </div>
            
            <div className="rotation-controls">
              <h4>Rotación</h4>
              <label>
                X: <input 
                  type="range" 
                  min="-180" 
                  max="180" 
                  value={rotation.x * (180 / Math.PI)} 
                  onChange={(e) => setRotation({...rotation, x: parseFloat(e.target.value) * (Math.PI / 180)})}
                />
              </label>
              <label>
                Y: <input 
                  type="range" 
                  min="-180" 
                  max="180" 
                  value={rotation.y * (180 / Math.PI)} 
                  onChange={(e) => setRotation({...rotation, y: parseFloat(e.target.value) * (Math.PI / 180)})}
                />
              </label>
            </div>

            <div className="point-controls">
              <h4>Agregar Puntos</h4>
              <div className="add-point-form">
                <input type="text" placeholder="Etiqueta" id="pointLabel" />
                <div className="coordinate-inputs">
                  <input type="number" placeholder="X" id="pointX" />
                  <input type="number" placeholder="Y" id="pointY" />
                  <input type="number" placeholder="Z" id="pointZ" />
                </div>
                <button onClick={() => {
                  const label = (document.getElementById('pointLabel') as HTMLInputElement).value || `P${points.length + 1}`;
                  const x = parseFloat((document.getElementById('pointX') as HTMLInputElement).value) || 0;
                  const y = parseFloat((document.getElementById('pointY') as HTMLInputElement).value) || 0;
                  const z = parseFloat((document.getElementById('pointZ') as HTMLInputElement).value) || 0;
                  addPoint(x, y, z, label);
                }} className="add-point-btn">
                  Agregar Punto
                </button>
              </div>
            </div>
          </div>

          <div className="canvas-container">
            <canvas
              ref={canvasRef}
              className="visualization-canvas"
              width={600}
              height={400}
            />
            <div className="canvas-info">
              <p>🎮 Usa los controles de rotación para explorar el espacio 3D</p>
            </div>
          </div>

          <div className="info-panel">
            <h3>📊 Información</h3>
            <div className="info-content">
              <div className="points-info">
                <h4>Puntos ({points.length})</h4>
                <div className="points-list">
                  {points.map((point, index) => (
                    <div 
                      key={index} 
                      className={`point-item ${selectedPoint?.label === point.label ? 'selected' : ''}`}
                      onClick={() => setSelectedPoint(point)}
                    >
                      <span className="point-label">{point.label}</span>
                      <span className="point-coords">({point.x}, {point.y}, {point.z})</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="segments-info">
                <h4>Segmentos ({lineSegments.length})</h4>
                <div className="segments-list">
                  {lineSegments.map((segment, index) => (
                    <div key={index} className="segment-item">
                      <div className="segment-header">
                        <span className="segment-label">{segment.label}</span>
                        <div 
                          className="segment-color" 
                          style={{ backgroundColor: segment.color }}
                        ></div>
                      </div>
                      <div className="segment-details">
                        <p>Inicio: {segment.start.label}({segment.start.x}, {segment.start.y}, {segment.start.z})</p>
                        <p>Final: {segment.end.label}({segment.end.x}, {segment.end.y}, {segment.end.z})</p>
                        <p>Longitud: {calculateDistance(segment.start, segment.end).toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="visualization-actions">
          <button className="btn-secondary" onClick={() => {
            setPoints([{ x: 0, y: 0, z: 0, label: 'A' }, { x: 3, y: 4, z: 2, label: 'B' }]);
            setLineSegments([]);
            setSelectedPoint(null);
          }}>
            🔄 Limpiar Todo
          </button>
          <button className="btn-primary" onClick={onComplete}>
            ✅ Finalizar
          </button>
        </div>
      </div>
    );
  }

  return null;
};

export default LineSegments;
