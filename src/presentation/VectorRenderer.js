/**
 * Clase VectorRenderer - Renderizado de vectores en canvas
 * Responsabilidad única: Dibujar vectores en un canvas HTML
 */
import { Vector3D } from '../models/Vector3D.js';

export class VectorRenderer {
  constructor(canvas, options = {}) {
    this._canvas = canvas;
    this._ctx = canvas.getContext('2d');
    this._options = {
      scale: 30,
      centerX: canvas.width / 2,
      centerY: canvas.height / 2,
      colors: ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57'],
      lineWidth: 3,
      arrowLength: 10,
      arrowAngle: Math.PI / 6,
      showGrid: true,
      showAxes: true,
      ...options
    };
  }

  /**
   * Limpia el canvas
   */
  clear() {
    this._ctx.clearRect(0, 0, this._canvas.width, this._canvas.height);
  }

  /**
   * Dibuja los ejes coordenados
   */
  drawAxes() {
    if (!this._options.showAxes) return;
    
    const { centerX, centerY } = this._options;
    
    this._ctx.strokeStyle = '#666';
    this._ctx.lineWidth = 1;
    this._ctx.beginPath();
    this._ctx.moveTo(0, centerY);
    this._ctx.lineTo(this._canvas.width, centerY);
    this._ctx.moveTo(centerX, 0);
    this._ctx.lineTo(centerX, this._canvas.height);
    this._ctx.stroke();
  }

  /**
   * Dibuja la cuadrícula
   */
  drawGrid() {
    if (!this._options.showGrid) return;
    
    const { centerX, centerY, scale } = this._options;
    
    this._ctx.strokeStyle = '#eee';
    this._ctx.lineWidth = 0.5;
    
    // Líneas verticales
    for (let i = 0; i < this._canvas.width; i += scale) {
      this._ctx.beginPath();
      this._ctx.moveTo(i, 0);
      this._ctx.lineTo(i, this._canvas.height);
      this._ctx.stroke();
    }
    
    // Líneas horizontales
    for (let i = 0; i < this._canvas.height; i += scale) {
      this._ctx.beginPath();
      this._ctx.moveTo(0, i);
      this._ctx.lineTo(this._canvas.width, i);
      this._ctx.stroke();
    }
  }

  /**
   * Dibuja un vector
   */
  drawVector(vector, color = null, options = {}) {
    if (!(vector instanceof Vector3D)) {
      throw new Error('El parámetro debe ser una instancia de Vector3D');
    }
    
    const { centerX, centerY, scale, colors, lineWidth } = this._options;
    const vectorColor = color || colors[0];
    const vectorLineWidth = options.lineWidth || lineWidth;
    
    // Calcular posición final
    const x = centerX + vector.x * scale;
    const y = centerY - vector.y * scale;
    
    // Dibujar línea del vector
    this._ctx.strokeStyle = vectorColor;
    this._ctx.lineWidth = vectorLineWidth;
    this._ctx.setLineDash(options.dashPattern || []);
    
    this._ctx.beginPath();
    this._ctx.moveTo(centerX, centerY);
    this._ctx.lineTo(x, y);
    this._ctx.stroke();
    
    // Dibujar flecha
    if (options.showArrow !== false) {
      this._drawArrow(x, y, centerX, centerY, vectorColor);
    }
    
    // Dibujar etiqueta
    if (options.showLabel !== false && vector.label) {
      this._drawLabel(x, y, vector.label, vectorColor, options.labelOffset);
    }
    
    this._ctx.setLineDash([]);
  }

  /**
   * Dibuja múltiples vectores
   */
  drawVectors(vectors, options = {}) {
    if (!Array.isArray(vectors)) {
      throw new Error('El parámetro debe ser un array de vectores');
    }
    
    const { colors } = this._options;
    
    vectors.forEach((vector, index) => {
      if (vector instanceof Vector3D) {
        const color = options.colors ? options.colors[index] : colors[index % colors.length];
        this.drawVector(vector, color, options);
      }
    });
  }

  /**
   * Dibuja un vector con proyección 3D
   */
  drawVector3D(vector, color = null, options = {}) {
    if (!(vector instanceof Vector3D)) {
      throw new Error('El parámetro debe ser una instancia de Vector3D');
    }
    
    const { centerX, centerY, scale } = this._options;
    const vectorColor = color || this._options.colors[0];
    
    // Proyección simple 3D (ignorando Z para la visualización 2D)
    const x = centerX + vector.x * scale;
    const y = centerY - vector.y * scale;
    
    this.drawVector(vector, vectorColor, options);
    
    // Dibujar indicador de profundidad Z si es necesario
    if (options.showZ && vector.z !== 0) {
      this._drawZIndicator(x, y, vector.z, vectorColor);
    }
  }

  /**
   * Dibuja un conjunto de vectores con diferentes estilos
   */
  drawVectorSet(vectorSet, styleOptions = {}) {
    if (!vectorSet || !Array.isArray(vectorSet.vectors)) {
      throw new Error('El parámetro debe ser un VectorSet');
    }
    
    const { colors } = this._options;
    
    vectorSet.vectors.forEach((vector, index) => {
      const color = styleOptions.colors ? styleOptions.colors[index] : colors[index % colors.length];
      const options = styleOptions.vectorOptions || {};
      
      this.drawVector(vector, color, options);
    });
  }

  /**
   * Dibuja un resultado de operación
   */
  drawOperationResult(result, operation, options = {}) {
    if (!result) return;
    
    const resultColor = options.resultColor || '#ff6b6b';
    const resultOptions = {
      lineWidth: 4,
      dashPattern: [5, 5],
      showArrow: true,
      showLabel: true,
      ...options
    };
    
    if (result instanceof Vector3D) {
      this.drawVector(result, resultColor, resultOptions);
    } else if (typeof result === 'number') {
      this._drawScalarResult(result, operation, resultColor);
    }
  }

  /**
   * Actualiza las opciones del renderer
   */
  updateOptions(newOptions) {
    this._options = { ...this._options, ...newOptions };
  }

  /**
   * Obtiene las opciones actuales
   */
  getOptions() {
    return { ...this._options };
  }

  /**
   * Redimensiona el canvas
   */
  resize(width, height) {
    this._canvas.width = width;
    this._canvas.height = height;
    this._options.centerX = width / 2;
    this._options.centerY = height / 2;
  }

  // Métodos privados
  _drawArrow(x, y, startX, startY, color) {
    const angle = Math.atan2(y - startY, x - startX);
    const { arrowLength, arrowAngle } = this._options;
    
    this._ctx.strokeStyle = color;
    this._ctx.beginPath();
    this._ctx.moveTo(x, y);
    this._ctx.lineTo(
      x - arrowLength * Math.cos(angle - arrowAngle),
      y - arrowLength * Math.sin(angle - arrowAngle)
    );
    this._ctx.moveTo(x, y);
    this._ctx.lineTo(
      x - arrowLength * Math.cos(angle + arrowAngle),
      y - arrowLength * Math.sin(angle + arrowAngle)
    );
    this._ctx.stroke();
  }

  _drawLabel(x, y, label, color, offset = { x: 5, y: -5 }) {
    this._ctx.fillStyle = color;
    this._ctx.font = 'bold 14px Arial';
    this._ctx.fillText(label, x + offset.x, y + offset.y);
  }

  _drawZIndicator(x, y, z, color) {
    this._ctx.fillStyle = color;
    this._ctx.font = '12px Arial';
    this._ctx.fillText(`Z: ${z.toFixed(1)}`, x + 10, y + 15);
  }

  _drawScalarResult(value, operation, color) {
    const { centerX, centerY } = this._options;
    
    this._ctx.fillStyle = color;
    this._ctx.font = 'bold 16px Arial';
    this._ctx.textAlign = 'center';
    this._ctx.fillText(`${operation}: ${value.toFixed(2)}`, centerX, centerY - 20);
    this._ctx.textAlign = 'left';
  }
}
