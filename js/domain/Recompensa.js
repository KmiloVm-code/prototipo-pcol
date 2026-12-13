export class Recompensa {
  #costoPuntos;
  #stock;
  #imagenUrl;

  constructor(nombre, costoPuntos, stock, imagenUrl = "") {
    this.nombre = nombre;
    this.#costoPuntos = costoPuntos;
    this.#stock = stock;
    this.#imagenUrl = imagenUrl;
  }

  get costoPuntos() {
    return this.#costoPuntos;
  }

  get stock() {
    return this.#stock;
  }

  get imagenUrl() {
    return this.#imagenUrl;
  }

  get tipo() {
    return "Recompensa";
  }

  estaDisponible() {
    return this.#stock > 0;
  }

  descontarStock() {
    if (this.#stock > 0) this.#stock--;
  }
}

export class Producto extends Recompensa {
  get tipo() {
    return "Producto";
  }
}

export class Experiencia extends Recompensa {
  get tipo() {
    return "Experiencia";
  }
}
