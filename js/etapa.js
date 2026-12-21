class CargadorKML {

    constructor() {
        this.ruta_kml = "xml/etapa.kml";
        this.xml = null;
        this.puntos_kml = [];
        this.salida = null;
    }

    leerArchivoKML() {
        fetch(this.ruta_kml)
            .then((respuesta) => {
                if (!respuesta.ok) {
                    throw new Error(`Error al cargar el archivo KML: ${respuesta.status}`);
                }
                return respuesta.text();
            })
            .then((contenidoKML) => {
                this.xml = contenidoKML;
                this.procesarArchivoKML();
                this.insertarCapaKML();
            })
            .catch((error) => {
                console.error("Error al procesar el archivo KML:", error);
            });
    }

    procesarArchivoKML() {
        const parser = new DOMParser();
        const docKML = parser.parseFromString(this.xml, "text/xml");
        const $kml = $(docKML);

        this.puntos_kml = [];

        const coordenadasTexto = $kml.find("LineString > coordinates").text().trim();
        if (coordenadasTexto) {
            const lineas = coordenadasTexto.split(/\s+/);
            lineas.forEach((linea) => {
                const partes = linea.split(",");
                if (partes.length >= 2) {
                    const lon = parseFloat(partes[0]);
                    const lat = parseFloat(partes[1]);
                    if (!isNaN(lat) && !isNaN(lon)) {
                        this.puntos_kml.push([lat, lon]);
                    }
                }
            });
        }

        let salidaEncontrada = false;
        $kml.find("Placemark").each((_, placemark) => {
            const nombre = $(placemark).find("name").text().trim();
            if (nombre.toLowerCase() === "salida") {
                const coordSalida = $(placemark).find("Point > coordinates").text().trim();
                const partes = coordSalida.split(",");
                if (partes.length >= 2) {
                    const lon = parseFloat(partes[0]);
                    const lat = parseFloat(partes[1]);
                    if (!isNaN(lat) && !isNaN(lon)) {
                        this.salida = [lat, lon];
                        salidaEncontrada = true;
                    }
                }
            }
        });

        if (!salidaEncontrada && this.puntos_kml.length > 0) {
            this.salida = this.puntos_kml[0];
        }
    }

    insertarCapaKML() {
        if (!this.salida || this.puntos_kml.length === 0) return;

        let $contenedorMapa = $("#mapa");
        if ($contenedorMapa.length === 0) {
            const $h3 = $("<h3></h3>").text("Mapa dinámico");
            $contenedorMapa = $("<div></div>").attr("id", "mapa");
            $("main").append($h3, $contenedorMapa);
        }

        const mapa = L.map("mapa").setView(this.salida, 11);

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: "&copy; OpenStreetMap contributors",
            maxZoom: 18
        }).addTo(mapa);

        L.marker(this.salida)
            .addTo(mapa)
            .bindPopup("Salida: Cortegana")
            .openPopup();

        const polilinea = L.polyline(this.puntos_kml, {
            color: "#684B41",
            weight: 4,
            opacity: 0.9
        }).addTo(mapa);

        mapa.fitBounds(polilinea.getBounds());
    }
}

class Etapa {

    constructor() {
        this.xml = null;
        const inputArchivo = document.getElementById("archivoXML");
        if (inputArchivo) {
            inputArchivo.addEventListener("change", this.cargarArchivo.bind(this));
        }
    }

    cargarArchivo() {
        const inputArchivo = document.getElementById("archivoXML");
        if (!inputArchivo || !inputArchivo.files || inputArchivo.files.length === 0) return;

        const archivo = inputArchivo.files[0];
        const lector = new FileReader();

        lector.onload = (evento) => {
            this.xml = evento.target.result;
            this.procesarXML();
        };

        lector.readAsText(archivo);
    }

    procesarXML() {
        if (!this.xml) return;

        $("main > section").remove();

        this.actualizarTitulo();
        this.generarInformacionGeneral();
        this.generarClasificaciones();
        this.generarMultimedia();
        this.generarAltimetria();

        const cargadorKML = new CargadorKML();
        cargadorKML.leerArchivoKML();

        this.limpiarSelector();
    }

    actualizarTitulo() {
        const docXML = $.parseXML(this.xml);
        const $xml = $(docXML);

        const numEtapa = $xml.find("numero").text().trim();
        const salidaEtapa = $xml.find("ciudad_salida").text().trim();
        const metaEtapa = $xml.find("ciudad_meta").text().trim();
        const fechaEtapa = $xml.find("fecha").text().trim();

        $("main > h2").text(`Etapa ${numEtapa}: ${salidaEtapa} a ${metaEtapa} (${fechaEtapa})`);
    }

    generarInformacionGeneral() {
        const docXML = $.parseXML(this.xml);
        const $xml = $(docXML);

        const longitud = $xml.find("longitud").text().trim();
        const unidadesLong = $xml.find("longitud").attr("unidades") || "kilómetros";
        const desnivel = $xml.find("desnivel").text().trim();
        const unidadesDesnivel = $xml.find("desnivel").attr("unidades") || "metros";
        const nombreGanador = $xml.find("ganador > nombre_ganador").text().trim();
        const tiempoGanador = $xml.find("ganador > tiempo").text().trim();

        const latSalida = $xml.find("lugar_salida > coordenadas > latitud_coord").text().trim();
        const lonSalida = $xml.find("lugar_salida > coordenadas > longitud_coord").text().trim();
        const altSalida = $xml.find("lugar_salida > coordenadas > altitud").text().trim();

        const latMeta = $xml.find("lugar_meta > coordenadas > latitud_coord").text().trim();
        const lonMeta = $xml.find("lugar_meta > coordenadas > longitud_coord").text().trim();
        const altMeta = $xml.find("lugar_meta > coordenadas > altitud").text().trim();

        const $seccionDatos = $("<section></section>");
        const $h3 = $("<h3></h3>").text("Datos");
        $seccionDatos.append($h3);

        const $ul = $("<ul></ul>");
        $ul.append($("<li></li>").text(`Longitud: ${longitud} ${unidadesLong}`));
        $ul.append($("<li></li>").text(`Desnivel: ${desnivel} ${unidadesDesnivel}`));
        $ul.append($("<li></li>").text(`Tiempo del ganador (${nombreGanador}): ${tiempoGanador}`));
        $ul.append($("<li></li>").text(`Coordenadas de la salida: Latitud ${latSalida}°, Longitud ${lonSalida}°, Altitud ${altSalida} m`));
        $ul.append($("<li></li>").text(`Coordenadas de la meta: Latitud ${latMeta}°, Longitud ${lonMeta}°, Altitud ${altMeta} m`));
        $seccionDatos.append($ul);

        const $h4 = $("<h4></h4>").text("Referencias");
        $seccionDatos.append($h4);

        const $ulRef = $("<ul></ul>");
        $xml.find("referencias > referencia").each((_, ref) => {
            const url = $(ref).text().trim();
            const $li = $("<li></li>");
            const $enlace = $("<a></a>", {
                href: url,
                target: "_blank",
                rel: "noopener noreferrer",
                text: url,
                title: `Consultar referencia: ${url}`
            });
            $li.append($enlace);
            $ulRef.append($li);
        });
        $seccionDatos.append($ulRef);

        $("main > h2").after($seccionDatos);
    }

    generarClasificaciones() {
        const docXML = $.parseXML(this.xml);
        const $xml = $(docXML);

        const $seccionClasif = $("<section></section>");
        const $h3 = $("<h3></h3>").text("Clasificaciones");
        $seccionClasif.append($h3);

        $seccionClasif.append($("<h4></h4>").text("Clasificación de la etapa"));
        const $olEtapa = $("<ol></ol>");
        $xml.find("clasificacion_etapa > clasificado").each((_, item) => {
            const nombre = $(item).find("nombre_corredor").text().trim();
            const dif = $(item).find("diferencia").text().trim();
            $olEtapa.append($("<li></li>").text(`${nombre} (Diferencia: ${dif})`));
        });
        $seccionClasif.append($olEtapa);

        $seccionClasif.append($("<h4></h4>").text("Clasificación general"));
        const $olGeneral = $("<ol></ol>");
        $xml.find("clasificacion_general > clasificado").each((_, item) => {
            const nombre = $(item).find("nombre_corredor").text().trim();
            const dif = $(item).find("diferencia").text().trim();
            $olGeneral.append($("<li></li>").text(`${nombre} (Diferencia: ${dif})`));
        });
        $seccionClasif.append($olGeneral);

        $seccionClasif.append($("<h4></h4>").text("Clasificación general por equipos"));
        const $olEquipos = $("<ol></ol>");
        $xml.find("clasificacion_equipos > equipo").each((_, item) => {
            const nombre = $(item).find("nombre_equipo").text().trim();
            const dif = $(item).find("diferencia").text().trim();
            $olEquipos.append($("<li></li>").text(`${nombre} (Diferencia: ${dif})`));
        });
        $seccionClasif.append($olEquipos);

        $("main").append($seccionClasif);
    }

    generarMultimedia() {
        const docXML = $.parseXML(this.xml);
        const $xml = $(docXML);

        const $seccionMulti = $("<section></section>");
        const $h3 = $("<h3></h3>").text("Multimedia");
        $seccionMulti.append($h3);

        $xml.find("fotografias > fotografia").each((_, foto) => {
            const ruta = $(foto).text().trim();
            const $img = $("<img>", {
                src: ruta,
                alt: `Fotografía de la etapa: ${ruta}`
            });
            $seccionMulti.append($img);
        });

        $xml.find("videos > video").each((_, video) => {
            const ruta = $(video).text().trim();
            const $video = $("<video controls></video>").attr("src", ruta);
            $seccionMulti.append($video);
        });

        $xml.find("podcasts > podcast").each((_, audio) => {
            const ruta = $(audio).text().trim();
            const $audio = $("<audio controls></audio>").attr("src", ruta);
            $seccionMulti.append($audio);
        });

        $("main").append($seccionMulti);
    }

    generarAltimetria() {
        const $seccionAlti = $("<section></section>");
        const $h3 = $("<h3></h3>").text("Altimetría");
        const $img = $("<img>", {
            src: "xml/altimetria.svg",
            alt: "Gráfico del perfil altimétrico de la etapa 16"
        });

        $seccionAlti.append($h3, $img);
        $("main").append($seccionAlti);
    }

    limpiarSelector() {
        $("label[for='archivoXML']").remove();
        $("#archivoXML").remove();
    }
}

const etapa = new Etapa();
