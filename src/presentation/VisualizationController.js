/**
 * Clase VisualizationController - Controlador de visualizaciones
 * Responsabilidad única: Coordinar diferentes tipos de visualizaciones
 */
import { VectorRenderer } from './VectorRenderer.js';
import { MatrixRenderer } from './MatrixRenderer.js';

export class VisualizationController {
  constructor(options = {}) {
    this._options = {
      defaultScale: 30,
      defaultColors: ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57'],
      animationDuration: 1000,
      ...options
    };
    
    this._renderers = new Map();
    this._animations = new Map();
  }

  /**
   * Registra un renderer de vectores
   */
  registerVectorRenderer(name, canvas, options = {}) {
    const rendererOptions = {
      scale: this._options.defaultScale,
      colors: this._options.defaultColors,
      ...options
    };
    
    const renderer = new VectorRenderer(canvas, rendererOptions);
    this._renderers.set(`vector_${name}`, renderer);
    
    return renderer;
  }

  /**
   * Registra un renderer de matrices
   */
  registerMatrixRenderer(name, container, options = {}) {
    const rendererOptions = {
      showBrackets: true,
      showDimensions: true,
      showLabels: true,
      precision: 2,
      ...options
    };
    
    const renderer = new MatrixRenderer(container, rendererOptions);
    this._renderers.set(`matrix_${name}`, renderer);
    
    return renderer;
  }

  /**
   * Obtiene un renderer registrado
   */
  getRenderer(type, name) {
    return this._renderers.get(`${type}_${name}`);
  }

  /**
   * Renderiza vectores en un canvas específico
   */
  renderVectors(name, vectors, options = {}) {
    const renderer = this.getRenderer('vector', name);
    if (!renderer) {
      throw new Error(`Renderer de vectores '${name}' no encontrado`);
    }
    
    renderer.clear();
    renderer.drawAxes();
    renderer.drawGrid();
    renderer.drawVectors(vectors, options);
  }

  /**
   * Renderiza matrices en un contenedor específico
   */
  renderMatrices(name, matrices, options = {}) {
    const renderer = this.getRenderer('matrix', name);
    if (!renderer) {
      throw new Error(`Renderer de matrices '${name}' no encontrado`);
    }
    
    renderer.renderMatrices(matrices, options);
  }

  /**
   * Renderiza el resultado de una operación
   */
  renderOperationResult(name, result, operation, options = {}) {
    const renderer = this.getRenderer('vector', name);
    if (!renderer) {
      throw new Error(`Renderer de vectores '${name}' no encontrado`);
    }
    
    renderer.drawOperationResult(result, operation, options);
  }

  /**
   * Anima la transición entre estados
   */
  animateTransition(name, fromState, toState, duration = null) {
    const renderer = this.getRenderer('vector', name);
    if (!renderer) {
      throw new Error(`Renderer de vectores '${name}' no encontrado`);
    }
    
    const animationDuration = duration || this._options.animationDuration;
    const startTime = Date.now();
    
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / animationDuration, 1);
      
      // Interpolación lineal simple
      const currentState = this._interpolateState(fromState, toState, progress);
      
      renderer.clear();
      renderer.drawAxes();
      renderer.drawGrid();
      renderer.drawVectors(currentState.vectors, currentState.options);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    animate();
  }

  /**
   * Crea una visualización interactiva
   */
  createInteractiveVisualization(name, canvas, options = {}) {
    const renderer = this.registerVectorRenderer(name, canvas, options);
    
    // Agregar eventos de interacción
    this._addInteractionEvents(canvas, renderer);
    
    return renderer;
  }

  /**
   * Actualiza las opciones globales
   */
  updateOptions(newOptions) {
    this._options = { ...this._options, ...newOptions };
    
    // Actualizar todos los renderers
    this._renderers.forEach(renderer => {
      if (renderer.updateOptions) {
        renderer.updateOptions(newOptions);
      }
    });
  }

  /**
   * Limpia todas las visualizaciones
   */
  clearAll() {
    this._renderers.forEach(renderer => {
      if (renderer.clear) {
        renderer.clear();
      }
    });
  }

  /**
   * Obtiene información sobre las visualizaciones activas
   */
  getVisualizationInfo() {
    const info = {
      totalRenderers: this._renderers.size,
      vectorRenderers: 0,
      matrixRenderers: 0,
      activeAnimations: this._animations.size
    };
    
    this._renderers.forEach((renderer, key) => {
      if (key.startsWith('vector_')) {
        info.vectorRenderers++;
      } else if (key.startsWith('matrix_')) {
        info.matrixRenderers++;
      }
    });
    
    return info;
  }

  // Métodos privados
  _interpolateState(fromState, toState, progress) {
    const interpolatedVectors = fromState.vectors.map((fromVector, index) => {
      const toVector = toState.vectors[index];
      if (!toVector) return fromVector;
      
      return {
        x: fromVector.x + (toVector.x - fromVector.x) * progress,
        y: fromVector.y + (toVector.y - fromVector.y) * progress,
        z: fromVector.z + (toVector.z - fromVector.z) * progress,
        label: fromVector.label
      };
    });
    
    return {
      vectors: interpolatedVectors,
      options: { ...fromState.options, ...toState.options }
    };
  }

  _addInteractionEvents(canvas, renderer) {
    let isDragging = false;
    let lastMousePos = { x: 0, y: 0 };
    
    canvas.addEventListener('mousedown', (e) => {
      isDragging = true;
      lastMousePos = { x: e.clientX, y: e.clientY };
    });
    
    canvas.addEventListener('mousemove', (e) => {
      if (isDragging) {
        const deltaX = e.clientX - lastMousePos.x;
        const deltaY = e.clientY - lastMousePos.y;
        
        // Actualizar posición del centro
        const currentOptions = renderer.getOptions();
        renderer.updateOptions({
          centerX: currentOptions.centerX + deltaX,
          centerY: currentOptions.centerY + deltaY
        });
        
        lastMousePos = { x: e.clientX, y: e.clientY };
      }
    });
    
    canvas.addEventListener('mouseup', () => {
      isDragging = false;
    });
    
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      
      const currentOptions = renderer.getOptions();
      const scaleFactor = e.deltaY > 0 ? 0.9 : 1.1;
      const newScale = Math.max(10, Math.min(100, currentOptions.scale * scaleFactor));
      
      renderer.updateOptions({
        scale: newScale
      });
    });
  }
}
