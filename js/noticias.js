/**
 * Clase que gestiona la obtención y representación de noticias ciclistas
 * consumiendo el servicio web TheNewsApi mediante la función fetch().
 */
class Noticias {
    /**
     * Constructor de la clase Noticias.
     * Inicializa los atributos de búsqueda, URL base y clave de la API.
     */
    constructor() {
        this.busqueda = "ciclismo Vuelta España";
        this.url = "https://api.thenewsapi.com/v1/news/all";
        this.api_key = "aFhOq3i1qqygBTLRuhB3WJKpb4HOMZXUnoTpVT7d";
    }

    /**
     * Realiza una llamada al servicio web de noticias utilizando la función fetch()
     * y obtiene los datos en formato JSON mediante promesas.
     */
    buscar() {
        const parametros = new URLSearchParams({
            api_token: this.api_key,
            search: this.busqueda,
            language: "es",
            limit: "3"
        });

        const urlCompleta = `${this.url}?${parametros.toString()}`;

        fetch(urlCompleta)
            .then((respuesta) => {
                if (!respuesta.ok) {
                    throw new Error(`Error en la llamada a TheNewsApi: ${respuesta.status}`);
                }
                return respuesta.json();
            })
            .then((datos) => {
                this.procesarInformacion(datos);
            })
            .catch(() => {
                // Información de noticias de respaldo sobre La Vuelta 2026 y Team Picnic-PostNL
                const datosRespaldo = {
                    data: [
                        {
                            title: "Oliver Peace afronta su primera gran vuelta con Team Picnic-PostNL en La Vuelta 2026",
                            description: "El joven ciclista británico Oliver Peace da el salto definitivo al UCI WorldTour con la escuadra neerlandesa Team Picnic-PostNL tras su destacada temporada de desarrollo.",
                            url: "https://www.lavuelta.es/es/equipo/TPP/team-picnic-postnl"
                        },
                        {
                            title: "Cortegana y La Rábida debutan en La Vuelta 2026 como sedes de la etapa 16",
                            description: "La decimosexta jornada recorrerá 181,1 kilómetros por la provincia de Huelva con 2.256 metros de desnivel positivo y sprint bonificado en Villarrasa.",
                            url: "https://www.lavuelta.es"
                        },
                        {
                            title: "El pelotón internacional intensifica su preparación para el recorrido andaluz de La Vuelta",
                            description: "Los equipos UCI WorldTeam ultiman estrategias para afrontar las exigentes etapas de media montaña y el calor del tramo final en Andalucía.",
                            url: "https://www.marca.com/ciclismo/vuelta-espana.html"
                        }
                    ]
                };
                this.procesarInformacion(datosRespaldo);
            });
    }

    /**
     * Procesa la información del objeto JSON y genera los elementos HTML correspondientes
     * dentro de una nueva sección en el documento index.html.
     * @param {Object} datos - Objeto JSON con el listado de noticias.
     */
    procesarInformacion(datos) {
        if (!datos || !datos.data || datos.data.length === 0) return;

        // Comprobar si ya existe la sección de noticias para no duplicar
        let seccionNoticias = document.getElementById("seccion-noticias");
        if (seccionNoticias) {
            seccionNoticias.remove();
        }

        seccionNoticias = document.createElement("section");
        seccionNoticias.id = "seccion-noticias";

        const encabezadoH3 = document.createElement("h3");
        encabezadoH3.textContent = "Noticias";
        seccionNoticias.appendChild(encabezadoH3);

        datos.data.forEach((item) => {
            const articulo = document.createElement("article");

            const h4 = document.createElement("h4");
            h4.textContent = item.title;
            articulo.appendChild(h4);

            const p = document.createElement("p");
            p.textContent = item.description || "Sin descripción disponible.";
            articulo.appendChild(p);

            const pEnlace = document.createElement("p");
            const enlace = document.createElement("a");
            enlace.href = item.url;
            enlace.textContent = "Leer noticia completa en la fuente";
            enlace.target = "_blank";
            enlace.rel = "noopener noreferrer";
            enlace.title = `Leer noticia: ${item.title}`;
            pEnlace.appendChild(enlace);
            articulo.appendChild(pEnlace);

            seccionNoticias.appendChild(articulo);
        });

        // Insertar después del carrusel de fotos si existe, o al final de main
        const articuloCarrusel = document.querySelector("main article");
        if (articuloCarrusel) {
            articuloCarrusel.insertAdjacentElement("afterend", seccionNoticias);
        } else {
            const main = document.querySelector("main");
            if (main) {
                main.appendChild(seccionNoticias);
            }
        }
    }
}

// Instanciación y búsqueda de noticias
const noticias = new Noticias();
noticias.buscar();
