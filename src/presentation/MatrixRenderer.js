/**
 * Clase MatrixRenderer - Renderizado de matrices
 * Responsabilidad única: Dibujar matrices en el DOM
 */
import { Matrix } from '../models/Matrix.js';

export class MatrixRenderer {
  constructor(container, options = {}) {
    this._container = container;
    this._options = {
      showBrackets: true,
      showDimensions: true,
      showLabels: true,
      precision: 2,
      className: 'matrix-display',
      ...options
    };
  }

  /**
   * Renderiza una matriz en el contenedor
   */
  renderMatrix(matrix, options = {}) {
    if (!(matrix instanceof Matrix)) {
      throw new Error('El parámetro debe ser una instancia de Matrix');
    }
    
    const renderOptions = { ...this._options, ...options };
    
    // Limpiar contenedor
    this._container.innerHTML = '';
    
    // Crear elemento principal
    const matrixElement = document.createElement('div');
    matrixElement.className = renderOptions.className;
    
    // Agregar etiqueta si está habilitada
    if (renderOptions.showLabels && matrix.label) {
      const labelElement = document.createElement('div');
      labelElement.className = 'matrix-label';
      labelElement.textContent = matrix.label;
      matrixElement.appendChild(labelElement);
    }
    
    // Agregar dimensiones si están habilitadas
    if (renderOptions.showDimensions) {
      const dimensionsElement = document.createElement('div');
      dimensionsElement.className = 'matrix-dimensions';
      dimensionsElement.textContent = `${matrix.rows} × ${matrix.cols}`;
      matrixElement.appendChild(dimensionsElement);
    }
    
    // Crear estructura de la matriz
    const matrixStructure = this._createMatrixStructure(matrix, renderOptions);
    matrixElement.appendChild(matrixStructure);
    
    this._container.appendChild(matrixElement);
    
    return matrixElement;
  }

  /**
   * Renderiza múltiples matrices
   */
  renderMatrices(matrices, options = {}) {
    if (!Array.isArray(matrices)) {
      throw new Error('El parámetro debe ser un array de matrices');
    }
    
    if (!matrices.every(m => m instanceof Matrix)) {
      throw new Error('Todos los elementos deben ser instancias de Matrix');
    }
    
    const renderOptions = { ...this._options, ...options };
    
    // Limpiar contenedor
    this._container.innerHTML = '';
    
    matrices.forEach((matrix, index) => {
      const matrixElement = this.renderMatrix(matrix, {
        ...renderOptions,
        className: `${renderOptions.className} matrix-${index}`
      });
      this._container.appendChild(matrixElement);
    });
  }

  /**
   * Renderiza una matriz de resultado
   */
  renderResult(result, operation, options = {}) {
    const renderOptions = { ...this._options, ...options };
    
    // Limpiar contenedor
    this._container.innerHTML = '';
    
    const resultElement = document.createElement('div');
    resultElement.className = 'result-display';
    
    // Agregar título de la operación
    const titleElement = document.createElement('h4');
    titleElement.textContent = `Resultado: ${operation}`;
    resultElement.appendChild(titleElement);
    
    if (result instanceof Matrix) {
      const matrixElement = this.renderMatrix(result, renderOptions);
      resultElement.appendChild(matrixElement);
    } else if (typeof result === 'number') {
      const scalarElement = document.createElement('div');
      scalarElement.className = 'scalar-result';
      scalarElement.innerHTML = `
        <div class="result-value">${result.toFixed(renderOptions.precision)}</div>
        <div class="result-label">${operation}</div>
      `;
      resultElement.appendChild(scalarElement);
    }
    
    this._container.appendChild(resultElement);
    
    return resultElement;
  }

  /**
   * Renderiza una matriz paso a paso (para algoritmos)
   */
  renderStepByStep(steps, options = {}) {
    const renderOptions = { ...this._options, ...options };
    
    // Limpiar contenedor
    this._container.innerHTML = '';
    
    const stepsElement = document.createElement('div');
    stepsElement.className = 'steps-display';
    
    steps.forEach((step, index) => {
      const stepElement = document.createElement('div');
      stepElement.className = 'step';
      
      const stepTitle = document.createElement('h5');
      stepTitle.textContent = `Paso ${index + 1}: ${step.description}`;
      stepElement.appendChild(stepTitle);
      
      if (step.matrix) {
        const matrixElement = this.renderMatrix(step.matrix, renderOptions);
        stepElement.appendChild(matrixElement);
      }
      
      stepsElement.appendChild(stepElement);
    });
    
    this._container.appendChild(stepsElement);
    
    return stepsElement;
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
   * Limpia el contenedor
   */
  clear() {
    this._container.innerHTML = '';
  }

  // Métodos privados
  _createMatrixStructure(matrix, options) {
    const matrixContainer = document.createElement('div');
    matrixContainer.className = 'matrix-container';
    
    // Agregar corchetes si están habilitados
    if (options.showBrackets) {
      const leftBracket = document.createElement('div');
      leftBracket.className = 'matrix-brackets';
      leftBracket.textContent = '[';
      matrixContainer.appendChild(leftBracket);
    }
    
    // Crear contenido de la matriz
    const matrixContent = document.createElement('div');
    matrixContent.className = 'matrix-content';
    
    // Crear filas
    for (let i = 0; i < matrix.rows; i++) {
      const rowElement = document.createElement('div');
      rowElement.className = 'matrix-row';
      
      // Crear celdas
      for (let j = 0; j < matrix.cols; j++) {
        const cellElement = document.createElement('span');
        cellElement.className = 'matrix-cell';
        cellElement.textContent = matrix.data[i][j].toFixed(options.precision);
        rowElement.appendChild(cellElement);
      }
      
      matrixContent.appendChild(rowElement);
    }
    
    matrixContainer.appendChild(matrixContent);
    
    // Agregar corchetes de cierre si están habilitados
    if (options.showBrackets) {
      const rightBracket = document.createElement('div');
      rightBracket.className = 'matrix-brackets';
      rightBracket.textContent = ']';
      matrixContainer.appendChild(rightBracket);
    }
    
    return matrixContainer;
  }
}
