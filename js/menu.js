/**
 * Clase que gestiona la apertura y cierre del menú de navegación para dispositivos móviles.
 */
class Menu {
    /**
     * Constructor de la clase Menu.
     * Obtiene las referencias al botón y al menú de navegación, y asigna el manejador del evento click.
     */
    constructor() {
        this.boton = document.querySelector("header > button");
        this.menu = document.querySelector("header nav") || document.querySelector("nav");
        if (this.boton) {
            this.boton.addEventListener("click", this.desplegar.bind(this));
        }
    }

    /**
     * Conmuta la clase 'abierto' en el primer elemento nav del documento,
     * cambia el texto del botón entre '☰' y 'x' y actualiza el atributo aria-expanded.
     */
    desplegar() {
        const nav = document.querySelector("header nav") || document.querySelector("nav");
        if (!nav) return;

        const abierto = nav.classList.toggle("abierto");
        if (this.boton) {
            this.boton.textContent = abierto ? "x" : "☰";
            this.boton.setAttribute("aria-expanded", abierto ? "true" : "false");
        }
    }
}

// Instanciación del menú de navegación
const menu = new Menu();

