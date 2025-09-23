import React, { useState, useRef, useEffect } from 'react';
import VectorExplanation from './VectorExplanation';
import CoordinateSystem from './CoordinateSystem';
import './CartesianPlane.css';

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

interface CartesianPlaneProps {
  onComplete: () => void;
}

const CartesianPlane: React.FC<CartesianPlaneProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState<'intro' | 'vectors' | 'coordinates'>('intro');
  const [points, setPoints] = useState<Point[]>([]);
  const [vectors, setVectors] = useState<Vector[]>([]);
  const [selectedPoint, setSelectedPoint] = useState<Point | null>(null);
  const [showGrid] = useState(true);
  const [scale] = useState(1);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const colors = ['#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6', '#1abc9c'];

  useEffect(() => {
    drawCanvas();
  }, [points, vectors, showGrid, scale]);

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
    ctx.fillStyle = '#2c3e50';
    ctx.font = '14px Arial';
    ctx.textAlign = 'center';
    
    // X axis labels
    for (let i = -10; i <= 10; i += 2) {
      if (i !== 0) {
        const x = centerX + (i * 30 * scale);
        if (x >= 0 && x <= canvas.width) {
          ctx.fillText(i.toString(), x, centerY + 20);
        }
      }
    }
    
    // Y axis labels
    for (let i = -8; i <= 8; i += 2) {
      if (i !== 0) {
        const y = centerY - (i * 30 * scale);
        if (y >= 0 && y <= canvas.height) {
          ctx.fillText(i.toString(), centerX - 20, y + 5);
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
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        const midX = (startX + endX) / 2;
        const midY = (startY + endY) / 2;
        ctx.fillText(vector.label, midX, midY - 10);
      }
    });
  };

  // Función para manejar clics en el canvas (comentada por ahora)
  // const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
  //   if (currentStep !== 'coordinates') return;

  //   const canvas = canvasRef.current;
  //   if (!canvas) return;

  //   const rect = canvas.getBoundingClientRect();
  //   const x = event.clientX - rect.left;
  //   const y = event.clientY - rect.top;
    
  //   const centerX = canvas.width / 2;
  //   const centerY = canvas.height / 2;
    
  //   const pointX = Math.round((x - centerX) / (30 * scale));
  //   const pointY = Math.round((centerY - y) / (30 * scale));
    
  //   const newPoint: Point = {
  //     x: pointX,
  //     y: pointY,
  //     id: `point_${Date.now()}`,
  //     label: `(${pointX}, ${pointY})`
  //   };
    
  //   setPoints([...points, newPoint]);
  // };

  const addVector = (start: Point, end: Point) => {
    const newVector: Vector = {
      id: `vector_${Date.now()}`,
      start,
      end,
      color: colors[vectors.length % colors.length],
      label: `v${vectors.length + 1}`
    };
    setVectors([...vectors, newVector]);
  };

  const clearCanvas = () => {
    setPoints([]);
    setVectors([]);
    setSelectedPoint(null);
  };

  if (currentStep === 'intro') {
    return (
      <div className="cartesian-plane-intro">
        <div className="intro-container">
          <div className="intro-header">
            <h2>📐 Simulación del Plano Cartesiano</h2>
            <div className="intro-icon">🎯</div>
          </div>
          
          <div className="intro-content">
            <h3>🧭 ¿Qué es el Plano Cartesiano?</h3>
            <p>
              El plano cartesiano es un sistema de coordenadas bidimensional que nos permite 
              representar puntos, líneas y figuras geométricas usando dos ejes perpendiculares: 
              el eje X (horizontal) y el eje Y (vertical).
            </p>
            
            <div className="concept-cards">
              <div className="concept-card">
                <h4>📍 Puntos</h4>
                <p>Se representan como (x, y) donde x es la posición horizontal e y la vertical</p>
              </div>
              <div className="concept-card">
                <h4>➡️ Vectores</h4>
                <p>Flechas que indican dirección y magnitud en el espacio</p>
              </div>
              <div className="concept-card">
                <h4>📊 Coordenadas</h4>
                <p>Sistema para ubicar cualquier punto en el plano</p>
              </div>
            </div>

            <div className="learning-objectives">
              <h4>🎯 Objetivos de Aprendizaje</h4>
              <ul>
                <li>Comprender el concepto de vectores y su representación</li>
                <li>Aprender a trabajar con sistemas de coordenadas</li>
                <li>Practicar con operaciones vectoriales básicas</li>
                <li>Visualizar conceptos geométricos de manera interactiva</li>
              </ul>
            </div>
          </div>

          <div className="intro-actions">
            <button 
              className="btn-primary"
              onClick={() => setCurrentStep('vectors')}
            >
              🚀 Comenzar con Vectores
            </button>
            <button 
              className="btn-secondary"
              onClick={onComplete}
            >
              ⏭️ Volver al Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (currentStep === 'vectors') {
    return (
      <VectorExplanation 
        onComplete={() => setCurrentStep('coordinates')}
        onBack={() => setCurrentStep('intro')}
      />
    );
  }

  if (currentStep === 'coordinates') {
    return (
      <CoordinateSystem 
        onComplete={onComplete}
        onBack={() => setCurrentStep('vectors')}
        points={points}
        vectors={vectors}
        onAddPoint={(point) => setPoints([...points, point])}
        onAddVector={addVector}
        onClearCanvas={clearCanvas}
        onSelectPoint={setSelectedPoint}
        selectedPoint={selectedPoint}
      />
    );
  }

  return null;
};

export default CartesianPlane;

