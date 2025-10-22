/**
 * Clase VectorPersistence - Persistencia para vectores
 * Responsabilidad única: Guardar y cargar datos de vectores
 */
import { Vector3D } from '../models/Vector3D';
import { VectorSet } from '../models/VectorSet';

export class VectorPersistence {
  private _storageKey: string;

  constructor(storageKey: string = 'vector_data') {
    this._storageKey = storageKey;
  }

  /**
   * Guarda un conjunto de vectores en localStorage
   */
  saveVectorSet(vectorSet: VectorSet): boolean {
    if (!(vectorSet instanceof VectorSet)) {
      throw new Error('El parámetro debe ser una instancia de VectorSet');
    }
    
    try {
      const data = vectorSet.toJSON();
      localStorage.setItem(this._storageKey, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error('Error guardando VectorSet:', error);
      return false;
    }
  }

  /**
   * Carga un conjunto de vectores desde localStorage
   */
  loadVectorSet(): VectorSet {
    try {
      const data = localStorage.getItem(this._storageKey);
      if (!data) {
        return new VectorSet();
      }
      
      const parsedData = JSON.parse(data);
      return VectorSet.fromJSON(parsedData);
    } catch (error) {
      console.error('Error cargando VectorSet:', error);
      return new VectorSet();
    }
  }

  /**
   * Guarda un vector individual
   */
  saveVector(vector: Vector3D, key: string): boolean {
    if (!(vector instanceof Vector3D)) {
      throw new Error('El parámetro debe ser una instancia de Vector3D');
    }
    
    try {
      const data = vector.toJSON();
      localStorage.setItem(`${this._storageKey}_${key}`, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error('Error guardando vector:', error);
      return false;
    }
  }

  /**
   * Carga un vector individual
   */
  loadVector(key: string): Vector3D | null {
    try {
      const data = localStorage.getItem(`${this._storageKey}_${key}`);
      if (!data) {
        return null;
      }
      
      const parsedData = JSON.parse(data);
      return Vector3D.fromJSON(parsedData);
    } catch (error) {
      console.error('Error cargando vector:', error);
      return null;
    }
  }

  /**
   * Elimina un vector guardado
   */
  deleteVector(key: string): boolean {
    try {
      localStorage.removeItem(`${this._storageKey}_${key}`);
      return true;
    } catch (error) {
      console.error('Error eliminando vector:', error);
      return false;
    }
  }

  /**
   * Elimina todos los datos guardados
   */
  clearAll(): boolean {
    try {
      localStorage.removeItem(this._storageKey);
      // Eliminar también vectores individuales
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.startsWith(`${this._storageKey}_`)) {
          localStorage.removeItem(key);
        }
      });
      return true;
    } catch (error) {
      console.error('Error limpiando datos:', error);
      return false;
    }
  }
}
