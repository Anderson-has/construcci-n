/**
 * Entidad Vector3D - Representa un vector en el espacio 3D
 * Responsabilidad única: Almacenar y gestionar los datos de un vector
 */
export class Vector3D {
  constructor(x = 0, y = 0, z = 0, label = '') {
    this._x = x;
    this._y = y;
    this._z = z;
    this._label = label;
  }

  // Getters
  get x() { return this._x; }
  get y() { return this._y; }
  get z() { return this._z; }
  get label() { return this._label; }

  // Setters
  set x(value) { this._x = value; }
  set y(value) { this._y = value; }
  set z(value) { this._z = value; }
  set label(value) { this._label = value; }

  // Métodos de acceso a datos
  getCoordinates() {
    return { x: this._x, y: this._y, z: this._z };
  }

  setCoordinates(x, y, z) {
    this._x = x;
    this._y = y;
    this._z = z;
  }

  // Métodos de comparación
  equals(other) {
    if (!(other instanceof Vector3D)) return false;
    return this._x === other._x && this._y === other._y && this._z === other._z;
  }

  // Métodos de clonación
  clone() {
    return new Vector3D(this._x, this._y, this._z, this._label);
  }

  // Métodos de serialización
  toJSON() {
    return {
      x: this._x,
      y: this._y,
      z: this._z,
      label: this._label
    };
  }

  static fromJSON(data) {
    return new Vector3D(data.x, data.y, data.z, data.label);
  }

  // Métodos de representación
  toString() {
    return `${this._label}(${this._x}, ${this._y}, ${this._z})`;
  }
}
