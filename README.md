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

## Mundo persistente y orientación
- El escenario principal y el minimapa utilizan el mismo sistema local de coordenadas.
- El minimapa permanece visible durante el juego y marca al jugador y los puntos de referencia principales.
- Las geometrías de OpenStreetMap y OPAMSS se guardan en caché local del navegador después de una carga correcta; si el servicio externo no está disponible en visitas posteriores, se intenta reutilizar esa copia.
- La posición del jugador sigue el mismo mundo geográfico, no se reconstruye una cuadrícula nueva al desplazarse.

## Estado y limitaciones
Esta versión incorpora coordenadas reales de referencia para los hitos principales y carga dinámica de geometrías OSM/OPAMSS. La ubicación de varios hitos secundarios y la malla de respaldo siguen siendo aproximadas; todavía no se ha verificado visualmente en Safari ni se ha validado parcela por parcela contra el catastro. Faltan interiores, colisiones basadas en huellas, navegación, guardado persistente, sonido, animaciones y optimización de rendimiento.
