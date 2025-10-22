/**
 * Entidad Vector3D - Representa un vector en el espacio 3D
 * Responsabilidad única: Almacenar y gestionar los datos de un vector
 */
export class Vector3D {
  private _x: number;
  private _y: number;
  private _z: number;
  private _label: string;

  constructor(x: number = 0, y: number = 0, z: number = 0, label: string = '') {
    this._x = x;
    this._y = y;
    this._z = z;
    this._label = label;
  }

  // Getters
  get x(): number { return this._x; }
  get y(): number { return this._y; }
  get z(): number { return this._z; }
  get label(): string { return this._label; }

  // Setters
  set x(value: number) { this._x = value; }
  set y(value: number) { this._y = value; }
  set z(value: number) { this._z = value; }
  set label(value: string) { this._label = value; }

  // Métodos de acceso a datos
  getCoordinates(): { x: number; y: number; z: number } {
    return { x: this._x, y: this._y, z: this._z };
  }

  setCoordinates(x: number, y: number, z: number): void {
    this._x = x;
    this._y = y;
    this._z = z;
  }

  // Métodos de comparación
  equals(other: Vector3D): boolean {
    if (!(other instanceof Vector3D)) return false;
    return this._x === other._x && this._y === other._y && this._z === other._z;
  }

  // Métodos de clonación
  clone(): Vector3D {
    return new Vector3D(this._x, this._y, this._z, this._label);
  }

  // Métodos de serialización
  toJSON(): { x: number; y: number; z: number; label: string } {
    return {
      x: this._x,
      y: this._y,
      z: this._z,
      label: this._label
    };
  }

  static fromJSON(data: { x: number; y: number; z: number; label: string }): Vector3D {
    return new Vector3D(data.x, data.y, data.z, data.label);
  }

  // Métodos de representación
  toString(): string {
    return `${this._label}(${this._x}, ${this._y}, ${this._z})`;
  }
}
