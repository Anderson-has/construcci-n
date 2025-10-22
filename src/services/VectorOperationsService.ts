/**
 * Servicio VectorOperationsService - Lógica de negocio para operaciones con vectores
 * Responsabilidad única: Realizar cálculos matemáticos con vectores
 */
import { Vector3D } from '../models/Vector3D';

export class VectorOperationsService {
  /**
   * Calcula la suma de dos vectores
   */
  static add(vector1: Vector3D, vector2: Vector3D): Vector3D {
    if (!(vector1 instanceof Vector3D) || !(vector2 instanceof Vector3D)) {
      throw new Error('Los parámetros deben ser instancias de Vector3D');
    }
    
    return new Vector3D(
      vector1.x + vector2.x,
      vector1.y + vector2.y,
      vector1.z + vector2.z,
      `${vector1.label} + ${vector2.label}`
    );
  }

  /**
   * Calcula la resta de dos vectores
   */
  static subtract(vector1: Vector3D, vector2: Vector3D): Vector3D {
    if (!(vector1 instanceof Vector3D) || !(vector2 instanceof Vector3D)) {
      throw new Error('Los parámetros deben ser instancias de Vector3D');
    }
    
    return new Vector3D(
      vector1.x - vector2.x,
      vector1.y - vector2.y,
      vector1.z - vector2.z,
      `${vector1.label} - ${vector2.label}`
    );
  }

  /**
   * Calcula la multiplicación por escalar
   */
  static scalarMultiply(vector: Vector3D, scalar: number): Vector3D {
    if (!(vector instanceof Vector3D)) {
      throw new Error('El primer parámetro debe ser una instancia de Vector3D');
    }
    if (typeof scalar !== 'number') {
      throw new Error('El escalar debe ser un número');
    }
    
    return new Vector3D(
      vector.x * scalar,
      vector.y * scalar,
      vector.z * scalar,
      `${scalar} * ${vector.label}`
    );
  }

  /**
   * Calcula el producto punto (escalar)
   */
  static dotProduct(vector1: Vector3D, vector2: Vector3D): number {
    if (!(vector1 instanceof Vector3D) || !(vector2 instanceof Vector3D)) {
      throw new Error('Los parámetros deben ser instancias de Vector3D');
    }
    
    return vector1.x * vector2.x + vector1.y * vector2.y + vector1.z * vector2.z;
  }

  /**
   * Calcula el producto cruz
   */
  static crossProduct(vector1: Vector3D, vector2: Vector3D): Vector3D {
    if (!(vector1 instanceof Vector3D) || !(vector2 instanceof Vector3D)) {
      throw new Error('Los parámetros deben ser instancias de Vector3D');
    }
    
    return new Vector3D(
      vector1.y * vector2.z - vector1.z * vector2.y,
      vector1.z * vector2.x - vector1.x * vector2.z,
      vector1.x * vector2.y - vector1.y * vector2.x,
      `${vector1.label} × ${vector2.label}`
    );
  }

  /**
   * Calcula la magnitud de un vector
   */
  static magnitude(vector: Vector3D): number {
    if (!(vector instanceof Vector3D)) {
      throw new Error('El parámetro debe ser una instancia de Vector3D');
    }
    
    return Math.sqrt(vector.x * vector.x + vector.y * vector.y + vector.z * vector.z);
  }

  /**
   * Normaliza un vector (magnitud 1)
   */
  static normalize(vector: Vector3D): Vector3D {
    if (!(vector instanceof Vector3D)) {
      throw new Error('El parámetro debe ser una instancia de Vector3D');
    }
    
    const magnitude = this.magnitude(vector);
    if (magnitude === 0) {
      throw new Error('No se puede normalizar un vector de magnitud cero');
    }
    
    return new Vector3D(
      vector.x / magnitude,
      vector.y / magnitude,
      vector.z / magnitude,
      `normalized(${vector.label})`
    );
  }

  /**
   * Calcula el ángulo entre dos vectores
   */
  static angleBetween(vector1: Vector3D, vector2: Vector3D): number {
    if (!(vector1 instanceof Vector3D) || !(vector2 instanceof Vector3D)) {
      throw new Error('Los parámetros deben ser instancias de Vector3D');
    }
    
    const dot = this.dotProduct(vector1, vector2);
    const mag1 = this.magnitude(vector1);
    const mag2 = this.magnitude(vector2);
    
    if (mag1 === 0 || mag2 === 0) {
      throw new Error('No se puede calcular el ángulo con vectores de magnitud cero');
    }
    
    return Math.acos(dot / (mag1 * mag2));
  }

  /**
   * Verifica si dos vectores son paralelos
   */
  static areParallel(vector1: Vector3D, vector2: Vector3D): boolean {
    if (!(vector1 instanceof Vector3D) || !(vector2 instanceof Vector3D)) {
      throw new Error('Los parámetros deben ser instancias de Vector3D');
    }
    
    const cross = this.crossProduct(vector1, vector2);
    const crossMagnitude = this.magnitude(cross);
    
    return Math.abs(crossMagnitude) < 1e-10;
  }

  /**
   * Verifica si dos vectores son ortogonales
   */
  static areOrthogonal(vector1: Vector3D, vector2: Vector3D): boolean {
    if (!(vector1 instanceof Vector3D) || !(vector2 instanceof Vector3D)) {
      throw new Error('Los parámetros deben ser instancias de Vector3D');
    }
    
    const dot = this.dotProduct(vector1, vector2);
    return Math.abs(dot) < 1e-10;
  }
}
