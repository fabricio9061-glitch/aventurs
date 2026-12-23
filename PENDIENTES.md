# Pendientes de Aventurs: qué falta hacer

Este archivo está escrito para una IA o cuenta que **no vio ninguna charla anterior**. Todo lo que hace falta saber está acá y en `AGENTS.md`. Anibal es quien dirige el juego y decide.

Escrito el 22/12/2026 con el juego en la v3.305.0. Si ya pasó tiempo, mirá `CHANGELOG.md`: puede que algo de esto ya esté hecho.

**Resumen en orden:**

| # | Qué | Estado |
|---|---|---|
| 1 | Jefes nuevos de nivel bajo (1 al 15) | **Hecho** en la v3.307.0 |
| 2 | La pantalla que a veces se pone toda negra | Pedido por Anibal. Se buscó y no se encontró la causa |
| 3 | Efectos de guarida para los otros 62 jefes | Aprobado por Anibal. Hechos 17 de 79 |
| 4 | Ideas que se le ofrecieron | **No empezar sin su ok** |

---

## Reglas para cada cambio

Antes de tocar nada leé `AGENTS.md` entero. Lo que más se olvida:

1. **Traé lo último de `main`** antes de empezar y antes de subir. Otras cuentas suben cosas a la vez. Nunca pises ni reviertas lo que hizo otro, sobre todo el arte.
2. **Mirá los PR abiertos.** Al escribir esto está abierto el 239 (v3.306.0, qué botín suelta cada criatura). Toca botín y trofeos: si entra antes que lo tuyo, los jefes nuevos tienen que seguir sus reglas.
3. **Versión siguiente libre**, en `js/app.js` (el `console.log`) y `js/views/shell.js` (la `version-pill`). Después corré `node tools/versionar.js`, que arregla solo los `?v=` de `index.html`. No los cambies a mano.
4. **Sección nueva arriba en `CHANGELOG.md`**, en español simple.
5. Si cambia algo que tiene que ser igual en las dos compus del grupo (criaturas, reglas), subí `VERSION` en `js/net/party.js`.
6. Tope de nivel **40**. Los datos se escriben en la escala vieja (1 a 50) y `js/data/seed-tope40.js` los pasa. **Del 1 al 20 las dos escalas son iguales**, así que para los jefes bajos el número que escribís es el que se ve.
7. No cambies nombres existentes sin permiso y no copies nombres de otros juegos. Sin scroll en las ventanas. Nada se debe ver pixelado.
8. El mapa no muestra lugares ni criaturas que el jugador todavía no exploró.
9. Hablale a Anibal en español con voseo, corto y simple (no es técnico). Al subir, decile que recargue con F5, qué versión tiene que ver y que su hermano también recargue.

---

## 1. Jefes nuevos de nivel bajo — HECHO en la v3.307.0

Los 7 están en `js/data/seed-jefes-bajos.js` (guarida, botín, objeto único y misión): Colmillo Viejo (1), Rata Reina (2), Malvo el Tuerto (4), Mantícora Madre (7), Capitán Sal Negra (9), Bruja de la Ciénaga (12) y Basilisco Rey (14). Con ellos hay 5 jefes del 1 al 5, 6 del 6 al 10 y 8 del 11 al 15; en total, 79.

- Ganan entre 53 y 75 de cada 100 peleas (`tools/jefes-todo.js`). Los jefes viejos de ese tramo siguen más difíciles que eso (la v3.291.0 les devolvió la vida a pedido de Anibal): no los cambies sin preguntarle.
- Para agregar otro jefe, copiá uno de estos: buscá su id (por ejemplo `rata_reina`) y el de su guarida (`cloacas_pueblo`) en todo el proyecto y vas a ver cada lugar que hay que tocar. Después corré `node tools/versionar.js`.
- Arte: figura 384 px en `assets/figuras-b/` (y su id y recorte en `js/core/figuras-b.js`), fondo 1020×408 en `assets/escenarios/<guarida>.webp`, trofeo y objeto único en `assets/objetos-b/`.

## 2. La pantalla que se pone negra

**Qué dijo Anibal (21/12):** "Por alguna razon a veces se pone negra la pantalla". Y aclaró que todo se pone negro de la nada: la pantalla entera, también la barra de arriba.

**Qué se probó sin que pasara:** 15 peleas solo, grupos de 2 y de 6, las 18 razas, 131 zonas, los 72 jefes y unos 2.000 clics al azar. Ningún error en la consola.

**Sospecha, sin confirmar:** el navegador se queda sin memoria de video por la cantidad de imágenes y efectos.

**Qué falta preguntarle:** qué navegador usa, si vuelve sola al mover el mouse o cambiar de pestaña o solo con F5, qué estaba haciendo, y una captura si puede. No digas que está arreglado sin haber visto el problema.

---

## 3. Efectos de guarida para los demás jefes

En la pelea con algunos jefes, el lugar hace algo cada 3 rondas y avisa una ronda antes (al Rey Goblin se le cae el techo de chatarra, por ejemplo). Anibal aprobó el plan ("me gusta asi hazlos"): empezar con 10 y sumar los demás de a poco.

- **Hechos (10):** Rey Goblin, Reina Araña, Ent Anciano, Lich, Señor vampiro, Kraken, Fénix Ancestral, Rey de la Escarcha, Reina de las Sombras y Balrog.
- **Faltan:** los otros 62. Los 7 jefes de la v3.307.0 ya lo tienen.
- **Dónde:** `LAIRS` en `js/systems/guaridas-fx.js`. Cada uno es una entrada con nombre, aviso, golpe, qué pasa si no resistís y qué pasa si resistís.
- Que cada efecto tenga que ver con el lugar y no se repita. Hacen más difícil la pelea: medí al jefe antes y después.

---

## 3b. Fondos de pelea propios para 33 lugares (faltan créditos de Higgsfield)

Estos lugares usan una copia del fondo de otro lugar (mismo archivo). Anibal quiere que cada uno tenga el suyo, en estilo B. Cuesta 1 crédito cada uno (flux_3_image, 21:9, 768sq; prompt "Wide side-view 2D pixel art battle background ... bottom third wide flat open floor, empty in the middle ... No characters, no text, no UI"), recortado a 1020×408 en `assets/escenarios/<id>.webp`, y sumando `<id>: 7` en `NEW_ART` de `js/views/pelea-fondo.js` para que el navegador lo baje de nuevo.
- Espacio: hangar_ruinas, conductos_ventilacion, laboratorio_contaminado, camara_huevos, puerto_orbital, campo_drones, torre_enlace, criaderos, selva_cristal, barranco_huesos, cementerio_trofeos, altar_sangre, observatorio_abandonado, estacion_cuarentena, senal_perdida, eclipse_perpetuo, fragmento_realidad, colonia_ares, canales_marte, minas_fobos, ciudad_marciana.
- Asgard: alfheim, nidavellir, pozo_wyrd, puertas_valhalla, vanaheim, yggdrasil.
- Jardín de los Titanes: puerta_jardin, huerta_titanes, lecho_titanes, estanque_rocio, nenufar_sapo, hormiguero_rojo.
- Ya hechos en v3.309.0: nido_parasitario, templo_cazador, trono_marte, ojo_del_universo, estacion_abandonada, orbita_marte, planeta_caceria.
- Para ver cuáles siguen repetidos: `md5sum assets/escenarios/*.webp | sort` y buscar huellas iguales.

## 4. Ofrecido a Anibal: no empezar sin su ok

Son ideas que se le mostraron y que no pidió ni aprobó.

**Peleas**
- Emparejar la dificultad de los jefes (los números de hoy están en el punto 1).
- Debilidades por criatura: el troll no se regenera si lo quemás, la momia arde.
- Trucos por tipo de arma: las hachas alcanzan a dos, las mazas derriban. Desde la v3.303.0 el crítico ya cambia según el arma.
- Desventaja (tirar dos dados y quedarse con el peor).
- Enjambres, y grupos de enemigos armados según su experiencia.
- Que los jefes puedan resistir algunos estados a la fuerza ("resistencia legendaria").
- Criaturas que recuerden cómo peleaste, que huyan o pidan ayuda.

**Dibujos**
- Rehacer la figura de la Dominación (Cielo) con más alas y un cetro con rayos.
- Íconos de dos poderes del Infernal que cambiaron y siguen con el dibujo viejo: "Diablillo del abismo" (`lanza_infierno`) y "Cadenas del infierno" (`juicio_llamas`), en `js/core/poder-arte.js`.
- Unos 55 íconos viejos sin dibujo nuevo (grupo, tilde, reloj de arena, candado, flechas).

**Juego en general**
- Antitrampa: hoy se puede cambiar todo desde la consola del navegador.
- Chat de grupo.
- Que el botín quede en el suelo si la mochila está llena. Hoy se pierde.
- Subir el precio de la receta del Elixir de vida (`r39_elixir_vida`), que quedó muy barata.
- Motor gráfico (PixiJS): Anibal preguntó si se podía y se le pasó un plan, nada más.
- Probar la Plaza entre dos compus de verdad: solo se probó simulada.

---

## No volver a proponer

Anibal ya lo descartó o lo hizo sacar:
- Golpes o acciones legendarias de los jefes.
- Que la armadura sume a la defensa ("Armadura dejalo como esta").
- La aguja para golpear a tiempo, Apuntar, Cubrirse y el anillo.
- Las que figuran como rechazadas en `AGENTS.md`.

## Ya está hecho, no repetir

- El Espacio y Marte (v3.213.0), el Cielo y los siete pecados como jefes (v3.212.0), con sus animaciones.
- Los íconos de los poderes del 41, 45 y 49 (v3.222.0).
- El ángel contra los jefes altos (v3.223.0). Es un soporte: no subirle el daño directo.
- Las ventanas lentas (v3.221.0).
- Una habilidad propia para cada criatura y un truco a media vida para cada jefe (v3.237.0).
- El fondo propio de la zona Tronos del Cielo.
