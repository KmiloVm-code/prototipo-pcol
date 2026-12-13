export class CuentaPuntos {
  #saldo = 0;
  #transacciones = [];

  sumar(puntos) {
    if (!(puntos > 0)) return false;
    this.#saldo += puntos;
    return true;
  }

  restar(puntos) {
    if (!(puntos > 0) || puntos > this.#saldo) return false;
    this.#saldo -= puntos;
    return true;
  }

  getSaldo() {
    return this.#saldo;
  }

  agregarTransaccion(transaccion) {
    this.#transacciones.push(transaccion);
  }

  getTransacciones() {
    return [...this.#transacciones];
  }
}
