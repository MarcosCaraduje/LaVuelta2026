<?php
/*
 * Clase GestorBaseDatos - Capa de Modelo y Persistencia (LaVuelta2026)
 * 
 * Gestiona la conexión con el servidor MySQL, la creación y mantenimiento de la
 * base de datos en Tercera Forma Normal (3FN), la importación de datos desde
 * ficheros heterogéneos (SQL, CSV, JSON y XML), la extracción web mediante scraping
 * y las consultas SQL necesarias para generar las clasificaciones oficiales de LaVuelta 2026.
 *
 * v1 - Jaime Solís Martínez 
 * v2 - B. Cristina Pelayo García-Bustelo
 */

declare(strict_types=1);
require_once 'scraper.php';

class GestorBaseDatos
{
    /* URL base que contiene las clasificaciones para usar en el scraper */
    private string $urlBaseEtapa = "https://www.lavuelta.es/es/clasificaciones/etapa-";

    private string $server;
    private string $username;
    private string $password;
    private string $database;

    public function __construct()
    {
        $this->server = "localhost";
        $this->username = "DBUSERSEW";
        $this->password = "DBPSWDSEW";
        $this->database = "lavuelta2026";
    }

    /* Establece una conexión con el servidor de bases de datos MySQL */
    private function conectarServidor(): mysqli
    {
        try {
            return new mysqli($this->server, $this->username, $this->password);
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con el servidor de base de datos: " . $e->getMessage());
        }
    }

    /* Establece una conexión con la base de datos */
    private function conectarBaseDatos(): mysqli
    {
        try {
            $conexion = new mysqli($this->server, $this->username, $this->password, $this->database);
            $conexion->set_charset("utf8mb4"); /* Codificación de caracteres para nombres con tildes */
            return $conexion;
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con la base de datos '{$this->database}': " . $e->getMessage());
        }
    }

    /* Lee y valida el contenido de un archivo .sql ubicado en la carpeta scripts-SQL */
    private function leerScriptSQL(string $nombreScript): string
    {
        $ruta = __DIR__ . "/scripts-SQL/" . $nombreScript;

        if (!file_exists($ruta)) {
            throw new Exception("No se encuentra el archivo '$ruta'.");
        }

        $contenido = file_get_contents($ruta);
        if ($contenido === false) {
            throw new Exception("No se pudo leer el contenido de '$ruta'.");
        }

        return $contenido;
    }

    /* Crea la base de datos y todas sus tablas ejecutando el script SQL inicial */
    public function crearBaseDatos(): string
    {
        $conexion = null;
        try {
            $sql = $this->leerScriptSQL("crearBD-Lavuelta2026.sql");
            $conexion = $this->conectarServidor();

            if (!$conexion->multi_query($sql)) {
                throw new Exception("Error al ejecutar el script de creación: " . $conexion->error);
            }

            do {
                if ($resultado = $conexion->store_result()) {
                    $resultado->free();
                }
            } while ($conexion->more_results() && $conexion->next_result());

            return "Base de datos '{$this->database}' y sus tablas creadas correctamente.";
        } catch (mysqli_sql_exception | Exception $e) {
            return "Error al crear la base de datos: " . $e->getMessage();
        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* Elimina por completo la base de datos (estructura y datos) ejecutando el script SQL de borrado */
    public function borrarBaseDatos(): string
    {
        $conexion = null;
        try {
            $sql = $this->leerScriptSQL("borrarBD-Lavuelta2026.sql");
            $conexion = $this->conectarServidor();

            if (!$conexion->multi_query($sql)) {
                throw new Exception("Error al ejecutar el script de borrado: " . $conexion->error);
            }

            do {
                if ($resultado = $conexion->store_result()) {
                    $resultado->free();
                }
            } while ($conexion->more_results() && $conexion->next_result());

            return "Base de datos '{$this->database}' eliminada correctamente.";
        } catch (mysqli_sql_exception | Exception $e) {
            return "Error al borrar la base de datos: " . $e->getMessage();
        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* Vacía el contenido de todas las tablas ejecutando el script SQL de reinicialización */
    public function inicializarBaseDatos(): string
    {
        $conexion = null;
        try {
            $sql = $this->leerScriptSQL("reinicializarBD-Lavuelta2026.sql");
            $conexion = $this->conectarServidor();

            if (!$conexion->multi_query($sql)) {
                throw new Exception("Error al ejecutar el script de reinicialización: " . $conexion->error);
            }

            do {
                if ($resultado = $conexion->store_result()) {
                    $resultado->free();
                }
            } while ($conexion->more_results() && $conexion->next_result());

            return "Base de datos '{$this->database}' reinicializada correctamente (todas las tablas vaciadas).";
        } catch (mysqli_sql_exception | Exception $e) {
            return "Error al reinicializar la base de datos: " . $e->getMessage();
        } finally {
            if ($conexion !== null) {
                try {
                    $conexion->query("SET FOREIGN_KEY_CHECKS = 1");
                } catch (mysqli_sql_exception | Exception $ignored) {
                }
                $conexion->close();
            }
        }
    }

    /* Carga la información de las 21 etapas de la carrera desde el archivo en formato CSV (etapas.csv) */
    public function cargarCSV(): string
    {
        $conexion = null;
        $stmt = null;
        $archivo = null;
        try {
            $rutaCsv = __DIR__ . "/etapas.csv";
            if (!file_exists($rutaCsv)) {
                throw new Exception("No se encuentra el archivo '$rutaCsv'.");
            }

            $sql = $this->leerScriptSQL("insertarEtapa.sql");
            $conexion = $this->conectarBaseDatos();
            $stmt = $conexion->prepare($sql);
            if ($stmt === false) {
                throw new Exception("Error al preparar la consulta de etapas: " . $conexion->error);
            }

            $archivo = fopen($rutaCsv, "r");
            if ($archivo === false) {
                throw new Exception("No se pudo abrir el archivo '$rutaCsv'.");
            }

            // Descartar línea de cabecera (num;fecha;salida;llegada;distancia;tipo)
            fgetcsv($archivo, 0, ";", '"', "\\");

            $contador = 0;
            while (($fila = fgetcsv($archivo, 0, ";", '"', "\\")) !== false) {
                if (count($fila) < 5 || trim($fila[0]) === "") {
                    continue;
                }

                $numEtapa = (int) trim($fila[0]);
                $fecha = trim($fila[1]);
                $salida = trim($fila[2]);
                $llegada = trim($fila[3]);
                $distanciaLimpia = str_replace(",", ".", trim(str_ireplace("km", "", $fila[4])));
                $kilometros = (float) $distanciaLimpia;

                $stmt->bind_param("isssd", $numEtapa, $fecha, $salida, $llegada, $kilometros);
                $stmt->execute();
                $contador++;
            }

            return "Etapas cargadas correctamente desde CSV ($contador etapas insertadas).";
        } catch (mysqli_sql_exception | Exception $e) {
            return "Error al cargar las etapas desde CSV: " . $e->getMessage();
        } finally {
            if ($archivo !== null && is_resource($archivo)) {
                fclose($archivo);
            }
            if ($stmt !== null) {
                $stmt->close();
            }
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* Carga los equipos y sus corredores desde el archivo en formato JSON (lavuelta.json) */
    public function cargarJSON(): string
    {
        $conexion = null;
        $stmtEquipo = null;
        $stmtCorredor = null;
        try {
            $rutaJson = __DIR__ . "/../js/lavuelta.json";
            if (!file_exists($rutaJson)) {
                $rutaJson = __DIR__ . "/../js/recursos/lavuelta.json";
            }
            if (!file_exists($rutaJson)) {
                throw new Exception("No se encuentra el archivo lavuelta.json.");
            }

            $contenido = file_get_contents($rutaJson);
            if ($contenido === false) {
                throw new Exception("No se pudo leer el archivo '$rutaJson'.");
            }

            $datos = json_decode($contenido, true);
            if (!is_array($datos) || !isset($datos["equipos"]) || !is_array($datos["equipos"])) {
                throw new Exception("Formato JSON no válido en '$rutaJson'.");
            }

            $sqlEquipo = $this->leerScriptSQL("insertarEquipo.sql");
            $sqlCorredor = $this->leerScriptSQL("insertarCorredor.sql");

            $conexion = $this->conectarBaseDatos();
            $stmtEquipo = $conexion->prepare($sqlEquipo);
            $stmtCorredor = $conexion->prepare($sqlCorredor);

            if ($stmtEquipo === false || $stmtCorredor === false) {
                throw new Exception("Error al preparar las sentencias de equipos/corredores: " . $conexion->error);
            }

            $numEquipos = 0;
            $numCorredores = 0;
            $idEquipo = 0;

            foreach ($datos["equipos"] as $equipo) {
                $idEquipo++;
                $codigoUci = trim((string) ($equipo["codigo_uci"] ?? ""));
                $nombreEquipo = trim((string) ($equipo["nombre"] ?? ""));

                $stmtEquipo->bind_param("iss", $idEquipo, $codigoUci, $nombreEquipo);
                $stmtEquipo->execute();
                $numEquipos++;

                if (isset($equipo["corredores"]) && is_array($equipo["corredores"])) {
                    foreach ($equipo["corredores"] as $corredor) {
                        $dorsal = (int) ($corredor["dorsal"] ?? 0);
                        $nombreCompleto = trim(((string) ($corredor["nombre"] ?? "")) . " " . ((string) ($corredor["apellidos"] ?? "")));
                        $nacionalidadCodigo = substr(trim((string) ($corredor["nacionalidad_codigo"] ?? "")), 0, 3);

                        $stmtCorredor->bind_param("issi", $dorsal, $nombreCompleto, $nacionalidadCodigo, $idEquipo);
                        $stmtCorredor->execute();
                        $numCorredores++;
                    }
                }
            }

            return "Datos JSON cargados correctamente: $numEquipos equipos y $numCorredores corredores insertados.";
        } catch (mysqli_sql_exception | Exception $e) {
            return "Error al cargar los datos desde JSON: " . $e->getMessage();
        } finally {
            if ($stmtCorredor !== null) {
                $stmtCorredor->close();
            }
            if ($stmtEquipo !== null) {
                $stmtEquipo->close();
            }
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* Carga los abandonos de la carrera desde el archivo en formato XML (abandonos.xml) */
    public function cargarXML(): string
    {
        $conexion = null;
        $stmt = null;
        try {
            $rutaXml = __DIR__ . "/abandonos.xml";
            if (!file_exists($rutaXml)) {
                throw new Exception("No se encuentra el archivo '$rutaXml'.");
            }

            $contenido = file_get_contents($rutaXml);
            if ($contenido === false) {
                throw new Exception("No se pudo leer el archivo '$rutaXml'.");
            }

            $xml = new SimpleXMLElement($contenido);
            $sql = $this->leerScriptSQL("insertarAbandono.sql");

            $conexion = $this->conectarBaseDatos();
            $stmt = $conexion->prepare($sql);
            if ($stmt === false) {
                throw new Exception("Error al preparar la consulta de abandonos: " . $conexion->error);
            }

            $contador = 0;
            foreach ($xml->etapa as $etapaNodo) {
                $etapaAbandono = (int) $etapaNodo["numero"];
                foreach ($etapaNodo->abandono as $abandonoNodo) {
                    $dorsal = (int) $abandonoNodo["dorsal"];
                    $motivo = trim((string) $abandonoNodo);

                    $stmt->bind_param("iis", $dorsal, $etapaAbandono, $motivo);
                    $stmt->execute();
                    $contador++;
                }
            }

            return "Abandonos cargados correctamente desde XML ($contador registros insertados).";
        } catch (mysqli_sql_exception | Exception $e) {
            return "Error al cargar los abandonos desde XML: " . $e->getMessage();
        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* Llama al scraper para obtener los corredores clasificados en una etapa concreta */
    /* Para la etapa 21 los datos se leen de etapa21.csv */
    private function descargarDatosEtapa(int $numEtapa): array
    {
        if ($numEtapa === 21) {
            $archivo = null;
            try {
                $rutaCsv = __DIR__ . "/etapa21.csv";
                if (!file_exists($rutaCsv)) {
                    throw new Exception("No se encuentra el archivo '$rutaCsv'.");
                }

                $archivo = fopen($rutaCsv, "r");
                if ($archivo === false) {
                    throw new Exception("No se pudo abrir el archivo '$rutaCsv'.");
                }

                // Descartar línea de cabecera
                fgetcsv($archivo, 0, ";", '"', "\\");

                $corredores = [];
                while (($fila = fgetcsv($archivo, 0, ";", '"', "\\")) !== false) {
                    if (count($fila) < 8 || trim($fila[0]) === "") {
                        continue;
                    }

                    $corredores[] = new Corredor(
                        trim($fila[0]),
                        trim($fila[1]),
                        trim($fila[2]),
                        trim($fila[3]),
                        trim($fila[4]),
                        trim($fila[5]),
                        trim($fila[6]),
                        trim($fila[7])
                    );
                }

                return $corredores;
            } finally {
                if ($archivo !== null && is_resource($archivo)) {
                    fclose($archivo);
                }
            }
        }

        $url = $this->urlBaseEtapa . $numEtapa;
        $scraper = new ScraperVuelta($url);
        return $scraper->procesar();
    }

    /* Vacía las clasificaciones previas y carga desde la etapa 1 hasta la etapa indicada */
    public function obtenerClasificacionEtapas(int $etapa): string
    {
        set_time_limit(300);
        $conexion = null;
        $stmt = null;
        try {
            $sqlVaciar = $this->leerScriptSQL("vaciarClasificacionEtapa.sql");
            $sqlInsertar = $this->leerScriptSQL("insertarClasificacionEtapa.sql");

            $conexion = $this->conectarBaseDatos();
            $conexion->query($sqlVaciar);

            $stmt = $conexion->prepare($sqlInsertar);
            if ($stmt === false) {
                throw new Exception("Error al preparar la inserción de clasificaciones: " . $conexion->error);
            }

            $totalInsertados = 0;

            for ($numEtapa = 1; $numEtapa <= $etapa; $numEtapa++) {
                $corredores = $this->descargarDatosEtapa($numEtapa);
                $tiempoPrimero = 0;

                foreach ($corredores as $corredor) {
                    $dorsal = (int) $corredor->dorsal;
                    $posicion = (int) $corredor->puesto;

                    // Ignorar registros sin datos (por ejemplo, etapas sin clasificación publicada)
                    if ($dorsal <= 0 || $posicion <= 0) {
                        continue;
                    }

                    $tiempoSeg = $this->tiempoEnSegundos($corredor->tiempo);
                    if ($posicion === 1 && $tiempoSeg > 0) {
                        $tiempoPrimero = $tiempoSeg;
                    } elseif ($tiempoSeg === 0 && $tiempoPrimero > 0) {
                        $tiempoSeg = $tiempoPrimero + $this->tiempoEnSegundos($corredor->diferencia);
                    }

                    $bonifSeg = $this->tiempoEnSegundos($corredor->bonificacion);
                    $penalSeg = $this->tiempoEnSegundos($corredor->penalizacion);

                    $stmt->bind_param("iiiiii", $numEtapa, $dorsal, $posicion, $tiempoSeg, $bonifSeg, $penalSeg);
                    $stmt->execute();
                    $totalInsertados++;
                }
            }

            return "Clasificaciones cargadas correctamente hasta la etapa $etapa ($totalInsertados registros insertados).";
        } catch (mysqli_sql_exception | Exception $e) {
            return "Error al obtener las clasificaciones de las etapas: " . $e->getMessage();
        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* Método que abre una única conexión, detecta cuál es la última etapa y devuelve todos los datos */
    public function obtenerDatosClasificaciones(): array
    {
        $conexion = null;
        try {
            $conexion = $this->conectarBaseDatos();
            $sqlUltima = $this->leerScriptSQL("consultarUltimaEtapa.sql");
            $resultado = $conexion->query($sqlUltima);

            $etapaActual = 0;
            if ($resultado instanceof mysqli_result) {
                $fila = $resultado->fetch_assoc();
                $etapaActual = isset($fila["ultima"]) && $fila["ultima"] !== null ? (int) $fila["ultima"] : 0;
                $resultado->free();
            }

            if ($etapaActual === 0) {
                return [
                    "etapaActual" => 0,
                    "infoEtapa"   => "",
                    "etapa"       => [],
                    "general"     => [],
                    "equipos"     => []
                ];
            }

            return [
                "etapaActual" => $etapaActual,
                "infoEtapa"   => $this->obtenerInfoEtapa($conexion, $etapaActual),
                "etapa"       => $this->obtenerClasificacionEtapaIndividual($conexion, $etapaActual),
                "general"     => $this->obtenerClasificacionGeneral($conexion, $etapaActual),
                "equipos"     => $this->obtenerClasificacionEquipos($conexion, $etapaActual)
            ];
        } catch (mysqli_sql_exception $e) {
            throw new Exception("Error al consultar la base de datos: " . $e->getMessage());
        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* Devuelve el texto ("Salida > Llegada - dd/mm/aaaa") de una etapa concreta */
    private function obtenerInfoEtapa(mysqli $conexion, int $etapa): string
    {
        $stmt = null;
        try {
            $sql = $this->leerScriptSQL("consultarInfoEtapa.sql");
            $stmt = $conexion->prepare($sql);
            if ($stmt === false) {
                throw new Exception("Error al preparar consultarInfoEtapa: " . $conexion->error);
            }

            $stmt->bind_param("i", $etapa);
            $stmt->execute();
            $resultado = $stmt->get_result();

            if ($resultado && ($fila = $resultado->fetch_assoc())) {
                $fecha = (string) $fila["fecha"];
                $fechaObj = DateTime::createFromFormat("Y-m-d", $fecha);
                $fechaFormateada = $fechaObj !== false ? $fechaObj->format("d/m/Y") : $fecha;
                return "{$fila['salida']} > {$fila['llegada']} - {$fechaFormateada}";
            }

            return "";
        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }
        }
    }

    /* Clasificación individual de una etapa concreta */
    private function obtenerClasificacionEtapaIndividual(mysqli $conexion, int $etapa): array
    {
        $stmt = null;
        try {
            $sql = $this->leerScriptSQL("consultarClasificacionEtapa.sql");
            $stmt = $conexion->prepare($sql);
            if ($stmt === false) {
                throw new Exception("Error al preparar consultarClasificacionEtapa: " . $conexion->error);
            }

            $stmt->bind_param("i", $etapa);
            $stmt->execute();
            $resultado = $stmt->get_result();

            $clasificacion = [];
            if ($resultado) {
                while ($fila = $resultado->fetch_assoc()) {
                    $clasificacion[] = [
                        "posicion"     => (int) $fila["posicion"],
                        "dorsal"       => (int) $fila["dorsal"],
                        "ciclista"     => (string) $fila["ciclista"],
                        "nacionalidad" => (string) $fila["nacionalidad"],
                        "equipo"       => (string) $fila["equipo"],
                        "tiempo"       => (string) $fila["tiempo"]
                    ];
                }
            }

            return $clasificacion;
        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }
        }
    }

    /* Clasificación general individual acumulada hasta $hastaEtapa */
    private function obtenerClasificacionGeneral(mysqli $conexion, int $hastaEtapa): array
    {
        $stmt = null;
        try {
            $sql = $this->leerScriptSQL("consultarClasificacionGeneral.sql");
            $stmt = $conexion->prepare($sql);
            if ($stmt === false) {
                throw new Exception("Error al preparar consultarClasificacionGeneral: " . $conexion->error);
            }

            $stmt->bind_param("ii", $hastaEtapa, $hastaEtapa);
            $stmt->execute();
            $resultado = $stmt->get_result();

            $general = [];
            $posicion = 1;
            if ($resultado) {
                while ($fila = $resultado->fetch_assoc()) {
                    $general[] = [
                        "posicion"     => $posicion++,
                        "dorsal"       => (int) $fila["dorsal"],
                        "ciclista"     => (string) $fila["ciclista"],
                        "nacionalidad" => (string) $fila["nacionalidad"],
                        "equipo"       => (string) $fila["equipo"],
                        "tiempo"       => (string) $fila["tiempo_total"]
                    ];
                }
            }

            return $general;
        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }
        }
    }

    /* Clasificación general por equipos hasta $hastaEtapa (suma de los 3 mejores tiempos por etapa) */
    private function obtenerClasificacionEquipos(mysqli $conexion, int $hastaEtapa): array
    {
        $stmt = null;
        try {
            $sql = $this->leerScriptSQL("consultarClasificacionEquipos.sql");
            $stmt = $conexion->prepare($sql);
            if ($stmt === false) {
                throw new Exception("Error al preparar consultarClasificacionEquipos: " . $conexion->error);
            }

            $stmt->bind_param("i", $hastaEtapa);
            $stmt->execute();
            $resultado = $stmt->get_result();

            $tiemposPorEtapaEquipo = [];
            $infoEquipos = [];

            if ($resultado) {
                while ($fila = $resultado->fetch_assoc()) {
                    $etapa = (int) $fila["etapa"];
                    $idEquipo = (int) $fila["id_equipo"];
                    $tiempoSeg = (int) $fila["tiempo_segundos"];

                    if (!isset($infoEquipos[$idEquipo])) {
                        $infoEquipos[$idEquipo] = [
                            "codigo_uci" => (string) $fila["codigo_uci"],
                            "equipo"     => (string) $fila["equipo"]
                        ];
                    }

                    $tiemposPorEtapaEquipo[$etapa][$idEquipo][] = $tiempoSeg;
                }
            }

            $totalesEquipo = [];
            foreach ($tiemposPorEtapaEquipo as $equiposEtapa) {
                foreach ($equiposEtapa as $idEquipo => $tiempos) {
                    sort($tiempos, SORT_NUMERIC);
                    $tresMejores = array_slice($tiempos, 0, 3);
                    if (!isset($totalesEquipo[$idEquipo])) {
                        $totalesEquipo[$idEquipo] = 0;
                    }
                    $totalesEquipo[$idEquipo] += array_sum($tresMejores);
                }
            }

            asort($totalesEquipo, SORT_NUMERIC);

            $clasificacionEquipos = [];
            $posicion = 1;
            foreach ($totalesEquipo as $idEquipo => $totalSegundos) {
                $horas = intdiv($totalSegundos, 3600);
                $minutos = intdiv($totalSegundos % 3600, 60);
                $segundos = $totalSegundos % 60;
                $tiempoFormateado = sprintf("%02d:%02d:%02d", $horas, $minutos, $segundos);

                $clasificacionEquipos[] = [
                    "posicion"   => $posicion++,
                    "codigo_uci" => $infoEquipos[$idEquipo]["codigo_uci"],
                    "equipo"     => $infoEquipos[$idEquipo]["equipo"],
                    "tiempo"     => $tiempoFormateado
                ];
            }

            return $clasificacionEquipos;
        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }
        }
    }

    /* Convierte cadenas de tiempo ("04h 58' 01''", "B : 10''") a segundos enteros */
    private function tiempoEnSegundos(string $tiempo): int
    {
        $limpio = trim(str_replace(['B :', 'P :', '+', 'h', "''", "'"], ' ', $tiempo));

        if ($limpio === '' || $limpio === '-') {
            return 0;
        }

        $partes = array_map('intval', preg_split('/\s+/', $limpio));

        if (count($partes) === 3) {
            return ($partes[0] * 3600) + ($partes[1] * 60) + $partes[2];
        }
        if (count($partes) === 2) {
            return ($partes[0] * 60) + $partes[1];
        }

        return $partes[0] ?? 0;
    }

} // Fin de la clase GestorBaseDatos
