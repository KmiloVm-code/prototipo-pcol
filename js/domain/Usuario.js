import { Persona } from "./Persona.js";
import { CuentaPuntos } from "./CuentaPuntos.js";
import { Redencion } from "./Transaccion.js";

export class Usuario extends Persona {
  #cuenta = new CuentaPuntos();

  constructor(id, nombre, correo, contrasena, documento) {
    super(id, nombre, correo, contrasena);
    this.documento = documento;
  }

  registrarse(sistema) {
    sistema.agregarUsuario(this);
  }

  consultarSaldo() {
    return this.#cuenta.getSaldo();
  }

  redimirPuntos(recompensa) {
    if (!recompensa.estaDisponible()) return false;
    return new Redencion(this.#cuenta, recompensa).procesar();
  }

  getCuenta() {
    return this.#cuenta;
  }
}
