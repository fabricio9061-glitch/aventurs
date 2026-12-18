# Nota para cualquier IA que trabaje en este repo

Aventurs es el juego de Anibal: un RPG narrativo por turnos en el navegador, en español latino,
hecho con HTML, CSS y JavaScript puro (sin frameworks, sin bundlers), publicado con GitHub Pages
desde `main`. Se juega solo o en grupo de hasta 4 por PeerJS.

Leé esto entero antes de tocar algo. Está separado en tres partes:
**1. Reglas**, **2. Cómo está hecho**, **3. Lo que falta**.

---

## 1. Reglas

### Cómo hablarle a Anibal
- En español, con **voseo** (vos, tenés, fijate), **corto** y **paso a paso**.
- Al terminar una versión: decile que ya está subida, que haga **Ctrl+F5** en un par de minutos,
  que se fije el número de versión y que su hermano también actualice (Ctrl+F5), porque juegan en grupo
  y las dos copias tienen que ser iguales.

### Antes de tocar nada
- **Bajá lo último de `main` y mirá los commits nuevos.** Anibal sube cambios propios a mano
  (también hechos con otras IA). **Nunca pises ni reviertas lo que él hizo**, sobre todo sus
  dibujos (`js/core/bestiario-*.js`, `npc-arte.js`, `razas-arte.js`, `assets/figuras/`, `assets/escenarios/`).
  Si algo suyo molesta (bordes, fondos), se arregla al cargarlo en runtime, sin tocar sus archivos
  (ver `js/core/sprites-limpieza.js` y `unmatte()` en `sprites.js`).
- **No cambies ningún nombre** (criaturas, NPC, lugares, objetos) sin permiso explícito de Anibal.
  Lo que él editó a mano en `js/data/` es decisión suya.
- No uses nombres ni personajes de otros juegos u obras.

### Reglas del juego que Anibal decidió (no cambiarlas sin su ok)
- **Sin topes de acumulación**: ningún efecto, pasiva o carga tiene máximo
  (`STACK_MAX = Infinity` en `js/core/balance.js`). Las pasivas se activan siempre que se cumple su
  condición, no por recarga de turnos, salvo que la descripción diga "cada X turnos".
  Excepciones ya acordadas: jefes aturdidos máximo 1 turno; robo de vida y espinas tope 0.9.
- **Solo PC.** No optimizar para celular ni sacar capturas de celular.
- **Sin scroll.** Todo tiene que entrar en la pantalla (`css/sin-scroll.css`). Si no entra, paginar
  o achicar, no scrollear.
- **El juego nunca tiene final.** Se va actualizando siempre: nada de "último jefe" ni "fin".
- **No hay clases** (guerrero/mago/híbrido se sacaron en v3.65.0): cada raza tiene su perfil
  (`A.Balance.profileOf`). Igualar razas respetando el estilo de cada una (unas pegan, otras curan
  o protegen en grupo); no darles a todas lo mismo.
- **Nada de daño que crece por ronda** (Concentración/Ritmo se sacaron en v3.74.0).
- **Hechizos restan la armadura entera** (mínimo 1). Alientos/áreas con `o.half` siguen con media.
- **Mascotas**: una más rara nunca puede tener peores números que una de rareza más baja al mismo
  nivel. Si una se pasa, se sube a las demás, no se baja a la fuerte (kitsune, unicornio).
  La mascota solo se revive con hierba de la vida.
- **Jefes**: no bajarles la vida para compensar invocaciones más fuertes.
- **Duelos**: no quitan vida real: al terminar, la vida y el maná vuelven a como estaban antes del duelo (v3.175.0; antes, desde v3.84.0, quedaban como terminó).
- **Plaza (mundo compartido) es con PeerJS.** No volver a proponer Firebase ni servidor propio salvo
  que él lo pida.
- **Ideas rechazadas, no volver a proponerlas**: acampar, elegir camino, clima (ideas de viaje).
- **Steam**: solo consulta, falta mucho; no empezar nada.
- **No dibujar criaturas/personajes con código para reemplazar el arte**: Anibal hace el arte él
  mismo. Lo que sí se hace: efectos, íconos, fondos, limpieza.

### Cómo se entrega cada versión
1. Rama nueva desde `main` actualizado, cambios, y **PR a `main`**. Anibal aprueba rápido; si algo
   bloquea el merge, pedile el ok.
2. Subí el número de versión (X.Y.Z) en los tres lugares:
   - `js/app.js` (el `console.log('[Aventurs] vX.Y.Z')`)
   - `js/views/shell.js` (la `version-pill`)
   - `index.html`: el `?v=` de todos los css/js →
     `sed -E "s#\?v=[0-9.]+#?v=NUEVA#g" index.html`
3. Agregá la sección arriba de todo en **`CHANGELOG.md`** (no en el README), en lenguaje de
   jugador, corto.
4. **Si cambian reglas o mensajes del grupo** (cualquier cosa que tenga que ser igual en las dos
   compus), subí `VERSION` en `js/net/party.js` y anotala en el comentario de al lado.
   Si otro trabajo en paralelo tomó el mismo número (de versión o de Party VERSION), usá el siguiente libre.
5. Si cambiás un fondo de pelea, subí su `?v=` en `NEW_ART` de `js/views/pelea-fondo.js`.
6. Si agregás una poción, dale su frasco en la tabla `BREWS` de `js/core/item-sprites.js`.
7. Si agregás un dibujo de habilidad en `js/views/firmas-fx.js`, revisá que no se sume además al
   efecto genérico (`A.SignFx.owns`).
8. Cuando un cambio toca equilibrio, **medí antes y después** (ver "Pruebas").
9. Cuando haya que elegir un diseño, Anibal prefiere ver **bocetos (A, B, C, D)** en imágenes y elegir.

---

## 2. Cómo está hecho

El detalle de carpetas y archivos está en [README.md](README.md). Lo más importante:

- `index.html` carga todo en orden con `<script>` comunes; todo cuelga de `window.Aventurs` (`A`).
- `js/core/` utilidades, `balance.js` (todas las fórmulas), `state.js` (la partida), `sprites.js`
  (dibujos; usa el arte de Anibal de `bestiario-*.js` y `assets/figuras/*.webp` antes que los
  "planes" viejos), `item-sprites.js` + `item-disenos.js` (objetos e íconos), `sonido.js`
  (todo el sonido y la música con WebAudio, sin archivos).
- `js/data/seed-*.js` todo el contenido (razas, lugares, criaturas, objetos, hechizos, misiones,
  NPC, jefes...). Las misiones mantienen ids viejos y el orden de `chapter`.
- `js/systems/` las reglas. La pelea está partida en `combat*.js`, que comparten funciones en
  `A._pelea`. `tactics.js` + `identidad.js` = cómo piensa y qué trucos tiene cada criatura.
- `js/net/` `link.js` (conexión), `party.js` (grupo), `plaza.js` (mundo compartido), `trade.js`
  (intercambio). `js/vendor/peerjs.min.js`.
- `js/views/` las pantallas (pelea, mapa, NPC como libro, ficha, grupo/campamento, efectos).
- `css/` muchos archivos por tema; el orden en `index.html` importa (el último pisa).
- `assets/` imágenes de Anibal: figuras HD, fondos de pelea (`escenarios/`), fichas.
- Partida en `localStorage` (hasta 6 personajes por cuenta).

### Correrlo
```
python3 -m http.server 8000      # y abrir http://localhost:8000
```
Para fotos o pruebas con Playwright usá **http, no `file://`**: con `file://` las figuras HD no cargan
y se ve todo borroso.

Para probar desde Playwright: crear cuenta con `[data-lg-do=create]`, personaje con `#btn-create`,
después `A = window.Aventurs` y por ejemplo `A.Combat.start({ enemies: [...] })`. En pelea, esperá a que
`c.turnStartedFor === round + ':' + idx` antes de actuar.

### Pruebas de equilibrio (Node, usan el motor real)
```
node tools/equilibrio.js --rapido     # razas entre sí
node tools/hordas.js                  # cada raza contra grupos
node tools/jefes.js                   # cada jefe contra varios héroes
node tools/grupo.js --heroes=humano,orco --jefes=kraken --mas=0,1,2
node tools/mascotas.js --niveles=12 --rachas=300
```
Tardan unos minutos; con `--guardar` / `--comparar` se ve el antes/después. Corré en paralelo en
copias de la carpeta.

### Grupo y Plaza
Se prueban con un PeerJS falso (reemplazar `window.Peer` en la página) y 2-3 páginas de Playwright.
Nunca se probó de verdad entre dos compus distintas.

---

## 3. Lo que falta

### Ofrecido a Anibal, esperando que elija (no empezar sin su ok)
- **Antitrampa**: hoy se puede revivir o cambiar todo desde la consola (`window.Aventurs.State.player`).
  Opciones dadas: esconder de la consola, sellar el guardado, que el anfitrión mande.
- **Chat de grupo**: burbuja abajo a la derecha + globito sobre el personaje.
- **Botín que no se pierde con la mochila llena**: que quede en el suelo. Hoy cofres y botín se pierden
  si no entran (las misiones ya avisan y no se entregan).
- **Criaturas 10/10**: que recuerden cómo peleaste, que huyan o pidan ayuda.

### Para terminar o revisar
- **Prueba real de la Plaza** (mundo compartido) entre dos compus distintas: solo se probó simulado.
- **~55 íconos viejos** sin dibujo nuevo (grupo, tilde, reloj de arena, huella, candado, flechas...).
  Se dibujan con `tools/iconos-pintar.py` si Anibal los marca.
- **Igualar razas una por una** (respetando el estilo de cada una), con `tools/equilibrio.js`.
- Receta barata del Elixir de vida (`r39_elixir_vida`, mandrágora + vendaje) sigue igual aunque el
  elixir ahora vale mucho más: preguntarle si la sube.
- El morado de la interfaz quedó solo para magia, maldición, épicos y jefes; si aparece morado en
  ventanas comunes, pasarlo a cuero/madera (paleta elegida en v3.151.0).

### Ideas viejas
- Mundo online "de verdad" (con servidor): por ahora se eligió la Plaza con PeerJS.
