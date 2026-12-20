import xml.etree.ElementTree as ET
import os

class KmlGenerator:
    def __init__(self, xml_file, kml_file):
        self.xml_file = xml_file
        self.kml_file = kml_file
        # Register namespace to use it in xpath
        self.ns = {'vuelta': 'http://www.uniovi.es'}

    def generate(self):
        try:
            tree = ET.parse(self.xml_file)
            root = tree.getroot()
        except Exception as e:
            print(f"Error parsing XML: {e}")
            return

        with open(self.kml_file, 'w', encoding='utf-8') as f:
            self._write_prolog(f)
            
            # Extract coordinates using XPath
            # Line string for the path
            coords_list = []
            
            # Start
            salida = root.find('./vuelta:lugar_salida/vuelta:coordenadas', self.ns)
            if salida is not None:
                lon = salida.find('vuelta:longitud_coord', self.ns).text
                lat = salida.find('vuelta:latitud_coord', self.ns).text
                alt = salida.find('vuelta:altitud', self.ns).text
                coords_list.append(f"{lon},{lat},{alt}")
                self._write_placemark(f, "Salida", "Punto de salida", lon, lat, alt, "red")

            # Hitos
            hitos = root.findall('./vuelta:hitos/vuelta:hito', self.ns)
            for hito in hitos:
                nombre = hito.find('vuelta:nombre_hito', self.ns).text
                tipo = hito.attrib.get('tipo', '')
                coord = hito.find('vuelta:coordenadas', self.ns)
                lon = coord.find('vuelta:longitud_coord', self.ns).text
                lat = coord.find('vuelta:latitud_coord', self.ns).text
                alt = coord.find('vuelta:altitud', self.ns).text
                coords_list.append(f"{lon},{lat},{alt}")
                
                color = "yellow"
                if "puerto_montaña" in tipo:
                    color = "green"
                elif "sprint" in tipo:
                    color = "blue"
                
                self._write_placemark(f, nombre, tipo, lon, lat, alt, color)

            # Meta
            meta = root.find('./vuelta:lugar_meta/vuelta:coordenadas', self.ns)
            if meta is not None:
                lon = meta.find('vuelta:longitud_coord', self.ns).text
                lat = meta.find('vuelta:latitud_coord', self.ns).text
                alt = meta.find('vuelta:altitud', self.ns).text
                coords_list.append(f"{lon},{lat},{alt}")
                self._write_placemark(f, "Meta", "Punto de meta", lon, lat, alt, "red")

            # Write the line
            self._write_line(f, coords_list)
            
            self._write_epilog(f)
        print(f"File {self.kml_file} generated successfully.")

    def _write_prolog(self, f):
        f.write('<?xml version="1.0" encoding="UTF-8"?>\n')
        f.write('<kml xmlns="http://www.opengis.net/kml/2.2">\n')
        f.write('<Document>\n')
        f.write('<name>Planimetria Etapa</name>\n')
        
        # Styles for markers
        colors = {'red': 'http://maps.google.com/mapfiles/kml/paddle/red-circle.png',
                  'green': 'http://maps.google.com/mapfiles/kml/paddle/grn-circle.png',
                  'blue': 'http://maps.google.com/mapfiles/kml/paddle/blu-circle.png',
                  'yellow': 'http://maps.google.com/mapfiles/kml/paddle/ylw-circle.png'}
                  
        for key, url in colors.items():
            f.write(f'<Style id="style_{key}">\n')
            f.write('  <IconStyle>\n')
            f.write(f'    <Icon><href>{url}</href></Icon>\n')
            f.write('  </IconStyle>\n')
            f.write('</Style>\n')

        # Style for line
        f.write('<Style id="lineStyle">\n')
        f.write('  <LineStyle>\n')
        f.write('    <color>ff0000ff</color>\n') # Red line
        f.write('    <width>4</width>\n')
        f.write('  </LineStyle>\n')
        f.write('</Style>\n')

    def _write_placemark(self, f, name, description, lon, lat, alt, color):
        f.write('<Placemark>\n')
        f.write(f'  <name>{name}</name>\n')
        f.write(f'  <description>{description}</description>\n')
        f.write(f'  <styleUrl>#style_{color}</styleUrl>\n')
        f.write('  <Point>\n')
        f.write(f'    <coordinates>{lon},{lat},{alt}</coordinates>\n')
        f.write('  </Point>\n')
        f.write('</Placemark>\n')

    def _write_line(self, f, coords_list):
        f.write('<Placemark>\n')
        f.write('  <name>Ruta de la Etapa</name>\n')
        f.write('  <styleUrl>#lineStyle</styleUrl>\n')
        f.write('  <LineString>\n')
        f.write('    <extrude>1</extrude>\n')
        f.write('    <tessellate>1</tessellate>\n')
        f.write('    <altitudeMode>clampToGround</altitudeMode>\n')
        f.write('    <coordinates>\n')
        f.write('      ' + '\n      '.join(coords_list) + '\n')
        f.write('    </coordinates>\n')
        f.write('  </LineString>\n')
        f.write('</Placemark>\n')

    def _write_epilog(self, f):
        f.write('</Document>\n')
        f.write('</kml>\n')

if __name__ == "__main__":
    generator = KmlGenerator('etapaEsquema.xml', 'etapa.kml')
    generator.generate()

