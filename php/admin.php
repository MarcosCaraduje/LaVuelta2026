<?php
declare(strict_types=1);
require_once 'controladorAdmin.php';
$controlador = new ControladorAdmin();
$contenidoMain = $controlador->obtenerContenidoMain();
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8" />
    <meta name="author" content="Marcos Caraduje Martínez" />
    <meta name="description" content="Documento Administración del proyecto LaVuelta2026" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>La Vuelta 2026 - Administración</title>
    <link rel="icon" href="../multimedia/favicon.ico" />
    <link rel="stylesheet" href="../estilo/estilo.css" />
    <link rel="stylesheet" href="../estilo/layout.css" />
    <script src="../js/menu.js" defer></script>
    <script src="../js/buscador.js" defer></script>
</head>
<body>
    <header>
        <h1><a href="../index.html" title="Inicio de La Vuelta 2026">LaVuelta2026</a></h1>
        <button type="button" aria-label="Abrir menú de navegación" aria-expanded="false">☰</button>
        <nav>
            <a href="../index.html" title="Inicio de La Vuelta 2026">Inicio</a>
            <a href="../ciclista.html" title="Ciclista de La Vuelta 2026">Ciclista</a>
            <a href="../equipo.html" title="Equipo de La Vuelta 2026">Equipo</a>
            <a href="../etapa.html" title="Etapa de La Vuelta 2026">Etapa</a>
            <a href="../meteorologia.html" title="Meteorología de La Vuelta 2026">Meteorología</a>
            <a href="../clasificaciones.php" title="Clasificaciones de La Vuelta 2026">Clasificaciones</a>
            <a href="../juegos.html" title="Juegos de La Vuelta 2026">Juegos</a>
            <a href="../ayuda.html" title="Ayuda de La Vuelta 2026">Ayuda</a>
        </nav>
    </header>
    <!-- Herramientas -->
    <div>
        <search aria-label="Buscador">
            <label for="busqueda"><img src="../multimedia/buscador.png" width="16" height="16" alt="icono lupa" /></label>
            <input type="search" id="busqueda" aria-label="Buscar" placeholder="Buscar…" />
        </search>
        <a href="admin.php" title="Zona de administración de La Vuelta 2026" aria-current="page"><img src="../multimedia/admin.png" width="16" height="16" alt="icono admin" /> Admin</a>
    </div>
    <nav aria-label="migas">
        <ol>
            <li><a href="../index.html" title="Inicio de La Vuelta 2026">Inicio</a></li>
            <li>Admin</li>
        </ol>
    </nav>
    <main>
        <?= $contenidoMain ?>
    </main>
    <footer>
        <p>Marcos Caraduje Martínez</p>
        <address>
            <a href="mailto:UO270285@uniovi.es" title="Contacto por correo electrónico">UO270285@uniovi.es</a>
        </address>
    </footer>
</body>
</html>
