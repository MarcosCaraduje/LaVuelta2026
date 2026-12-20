/**
 * Clase que representa un ciclista de la alineación de un equipo.
 */
class Ciclista {
    /**
     * Constructor de la clase Ciclista.
     * Permite recibir un objeto con todos los datos o parámetros individuales.
     * @param {Object|number} datos - Objeto con datos o número de dorsal.
     * @param {string} [nacionalidad] - Nacionalidad del ciclista.
     * @param {string} [nacionalidad_codigo] - Código de la nacionalidad.
     * @param {string} [nombre] - Nombre de pila del ciclista.
     * @param {string} [apellidos] - Apellidos del ciclista.
     * @param {string} [fecha_nacimiento] - Fecha de nacimiento.
     */
    constructor(datos, nacionalidad, nacionalidad_codigo, nombre, apellidos, fecha_nacimiento) {
        if (typeof datos === "object" && datos !== null) {
            this.dorsal = datos.dorsal;
            this.nacionalidad = datos.nacionalidad;
            this.nacionalidad_codigo = datos.nacionalidad_codigo;
            this.nombre = datos.nombre;
            this.apellidos = datos.apellidos;
            this.fecha_nacimiento = datos.fecha_nacimiento;
        } else {
            this.dorsal = datos;
            this.nacionalidad = nacionalidad;
            this.nacionalidad_codigo = nacionalidad_codigo;
            this.nombre = nombre;
            this.apellidos = apellidos;
            this.fecha_nacimiento = fecha_nacimiento;
        }
    }

    /**
     * Devuelve el nombre completo del ciclista (formato: Nombre – Apellidos).
     * @returns {string} Nombre completo del ciclista.
     */
    getNombreCompleto() {
        return `${this.nombre} – ${this.apellidos}`;
    }

    /**
     * Devuelve el dorsal del ciclista.
     * @returns {number} Dorsal del ciclista.
     */
    getDorsal() {
        return this.dorsal;
    }

    /**
     * Devuelve la fecha de nacimiento y la nacionalidad del ciclista (formato: fecha, nacionalidad).
     * @returns {string} Fecha de nacimiento y nacionalidad.
     */
    getInformacionAdicional() {
        return `${this.fecha_nacimiento}, ${this.nacionalidad}`;
    }
}

/**
 * Clase que representa un equipo ciclista de La Vuelta 2026.
 */
class Equipo {
    /**
     * Constructor de la clase Equipo.
     * @param {string} nombre - Nombre oficial del equipo ciclista.
     * @param {string} codigoUCI - Código UCI de tres letras del equipo.
     * @param {string} pais - País al que representa el equipo.
     */
    constructor(nombre, codigoUCI, pais) {
        this.nombre = nombre;
        this.codigoUCI = codigoUCI;
        this.pais = pais;
        this.director = "";
        this.categoria = "";
        this.paginaWeb = "";
        this.alineacion = [];
    }

    /**
     * Rellena el resto de atributos existentes: director, categoría y dirección web oficial.
     */
    rellenarAtributos() {
        this.director = "Phil West";
        this.categoria = "UCI WorldTeam";
        this.paginaWeb = "https://www.lavuelta.es/es/equipo/TPP/team-picnic-postnl";
    }

    /**
     * Devuelve, en forma de texto, el nombre del equipo y su código UCI.
     * @returns {string} Nombre y código UCI.
     */
    datosBasicos() {
        return `${this.nombre} (${this.codigoUCI})`;
    }

    /**
     * Devuelve, en forma de texto, el nombre del país al que representa el equipo.
     * @returns {string} País del equipo.
     */
    getPais() {
        return this.pais;
    }

    /**
     * Devuelve la información secundaria del equipo (nombre del director y categoría)
     * con la estructura de una lista no ordenada de HTML5 dentro de una cadena.
     * @returns {string} Cadena con la estructura <ul> de HTML5.
     */
    getInformacionSecundaria() {
        return `<ul>
            <li>Director: ${this.director}</li>
            <li>Categoría: ${this.categoria}</li>
        </ul>`;
    }

    /**
     * Escribe en el documento, en la primera sección, la dirección de la ficha
     * del equipo en la página web oficial de La Vuelta mediante un enlace.
     */
    getPaginaWeb() {
        const primeraSeccion = document.querySelector("main section") || document.querySelector("section");
        if (primeraSeccion) {
            const p = document.createElement("p");
            const a = document.createElement("a");
            a.href = this.paginaWeb;
            a.title = `Ficha oficial de ${this.nombre} en La Vuelta`;
            a.textContent = this.paginaWeb;
            p.appendChild(document.createTextNode("Página web oficial: "));
            p.appendChild(a);
            primeraSeccion.appendChild(p);
        }
    }

    /**
     * Lee la información de los equipos desde el fichero JSON mediante fetch() y
     * filtra por el código UCI para alinear los ciclistas del equipo.
     */
    async leerEquipo() {
        try {
            let respuesta = await fetch("js/lavuelta.json");
            if (!respuesta.ok) {
                respuesta = await fetch("js/recursos/lavuelta.json");
            }
            const datos = await respuesta.json();
            const equipos = datos.equipos || datos;
            const miEquipo = equipos.find(
                (eq) => (eq.codigo_uci || eq.codigoUCI) === this.codigoUCI
            );
            if (miEquipo) {
                this.alinearCiclistas(miEquipo.corredores || miEquipo.ciclistas || miEquipo);
            }
        } catch (error) {
            console.error("Error al leer lavuelta.json:", error);
        }
    }

    /**
     * Trata la información leída y almacena en una colección de objetos Ciclista
     * dentro del atributo alineacion.
     * @param {Array|Object} corredores - Lista de corredores leída del JSON.
     */
    alinearCiclistas(corredores) {
        this.alineacion = [];
        const lista = Array.isArray(corredores) ? corredores : (corredores.corredores || []);
        lista.forEach((c) => {
            const ciclista = new Ciclista(c);
            this.alineacion.push(ciclista);
        });
    }

    /**
     * Añade la estructura HTML de cada ciclista de la alineación, ordenados
     * ascendentemente según su dorsal, en la sección de alineación de corredores.
     */
    mostrarAlineacion() {
        const seccionAlineacion = Array.from(document.querySelectorAll("main section")).find(
            (sec) => sec.querySelector("h3") && sec.querySelector("h3").textContent.includes("Alineación")
        ) || document.querySelectorAll("main section")[1];

        if (!seccionAlineacion) return;

        // Ordenar ascendentemente según su dorsal
        this.alineacion.sort((a, b) => a.getDorsal() - b.getDorsal());

        this.alineacion.forEach((ciclista) => {
            const article = document.createElement("article");

            const h4 = document.createElement("h4");
            h4.textContent = ciclista.getNombreCompleto();
            article.appendChild(h4);

            const img = document.createElement("img");
            img.src = "multimedia/ciclista_icono.png";
            img.width = 128;
            img.height = 128;
            img.alt = `Icono de ${ciclista.getNombreCompleto()}`;
            article.appendChild(img);

            const pDorsal = document.createElement("p");
            pDorsal.textContent = ciclista.getDorsal();
            article.appendChild(pDorsal);

            const pInfo = document.createElement("p");
            pInfo.textContent = ciclista.getInformacionAdicional();
            article.appendChild(pInfo);

            seccionAlineacion.appendChild(article);
        });
    }
}

// Instanciación e inserción en el documento HTML
const equipo = new Equipo("Team Picnic-PostNL", "TPP", "Países Bajos");
equipo.rellenarAtributos();

const seccionEquipo = document.createElement("section");

const encabezadoH3 = document.createElement("h3");
encabezadoH3.textContent = `${equipo.datosBasicos()} - ${equipo.getPais()}`;
seccionEquipo.appendChild(encabezadoH3);

seccionEquipo.insertAdjacentHTML("beforeend", equipo.getInformacionSecundaria());

const encabezadoH2 = document.querySelector("main h2") || document.querySelector("h2");
if (encabezadoH2) {
    encabezadoH2.insertAdjacentElement("afterend", seccionEquipo);
}

equipo.getPaginaWeb();
equipo.leerEquipo().then(() => {
    equipo.mostrarAlineacion();
});
