/**
 * Clase que implementa el buscador web del proyecto en la página actual.
 */
class Buscador {
    /**
     * Constructor de la clase Buscador.
     * Configura los manejadores de eventos para la lupa y la pulsación de la tecla Enter.
     */
    constructor() {
        const imgLupa = document.querySelector("search label[for='busqueda'] img") || document.querySelector("search img");
        if (imgLupa) {
            imgLupa.addEventListener("click", this.buscar.bind(this));
        }

        const inputBusqueda = document.querySelector("search input[type='search']") || document.querySelector("#busqueda");
        if (inputBusqueda) {
            inputBusqueda.addEventListener("keypress", (event) => {
                if (event.key === "Enter" || event.keyCode === 13) {
                    event.preventDefault();
                    this.buscar();
                }
            });
        }
    }

    /**
     * Limpia los resultados de una búsqueda previa sustituyendo los elementos <mark>
     * por nodos de texto y normalizando el body del documento.
     */
    limpiar_busqueda() {
        const marcas = document.querySelectorAll("mark");
        marcas.forEach((mark) => {
            const texto = document.createTextNode(mark.textContent);
            mark.replaceWith(texto);
        });
        document.body.normalize();
    }

    /**
     * Realiza la búsqueda del término introducido en el input sobre los nodos de texto del documento
     * y resalta las coincidencias utilizando el elemento <mark>.
     */
    buscar() {
        this.limpiar_busqueda();

        const input = document.querySelector("search input[type='search']") || document.querySelector("#busqueda");
        if (!input) return;

        const textoABuscar = input.value.trim();
        if (textoABuscar === "") return;

        const resultados = [];
        const regexp = new RegExp(textoABuscar, "gi");

        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        let nodo = walker.nextNode();

        while (nodo) {
            const padre = nodo.parentElement;
            const tagPadre = padre ? padre.tagName.toUpperCase() : "";

            // Evitar buscar dentro de scripts, estilos o el propio buscador
            if (tagPadre !== "SCRIPT" && tagPadre !== "STYLE" && tagPadre !== "SEARCH" && !padre.closest("search")) {
                regexp.lastIndex = 0;
                if (regexp.test(nodo.textContent)) {
                    resultados.push(nodo);
                }
            }
            nodo = walker.nextNode();
        }

        resultados.forEach((node) => {
            const partes = node.textContent.split(new RegExp(`(${textoABuscar})`, "gi"));
            node.replaceWith(...partes.map((parte, indice) => {
                if (indice % 2 === 0) return document.createTextNode(parte);
                const marca = document.createElement("mark");
                marca.textContent = parte;
                return marca;
            }));
        });
    }
}

// Instanciación del buscador web
const buscador = new Buscador();

