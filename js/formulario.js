/**
 * Clase que gestiona el formulario de evaluación de conocimientos sobre la etapa.
 */
class Formulario {
    /**
     * Constructor de la clase Formulario.
     * Inicializa la puntuación a cero y añade los escuchadores de eventos.
     */
    constructor() {
        this.puntuacion = 0;
        this.dureza = "";
        this.descripcion = "";
        this.usuario = "";

        const botonSubmit = document.querySelector('form button[type="submit"]') || document.querySelector("form button");
        if (botonSubmit) {
            botonSubmit.addEventListener("click", this.analizar.bind(this));
        }
    }

    /**
     * Analiza las respuestas del formulario comprobando las respuestas correctas.
     * @param {Event} event - Evento disparado al pulsar el botón de envío.
     */
    analizar(event) {
        if (event) {
            event.preventDefault();
        }

        this.puntuacion = 0;
        const boton = event ? event.target : document.querySelector('form button[type="submit"]');
        const form = (boton && boton.closest("form")) || document.querySelector("form");
        if (!form) return;

        // Guardar valores en los atributos de la clase requeridos por el enunciado
        const inputDureza = form.querySelector('input[name="dureza"]') || form.querySelector("#dificultad");
        this.dureza = inputDureza ? inputDureza.value : "";

        const textareaDesc = form.querySelector('textarea[name="descripcion"]') || form.querySelector("#descripcion");
        this.descripcion = textareaDesc ? textareaDesc.value : "";

        const inputUsuario = form.querySelector('input[name="usuario"]') || form.querySelector("#participante");
        this.usuario = inputUsuario && inputUsuario.value.trim() !== "" ? inputUsuario.value.trim() : "Participante";

        // Comprobación de preguntas calificables (comparación con respuesta correcta / data-respuesta)
        // 1. Número de etapa (16)
        const numEtapa = form.querySelector('input[name="numero-etapa"]');
        if (numEtapa && (numEtapa.value === "16" || numEtapa.value === numEtapa.dataset.respuesta)) {
            this.puntuacion++;
        }

        // 2. Fecha de la etapa (2026-09-08)
        const fechaEtapa = form.querySelector('input[name="fecha-etapa"]');
        if (fechaEtapa && (fechaEtapa.value === "2026-09-08" || fechaEtapa.value === fechaEtapa.dataset.respuesta)) {
            this.puntuacion++;
        }

        // 3. Ciudad de salida (Cortegana)
        const salida = form.querySelector('select[name="salida"]');
        if (salida && (salida.value === "Cortegana" || salida.value === salida.dataset.respuesta)) {
            this.puntuacion++;
        }

        // 4. Ciudad de llegada (La Rábida-Palos de la Frontera)
        const llegada = form.querySelector('select[name="llegada"]');
        if (llegada && (llegada.value === "La Rábida-Palos de la Frontera" || llegada.value === llegada.dataset.respuesta)) {
            this.puntuacion++;
        }

        // 5. Tipo de etapa (Media montaña)
        const tipoRadio = form.querySelector('input[name="tipo_etapa"]:checked');
        if (tipoRadio && (tipoRadio.value === "Media montaña" || tipoRadio.dataset.correcta === "true")) {
            this.puntuacion++;
        }

        // 6. Hitos presentes en la etapa (Sprint intermedio y Sprint bonificado en Villarrasa)
        const checkboxesHitos = Array.from(form.querySelectorAll('input[type="checkbox"][name="hito"]'));
        const todosCorrectos = checkboxesHitos.length > 0 && checkboxesHitos.every((cb) => {
            const debeEstarMarcado = cb.dataset.correcta === "true";
            return cb.checked === debeEstarMarcado;
        });
        if (todosCorrectos) {
            this.puntuacion++;
        }

        // 7. Longitud de la etapa (181.1 km)
        const longitud = form.querySelector('input[name="longitud"]');
        if (longitud && (parseFloat(longitud.value) === 181.1 || longitud.value === longitud.dataset.respuesta)) {
            this.puntuacion++;
        }

        // 8. Desnivel acumulado (2256 m)
        const desnivel = form.querySelector('input[name="desnivel"]');
        if (desnivel && (parseInt(desnivel.value, 10) === 2256 || desnivel.value === desnivel.dataset.respuesta)) {
            this.puntuacion++;
        }

        // Invocación final a calificar()
        this.calificar();
    }

    /**
     * Crea un elemento <p> con el mensaje de calificación y lo añade debajo del formulario.
     */
    calificar() {
        const form = document.querySelector("form");
        if (!form) return;

        // Limpiar calificación previa si existía justo debajo del formulario
        const siguiente = form.nextElementSibling;
        if (siguiente && siguiente.tagName.toLowerCase() === "p") {
            siguiente.remove();
        }

        const p = document.createElement("p");
        p.textContent = `${this.usuario} has obtenido ${this.puntuacion} puntos, la dureza que has asignado a la etapa es ${this.dureza} y tu descripción ${this.descripcion}`;
        form.insertAdjacentElement("afterend", p);
    }
}

// Creación de la instancia de Formulario
const formulario = new Formulario();

