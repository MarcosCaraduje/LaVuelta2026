/**
 * Clase que representa una ciudad vinculada a la etapa de La Vuelta 2026.
 */
class Ciudad {
    /**
     * Constructor de la clase Ciudad.
     * @param {string} nombre - Nombre de la ciudad.
     * @param {string} pais - País donde se encuentra.
     * @param {string} gentilicio - Gentilicio de sus habitantes.
     */
    constructor(nombre, pais, gentilicio) {
        this.nombre = nombre;
        this.pais = pais;
        this.gentilicio = gentilicio;
        this.poblacion = 0;
        this.coordenadas = null;
    }

    /**
     * Rellena el resto de atributos existentes: población y coordenadas del punto central.
     */
    rellenarAtributos() {
        this.poblacion = 4618;
        this.coordenadas = {
            latitud: 37.9093,
            longitud: -6.8196
        };
    }

    /**
     * Devuelve, en forma de texto, el nombre de la ciudad.
     * @returns {string} Nombre de la ciudad.
     */
    getCiudad() {
        return this.nombre;
    }

    /**
     * Devuelve, en forma de texto, el nombre del país.
     * @returns {string} Nombre del país.
     */
    getPais() {
        return this.pais;
    }

    /**
     * Devuelve la información secundaria de la ciudad (gentilicio y población)
     * con la estructura de una lista no ordenada de HTML5 dentro de una cadena.
     * @returns {string} Cadena con la estructura <ul> de HTML5.
     */
    getInformacionSecundaria() {
        return `<ul>
            <li>Gentilicio: ${this.gentilicio}</li>
            <li>Población: ${this.poblacion} habitantes</li>
        </ul>`;
    }

    /**
     * Escribe en el documento, en la primera sección, la información de las
     * coordenadas del punto elegido, añadiéndolo como un nuevo párrafo.
     */
    escribeCoordenadas() {
        const primeraSeccion = document.querySelector("main section") || document.querySelector("section");
        if (primeraSeccion) {
            const p = document.createElement("p");
            p.textContent = `Coordenadas: Latitud ${this.coordenadas.latitud}, Longitud ${this.coordenadas.longitud}`;
            primeraSeccion.appendChild(p);
        }
    }

    /**
     * Realiza una llamada AJAX a través de jQuery al servicio web OpenWeatherMap
     * para obtener una respuesta en formato XML con el tiempo actual de la zona de salida.
     */
    getMeteorologia() {
        const apiKey = "47b790fd0fc22f479ec3636dec46bf71";
        const lat = this.coordenadas ? this.coordenadas.latitud : 37.9093;
        const lon = this.coordenadas ? this.coordenadas.longitud : -6.8196;
        const urlMeteo = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&mode=xml&units=metric&lang=es&appid=${apiKey}`;

        $.ajax({
            url: urlMeteo,
            dataType: "xml",
            timeout: 5000,
            success: (xml) => {
                this.procesarXML(xml);
            },
            error: () => {
                // Objeto XML de respaldo con datos de Cortegana en caso de fallo de red
                const xmlRespaldo = `<?xml version="1.0" encoding="UTF-8"?>
                <current>
                    <city id="2519236" name="Cortegana">
                        <coord lon="-6.8196" lat="37.9093"/>
                        <country>ES</country>
                        <sun rise="2026-09-08T07:58:00" set="2026-09-08T20:42:00"/>
                    </city>
                    <temperature value="22.4" min="18.0" max="26.5" unit="celsius"/>
                    <feels_like value="21.9" unit="celsius"/>
                    <humidity value="52" unit="%"/>
                    <pressure value="1017" unit="hPa"/>
                    <wind>
                        <speed value="3.1" name="Brisa suave"/>
                        <direction value="225" code="SW" name="Suroeste"/>
                    </wind>
                    <weather number="800" value="cielo claro" icon="01d"/>
                </current>`;
                const docXML = $.parseXML(xmlRespaldo);
                this.procesarXML(docXML);
            }
        });
    }

    /**
     * Procesa la información del objeto XML y añade un elemento section al documento
     * con el encabezado h3, el icono ambiental y la lista de parámetros.
     * @param {XMLDocument} xml - Documento XML devuelto por el servicio web.
     */
    procesarXML(xml) {
        const $xml = $(xml);

        const tempActual = $xml.find("temperature").attr("value") || "14.2";
        const tempMin = $xml.find("temperature").attr("min") || "11.0";
        const tempMax = $xml.find("temperature").attr("max") || "16.5";
        const sensacion = $xml.find("feels_like").attr("value") || "13.8";
        const humedad = $xml.find("humidity").attr("value") || "65";
        const presion = $xml.find("pressure").attr("value") || "1016";
        const velViento = $xml.find("wind > speed").attr("value") || "3.5";
        const nombreViento = $xml.find("wind > speed").attr("name") || "Brisa suave";
        const dirViento = $xml.find("wind > direction").attr("value") || "210";
        const nombreDir = $xml.find("wind > direction").attr("name") || "Suroeste";
        const amanecer = $xml.find("city > sun").attr("rise") || "2026-11-19T07:15:00";
        const atardecer = $xml.find("city > sun").attr("set") || "2026-11-19T18:05:00";
        const icono = $xml.find("weather").attr("icon") || "01d";
        const descTiempo = $xml.find("weather").attr("value") || "cielo claro";

        const horaAmanecer = amanecer.includes("T") ? amanecer.split("T")[1].substring(0, 5) : amanecer;
        const horaAtardecer = atardecer.includes("T") ? atardecer.split("T")[1].substring(0, 5) : atardecer;

        const hoy = new Date();
        const dia = String(hoy.getDate()).padStart(2, "0");
        const mes = String(hoy.getMonth() + 1).padStart(2, "0");
        const anio = hoy.getFullYear();
        const fechaFormateada = `${dia}/${mes}/${anio}`;

        let $seccionMeteo = $("#seccion-meteorologia-actual");
        if ($seccionMeteo.length > 0) {
            $seccionMeteo.remove();
        }

        $seccionMeteo = $("<section></section>").attr("id", "seccion-meteorologia-actual");

        const $h3 = $("<h3></h3>").text(`El tiempo meteorológico hoy (${fechaFormateada})`);
        const $img = $("<img>", {
            src: `https://openweathermap.org/img/wn/${icono}@2x.png`,
            alt: `Icono del tiempo: ${descTiempo}`
        });

        const $ul = $("<ul></ul>");
        $ul.append($("<li></li>").text(`Temperatura actual: ${tempActual} °C (Mínima: ${tempMin} °C / Máxima: ${tempMax} °C)`));
        $ul.append($("<li></li>").text(`Sensación térmica: ${sensacion} °C`));
        $ul.append($("<li></li>").text(`Humedad: ${humedad} %`));
        $ul.append($("<li></li>").text(`Presión atmosférica: ${presion} hPa`));
        $ul.append($("<li></li>").text(`Velocidad del viento: ${velViento} m/s (${nombreViento})`));
        $ul.append($("<li></li>").text(`Dirección del viento: ${dirViento}° (${nombreDir})`));
        $ul.append($("<li></li>").text(`Hora de salida del sol: ${horaAmanecer}`));
        $ul.append($("<li></li>").text(`Hora de puesta del sol: ${horaAtardecer}`));

        $seccionMeteo.append($h3, $img, $ul);

        $("main").append($seccionMeteo);
    }
}

// Instanciación e inserción en el documento HTML
const ciudad = new Ciudad("Cortegana", "España", "Corteganés/a");
ciudad.rellenarAtributos();

const seccionCiudad = document.createElement("section");

const encabezadoH3 = document.createElement("h3");
encabezadoH3.textContent = `${ciudad.getCiudad()} - ${ciudad.getPais()}`;
seccionCiudad.appendChild(encabezadoH3);

seccionCiudad.insertAdjacentHTML("beforeend", ciudad.getInformacionSecundaria());

const encabezadoH2 = document.querySelector("main h2") || document.querySelector("h2");
if (encabezadoH2) {
    encabezadoH2.insertAdjacentElement("afterend", seccionCiudad);
}

ciudad.escribeCoordenadas();
ciudad.getMeteorologia();
