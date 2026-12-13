import { Persona } from "./Persona.js";

export class Administrador extends Persona {
  constructor(id, nombre, correo, contrasena, rol) {
    super(id, nombre, correo, contrasena);
    this.rol = rol;
  }

  gestionarCatalogo(sistema, recompensa) {
    sistema.catalogo.push(recompensa);
  }

  gestionarAliados(sistema, aliado) {
    sistema.aliados.push(aliado);
  }
}
