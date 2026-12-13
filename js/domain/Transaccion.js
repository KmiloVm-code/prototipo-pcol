export class Transaccion {
  static #siguienteId = 1;

  constructor(cuenta, puntos) {
    if (new.target === Transaccion) {
      throw new Error("Transaccion es abstracta: use Redencion o Acumulacion.");
    }

    this.id = Transaccion.#siguienteId++;
    this.fecha = new Date();
    this.puntos = puntos;
    this.cuenta = cuenta;
  }

  procesar() {
    throw new Error("Cada subclase implementa procesar().");
  }
}

export class Redencion extends Transaccion {
  constructor(cuenta, recompensa) {
    super(cuenta, recompensa.costoPuntos);
    this.recompensa = recompensa;
  }

  get tipo() {
    return `Redención: ${this.recompensa.nombre}`;
  }

  get delta() {
    return -this.puntos;
  }

  procesar() {
    if (!this.cuenta.restar(this.puntos)) return false;
    this.recompensa.descontarStock();
    this.cuenta.agregarTransaccion(this);
    return true;
  }
}

export class Acumulacion extends Transaccion {
  static PESOS_POR_PUNTO = 1000;

  static puntosPorValor(valor) {
    return Math.floor(valor / Acumulacion.PESOS_POR_PUNTO);
  }

  constructor(cuenta, valorCompra) {
    super(cuenta, Acumulacion.puntosPorValor(valorCompra));
    this.valorCompra = valorCompra;
  }

  get tipo() {
    return "Compra con aliado";
  }

  get delta() {
    return this.puntos;
  }

  procesar() {
    if (!this.cuenta.sumar(this.puntos)) return false;
    this.cuenta.agregarTransaccion(this);
    return true;
  }
}
