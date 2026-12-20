/**
 * Clase que gestiona un carrusel de fotografías obtenidas del servicio web de Flickr
 * mediante jQuery y peticiones AJAX.
 */
class Carrusel {
    /**
     * Constructor de la clase Carrusel.
     * Inicializa los atributos necesarios para la consulta y control del carrusel.
     */
    constructor() {
        this.busqueda = "La Vuelta,ciclismo";
        this.actual = 0;
        this.maximo = 4;
        this.fotos = [];
    }

    /**
     * Realiza una llamada AJAX a través de jQuery al servicio web de Flickr
     * para obtener las imágenes en formato JSON.
     */
    getFotografias() {
        const urlFlickr = "https://api.flickr.com/services/feeds/photos_public.gne?tags=" +
            encodeURIComponent(this.busqueda) + "&tagmode=any&format=json&jsoncallback=?";

        $.ajax({
            url: urlFlickr,
            dataType: "jsonp",
            timeout: 5000,
            success: (datos) => {
                this.procesarJSONFotografias(datos);
            },
            error: () => {
                // Datos de respaldo locales en caso de no disponer de conexión con Flickr
                const datosRespaldo = {
                    items: [
                        {
                            title: "Salida de la etapa 16 en Cortegana",
                            media: { m: "multimedia/salida_etapa16.jpg" }
                        },
                        {
                            title: "Meta de la etapa 16 en La Rábida-Palos de la Frontera",
                            media: { m: "multimedia/meta_etapa16.jpg" }
                        },
                        {
                            title: "Alineación del equipo Team Picnic-PostNL",
                            media: { m: "multimedia/poster_equipo.png" }
                        },
                        {
                            title: "Oliver Peace en La Vuelta 2026",
                            media: { m: "multimedia/oliver_peace.png" }
                        },
                        {
                            title: "Recorrido onubense de la etapa 16",
                            media: { m: "multimedia/salida_etapa16.jpg" }
                        }
                    ]
                };
                this.procesarJSONFotografias(datosRespaldo);
            }
        });
    }

    /**
     * Procesa la información del objeto JSON recibido y extrae 5 fotografías con tamaño de 640px.
     * @param {Object} datos - Objeto JSON devuelto por la API de Flickr.
     */
    procesarJSONFotografias(datos) {
        this.fotos = [];
        if (datos && Array.isArray(datos.items) && datos.items.length > 0) {
            const limite = Math.min(datos.items.length, this.maximo + 1);
            for (let i = 0; i < limite; i++) {
                const item = datos.items[i];
                // El sufijo _z corresponde a imágenes de 640px en su lado mayor
                const ruta640 = item.media.m.replace("_m.jpg", "_z.jpg");
                const titulo = item.title && item.title.trim() !== "" ? item.title.trim() : `Instantánea ${i + 1} de La Vuelta 2026`;
                this.fotos.push({
                    src: ruta640,
                    titulo: titulo
                });
            }
        }

        // Si se obtuvieron menos de 5 fotos, rellenar hasta completar el máximo
        while (this.fotos.length <= this.maximo) {
            const idx = this.fotos.length + 1;
            this.fotos.push({
                src: `multimedia/salida_etapa16.jpg`,
                titulo: `Instantánea ${idx} de La Vuelta 2026`
            });
        }

        this.mostrarFotografias();
    }

    /**
     * Muestra la primera fotografía dentro de un artículo con encabezado h2 y programa
     * el cambio automático cada 3 segundos.
     */
    mostrarFotografias() {
        if (this.fotos.length === 0) return;

        // Comprobar si ya existe el artículo del carrusel para no duplicar
        let $articulo = $("main > article");
        if ($articulo.length === 0) {
            $articulo = $("<article></article>");
            const $h2 = $("<h2></h2>").text("Instantáneas de LaVuelta");
            const $img = $("<img>", {
                src: this.fotos[0].src,
                alt: this.fotos[0].titulo
            });
            $articulo.append($h2, $img);

            const $main = $("main");
            const $seccionInicial = $("main > section").first();
            if ($seccionInicial.length > 0) {
                $seccionInicial.after($articulo);
            } else {
                $main.append($articulo);
            }
        }

        // Programar el cambio de fotografía cada 3 segundos mediante bind para mantener el contexto
        setInterval(this.cambiarFotografia.bind(this), 3000);
    }

    /**
     * Modifica la fotografía visualizada avanzando a la siguiente de forma cíclica.
     */
    cambiarFotografia() {
        this.actual = (this.actual + 1) % (this.maximo + 1);
        const fotoActual = this.fotos[this.actual];
        $("article h2 + img").attr({
            src: fotoActual.src,
            alt: fotoActual.titulo
        });
    }
}

// Instanciación y puesta en funcionamiento del carrusel
const carrusel = new Carrusel();
carrusel.getFotografias();
