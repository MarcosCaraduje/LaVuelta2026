class Formulario {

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

    analizar(event) {
        if (event) {
            event.preventDefault();
        }

        this.puntuacion = 0;
        const boton = event ? event.target : document.querySelector('form button[type="submit"]');
        const form = (boton && boton.closest("form")) || document.querySelector("form");
        if (!form) return;

        const inputDureza = form.querySelector('input[name="dureza"]') || form.querySelector("#dificultad");
        this.dureza = inputDureza ? inputDureza.value : "";

        const textareaDesc = form.querySelector('textarea[name="descripcion"]') || form.querySelector("#descripcion");
        this.descripcion = textareaDesc ? textareaDesc.value : "";

        const inputUsuario = form.querySelector('input[name="usuario"]') || form.querySelector("#participante");
        this.usuario = inputUsuario && inputUsuario.value.trim() !== "" ? inputUsuario.value.trim() : "Participante";

        const numEtapa = form.querySelector('input[name="numero-etapa"]');
        if (numEtapa && (numEtapa.value === "16" || numEtapa.value === numEtapa.dataset.respuesta)) {
            this.puntuacion++;
        }

        const fechaEtapa = form.querySelector('input[name="fecha-etapa"]');
        if (fechaEtapa && (fechaEtapa.value === "2026-09-08" || fechaEtapa.value === fechaEtapa.dataset.respuesta)) {
            this.puntuacion++;
        }

        const salida = form.querySelector('select[name="salida"]');
        if (salida && (salida.value === "Cortegana" || salida.value === salida.dataset.respuesta)) {
            this.puntuacion++;
        }

        const llegada = form.querySelector('select[name="llegada"]');
        if (llegada && (llegada.value === "La Rábida-Palos de la Frontera" || llegada.value === llegada.dataset.respuesta)) {
            this.puntuacion++;
        }

        const tipoRadio = form.querySelector('input[name="tipo_etapa"]:checked');
        if (tipoRadio && (tipoRadio.value === "Media montaña" || tipoRadio.dataset.correcta === "true")) {
            this.puntuacion++;
        }

        const checkboxesHitos = Array.from(form.querySelectorAll('input[type="checkbox"][name="hito"]'));
        const todosCorrectos = checkboxesHitos.length > 0 && checkboxesHitos.every((cb) => {
            const debeEstarMarcado = cb.dataset.correcta === "true";
            return cb.checked === debeEstarMarcado;
        });
        if (todosCorrectos) {
            this.puntuacion++;
        }

        const longitud = form.querySelector('input[name="longitud"]');
        if (longitud && (parseFloat(longitud.value) === 181.1 || longitud.value === longitud.dataset.respuesta)) {
            this.puntuacion++;
        }

        const desnivel = form.querySelector('input[name="desnivel"]');
        if (desnivel && (parseInt(desnivel.value, 10) === 2256 || desnivel.value === desnivel.dataset.respuesta)) {
            this.puntuacion++;
        }

        this.calificar();
    }

    calificar() {
        const form = document.querySelector("form");
        if (!form) return;

        const siguiente = form.nextElementSibling;
        if (siguiente && siguiente.tagName.toLowerCase() === "p") {
            siguiente.remove();
        }

        const p = document.createElement("p");
        p.textContent = `${this.usuario} has obtenido ${this.puntuacion} puntos, la dureza que has asignado a la etapa es ${this.dureza} y tu descripción ${this.descripcion}`;
        form.insertAdjacentElement("afterend", p);
    }
}

const formulario = new Formulario();
