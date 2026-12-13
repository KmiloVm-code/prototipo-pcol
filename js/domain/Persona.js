export class Persona {
  #contrasena;
  #activa = false;

  constructor(id, nombre, correo, contrasena) {
    this.id = id;
    this.nombre = nombre;
    this.correo = correo;
    this.#contrasena = contrasena;
  }

  iniciarSesion(correo, contrasena) {
    this.#activa = this.correo === correo && this.#contrasena === contrasena;
    return this.#activa;
  }

  cerrarSesion() {
    this.#activa = false;
  }

  get sesionActiva() {
    return this.#activa;
  }
}
