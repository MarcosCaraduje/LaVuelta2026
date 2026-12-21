class Menu {

    constructor() {
        this.boton = document.querySelector("header > button");
        this.menu = document.querySelector("header nav") || document.querySelector("nav");
        if (this.boton) {
            this.boton.addEventListener("click", this.desplegar.bind(this));
        }
    }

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

const menu = new Menu();
