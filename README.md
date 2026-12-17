# Mi Taller — Ruta del emprendimiento

Aplicativo web para que un joven organice su taller de motos: mercado, números, ruta de 90 días, capacitación y una guía en lenguaje simple. **Todo se guarda en el teléfono o laptop; no hay backend ni cuentas.**

**App en línea:** https://nelsonojeda78.github.io/mi-taller/

## Qué incluye

| Módulo | Para qué |
|---|---|
| **Hoy** | Próximo paso, avance, semáforo para pedir el crédito y KPIs clave. |
| **Ruta** | 15 tareas en 90 días, agrupadas por semana, con progreso medible. |
| **Mercado** | 5 competidores, 3 precios por servicio, 15 entrevistas y piloto de 10–20 servicios. |
| **Números** | Simulador con sliders, dashboard con velocímetros, pasteles, barras y caja mes a mes. |
| **Aprender** | 8 módulos de capacitación y conceptos clave (ticket, margen, punto de equilibrio, caja). |
| **Mi negocio** | Nombre, ciudad, etapa, idea en una frase, nombres sugeridos, exportar/importar datos. |
| **Guía** | El plan base en secciones + descarga del PDF y del Excel. |

## Personalización

- El nombre del taller, tu nombre, la ciudad, la etapa y el oficio son editables.
- El onboarding no impone nombre: arranca con “Mi taller” y ofrece ideas.
- Avisa si el nombre contiene “Servicio Motorizado Andrés” (competidor existente) o marcas de motos.
- Tareas, competidores, precios, entrevistas y servicios son editables.

## Números

El modelo replica el plan base: 45 servicios/mes, ticket $25, costo variable $10, 0,5 restauración/mes, costos fijos $200, crédito de $3.000 a 36 meses, sueldo de $500 desde el mes 4 y apoyo familiar de $500/mes por 3 meses (aparte del aporte de $1.000).

- Inversión recomendada: $3.860.
- Caja al mes 12: $2.531,69.
- Punto de equilibrio: 46,7 servicios/mes con 0,5 restauración; 53,4 sin restauración.
- El $12.000/año proyectado (40 servicios/mes) está por debajo del equilibrio.

Los valores son hipótesis hasta que se llenen las hojas de mercado y el piloto. **No es una recomendación de inversión ni garantiza rentabilidad.**

## Uso local

No requiere build. Sirve los archivos con cualquier servidor estático:

```bash
python -m http.server 8899
# abrir http://127.0.0.1:8899/
```

El service worker necesita HTTP/HTTPS (no `file://`). En GitHub Pages funciona como PWA: después de la primera visita queda disponible sin conexión y se puede agregar a la pantalla de inicio.

## Archivos

```
index.html              shell de la app
styles.css              estilos responsive
data.js                 tareas, módulos, competidores, guía y estado inicial
charts.js               gauges, donuts, barras y línea (SVG propio, sin librerías)
app.js                  estado, cálculos, vistas, eventos y localStorage
sw.js                   service worker (cache offline)
manifest.webmanifest    PWA
plan.pdf                plan base (9 páginas)
modelo.xlsx             modelo financiero editable
icon-*.png, favicon     íconos
```

## Privacidad

- localStorage únicamente.
- No hay backend, analítica ni peticiones a servidores propios.
- No se pide cédula, dirección, teléfono ni correo.
- Exportar/importar JSON es manual; el archivo queda donde el usuario lo guarde.

## Publicación

Repositorio: `nelsonojeda78/mi-taller`. Publicar con GitHub Pages desde la raíz de la rama `main`.

## Créditos y fuentes del plan

- CNE — La Libertad: 112.247 habitantes (Censo 2022).
- CINAE — Santa Elena: 22.789 motocicletas (dic-2025).
- Ecuador Negocios — competidor “Servicio Motorizado Andrés”.
- Brújula de Negocio — categoría “Oficios, reparación y mantenimiento”.

> Herramienta educativa de planificación. No es asesoría legal, contable ni financiera.
