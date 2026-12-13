import { Administrador } from "./domain/Administrador.js";
import { Aliado } from "./domain/Aliado.js";
import { Experiencia, Producto } from "./domain/Recompensa.js";
import { Sistema } from "./domain/Sistema.js";
import { Acumulacion } from "./domain/Transaccion.js";
import { Usuario } from "./domain/Usuario.js";
import { Vistas } from "./ui/Vistas.js";

class Aplicacion {
  #sistema;
  #estado;
  #app;
  #sesion;
  #acciones;

  constructor() {
    this.#sistema = new Sistema();
    this.#sistema.cargarDatosDemo();
    this.#estado = { vista: "login", persona: null, tab: "cuenta", aviso: null };
    this.#app = document.getElementById("app");
    this.#sesion = document.getElementById("sesion");
    this.#acciones = {
      login: datos => this.#iniciarSesion(datos),
      registro: datos => this.#registrarUsuario(datos),
      recompensa: datos => this.#agregarRecompensa(datos),
      aliado: datos => this.#agregarAliado(datos),
      compra: datos => this.#registrarCompra(datos)
    };

    this.#app.addEventListener("submit", evento => this.#manejarFormulario(evento));
    this.#app.addEventListener("click", evento => this.#manejarAccion(evento));
    this.#sesion.addEventListener("click", evento => this.#cerrarSesion(evento));
    this.renderizar();
  }

  renderizar() {
    const vista = Vistas.render(this.#estado, this.#sistema);
    this.#sesion.innerHTML = vista.sesion;
    this.#app.innerHTML = vista.contenido;
  }

  #avisar(tipo, texto) {
    this.#estado.aviso = { tipo, texto };
  }

  #manejarFormulario(evento) {
    evento.preventDefault();
    this.#estado.aviso = null;

    const formulario = evento.target;
    const accion = this.#acciones[formulario.dataset.form];
    if (!accion) throw new Error(`Formulario no reconocido: ${formulario.dataset.form}`);

    accion(Object.fromEntries(new FormData(formulario)));
    this.renderizar();
  }

  #iniciarSesion(datos) {
    const persona = this.#sistema.autenticar(datos.correo, datos.contrasena);
    if (!persona) {
      this.#avisar("error", "Correo o contraseña incorrectos. Revisa los datos e intenta de nuevo.");
      return;
    }

    this.#estado.persona = persona;
    this.#estado.tab = "cuenta";
    this.#estado.aviso = null;
    this.#estado.vista = persona instanceof Administrador ? "admin" : "usuario";
  }

  #registrarUsuario(datos) {
    if (this.#sistema.buscarUsuario(datos.correo)) {
      this.#avisar("error", "Ese correo ya tiene una cuenta.");
      return;
    }

    new Usuario(Date.now(), datos.nombre, datos.correo, datos.contrasena, datos.documento)
      .registrarse(this.#sistema);
    this.#estado.vista = "login";
    this.#avisar("ok", "Cuenta creada. Ya puedes iniciar sesión.");
  }

  #agregarRecompensa(datos) {
    const costo = Number(datos.costo);
    const stock = Number(datos.stock);
    if (!(costo > 0) || !(stock >= 0)) {
      this.#avisar("error", "Revisa el costo y las unidades.");
      return;
    }

    const ClaseRecompensa = datos.tipo === "Producto" ? Producto : Experiencia;
    this.#estado.persona.gestionarCatalogo(
      this.#sistema,
      new ClaseRecompensa(datos.nombre, costo, stock)
    );
    this.#avisar("ok", "Recompensa agregada al catálogo.");
  }

  #agregarAliado(datos) {
    this.#estado.persona.gestionarAliados(
      this.#sistema,
      new Aliado(datos.nombre, datos.categoria)
    );
    this.#avisar("ok", "Aliado agregado.");
  }

  #registrarCompra(datos) {
    const usuario = this.#sistema.buscarUsuario(datos.correo);
    if (!usuario) {
      this.#avisar("error", "No hay un usuario con ese correo.");
      return;
    }

    const valor = Number(datos.valor);
    const puntos = Acumulacion.puntosPorValor(valor);
    const aliado = this.#sistema.aliados[Number(datos.aliado)];
    if (!aliado || !aliado.registrarCompra(usuario, valor)) {
      this.#avisar(
        "error",
        `La compra debe ser de al menos $${Vistas.formato(Acumulacion.PESOS_POR_PUNTO)} para sumar puntos.`
      );
      return;
    }

    this.#avisar("ok", `Compra registrada: ${Vistas.formato(puntos)} puntos para ${usuario.nombre}.`);
  }

  #manejarAccion(evento) {
    const boton = evento.target.closest("[data-accion]");
    if (!boton) return;

    this.#estado.aviso = null;
    if (boton.dataset.accion === "ir") this.#estado.vista = boton.dataset.vista;
    if (boton.dataset.accion === "tab") this.#estado.tab = boton.dataset.tab;
    if (boton.dataset.accion === "redimir") this.#redimir(boton);
    this.renderizar();
  }

  #redimir(boton) {
    const recompensa = this.#sistema.catalogo[Number(boton.dataset.i)];
    if (!recompensa) return;

    if (this.#estado.persona.redimirPuntos(recompensa)) {
      this.#avisar("ok", `Redimiste "${recompensa.nombre}". ¡Disfrútalo!`);
      return;
    }

    this.#avisar(
      "error",
      recompensa.estaDisponible()
        ? `Te faltan ${Vistas.formato(recompensa.costoPuntos - this.#estado.persona.consultarSaldo())} puntos para esta recompensa.`
        : "Esta recompensa se agotó."
    );
  }

  #cerrarSesion(evento) {
    if (evento.target.dataset.accion !== "salir") return;

    this.#estado.persona.cerrarSesion();
    Object.assign(this.#estado, { persona: null, vista: "login", aviso: null });
    this.renderizar();
  }
}

new Aplicacion();
