import { Acumulacion } from "../domain/Transaccion.js";

export class Vistas {
  static escapar(valor) {
    return String(valor).replace(/[&<>"']/g, caracter => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[caracter]);
  }

  static formato(numero) {
    return numero.toLocaleString("es-CO");
  }

  static render(estado, sistema) {
    const persona = estado.persona;
    const sesion = persona
      ? `${this.escapar(persona.nombre)} <button class="link" style="color:#fff" data-accion="salir">Cerrar sesión</button>`
      : "";
    const aviso = estado.aviso
      ? `<div class="aviso ${estado.aviso.tipo}" role="status">${this.escapar(estado.aviso.texto)}</div>`
      : "";
    const vistas = {
      login: () => this.pantallaLogin(estado),
      registro: () => this.pantallaLogin(estado),
      usuario: () => this.pantallaUsuario(estado, sistema),
      admin: () => this.pantallaAdmin(sistema),
      aliado: () => this.pantallaAliado(sistema)
    };

    return { sesion, contenido: aviso + vistas[estado.vista]() };
  }

  static pantallaLogin(estado) {
    const registro = estado.vista === "registro";

    return `
      <section class="panel" style="max-width:420px;margin:auto">
        <h2>${registro ? "Crear cuenta" : "Iniciar sesión"}</h2>
        <form data-form="${registro ? "registro" : "login"}">
          ${registro ? `<label for="nombre">Nombre</label><input id="nombre" name="nombre" required>
                        <label for="documento">Documento</label><input id="documento" name="documento" required>` : ""}
          <label for="correo">Correo</label><input id="correo" name="correo" type="email" required>
          <label for="contrasena">Contraseña</label><input id="contrasena" name="contrasena" type="password" required>
          <button class="principal">${registro ? "Crear cuenta" : "Entrar"}</button>
        </form>
        <button class="link" data-accion="ir" data-vista="${registro ? "login" : "registro"}">
          ${registro ? "Ya tengo cuenta" : "Crear cuenta"}</button>
        <button class="link" data-accion="ir" data-vista="aliado">Soy aliado comercial</button>
        <p class="nota">Cuentas de prueba: andres@correo.com / 1234 (usuario) y admin@correo.com / admin (administrador).</p>
      </section>`;
  }

  static pantallaUsuario(estado, sistema) {
    const usuario = estado.persona;
    const tabs = `<div class="tabs">
      <button data-accion="tab" data-tab="cuenta" class="${estado.tab === "cuenta" ? "activa" : ""}">Mi cuenta</button>
      <button data-accion="tab" data-tab="catalogo" class="${estado.tab === "catalogo" ? "activa" : ""}">Catálogo</button>
    </div>`;

    if (estado.tab === "catalogo") {
      const tarjetas = sistema.catalogo.map((recompensa, indice) => `
        <article class="tarjeta">
          ${recompensa.imagenUrl
            ? `<img class="tarjeta-imagen" src="${this.escapar(recompensa.imagenUrl)}" alt="${this.escapar(recompensa.nombre)}" loading="lazy" decoding="async">`
            : `<div class="tarjeta-imagen sin-imagen" aria-hidden="true">Imagen no disponible</div>`}
          <div class="tarjeta-contenido">
            <h3>${this.escapar(recompensa.nombre)}</h3>
            <div class="muted">${recompensa.tipo} · ${this.formato(recompensa.costoPuntos)} puntos</div>
            <div class="muted">${recompensa.estaDisponible() ? `Quedan ${recompensa.stock}` : "Agotado"}</div>
            <button class="principal" data-accion="redimir" data-i="${indice}" ${recompensa.estaDisponible() ? "" : "disabled"}>Redimir</button>
          </div>
        </article>`).join("");

      return tabs + `<section class="panel"><h2>Catálogo de recompensas</h2>
        <p class="muted">Tu saldo: ${this.formato(usuario.consultarSaldo())} puntos</p>
        <div class="catalogo">${tarjetas}</div></section>`;
    }

    const movimientos = usuario.getCuenta().getTransacciones().slice().reverse().map(transaccion => `
      <tr><td>${transaccion.fecha.toLocaleDateString("es-CO")}</td><td>${this.escapar(transaccion.tipo)}</td>
      <td class="${transaccion.delta > 0 ? "suma" : "resta"}">${transaccion.delta > 0 ? "+" : ""}${this.formato(transaccion.delta)}</td></tr>`).join("");

    return tabs + `
      <section class="panel saldo">
        <div class="moneda">${this.formato(usuario.consultarSaldo())}</div>
        <div><h2>Hola, ${this.escapar(usuario.nombre)}</h2><div class="muted">Puntos disponibles</div></div>
      </section>
      <section class="panel"><h2>Movimientos</h2>
        ${movimientos ? `<table><tr><th>Fecha</th><th>Detalle</th><th>Puntos</th></tr>${movimientos}</table>`
          : `<p class="muted">Aún no tienes movimientos. Tus compras con aliados aparecerán aquí.</p>`}
      </section>`;
  }

  static pantallaAdmin(sistema) {
    const recompensas = sistema.catalogo.map(recompensa =>
      `<tr><td>${this.escapar(recompensa.nombre)}</td><td>${recompensa.tipo}</td><td>${this.formato(recompensa.costoPuntos)}</td><td>${recompensa.stock}</td></tr>`).join("");
    const aliados = sistema.aliados.map(aliado =>
      `<tr><td>${this.escapar(aliado.nombre)}</td><td>${this.escapar(aliado.categoria)}</td></tr>`).join("");

    return `
      <section class="panel"><h2>Gestionar catálogo</h2>
        <form data-form="recompensa">
          <label for="tipo">Tipo</label>
          <select id="tipo" name="tipo"><option>Producto</option><option>Experiencia</option></select>
          <label for="rn">Nombre</label><input id="rn" name="nombre" required>
          <label for="rc">Costo en puntos</label><input id="rc" name="costo" type="number" min="1" required>
          <label for="rs">Unidades disponibles</label><input id="rs" name="stock" type="number" min="0" required>
          <button class="principal">Agregar recompensa</button>
        </form>
        <table><tr><th>Nombre</th><th>Tipo</th><th>Puntos</th><th>Stock</th></tr>${recompensas}</table>
      </section>
      <section class="panel"><h2>Gestionar aliados</h2>
        <form data-form="aliado">
          <label for="an">Nombre del aliado</label><input id="an" name="nombre" required>
          <label for="ac">Categoría</label><input id="ac" name="categoria" required>
          <button class="principal">Agregar aliado</button>
        </form>
        <table><tr><th>Aliado</th><th>Categoría</th></tr>${aliados}</table>
      </section>`;
  }

  static pantallaAliado(sistema) {
    const opciones = sistema.aliados.map((aliado, indice) =>
      `<option value="${indice}">${this.escapar(aliado.nombre)}</option>`).join("");

    return `
      <section class="panel" style="max-width:420px;margin:auto">
        <h2>Registrar compra</h2>
        <form data-form="compra">
          <label for="al">Aliado</label><select id="al" name="aliado">${opciones}</select>
          <label for="cc">Correo del cliente</label><input id="cc" name="correo" type="email" required>
          <label for="cv">Valor de la compra (COP)</label><input id="cv" name="valor" type="number" min="1" required>
          <button class="principal">Registrar compra</button>
        </form>
        <p class="nota">Regla del prototipo: 1 punto por cada $${this.formato(Acumulacion.PESOS_POR_PUNTO)}.</p>
        <button class="link" data-accion="ir" data-vista="login">Volver</button>
      </section>`;
  }
}
