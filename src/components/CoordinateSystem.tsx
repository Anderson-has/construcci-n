import React, { useState, useRef, useEffect } from 'react';
import VectorOperationsNew from './VectorOperationsNew';
import MatrixOperations from './MatrixOperations';
import LineSegments from './LineSegments';
import './CoordinateSystem.css';

interface Point {
  x: number;
  y: number;
  id: string;
  label?: string;
}

interface Vector {
  id: string;
  start: Point;
  end: Point;
  color: string;
  label?: string;
}

interface CoordinateSystemProps {
  onComplete: () => void;
  onBack: () => void;
  points: Point[];
  vectors: Vector[];
  onAddPoint: (point: Point) => void;
  onAddVector: (start: Point, end: Point) => void;
  onClearCanvas: () => void;
  onSelectPoint: (point: Point | null) => void;
  selectedPoint: Point | null;
}

const CoordinateSystem: React.FC<CoordinateSystemProps> = ({
  onComplete,
  onBack,
  points,
  vectors,
  onAddPoint,
  onAddVector,
  onClearCanvas,
  onSelectPoint,
  selectedPoint
}) => {
  // const [isDrawing] = useState(false);
  const [drawingStart, setDrawingStart] = useState<Point | null>(null);
  const [showGrid, setShowGrid] = useState(true);
  const [scale, setScale] = useState(1);
  const [showCoordinates, setShowCoordinates] = useState(true);
  const [currentOperation, setCurrentOperation] = useState<'point' | 'vector' | 'measure'>('point');
  const [currentSection, setCurrentSection] = useState<'main' | 'vectors' | 'matrices' | 'lines'>('main');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // const colors = ['#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6', '#1abc9c'];

  useEffect(() => {
    drawCanvas();
  }, [points, vectors, showGrid, scale, selectedPoint]);

  const drawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Set canvas size
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    // Draw grid
    if (showGrid) {
      ctx.strokeStyle = '#ecf0f1';
      ctx.lineWidth = 1;
      
      // Vertical lines
      for (let x = 0; x < canvas.width; x += 30 * scale) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      
      // Horizontal lines
      for (let y = 0; y < canvas.height; y += 30 * scale) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }
    }

    // Draw axes
    ctx.strokeStyle = '#2c3e50';
    ctx.lineWidth = 2;
    
    // X axis
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(canvas.width, centerY);
    ctx.stroke();
    
    // Y axis
    ctx.beginPath();
    ctx.moveTo(centerX, 0);
    ctx.lineTo(centerX, canvas.height);
    ctx.stroke();

    // Draw axis labels
    if (showCoordinates) {
      ctx.fillStyle = '#2c3e50';
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';
      
      // X axis labels
      for (let i = -10; i <= 10; i += 2) {
        if (i !== 0) {
          const x = centerX + (i * 30 * scale);
          if (x >= 0 && x <= canvas.width) {
            ctx.fillText(i.toString(), x, centerY + 15);
          }
        }
      }
      
      // Y axis labels
      for (let i = -8; i <= 8; i += 2) {
        if (i !== 0) {
          const y = centerY - (i * 30 * scale);
          if (y >= 0 && y <= canvas.height) {
            ctx.fillText(i.toString(), centerX - 15, y + 5);
          }
        }
      }
    }

    // Draw points
    points.forEach((point) => {
      const x = centerX + (point.x * 30 * scale);
      const y = centerY - (point.y * 30 * scale);
      
      ctx.fillStyle = selectedPoint?.id === point.id ? '#e74c3c' : '#3498db';
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, 2 * Math.PI);
      ctx.fill();
      
      // Draw point label
      if (point.label) {
        ctx.fillStyle = '#2c3e50';
        ctx.font = '12px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(point.label, x + 10, y - 5);
      }
    });

    // Draw vectors
    vectors.forEach((vector) => {
      const startX = centerX + (vector.start.x * 30 * scale);
      const startY = centerY - (vector.start.y * 30 * scale);
      const endX = centerX + (vector.end.x * 30 * scale);
      const endY = centerY - (vector.end.y * 30 * scale);
      
      // Draw vector line
      ctx.strokeStyle = vector.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(endX, endY);
      ctx.stroke();
      
      // Draw arrowhead
      const angle = Math.atan2(endY - startY, endX - startX);
      const arrowLength = 15;
      const arrowAngle = Math.PI / 6;
      
      ctx.beginPath();
      ctx.moveTo(endX, endY);
      ctx.lineTo(
        endX - arrowLength * Math.cos(angle - arrowAngle),
        endY - arrowLength * Math.sin(angle - arrowAngle)
      );
      ctx.moveTo(endX, endY);
      ctx.lineTo(
        endX - arrowLength * Math.cos(angle + arrowAngle),
        endY - arrowLength * Math.sin(angle + arrowAngle)
      );
      ctx.stroke();
      
      // Draw vector label
      if (vector.label) {
        ctx.fillStyle = vector.color;
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        const midX = (startX + endX) / 2;
        const midY = (startY + endY) / 2;
        ctx.fillText(vector.label, midX, midY - 10);
      }
    });
  };

  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    
    const pointX = Math.round((x - centerX) / (30 * scale));
    const pointY = Math.round((centerY - y) / (30 * scale));
    
    const newPoint: Point = {
      x: pointX,
      y: pointY,
      id: `point_${Date.now()}`,
      label: `(${pointX}, ${pointY})`
    };

    if (currentOperation === 'point') {
      onAddPoint(newPoint);
    } else if (currentOperation === 'vector') {
      if (!drawingStart) {
        setDrawingStart(newPoint);
        onSelectPoint(newPoint);
      } else {
        onAddVector(drawingStart, newPoint);
        setDrawingStart(null);
        onSelectPoint(null);
      }
    } else if (currentOperation === 'measure') {
      onSelectPoint(newPoint);
    }
  };

  const calculateVectorMagnitude = (vector: Vector): number => {
    const dx = vector.end.x - vector.start.x;
    const dy = vector.end.y - vector.start.y;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const calculateVectorAngle = (vector: Vector): number => {
    const dx = vector.end.x - vector.start.x;
    const dy = vector.end.y - vector.start.y;
    return Math.atan2(dy, dx) * (180 / Math.PI);
  };

  // const calculateDistance = (point1: Point, point2: Point): number => {
  //   const dx = point2.x - point1.x;
  //   const dy = point2.y - point1.y;
  //   return Math.sqrt(dx * dx + dy * dy);
  // };

  if (currentSection === 'vectors') {
    return (
      <div>
        <button onClick={() => setCurrentSection('main')} className="btn-back">
          ← Volver
        </button>
        <VectorOperationsNew onBack={() => setCurrentSection('main')} />
      </div>
    );
  }

  if (currentSection === 'matrices') {
    return (
      <MatrixOperations 
        onComplete={() => setCurrentSection('main')}
        onBack={() => setCurrentSection('main')}
      />
    );
  }

  if (currentSection === 'lines') {
    return (
      <LineSegments 
        onComplete={() => setCurrentSection('main')}
        onBack={() => setCurrentSection('main')}
      />
    );
  }

  return (
    <div className="coordinate-system">
      <div className="system-header">
        <button className="btn-back" onClick={onBack}>
          ← Volver a Vectores
        </button>
        <h2>🎯 Sistema de Coordenadas Interactivo</h2>
        <div className="header-info">
          <span>Puntos: {points.length}</span>
          <span>Vectores: {vectors.length}</span>
        </div>
      </div>

      <div className="system-content">
        <div className="control-panel">
          <div className="section-navigation">
            <h4>📚 Secciones de Aprendizaje</h4>
            <div className="section-buttons">
              <button 
                className="section-btn active"
                onClick={() => setCurrentSection('main')}
              >
                🎯 Coordenadas
              </button>
              <button 
                className="section-btn"
                onClick={() => setCurrentSection('vectors')}
              >
                ➡️ Operaciones con Vectores
              </button>
              <button 
                className="section-btn"
                onClick={() => setCurrentSection('matrices')}
              >
                🔢 Matrices y Gauss-Jordan
              </button>
              <button 
                className="section-btn"
                onClick={() => setCurrentSection('lines')}
              >
                📏 Segmentos de Recta
              </button>
            </div>
          </div>

          <div className="operation-selector">
            <h4>🛠️ Herramientas</h4>
            <div className="operation-buttons">
              <button 
                className={`operation-btn ${currentOperation === 'point' ? 'active' : ''}`}
                onClick={() => setCurrentOperation('point')}
              >
                📍 Agregar Puntos
              </button>
              <button 
                className={`operation-btn ${currentOperation === 'vector' ? 'active' : ''}`}
                onClick={() => setCurrentOperation('vector')}
              >
                ➡️ Crear Vectores
              </button>
              <button 
                className={`operation-btn ${currentOperation === 'measure' ? 'active' : ''}`}
                onClick={() => setCurrentOperation('measure')}
              >
                📏 Medir Distancias
              </button>
            </div>
          </div>

          <div className="display-controls">
            <h4>⚙️ Controles</h4>
            <div className="control-options">
              <label className="control-option">
                <input 
                  type="checkbox" 
                  checked={showGrid} 
                  onChange={(e) => setShowGrid(e.target.checked)}
                />
                Mostrar Cuadrícula
              </label>
              <label className="control-option">
                <input 
                  type="checkbox" 
                  checked={showCoordinates} 
                  onChange={(e) => setShowCoordinates(e.target.checked)}
                />
                Mostrar Coordenadas
              </label>
            </div>
            <div className="scale-control">
              <label>Escala: {scale}x</label>
              <input 
                type="range" 
                min="0.5" 
                max="2" 
                step="0.1" 
                value={scale} 
                onChange={(e) => setScale(parseFloat(e.target.value))}
              />
            </div>
          </div>

          <div className="canvas-actions">
            <button className="btn-clear" onClick={onClearCanvas}>
              🗑️ Limpiar Todo
            </button>
            <button className="btn-complete" onClick={onComplete}>
              ✅ Finalizar
            </button>
          </div>
        </div>

        <div className="canvas-container">
          <canvas
            ref={canvasRef}
            className="coordinate-canvas"
            onClick={handleCanvasClick}
            style={{ cursor: currentOperation === 'point' ? 'crosshair' : 'pointer' }}
          />
          
          <div className="canvas-instructions">
            {currentOperation === 'point' && (
              <p>📍 Haz clic en el plano para agregar puntos</p>
            )}
            {currentOperation === 'vector' && !drawingStart && (
              <p>➡️ Haz clic en el punto inicial del vector</p>
            )}
            {currentOperation === 'vector' && drawingStart && (
              <p>➡️ Ahora haz clic en el punto final del vector</p>
            )}
            {currentOperation === 'measure' && (
              <p>📏 Haz clic en dos puntos para medir la distancia</p>
            )}
          </div>
        </div>

        <div className="info-panel">
          <div className="points-info">
            <h4>📍 Puntos ({points.length})</h4>
            <div className="points-list">
              {points.map((point, index) => (
                <div 
                  key={point.id} 
                  className={`point-item ${selectedPoint?.id === point.id ? 'selected' : ''}`}
                  onClick={() => onSelectPoint(point)}
                >
                  <span className="point-coords">{point.label}</span>
                  <span className="point-index">#{index + 1}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="vectors-info">
            <h4>➡️ Vectores ({vectors.length})</h4>
            <div className="vectors-list">
              {vectors.map((vector) => (
                <div key={vector.id} className="vector-item">
                  <div className="vector-header">
                    <span className="vector-label">{vector.label}</span>
                    <div 
                      className="vector-color" 
                      style={{ backgroundColor: vector.color }}
                    ></div>
                  </div>
                  <div className="vector-details">
                    <p>Inicio: ({vector.start.x}, {vector.start.y})</p>
                    <p>Final: ({vector.end.x}, {vector.end.y})</p>
                    <p>Magnitud: {calculateVectorMagnitude(vector).toFixed(2)}</p>
                    <p>Ángulo: {calculateVectorAngle(vector).toFixed(1)}°</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {selectedPoint && (
            <div className="selected-point-info">
              <h4>📍 Punto Seleccionado</h4>
              <div className="point-details">
                <p><strong>Coordenadas:</strong> {selectedPoint.label}</p>
                <p><strong>X:</strong> {selectedPoint.x}</p>
                <p><strong>Y:</strong> {selectedPoint.y}</p>
                <p><strong>Distancia al origen:</strong> {Math.sqrt(selectedPoint.x * selectedPoint.x + selectedPoint.y * selectedPoint.y).toFixed(2)}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CoordinateSystem;
