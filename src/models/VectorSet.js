/**
 * Entidad VectorSet - Representa un conjunto de vectores
 * Responsabilidad única: Almacenar y gestionar un conjunto de vectores
 */
import { Vector3D } from './Vector3D.js';

export class VectorSet {
  constructor(vectors = []) {
    this._vectors = vectors.map(v => v instanceof Vector3D ? v : new Vector3D(v.x, v.y, v.z, v.label));
  }

  // Getters
  get vectors() { return [...this._vectors]; }
  get length() { return this._vectors.length; }

  // Métodos de manipulación
  addVector(vector) {
    const newVector = vector instanceof Vector3D ? vector : new Vector3D(vector.x, vector.y, vector.z, vector.label);
    this._vectors.push(newVector);
    return this;
  }

  removeVector(index) {
    if (index >= 0 && index < this._vectors.length) {
      this._vectors.splice(index, 1);
      return true;
    }
    return false;
  }

  getVector(index) {
    if (index >= 0 && index < this._vectors.length) {
      return this._vectors[index];
    }
    return null;
  }

  updateVector(index, vector) {
    if (index >= 0 && index < this._vectors.length) {
      this._vectors[index] = vector instanceof Vector3D ? vector : new Vector3D(vector.x, vector.y, vector.z, vector.label);
      return true;
    }
    return false;
  }

  // Métodos de búsqueda
  findVectorByLabel(label) {
    return this._vectors.find(v => v.label === label);
  }

  // Métodos de filtrado
  filter(predicate) {
    return new VectorSet(this._vectors.filter(predicate));
  }

  // Métodos de comparación
  equals(other) {
    if (!(other instanceof VectorSet)) return false;
    if (this._vectors.length !== other._vectors.length) return false;
    
    return this._vectors.every((vector, index) => vector.equals(other._vectors[index]));
  }

  // Métodos de clonación
  clone() {
    return new VectorSet(this._vectors.map(v => v.clone()));
  }

  // Métodos de serialización
  toJSON() {
    return {
      vectors: this._vectors.map(v => v.toJSON())
    };
  }

  static fromJSON(data) {
    return new VectorSet(data.vectors.map(v => Vector3D.fromJSON(v)));
  }

  // Métodos de representación
  toString() {
    return `VectorSet[${this._vectors.length}]`;
  }

  // Iterador
  [Symbol.iterator]() {
    return this._vectors[Symbol.iterator]();
  }
}
