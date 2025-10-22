/**
 * Servicio VectorDependencyService - Lógica de negocio para análisis de dependencia
 * Responsabilidad única: Determinar si vectores son linealmente dependientes o independientes
 */
import { Vector3D } from '../models/Vector3D.js';

export class VectorDependencyService {
  /**
   * Determina si un conjunto de vectores es linealmente dependiente
   */
  static areLinearlyDependent(vectors) {
    if (!Array.isArray(vectors) || vectors.length < 2) {
      return false; // Menos de 2 vectores siempre son independientes
    }
    
    if (!vectors.every(v => v instanceof Vector3D)) {
      throw new Error('Todos los elementos deben ser instancias de Vector3D');
    }
    
    // Para 3 vectores en R³, usar determinante
    if (vectors.length === 3) {
      return this._checkDependencyByDeterminant(vectors);
    }
    
    // Para otros casos, usar rango
    return this._checkDependencyByRank(vectors);
  }

  /**
   * Determina si un conjunto de vectores es linealmente independiente
   */
  static areLinearlyIndependent(vectors) {
    return !this.areLinearlyDependent(vectors);
  }

  /**
   * Calcula el rango de un conjunto de vectores
   */
  static calculateRank(vectors) {
    if (!Array.isArray(vectors) || vectors.length === 0) {
      return 0;
    }
    
    if (!vectors.every(v => v instanceof Vector3D)) {
      throw new Error('Todos los elementos deben ser instancias de Vector3D');
    }
    
    const matrix = vectors.map(v => [v.x, v.y, v.z]);
    return this._calculateMatrixRank(matrix);
  }

  /**
   * Calcula el determinante de 3 vectores en R³
   */
  static calculateDeterminant(vectors) {
    if (!Array.isArray(vectors) || vectors.length !== 3) {
      throw new Error('Se requieren exactamente 3 vectores para calcular el determinante');
    }
    
    if (!vectors.every(v => v instanceof Vector3D)) {
      throw new Error('Todos los elementos deben ser instancias de Vector3D');
    }
    
    const [v1, v2, v3] = vectors;
    return v1.x * (v2.y * v3.z - v2.z * v3.y) -
           v1.y * (v2.x * v3.z - v2.z * v3.x) +
           v1.z * (v2.x * v3.y - v2.y * v3.x);
  }

  /**
   * Encuentra las combinaciones lineales que muestran dependencia
   */
  static findLinearCombinations(vectors) {
    if (!Array.isArray(vectors) || vectors.length < 2) {
      return [];
    }
    
    if (!vectors.every(v => v instanceof Vector3D)) {
      throw new Error('Todos los elementos deben ser instancias de Vector3D');
    }
    
    const combinations = [];
    
    // Buscar si algún vector es múltiplo de otro
    for (let i = 0; i < vectors.length; i++) {
      for (let j = i + 1; j < vectors.length; j++) {
        const ratio = this._calculateRatio(vectors[i], vectors[j]);
        if (ratio !== null) {
          combinations.push({
            type: 'scalar_multiple',
            vector1: vectors[i],
            vector2: vectors[j],
            ratio: ratio,
            description: `${vectors[j].label} = ${ratio} * ${vectors[i].label}`
          });
        }
      }
    }
    
    // Para 3 vectores, buscar si uno es combinación de los otros dos
    if (vectors.length === 3) {
      const linearCombination = this._findLinearCombination(vectors);
      if (linearCombination) {
        combinations.push(linearCombination);
      }
    }
    
    return combinations;
  }

  /**
   * Analiza la dependencia usando el método de Gauss-Jordan
   */
  static analyzeByGaussJordan(vectors) {
    if (!Array.isArray(vectors) || vectors.length === 0) {
      return { rank: 0, dependent: false, steps: [] };
    }
    
    if (!vectors.every(v => v instanceof Vector3D)) {
      throw new Error('Todos los elementos deben ser instancias de Vector3D');
    }
    
    const matrix = vectors.map(v => [v.x, v.y, v.z]);
    const steps = [];
    const result = this._gaussJordanElimination(matrix, steps);
    
    return {
      rank: result.rank,
      dependent: result.rank < vectors.length,
      steps: steps,
      reducedMatrix: result.matrix
    };
  }

  /**
   * Verifica la dependencia usando determinante (solo para 3 vectores)
   */
  static _checkDependencyByDeterminant(vectors) {
    const det = this.calculateDeterminant(vectors);
    return Math.abs(det) < 1e-10;
  }

  /**
   * Verifica la dependencia usando rango
   */
  static _checkDependencyByRank(vectors) {
    const rank = this.calculateRank(vectors);
    return rank < vectors.length;
  }

  /**
   * Calcula la matriz de rango
   */
  static _calculateMatrixRank(matrix) {
    const rows = matrix.length;
    const cols = matrix[0].length;
    let rank = 0;
    
    for (let i = 0; i < Math.min(rows, cols); i++) {
      let pivot = -1;
      for (let j = i; j < rows; j++) {
        if (Math.abs(matrix[j][i]) > 1e-10) {
          pivot = j;
          break;
        }
      }
      
      if (pivot !== -1) {
        if (pivot !== i) {
          [matrix[i], matrix[pivot]] = [matrix[pivot], matrix[i]];
        }
        rank++;
        
        for (let j = i + 1; j < rows; j++) {
          const factor = matrix[j][i] / matrix[i][i];
          for (let k = i; k < cols; k++) {
            matrix[j][k] -= factor * matrix[i][k];
          }
        }
      }
    }
    
    return rank;
  }

  /**
   * Calcula la relación entre dos vectores
   */
  static _calculateRatio(vector1, vector2) {
    // Verificar si vector2 = k * vector1
    const ratios = [];
    
    if (vector1.x !== 0 && vector2.x !== 0) {
      ratios.push(vector2.x / vector1.x);
    }
    if (vector1.y !== 0 && vector2.y !== 0) {
      ratios.push(vector2.y / vector1.y);
    }
    if (vector1.z !== 0 && vector2.z !== 0) {
      ratios.push(vector2.z / vector1.z);
    }
    
    if (ratios.length === 0) return null;
    
    // Verificar si todas las razones son iguales
    const firstRatio = ratios[0];
    if (ratios.every(ratio => Math.abs(ratio - firstRatio) < 1e-10)) {
      return firstRatio;
    }
    
    return null;
  }

  /**
   * Encuentra combinación lineal para 3 vectores
   */
  static _findLinearCombination(vectors) {
    const [v1, v2, v3] = vectors;
    
    // Intentar v3 = a*v1 + b*v2
    const coefficients = this._solveLinearSystem([
      [v1.x, v2.x, v3.x],
      [v1.y, v2.y, v3.y],
      [v1.z, v2.z, v3.z]
    ]);
    
    if (coefficients) {
      return {
        type: 'linear_combination',
        vector: v3,
        combination: `${coefficients[0]} * ${v1.label} + ${coefficients[1]} * ${v2.label}`,
        description: `${v3.label} = ${coefficients[0]} * ${v1.label} + ${coefficients[1]} * ${v2.label}`
      };
    }
    
    return null;
  }

  /**
   * Resuelve un sistema lineal 3x3
   */
  static _solveLinearSystem(matrix) {
    const [a, b, c] = matrix;
    
    // Verificar si el sistema tiene solución única
    const det = a[0] * (b[1] * c[2] - b[2] * c[1]) -
                a[1] * (b[0] * c[2] - b[2] * c[0]) +
                a[2] * (b[0] * c[1] - b[1] * c[0]);
    
    if (Math.abs(det) < 1e-10) {
      return null; // Sistema singular
    }
    
    // Resolver usando regla de Cramer
    const det1 = c[0] * (b[1] * a[2] - b[2] * a[1]) -
                  c[1] * (b[0] * a[2] - b[2] * a[0]) +
                  c[2] * (b[0] * a[1] - b[1] * a[0]);
    
    const det2 = a[0] * (c[1] * b[2] - c[2] * b[1]) -
                  a[1] * (c[0] * b[2] - c[2] * b[0]) +
                  a[2] * (c[0] * b[1] - c[1] * b[0]);
    
    return [det1 / det, det2 / det];
  }

  /**
   * Eliminación de Gauss-Jordan
   */
  static _gaussJordanElimination(matrix, steps) {
    const rows = matrix.length;
    const cols = matrix[0].length;
    let rank = 0;
    
    for (let i = 0; i < Math.min(rows, cols); i++) {
      let pivot = -1;
      for (let j = i; j < rows; j++) {
        if (Math.abs(matrix[j][i]) > 1e-10) {
          pivot = j;
          break;
        }
      }
      
      if (pivot !== -1) {
        if (pivot !== i) {
          [matrix[i], matrix[pivot]] = [matrix[pivot], matrix[i]];
          steps.push({
            type: 'swap',
            row1: i,
            row2: pivot,
            description: `Intercambiar fila ${i + 1} con fila ${pivot + 1}`
          });
        }
        
        rank++;
        
        // Hacer 1 el elemento diagonal
        const factor = 1 / matrix[i][i];
        for (let j = 0; j < cols; j++) {
          matrix[i][j] *= factor;
        }
        
        steps.push({
          type: 'scale',
          row: i,
          factor: factor,
          description: `Multiplicar fila ${i + 1} por ${factor.toFixed(3)}`
        });
        
        // Hacer 0 los otros elementos de la columna
        for (let j = 0; j < rows; j++) {
          if (j !== i) {
            const factor = matrix[j][i];
            for (let k = 0; k < cols; k++) {
              matrix[j][k] -= factor * matrix[i][k];
            }
            
            if (Math.abs(factor) > 1e-10) {
              steps.push({
                type: 'eliminate',
                row1: j,
                row2: i,
                factor: factor,
                description: `Fila ${j + 1} = Fila ${j + 1} - ${factor.toFixed(3)} * Fila ${i + 1}`
              });
            }
          }
        }
      }
    }
    
    return { rank, matrix };
  }
}
