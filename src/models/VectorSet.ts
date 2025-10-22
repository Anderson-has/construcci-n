/**
 * Entidad VectorSet - Representa un conjunto de vectores
 * Responsabilidad única: Almacenar y gestionar un conjunto de vectores
 */
import { Vector3D } from './Vector3D';

export class VectorSet {
  private _vectors: Vector3D[];

  constructor(vectors: Vector3D[] = []) {
    this._vectors = vectors.map(v => v instanceof Vector3D ? v : new Vector3D(v.x, v.y, v.z, v.label));
  }

  // Getters
  get vectors(): Vector3D[] { return [...this._vectors]; }
  get length(): number { return this._vectors.length; }

  // Métodos de manipulación
  addVector(vector: Vector3D): VectorSet {
    const newVector = vector instanceof Vector3D ? vector : new Vector3D(vector.x, vector.y, vector.z, vector.label);
    this._vectors.push(newVector);
    return this;
  }

  removeVector(index: number): boolean {
    if (index >= 0 && index < this._vectors.length) {
      this._vectors.splice(index, 1);
      return true;
    }
    return false;
  }

  getVector(index: number): Vector3D | null {
    if (index >= 0 && index < this._vectors.length) {
      return this._vectors[index];
    }
    return null;
  }

  updateVector(index: number, vector: Vector3D): boolean {
    if (index >= 0 && index < this._vectors.length) {
      this._vectors[index] = vector instanceof Vector3D ? vector : new Vector3D(vector.x, vector.y, vector.z, vector.label);
      return true;
    }
    return false;
  }

  // Métodos de búsqueda
  findVectorByLabel(label: string): Vector3D | undefined {
    return this._vectors.find(v => v.label === label);
  }

  // Métodos de filtrado
  filter(predicate: (vector: Vector3D, index: number) => boolean): VectorSet {
    return new VectorSet(this._vectors.filter(predicate));
  }

  // Métodos de comparación
  equals(other: VectorSet): boolean {
    if (!(other instanceof VectorSet)) return false;
    if (this._vectors.length !== other._vectors.length) return false;
    
    return this._vectors.every((vector, index) => vector.equals(other._vectors[index]));
  }

  // Métodos de clonación
  clone(): VectorSet {
    return new VectorSet(this._vectors.map(v => v.clone()));
  }

  // Métodos de serialización
  toJSON(): { vectors: Array<{ x: number; y: number; z: number; label: string }> } {
    return {
      vectors: this._vectors.map(v => v.toJSON())
    };
  }

  static fromJSON(data: { vectors: Array<{ x: number; y: number; z: number; label: string }> }): VectorSet {
    return new VectorSet(data.vectors.map(v => Vector3D.fromJSON(v)));
  }

  // Métodos de representación
  toString(): string {
    return `VectorSet[${this._vectors.length}]`;
  }

  // Iterador
  [Symbol.iterator](): Iterator<Vector3D> {
    return this._vectors[Symbol.iterator]();
  }
}
