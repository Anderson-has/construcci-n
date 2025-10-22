/**
 * Entidad Matrix - Representa una matriz matemática
 * Responsabilidad única: Almacenar y gestionar los datos de una matriz
 */
export class Matrix {
  private _rows: number;
  private _cols: number;
  private _label: string;
  private _data: number[][];

  constructor(rows: number = 0, cols: number = 0, data: number[][] | null = null, label: string = '') {
    this._rows = rows;
    this._cols = cols;
    this._label = label;
    this._data = data || this._createEmptyMatrix(rows, cols);
  }

  // Getters
  get rows(): number { return this._rows; }
  get cols(): number { return this._cols; }
  get label(): string { return this._label; }
  get data(): number[][] { return this._data; }

  // Setters
  set label(value: string) { this._label = value; }

  // Métodos privados
  private _createEmptyMatrix(rows: number, cols: number): number[][] {
    return Array(rows).fill(null).map(() => Array(cols).fill(0));
  }

  // Métodos de acceso a datos
  getElement(row: number, col: number): number {
    if (row < 0 || row >= this._rows || col < 0 || col >= this._cols) {
      throw new Error('Índices fuera de rango');
    }
    return this._data[row][col];
  }

  setElement(row: number, col: number, value: number): void {
    if (row < 0 || row >= this._rows || col < 0 || col >= this._cols) {
      throw new Error('Índices fuera de rango');
    }
    this._data[row][col] = value;
  }

  // Métodos de dimensiones
  getDimensions(): { rows: number; cols: number } {
    return { rows: this._rows, cols: this._cols };
  }

  isSquare(): boolean {
    return this._rows === this._cols;
  }

  // Métodos de comparación
  equals(other: Matrix): boolean {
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
  clone(): Matrix {
    const newData = this._data.map(row => [...row]);
    return new Matrix(this._rows, this._cols, newData, this._label);
  }

  // Métodos de serialización
  toJSON(): { rows: number; cols: number; data: number[][]; label: string } {
    return {
      rows: this._rows,
      cols: this._cols,
      data: this._data,
      label: this._label
    };
  }

  static fromJSON(data: { rows: number; cols: number; data: number[][]; label: string }): Matrix {
    return new Matrix(data.rows, data.cols, data.data, data.label);
  }

  // Métodos de representación
  toString(): string {
    return `Matrix ${this._label} (${this._rows}x${this._cols})`;
  }
}
