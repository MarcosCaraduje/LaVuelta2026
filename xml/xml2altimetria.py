import xml.etree.ElementTree as ET

class AltimetriaGenerator:
    def __init__(self, xml_file, svg_file):
        self.xml_file = xml_file
        self.svg_file = svg_file
        self.ns = {'vuelta': 'http://www.uniovi.es'}

    def generate(self):
        try:
            tree = ET.parse(self.xml_file)
            root = tree.getroot()
        except Exception as e:
            print(f"Error parsing XML: {e}")
            return

        points = []

        # Start
        salida = root.find('./vuelta:lugar_salida/vuelta:coordenadas', self.ns)
        if salida is not None:
            alt = float(salida.find('vuelta:altitud', self.ns).text)
            points.append((0.0, alt, "Salida"))

        # Hitos
        hitos = root.findall('./vuelta:hitos/vuelta:hito', self.ns)
        for hito in hitos:
            nombre = hito.find('vuelta:nombre_hito', self.ns).text
            dist = float(hito.find('vuelta:distancia', self.ns).text)
            alt = float(hito.find('vuelta:coordenadas/vuelta:altitud', self.ns).text)
            points.append((dist, alt, nombre))

        # Meta
        meta = root.find('./vuelta:lugar_meta/vuelta:coordenadas', self.ns)
        total_dist = float(root.find('./vuelta:longitud', self.ns).text)
        if meta is not None:
            alt = float(meta.find('vuelta:altitud', self.ns).text)
            points.append((total_dist, alt, "Meta"))

        points.sort(key=lambda x: x[0])  # Sort by distance just in case

        # Generate SVG
        width = 800
        height = 400
        margin_x = 50
        margin_y = 50

        max_dist = max([p[0] for p in points]) if points else 100
        max_alt = max([p[1] for p in points]) if points else 1000

        scale_x = (width - 2 * margin_x) / max_dist if max_dist > 0 else 1
        scale_y = (height - 2 * margin_y) / max_alt if max_alt > 0 else 1

        with open(self.svg_file, 'w', encoding='utf-8') as f:
            f.write('<?xml version="1.0" encoding="UTF-8"?>\n')
            f.write(f'<svg width="{width}" height="{height}" xmlns="http://www.w3.org/2000/svg">\n')
            
            # Polyline for altimetry
            polyline_points = []
            polyline_points.append(f"{margin_x},{height - margin_y}") # Start at bottom left
            for dist, alt, name in points:
                x = margin_x + dist * scale_x
                y = height - margin_y - alt * scale_y
                polyline_points.append(f"{x},{y}")
            polyline_points.append(f"{margin_x + max_dist * scale_x},{height - margin_y}") # End at bottom right
            
            pts_str = " ".join(polyline_points)
            f.write(f'  <polyline points="{pts_str}" fill="rgba(255, 0, 0, 0.5)" stroke="red" stroke-width="2"/>\n')

            # Axes
            f.write(f'  <line x1="{margin_x}" y1="{height - margin_y}" x2="{width - margin_x}" y2="{height - margin_y}" stroke="black" stroke-width="2"/>\n')
            f.write(f'  <line x1="{margin_x}" y1="{height - margin_y}" x2="{margin_x}" y2="{margin_y}" stroke="black" stroke-width="2"/>\n')

            # Labels and vertical lines
            for dist, alt, name in points:
                x = margin_x + dist * scale_x
                y = height - margin_y - alt * scale_y
                f.write(f'  <line x1="{x}" y1="{height - margin_y}" x2="{x}" y2="{y}" stroke="gray" stroke-dasharray="4"/>\n')
                f.write(f'  <text x="{x}" y="{height - margin_y + 20}" font-size="12" text-anchor="middle">{dist} km</text>\n')
                f.write(f'  <text x="{x}" y="{y - 10}" font-size="12" text-anchor="middle" transform="rotate(-45 {x},{y-10})">{name} ({alt}m)</text>\n')

            f.write('</svg>\n')
        print(f"File {self.svg_file} generated successfully.")

if __name__ == "__main__":
    generator = AltimetriaGenerator('etapaEsquema.xml', 'altimetria.svg')
    generator.generate()

