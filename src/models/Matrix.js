/**
 * Entidad Matrix - Representa una matriz matemática
 * Responsabilidad única: Almacenar y gestionar los datos de una matriz
 */
export class Matrix {
  constructor(rows = 0, cols = 0, data = null, label = '') {
    this._rows = rows;
    this._cols = cols;
    this._label = label;
    this._data = data || this._createEmptyMatrix(rows, cols);
  }

  // Getters
  get rows() { return this._rows; }
  get cols() { return this._cols; }
  get label() { return this._label; }
  get data() { return this._data; }

  // Setters
  set label(value) { this._label = value; }

  // Métodos privados
  _createEmptyMatrix(rows, cols) {
    return Array(rows).fill(null).map(() => Array(cols).fill(0));
  }

  // Métodos de acceso a datos
  getElement(row, col) {
    if (row < 0 || row >= this._rows || col < 0 || col >= this._cols) {
      throw new Error('Índices fuera de rango');
    }
    return this._data[row][col];
  }

  setElement(row, col, value) {
    if (row < 0 || row >= this._rows || col < 0 || col >= this._cols) {
      throw new Error('Índices fuera de rango');
    }
    this._data[row][col] = value;
  }

  // Métodos de dimensiones
  getDimensions() {
    return { rows: this._rows, cols: this._cols };
  }

  isSquare() {
    return this._rows === this._cols;
  }

  // Métodos de comparación
  equals(other) {
    if (!(other instanceof Matrix)) return false;
    if (this._rows !== other._rows || this._cols !== other._cols) return false;
    
    for (let i = 0; i < this._rows; i++) {
      for (let j = 0; j < this._cols; j++) {
        if (this._data[i][j] !== other._data[i][j]) return false;
      }
    }
    return true;
  }

  // Métodos de clonación
  clone() {
    const newData = this._data.map(row => [...row]);
    return new Matrix(this._rows, this._cols, newData, this._label);
  }

  // Métodos de serialización
  toJSON() {
    return {
      rows: this._rows,
      cols: this._cols,
      data: this._data,
      label: this._label
    };
  }

  static fromJSON(data) {
    return new Matrix(data.rows, data.cols, data.data, data.label);
  }

  // Métodos de representación
  toString() {
    return `Matrix ${this._label} (${this._rows}x${this._cols})`;
  }
}
