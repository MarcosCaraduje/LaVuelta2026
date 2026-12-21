class Ciclista {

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

    getNombreCompleto() {
        return `${this.nombre} – ${this.apellidos}`;
    }

    getDorsal() {
        return this.dorsal;
    }

    getInformacionAdicional() {
        return `${this.fecha_nacimiento}, ${this.nacionalidad}`;
    }
}

class Equipo {

    constructor(nombre, codigoUCI, pais) {
        this.nombre = nombre;
        this.codigoUCI = codigoUCI;
        this.pais = pais;
        this.director = "";
        this.categoria = "";
        this.paginaWeb = "";
        this.alineacion = [];
    }

    rellenarAtributos() {
        this.director = "Phil West";
        this.categoria = "UCI WorldTeam";
        this.paginaWeb = "https://www.lavuelta.es/es/equipo/TPP/team-picnic-postnl";
    }

    datosBasicos() {
        return `${this.nombre} (${this.codigoUCI})`;
    }

    getPais() {
        return this.pais;
    }

    getInformacionSecundaria() {
        return `<ul>
            <li>Director: ${this.director}</li>
            <li>Categoría: ${this.categoria}</li>
        </ul>`;
    }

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

    alinearCiclistas(corredores) {
        this.alineacion = [];
        const lista = Array.isArray(corredores) ? corredores : (corredores.corredores || []);
        lista.forEach((c) => {
            const ciclista = new Ciclista(c);
            this.alineacion.push(ciclista);
        });
    }

    mostrarAlineacion() {
        const seccionAlineacion = Array.from(document.querySelectorAll("main section")).find(
            (sec) => sec.querySelector("h3") && sec.querySelector("h3").textContent.includes("Alineación")
        ) || document.querySelectorAll("main section")[1];

        if (!seccionAlineacion) return;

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
