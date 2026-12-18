# El Espacio y Marte

**Diseño integrado al mapa en v3.205.0.** Cuatro destinos ya permiten viajar. Los otros 28 se muestran con candado y caminos tenues en la capa visual. Los 36 tramos de la tabla corresponden al diseño completo.

![Cinco sectores del Espacio conectados por la Luna Rota](Aventurs-Marte.svg)

## Recorrido

El Camino de las Estrellas lleva a la Luna Rota. Desde ahí se puede elegir cualquiera de los cinco sectores. Cada uno tiene seis puntos y una guarida con una sola entrada. La Colmena ofrece dos accesos desde la Luna Rota.

| Sector | Guarida | Jefe propuesto |
| --- | --- | --- |
| La Infestación | Nido parasitario | Reina del Enjambre |
| La Colmena | Núcleo de la Colmena | La Mente Colmena |
| La Cacería | Templo del Cazador | Cazador Primordial |
| La Anomalía | El Ojo del Universo | El que mira desde afuera |
| Marte | Trono de Marte | Emperador marciano |

## Habitantes de Marte

La propuesta distingue a los marcianos de los grises por la piel verde, las armas láser y la tecnología retrofuturista.

| Lugar | Encuentro propuesto |
| --- | --- |
| Órbita de Marte | Explorador marciano |
| Colonia Ares | Soldado marciano |
| Canales de Marte | Gusano rojo |
| Minas de Fobos | Minero mutante |
| Ciudad marciana | Guardia imperial |
| Trono de Marte | Emperador marciano |

## Conexiones del boceto

Todos los caminos son de ida y vuelta. Las filas muestran las salidas directas de cada punto.

| Sector | Lugar | Salidas |
| --- | --- | --- |
| Entrada | Camino de las Estrellas | La Luna Rota |
| Entrada | La Luna Rota | Camino de las Estrellas · Estación abandonada · Planeta de la Cacería · Puerto orbital · Campo de drones · Observatorio abandonado · Órbita de Marte |
| La Infestación | Estación abandonada | La Luna Rota · Hangar en ruinas · Conductos de ventilación |
| La Infestación | Hangar en ruinas | Estación abandonada · Laboratorio contaminado |
| La Infestación | Conductos de ventilación | Estación abandonada · Laboratorio contaminado |
| La Infestación | Laboratorio contaminado | Hangar en ruinas · Conductos de ventilación · Cámara de huevos |
| La Infestación | Cámara de huevos | Laboratorio contaminado · Nido parasitario |
| La Infestación | Nido parasitario | Cámara de huevos |
| La Colmena | Puerto orbital | La Luna Rota · Torre de enlace |
| La Colmena | Campo de drones | La Luna Rota · Criaderos |
| La Colmena | Torre de enlace | Puerto orbital · La Nave Nodriza |
| La Colmena | Criaderos | Campo de drones · La Nave Nodriza |
| La Colmena | La Nave Nodriza | Torre de enlace · Criaderos · Núcleo de la Colmena |
| La Colmena | Núcleo de la Colmena | La Nave Nodriza |
| La Cacería | Planeta de la Cacería | La Luna Rota · Selva de cristal · Barranco de huesos |
| La Cacería | Selva de cristal | Planeta de la Cacería · Cementerio de Trofeos |
| La Cacería | Barranco de huesos | Planeta de la Cacería · Altar de sangre |
| La Cacería | Cementerio de Trofeos | Selva de cristal · Altar de sangre |
| La Cacería | Altar de sangre | Barranco de huesos · Cementerio de Trofeos · Templo del Cazador |
| La Cacería | Templo del Cazador | Altar de sangre |
| La Anomalía | Observatorio abandonado | La Luna Rota · Estación de cuarentena · Señal perdida |
| La Anomalía | Estación de cuarentena | Observatorio abandonado · Eclipse perpetuo |
| La Anomalía | Señal perdida | Observatorio abandonado · Fragmento de realidad |
| La Anomalía | Eclipse perpetuo | Estación de cuarentena · Fragmento de realidad |
| La Anomalía | Fragmento de realidad | Eclipse perpetuo · Señal perdida · El Ojo del Universo |
| La Anomalía | El Ojo del Universo | Fragmento de realidad |
| Marte | Órbita de Marte | La Luna Rota · Colonia Ares · Canales de Marte |
| Marte | Colonia Ares | Órbita de Marte · Minas de Fobos |
| Marte | Canales de Marte | Órbita de Marte · Ciudad marciana |
| Marte | Minas de Fobos | Colonia Ares · Ciudad marciana |
| Marte | Ciudad marciana | Minas de Fobos · Canales de Marte · Trono de Marte |
| Marte | Trono de Marte | Ciudad marciana |

## Nota para Claude

El mapa usa `assets/mapa/espacio.svg` como fondo transparente. La geometría y los cuatro destinos interactivos se alinean en `placeSpace` de `js/views/mapa-tierras.js`. Las coordenadas del SVG están en un plano de 2100 × 1860. Al activar un punto, quitá su marcador y los tramos correspondientes del fondo, y usá una ficha real y conexiones del juego en su lugar. Evitá duplicar los iconos o dejar candados en zonas activas. Actualizá la versión del fondo si lo cambiás. Quedan pendientes el contenido jugable, los enemigos, los jefes nuevos y las mecánicas de cada sector.

Conservá los identificadores de Camino de las Estrellas, La Luna Rota, La Nave Nodriza y Núcleo de la Colmena, junto con la llegada desde la Cumbre del Mundo. El boceto intercala dos recorridos entre la Luna Rota y la Nave Nodriza. Revisá las misiones y los viajes guardados antes de reemplazar ese tramo directo. Reutilizá la Mente Colmena y las criaturas espaciales existentes donde corresponda.
