import { Usuario } from "./Usuario.js";
import { Administrador } from "./Administrador.js";
import { Aliado } from "./Aliado.js";
import { Producto, Experiencia } from "./Recompensa.js";

export class Sistema {
  constructor() {
    this.usuarios = [];
    this.administradores = [];
    this.aliados = [];
    this.catalogo = [];
  }

  agregarUsuario(usuario) {
    this.usuarios.push(usuario);
  }

  buscarUsuario(correo) {
    return this.usuarios.find(usuario => usuario.correo === correo);
  }

  autenticar(correo, contrasena) {
    const personas = [...this.usuarios, ...this.administradores];
    return personas.find(persona => persona.iniciarSesion(correo, contrasena)) || null;
  }

  cargarDatosDemo() {
    const usuarioDemo = new Usuario(1, "Andres", "andres@correo.com", "1234", "1000000001");
    usuarioDemo.registrarse(this);
    this.administradores.push(
      new Administrador(100, "Admin", "admin@correo.com", "admin", "catalogo")
    );
    this.aliados.push(
      new Aliado("Supermercado Central", "Alimentos"),
      new Aliado("Estación de Servicio Norte", "Combustible"),
      new Aliado("Cine Plaza", "Entretenimiento")
    );
    this.catalogo.push(
      new Producto(
        "Termo de acero",
        900,
        5,
        "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80"
      ),
      new Producto(
        "Audífonos Bluetooth",
        2500,
        2,
        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80"
      ),
      new Experiencia(
        "Entrada doble a cine",
        800,
        10,
        "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=80"
      ),
      new Experiencia(
        "Día de spa",
        3000,
        0,
        "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80"
      ),
      new Producto(
        "Reloj inteligente",
        3200,
        4,
        "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80"
      ),
      new Producto(
        "Zapatillas urbanas",
        2800,
        3,
        "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80"
      ),
      new Producto(
        "Cámara instantánea",
        4200,
        2,
        "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80"
      ),
      new Producto(
        "Mochila de viaje",
        2100,
        6,
        "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80"
      ),
      new Producto(
        "Parlante Bluetooth",
        1900,
        5,
        "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80"
      ),
      new Producto(
        "Cámara digital",
        5000,
        2,
        "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80"
      )
    );
    this.aliados[0].registrarCompra(usuarioDemo, 1500000);
  }
}
