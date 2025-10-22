/**
 * Servicio MatrixOperationsService - Lógica de negocio para operaciones con matrices
 * Responsabilidad única: Realizar cálculos matemáticos con matrices
 */
import { Matrix } from '../models/Matrix.js';

export class MatrixOperationsService {
  /**
   * Suma dos matrices
   */
  static add(matrix1, matrix2) {
    if (!(matrix1 instanceof Matrix) || !(matrix2 instanceof Matrix)) {
      throw new Error('Los parámetros deben ser instancias de Matrix');
    }
    
    if (matrix1.rows !== matrix2.rows || matrix1.cols !== matrix2.cols) {
      throw new Error('Las matrices deben tener las mismas dimensiones para sumar');
    }
    
    const data = matrix1.data.map((row, i) => 
      row.map((val, j) => val + matrix2.data[i][j])
    );
    
    return new Matrix(matrix1.rows, matrix1.cols, data, `${matrix1.label} + ${matrix2.label}`);
  }

  /**
   * Resta dos matrices
   */
  static subtract(matrix1, matrix2) {
    if (!(matrix1 instanceof Matrix) || !(matrix2 instanceof Matrix)) {
      throw new Error('Los parámetros deben ser instancias de Matrix');
    }
    
    if (matrix1.rows !== matrix2.rows || matrix1.cols !== matrix2.cols) {
      throw new Error('Las matrices deben tener las mismas dimensiones para restar');
    }
    
    const data = matrix1.data.map((row, i) => 
      row.map((val, j) => val - matrix2.data[i][j])
    );
    
    return new Matrix(matrix1.rows, matrix1.cols, data, `${matrix1.label} - ${matrix2.label}`);
  }

  /**
   * Multiplica una matriz por un escalar
   */
  static scalarMultiply(matrix, scalar) {
    if (!(matrix instanceof Matrix)) {
      throw new Error('El primer parámetro debe ser una instancia de Matrix');
    }
    if (typeof scalar !== 'number') {
      throw new Error('El escalar debe ser un número');
    }
    
    const data = matrix.data.map(row => 
      row.map(val => val * scalar)
    );
    
    return new Matrix(matrix.rows, matrix.cols, data, `${scalar} × ${matrix.label}`);
  }

  /**
   * Multiplica dos matrices
   */
  static multiply(matrix1, matrix2) {
    if (!(matrix1 instanceof Matrix) || !(matrix2 instanceof Matrix)) {
      throw new Error('Los parámetros deben ser instancias de Matrix');
    }
    
    if (matrix1.cols !== matrix2.rows) {
      throw new Error('El número de columnas de A debe ser igual al número de filas de B');
    }
    
    const data = Array(matrix1.rows).fill(null).map(() => Array(matrix2.cols).fill(0));
    
    for (let i = 0; i < matrix1.rows; i++) {
      for (let j = 0; j < matrix2.cols; j++) {
        for (let k = 0; k < matrix1.cols; k++) {
          data[i][j] += matrix1.data[i][k] * matrix2.data[k][j];
        }
      }
    }
    
    return new Matrix(matrix1.rows, matrix2.cols, data, `${matrix1.label} × ${matrix2.label}`);
  }

  /**
   * Calcula la transpuesta de una matriz
   */
  static transpose(matrix) {
    if (!(matrix instanceof Matrix)) {
      throw new Error('El parámetro debe ser una instancia de Matrix');
    }
    
    const data = Array(matrix.cols).fill(null).map(() => Array(matrix.rows).fill(0));
    
    for (let i = 0; i < matrix.rows; i++) {
      for (let j = 0; j < matrix.cols; j++) {
        data[j][i] = matrix.data[i][j];
      }
    }
    
    return new Matrix(matrix.cols, matrix.rows, data, `${matrix.label}^T`);
  }

  /**
   * Calcula el determinante de una matriz
   */
  static determinant(matrix) {
    if (!(matrix instanceof Matrix)) {
      throw new Error('El parámetro debe ser una instancia de Matrix');
    }
    
    if (!matrix.isSquare()) {
      throw new Error('La matriz debe ser cuadrada para calcular el determinante');
    }
    
    if (matrix.rows === 1) {
      return matrix.data[0][0];
    }
    
    if (matrix.rows === 2) {
      return matrix.data[0][0] * matrix.data[1][1] - matrix.data[0][1] * matrix.data[1][0];
    }
    
    // Para matrices 3x3 o mayores, usar expansión por cofactores
    let det = 0;
    for (let i = 0; i < matrix.rows; i++) {
      const cofactor = Math.pow(-1, i) * matrix.data[0][i];
      const submatrix = this._createSubmatrix(matrix, 0, i);
      det += cofactor * this.determinant(submatrix);
    }
    
    return det;
  }

  /**
   * Calcula la matriz inversa
   */
  static inverse(matrix) {
    if (!(matrix instanceof Matrix)) {
      throw new Error('El parámetro debe ser una instancia de Matrix');
    }
    
    if (!matrix.isSquare()) {
      throw new Error('La matriz debe ser cuadrada para calcular la inversa');
    }
    
    const det = this.determinant(matrix);
    if (Math.abs(det) < 1e-10) {
      throw new Error('La matriz es singular (determinante = 0), no tiene inversa');
    }
    
    // Para matrices 2x2
    if (matrix.rows === 2) {
      const data = [
        [matrix.data[1][1] / det, -matrix.data[0][1] / det],
        [-matrix.data[1][0] / det, matrix.data[0][0] / det]
      ];
      return new Matrix(2, 2, data, `${matrix.label}^(-1)`);
    }
    
    // Para matrices mayores, usar método de Gauss-Jordan
    return this._gaussJordanInverse(matrix);
  }

  /**
   * Calcula el rango de una matriz
   */
  static rank(matrix) {
    if (!(matrix instanceof Matrix)) {
      throw new Error('El parámetro debe ser una instancia de Matrix');
    }
    
    const data = matrix.data.map(row => [...row]);
    let rank = 0;
    const rows = data.length;
    const cols = data[0].length;
    
    for (let i = 0; i < Math.min(rows, cols); i++) {
      let pivot = -1;
      for (let j = i; j < rows; j++) {
        if (Math.abs(data[j][i]) > 1e-10) {
          pivot = j;
          break;
        }
      }
      
      if (pivot !== -1) {
        if (pivot !== i) {
          [data[i], data[pivot]] = [data[pivot], data[i]];
        }
        rank++;
        
        for (let j = i + 1; j < rows; j++) {
          const factor = data[j][i] / data[i][i];
          for (let k = i; k < cols; k++) {
            data[j][k] -= factor * data[i][k];
          }
        }
      }
    }
    
    return rank;
  }

  // Métodos privados auxiliares
  static _createSubmatrix(matrix, row, col) {
    const data = matrix.data
      .filter((_, i) => i !== row)
      .map(row => row.filter((_, j) => j !== col));
    
    return new Matrix(matrix.rows - 1, matrix.cols - 1, data, 'Sub');
  }

  static _gaussJordanInverse(matrix) {
    const n = matrix.rows;
    const augmented = Array(n).fill(null).map(() => Array(2 * n).fill(0));
    
    // Crear matriz aumentada [A|I]
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        augmented[i][j] = matrix.data[i][j];
        if (i === j) augmented[i][j + n] = 1;
      }
    }
    
    // Eliminación de Gauss-Jordan
    for (let i = 0; i < n; i++) {
      // Buscar pivote
      let pivot = i;
      for (let j = i + 1; j < n; j++) {
        if (Math.abs(augmented[j][i]) > Math.abs(augmented[pivot][i])) {
          pivot = j;
        }
      }
      
      if (Math.abs(augmented[pivot][i]) < 1e-10) {
        throw new Error('La matriz es singular');
      }
      
      // Intercambiar filas
      if (pivot !== i) {
        [augmented[i], augmented[pivot]] = [augmented[pivot], augmented[i]];
      }
      
      // Hacer 1 el elemento diagonal
      const factor = 1 / augmented[i][i];
      for (let j = 0; j < 2 * n; j++) {
        augmented[i][j] *= factor;
      }
      
      // Hacer 0 los otros elementos de la columna
      for (let j = 0; j < n; j++) {
        if (j !== i) {
          const factor = augmented[j][i];
          for (let k = 0; k < 2 * n; k++) {
            augmented[j][k] -= factor * augmented[i][k];
          }
        }
      }
    }
    
    // Extraer la matriz inversa
    const inverseData = Array(n).fill(null).map(() => Array(n).fill(0));
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        inverseData[i][j] = augmented[i][j + n];
      }
    }
    
    return new Matrix(n, n, inverseData, `${matrix.label}^(-1)`);
  }
}
