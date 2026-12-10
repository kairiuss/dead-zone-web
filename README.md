# DEAD ZONE WEB — Centro Histórico (build cartográfico)

Juego web isométrico de supervivencia para Safari en iPhone horizontal.

## Base cartográfica
- El origen del sistema local es Plaza Gerardo Barrios (13.69762, -89.19118).
- Los puntos emblemáticos se convierten de latitud/longitud a metros mediante una proyección local equirectangular para el área del Centro Histórico.
- Al iniciar, el juego intenta cargar vías y huellas de edificios desde OpenStreetMap mediante Overpass API. Si el servicio no responde, utiliza una malla de respaldo aproximada.
- También intenta cargar polígonos de inmuebles de valor histórico-cultural desde el servicio ArcGIS REST de OPAMSS (capa 1282), con sus niveles de intervención, estado de conservación y condición de abandono cuando están publicados.
- Atribución cartográfica visible: © OpenStreetMap contributors. Datos patrimoniales: OPAMSS / Ministerio de Cultura, según metadatos de la capa.

## Fuentes y licencias
- OpenStreetMap: https://www.openstreetmap.org/copyright — datos bajo ODbL; se conserva atribución en el juego.
- OPAMSS Geoportal: https://geovisor.opamss.org.sv/geoportalchss/
- Servicio patrimonial OPAMSS: https://geovisor.opamss.org.sv/server/rest/services/Geoportal_OPAMSS_CHSS/FeatureServer/1282
- El mapa no utiliza ni copia teselas/imágenes de Google Maps. Google Maps puede servir como referencia visual de comprobación; las geometrías vectoriales del juego proceden de fuentes abiertas y oficiales citadas arriba.

## Lugares de referencia
Catedral Metropolitana, Plaza Gerardo Barrios, Palacio Nacional, BINAES, Plaza Libertad, Teatro Nacional, Plaza Morazán, Iglesia El Rosario, Mercado Central, Mercado Ex-Cuartel, Iglesia El Calvario, Basílica Sagrado Corazón y Parque San José.

## Controles
Joystick para moverse; CORRER para acelerar; ATACAR para golpear; SAQUEAR cerca de edificios; MOCHILA para comer y beber.

## Publicación
Activa GitHub Pages en Settings → Pages → Deploy from a branch → main → /(root). Abre la URL HTTPS en Safari y usa Compartir → Añadir a pantalla de inicio.

## Atlas de terreno
- Se añadió `assets/terrain/terrain_atlas.svg`, un atlas original de cuatro celdas isométricas: asfalto agrietado, calzada con doble línea amarilla, acera de concreto y pavimento de plaza.
- El motor carga el atlas y lo usa para texturizar las bandas de calles y aceras del mapa de respaldo, además del suelo de las plazas.
- Si el recurso no carga, el juego conserva el renderizado vectorial de respaldo.

## Mundo persistente y orientación
- El escenario principal y el minimapa utilizan el mismo sistema local de coordenadas.
- El minimapa permanece visible durante el juego y marca al jugador y los puntos de referencia principales.
- Las geometrías de OpenStreetMap y OPAMSS se guardan en caché local del navegador después de una carga correcta; si el servicio externo no está disponible en visitas posteriores, se intenta reutilizar esa copia.
- La posición del jugador sigue el mismo mundo geográfico, no se reconstruye una cuadrícula nueva al desplazarse.

## Estado y limitaciones
Esta versión incorpora coordenadas reales de referencia para los hitos principales y carga dinámica de geometrías OSM/OPAMSS. La ubicación de varios hitos secundarios y la malla de respaldo siguen siendo aproximadas; todavía no se ha verificado visualmente en Safari ni se ha validado parcela por parcela contra el catastro. Faltan interiores, colisiones basadas en huellas, navegación, guardado persistente, sonido, animaciones y optimización de rendimiento.


## Paquete de objetos urbanos
- `assets/props/urban_props_atlas.svg`: atlas SVG original 4×4 con farola, poste eléctrico, banco, contenedor, papeleras, señal ALTO, barricada, sacos de arena, sedán abandonado, furgoneta, puesto de mercado, cajas/pallet, jardinera, maleza, escombros, hidrante y cono vial.
- `game.js` carga el atlas y dibuja los objetos en coordenadas persistentes alrededor de Plaza Gerardo Barrios; el paquete se mantiene en el mismo sistema de coordenadas que el jugador y el mapa.
- Los objetos son decorativos por ahora: todavía no tienen colisión, interacción ni daño físico.


## Paquete de fachadas detalladas — v1
- `assets/buildings/facade_atlas.svg` contiene cuatro fachadas originales: comercio colonial, edificio de ladrillo, fachada moderna acristalada inspirada en BINAES y edificio institucional.
- `game.js` carga el atlas y sustituye el dibujo geométrico simplificado de los hitos por sprites de fachada: BINAES, Palacio Nacional, Catedral, Teatro, mercados e iglesias.
- Las fachadas se dibujan en coordenadas del mundo, siguiendo la cámara y el sistema de localización del juego.
- Es una primera pasada de fachada frontal 2.5D; aún no representa edificios completos con interiores, tejados navegables, colisiones o perspectiva por cada lado. Debe probarse visualmente en Safari y ajustarse a escala.
