/**
 * Servicio OrthonormalizationService - Lógica de negocio para ortonormalización
 * Responsabilidad única: Realizar el proceso de Gram-Schmidt y ortonormalización
 */
import { Vector3D } from '../models/Vector3D.js';
import { VectorOperationsService } from './VectorOperationsService.js';

export class OrthonormalizationService {
  /**
   * Realiza el proceso de Gram-Schmidt para obtener vectores ortogonales
   */
  static gramSchmidt(vectors) {
    if (!Array.isArray(vectors) || vectors.length === 0) {
      throw new Error('Se requiere un array de vectores');
    }
    
    if (!vectors.every(v => v instanceof Vector3D)) {
      throw new Error('Todos los elementos deben ser instancias de Vector3D');
    }
    
    const orthogonal = [];
    
    // Paso 1: Primer vector (no cambia)
    const u1 = vectors[0].clone();
    u1.label = 'u1';
    orthogonal.push(u1);
    
    // Paso 2: Segundo vector
    if (vectors.length > 1) {
      const v2 = vectors[1];
      const proj1 = this._calculateProjection(v2, u1);
      const u2 = VectorOperationsService.subtract(v2, VectorOperationsService.scalarMultiply(u1, proj1));
      u2.label = 'u2';
      orthogonal.push(u2);
    }
    
    // Paso 3: Tercer vector
    if (vectors.length > 2) {
      const v3 = vectors[2];
      const proj1 = this._calculateProjection(v3, orthogonal[0]);
      const proj2 = this._calculateProjection(v3, orthogonal[1]);
      
      const u3 = VectorOperationsService.subtract(
        VectorOperationsService.subtract(v3, VectorOperationsService.scalarMultiply(orthogonal[0], proj1)),
        VectorOperationsService.scalarMultiply(orthogonal[1], proj2)
      );
      u3.label = 'u3';
      orthogonal.push(u3);
    }
    
    return orthogonal;
  }

  /**
   * Normaliza un conjunto de vectores ortogonales
   */
  static normalizeVectors(vectors) {
    if (!Array.isArray(vectors) || vectors.length === 0) {
      throw new Error('Se requiere un array de vectores');
    }
    
    if (!vectors.every(v => v instanceof Vector3D)) {
      throw new Error('Todos los elementos deben ser instancias de Vector3D');
    }
    
    return vectors.map((vector, index) => {
      const normalized = VectorOperationsService.normalize(vector);
      normalized.label = `e${index + 1}`;
      return normalized;
    });
  }

  /**
   * Realiza el proceso completo de ortonormalización
   */
  static orthonormalize(vectors) {
    const orthogonal = this.gramSchmidt(vectors);
    const orthonormal = this.normalizeVectors(orthogonal);
    
    return {
      original: vectors,
      orthogonal: orthogonal,
      orthonormal: orthonormal
    };
  }

  /**
   * Verifica si un conjunto de vectores es ortogonal
   */
  static isOrthogonal(vectors) {
    if (!Array.isArray(vectors) || vectors.length < 2) {
      return true; // Un solo vector o ninguno se considera ortogonal
    }
    
    for (let i = 0; i < vectors.length; i++) {
      for (let j = i + 1; j < vectors.length; j++) {
        if (!VectorOperationsService.areOrthogonal(vectors[i], vectors[j])) {
          return false;
        }
      }
    }
    
    return true;
  }

  /**
   * Verifica si un conjunto de vectores es ortonormal
   */
  static isOrthonormal(vectors) {
    if (!Array.isArray(vectors) || vectors.length === 0) {
      return false;
    }
    
    // Verificar ortogonalidad
    if (!this.isOrthogonal(vectors)) {
      return false;
    }
    
    // Verificar que todos tengan magnitud 1
    return vectors.every(vector => {
      const magnitude = VectorOperationsService.magnitude(vector);
      return Math.abs(magnitude - 1) < 1e-10;
    });
  }

  /**
   * Calcula la proyección de un vector sobre otro
   */
  static _calculateProjection(vector, onto) {
    const dot = VectorOperationsService.dotProduct(vector, onto);
    const ontoMagnitudeSquared = VectorOperationsService.dotProduct(onto, onto);
    
    if (ontoMagnitudeSquared === 0) {
      throw new Error('No se puede proyectar sobre un vector de magnitud cero');
    }
    
    return dot / ontoMagnitudeSquared;
  }

  /**
   * Calcula la proyección vectorial de un vector sobre otro
   */
  static projectVector(vector, onto) {
    const scalar = this._calculateProjection(vector, onto);
    return VectorOperationsService.scalarMultiply(onto, scalar);
  }

  /**
   * Calcula el componente ortogonal de un vector respecto a otro
   */
  static orthogonalComponent(vector, onto) {
    const projection = this.projectVector(vector, onto);
    return VectorOperationsService.subtract(vector, projection);
  }

  /**
   * Verifica la independencia lineal de un conjunto de vectores
   */
  static areLinearlyIndependent(vectors) {
    if (!Array.isArray(vectors) || vectors.length === 0) {
      return true;
    }
    
    // Para 3 vectores en R³, usar determinante
    if (vectors.length === 3) {
      const matrix = vectors.map(v => [v.x, v.y, v.z]);
      const det = this._calculate3x3Determinant(matrix);
      return Math.abs(det) > 1e-10;
    }
    
    // Para otros casos, usar rango
    const matrix = vectors.map(v => [v.x, v.y, v.z]);
    const rank = this._calculateMatrixRank(matrix);
    return rank === vectors.length;
  }

  // Métodos auxiliares privados
  static _calculate3x3Determinant(matrix) {
    if (matrix.length !== 3 || matrix[0].length !== 3) {
      throw new Error('La matriz debe ser 3x3');
    }
    
    return matrix[0][0] * (matrix[1][1] * matrix[2][2] - matrix[1][2] * matrix[2][1]) -
           matrix[0][1] * (matrix[1][0] * matrix[2][2] - matrix[1][2] * matrix[2][0]) +
           matrix[0][2] * (matrix[1][0] * matrix[2][1] - matrix[1][1] * matrix[2][0]);
  }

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
}
