/**
 * Clase VectorPersistence - Persistencia para vectores
 * Responsabilidad única: Guardar y cargar datos de vectores
 */
import { Vector3D } from '../models/Vector3D.js';
import { VectorSet } from '../models/VectorSet.js';

export class VectorPersistence {
  constructor(storageKey = 'vector_data') {
    this._storageKey = storageKey;
  }

  /**
   * Guarda un conjunto de vectores en localStorage
   */
  saveVectorSet(vectorSet) {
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
  loadVectorSet() {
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
  saveVector(vector, key) {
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
  loadVector(key) {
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
  deleteVector(key) {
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
  clearAll() {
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

  /**
   * Obtiene todas las claves de vectores guardados
   */
  getSavedVectorKeys() {
    try {
      const keys = Object.keys(localStorage);
      return keys
        .filter(key => key.startsWith(`${this._storageKey}_`))
        .map(key => key.replace(`${this._storageKey}_`, ''));
    } catch (error) {
      console.error('Error obteniendo claves:', error);
      return [];
    }
  }

  /**
   * Verifica si existe un vector guardado
   */
  hasVector(key) {
    return localStorage.getItem(`${this._storageKey}_${key}`) !== null;
  }

  /**
   * Obtiene el tamaño de los datos guardados
   */
  getStorageSize() {
    try {
      const data = localStorage.getItem(this._storageKey);
      return data ? data.length : 0;
    } catch (error) {
      console.error('Error obteniendo tamaño:', error);
      return 0;
    }
  }

  /**
   * Exporta los datos a un archivo JSON
   */
  exportToFile(filename = 'vectors.json') {
    try {
      const data = localStorage.getItem(this._storageKey);
      if (!data) {
        throw new Error('No hay datos para exportar');
      }
      
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      URL.revokeObjectURL(url);
      return true;
    } catch (error) {
      console.error('Error exportando archivo:', error);
      return false;
    }
  }

  /**
   * Importa datos desde un archivo JSON
   */
  importFromFile(file) {
    return new Promise((resolve, reject) => {
      try {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const data = JSON.parse(e.target.result);
            localStorage.setItem(this._storageKey, JSON.stringify(data));
            resolve(true);
          } catch (error) {
            reject(new Error('Error parseando archivo JSON: ' + error.message));
          }
        };
        reader.onerror = () => reject(new Error('Error leyendo archivo'));
        reader.readAsText(file);
      } catch (error) {
        reject(new Error('Error importando archivo: ' + error.message));
      }
    });
  }
}
