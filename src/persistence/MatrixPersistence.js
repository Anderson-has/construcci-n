/**
 * Clase MatrixPersistence - Persistencia para matrices
 * Responsabilidad única: Guardar y cargar datos de matrices
 */
import { Matrix } from '../models/Matrix.js';

export class MatrixPersistence {
  constructor(storageKey = 'matrix_data') {
    this._storageKey = storageKey;
  }

  /**
   * Guarda una matriz en localStorage
   */
  saveMatrix(matrix, key) {
    if (!(matrix instanceof Matrix)) {
      throw new Error('El parámetro debe ser una instancia de Matrix');
    }
    
    try {
      const data = matrix.toJSON();
      localStorage.setItem(`${this._storageKey}_${key}`, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error('Error guardando matriz:', error);
      return false;
    }
  }

  /**
   * Carga una matriz desde localStorage
   */
  loadMatrix(key) {
    try {
      const data = localStorage.getItem(`${this._storageKey}_${key}`);
      if (!data) {
        return null;
      }
      
      const parsedData = JSON.parse(data);
      return Matrix.fromJSON(parsedData);
    } catch (error) {
      console.error('Error cargando matriz:', error);
      return null;
    }
  }

  /**
   * Guarda un conjunto de matrices
   */
  saveMatrixSet(matrices, key = 'set') {
    if (!Array.isArray(matrices)) {
      throw new Error('El parámetro debe ser un array de matrices');
    }
    
    if (!matrices.every(m => m instanceof Matrix)) {
      throw new Error('Todos los elementos deben ser instancias de Matrix');
    }
    
    try {
      const data = {
        matrices: matrices.map(m => m.toJSON()),
        timestamp: new Date().toISOString()
      };
      localStorage.setItem(`${this._storageKey}_set_${key}`, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error('Error guardando conjunto de matrices:', error);
      return false;
    }
  }

  /**
   * Carga un conjunto de matrices
   */
  loadMatrixSet(key = 'set') {
    try {
      const data = localStorage.getItem(`${this._storageKey}_set_${key}`);
      if (!data) {
        return [];
      }
      
      const parsedData = JSON.parse(data);
      return parsedData.matrices.map(m => Matrix.fromJSON(m));
    } catch (error) {
      console.error('Error cargando conjunto de matrices:', error);
      return [];
    }
  }

  /**
   * Elimina una matriz guardada
   */
  deleteMatrix(key) {
    try {
      localStorage.removeItem(`${this._storageKey}_${key}`);
      return true;
    } catch (error) {
      console.error('Error eliminando matriz:', error);
      return false;
    }
  }

  /**
   * Elimina un conjunto de matrices
   */
  deleteMatrixSet(key = 'set') {
    try {
      localStorage.removeItem(`${this._storageKey}_set_${key}`);
      return true;
    } catch (error) {
      console.error('Error eliminando conjunto de matrices:', error);
      return false;
    }
  }

  /**
   * Elimina todos los datos guardados
   */
  clearAll() {
    try {
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.startsWith(this._storageKey)) {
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
   * Obtiene todas las claves de matrices guardadas
   */
  getSavedMatrixKeys() {
    try {
      const keys = Object.keys(localStorage);
      return keys
        .filter(key => key.startsWith(`${this._storageKey}_`) && !key.includes('_set_'))
        .map(key => key.replace(`${this._storageKey}_`, ''));
    } catch (error) {
      console.error('Error obteniendo claves:', error);
      return [];
    }
  }

  /**
   * Obtiene todas las claves de conjuntos guardados
   */
  getSavedSetKeys() {
    try {
      const keys = Object.keys(localStorage);
      return keys
        .filter(key => key.startsWith(`${this._storageKey}_set_`))
        .map(key => key.replace(`${this._storageKey}_set_`, ''));
    } catch (error) {
      console.error('Error obteniendo claves de conjuntos:', error);
      return [];
    }
  }

  /**
   * Verifica si existe una matriz guardada
   */
  hasMatrix(key) {
    return localStorage.getItem(`${this._storageKey}_${key}`) !== null;
  }

  /**
   * Verifica si existe un conjunto guardado
   */
  hasMatrixSet(key = 'set') {
    return localStorage.getItem(`${this._storageKey}_set_${key}`) !== null;
  }

  /**
   * Obtiene información sobre el almacenamiento
   */
  getStorageInfo() {
    try {
      const keys = Object.keys(localStorage);
      const matrixKeys = keys.filter(key => key.startsWith(this._storageKey));
      
      let totalSize = 0;
      matrixKeys.forEach(key => {
        const data = localStorage.getItem(key);
        if (data) {
          totalSize += data.length;
        }
      });
      
      return {
        totalKeys: matrixKeys.length,
        totalSize: totalSize,
        matrixKeys: this.getSavedMatrixKeys(),
        setKeys: this.getSavedSetKeys()
      };
    } catch (error) {
      console.error('Error obteniendo información:', error);
      return {
        totalKeys: 0,
        totalSize: 0,
        matrixKeys: [],
        setKeys: []
      };
    }
  }

  /**
   * Exporta los datos a un archivo JSON
   */
  exportToFile(filename = 'matrices.json') {
    try {
      const keys = Object.keys(localStorage);
      const matrixKeys = keys.filter(key => key.startsWith(this._storageKey));
      
      const exportData = {
        timestamp: new Date().toISOString(),
        matrices: {},
        sets: {}
      };
      
      matrixKeys.forEach(key => {
        const data = localStorage.getItem(key);
        if (data) {
          if (key.includes('_set_')) {
            const setKey = key.replace(`${this._storageKey}_set_`, '');
            exportData.sets[setKey] = JSON.parse(data);
          } else {
            const matrixKey = key.replace(`${this._storageKey}_`, '');
            exportData.matrices[matrixKey] = JSON.parse(data);
          }
        }
      });
      
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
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
            
            // Importar matrices individuales
            if (data.matrices) {
              Object.keys(data.matrices).forEach(key => {
                localStorage.setItem(`${this._storageKey}_${key}`, JSON.stringify(data.matrices[key]));
              });
            }
            
            // Importar conjuntos
            if (data.sets) {
              Object.keys(data.sets).forEach(key => {
                localStorage.setItem(`${this._storageKey}_set_${key}`, JSON.stringify(data.sets[key]));
              });
            }
            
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
