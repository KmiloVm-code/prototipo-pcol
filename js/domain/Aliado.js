import { Acumulacion } from "./Transaccion.js";

export class Aliado {
  constructor(nombre, categoria) {
    this.nombre = nombre;
    this.categoria = categoria;
  }

  registrarCompra(usuario, valor) {
    if (!(valor > 0)) return false;
    return new Acumulacion(usuario.getCuenta(), valor).procesar();
  }
}
