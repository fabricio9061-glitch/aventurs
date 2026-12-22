# Nota para cualquier IA que trabaje en este repo

Aventurs es el juego de Anibal: un RPG narrativo por turnos en el navegador, en español latino,
hecho con HTML, CSS y JavaScript puro (sin frameworks, sin bundlers), publicado con GitHub Pages
desde `main`. Se juega solo o en grupo de hasta 10 por PeerJS (hasta 4 antes de v3.299.0).

Leé esto entero antes de tocar algo. Vale igual para Claude, ChatGPT o cualquier otra IA: varias trabajan en paralelo sobre `main`. Está separado en tres partes:
**1. Reglas**, **2. Cómo está hecho**, **3. Lo que falta**.

---

## 1. Reglas

### Cómo hablarle a Anibal
- En español, con **voseo** (vos, tenés, fijate), **corto** y **paso a paso**.
- Al terminar una versión: decile que ya está subida, que **recargue la página (F5)** en un par de minutos,
  que se fije el número de versión y que su hermano también recargue (F5), porque juegan en grupo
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
- **Ninguna criatura atraviesa armadura sin una habilidad que lo diga** (v3.269.0). Solo pasivas/activas con `pierce`/`halfArmor` o fases de jefe con `mods.pierce` (y su texto lo dice). La IA (tactics.js) ya no "busca el hueco".
- **Mascotas**: una más rara nunca puede tener peores números que una de rareza más baja al mismo
  nivel. Si una se pasa, se sube a las demás, no se baja a la fuerte (kitsune, unicornio).
  La mascota solo se revive con hierba de la vida.
- **Jefes**: no bajarles la vida para compensar invocaciones más fuertes.
- **Precisión y defensa acotadas** (v3.255.0): todos suman la mitad del nivel; el equipo suma hasta +4 y las mejoras temporales hasta +2 (`A.Balance.Acotada`). Criaturas: precisión nivel/2 + 2/3/4/5 y defensa nivel/2 + 10/11/12/13 (débil/normal/fuerte/jefe), puestas en `js/data/seed-precision.js`. No sumar precisión ni defensa por fuera de esa regla. Detalle en [docs/precision-acotada.md](docs/precision-acotada.md).
- **Jefes estilo D&D** (v3.281.0, Anibal eligió el plan): todos los jefes tienen la mitad de la vida y 1,5 veces el daño (`DND_BOSS` en `js/data/seed-precision.js`), así la pelea dura la mitad (unas 10-17 rondas con todo) y sigue en 50-75%. La armadura **queda como está** (resta daño): Anibal dijo "armadura dejalo como está". Detalle en [docs/combate-dnd.md](docs/combate-dnd.md). **v3.291.0: Anibal pidió devolverles la vida a todas** (`DND_BOSS.hp = 1`, el hp del FIX de antes, y las comunes sin el recorte de vida de la 3.255.0): los jefes quedan en ~20% de victorias; no se la bajes otra vez sin su ok. Excepción: **la Hidra** muerde 4d8+6 por cabeza porque Anibal lo pidió (v3.288.0); queda muy por debajo del 50% a su nivel, no la "arregles" sin su ok.
- **Equilibrio de equipo** (v3.303.0, Anibal eligió "todo como está"): `js/data/seed-equilibrio.js`. Armas comunes con crítico por tipo (`w.crit`: daga 2 = 18-20; arco, espada y lanza 1; hacha y martillo 0, pegan más); accesorios con daño/armadura/regen/maná fijos que suben con el nivel (`A.Accessories.scaleOf` = (nivel+5)/(nivel del accesorio+5)); pociones grandes con `effect.minPct` (curan dados o ese % de la vida/maná máxima); pergaminos de daño ×(nivel+5)/(nivel+5) hasta ×3 (`A.ItemFx.scrollScale`). Si sumás un arma, su tipo sale del id (`TYPES`). Las pociones con % hacen que los jefes del 31 al 40 pasen de ~22% a ~37% de victorias con todo: Anibal eligió dejarlas así, no las bajes sin su ok.
- **Duelos**: no quitan vida real: al terminar, la vida y el maná vuelven a como estaban antes del duelo (v3.176.0; antes, desde v3.84.0, quedaban como terminó).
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
   - `index.html`: **no** pongas el número de versión en los `?v=`. Corré `node tools/versionar.js`:
     le pone a cada css/js una huella de su contenido, así el navegador solo baja lo que cambió
     (v3.215.0). Si agregás un css/js nuevo, sumalo a `index.html` y corré lo mismo.
     Con esto alcanza con F5; Ctrl+F5 vuelve a bajar todo (juego e imágenes) y hace la carga lenta.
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
  Cada criatura tiene **algo propio** (v3.237.0, pedido de Anibal: "que cada criatura y jefe sea única"): las viejas en
  `firmas-criaturas.js`, las de los mundos nuevos en `firmas-mundos.js` (con `REMAP` para sacar lo que no les va y
  `TWIST` para que dos habilidades no hagan lo mismo), y cada jefe su truco a media vida en `PHASE` de `identidad.js`.
  Si sumás una criatura o un jefe, dale lo suyo ahí y no copies la habilidad propia de otra.
  **Destreza** (v3.243.0, pedido de Anibal: "que la pelea no sea solo tocar un botón"): `js/systems/combat-destreza.js` (reglas) y `js/views/combat-destreza.js` + `css/destreza.css` (lo que se ve). Golpe a tiempo (aguja al atacar), cubrirse a tiempo (anillo; apagado desde v3.245.0 con `RING_ON = false` porque Anibal dijo que era muy fácil parar los golpes), lo que va a hacer cada criatura (`e._intent`, lo calcula `A.Skills.forecast` y `enemyTurn` lo cumple) con la acción Cubrirse, y puntos débiles (`BODY` por familia). Sin apretar nada todo queda como antes, así los simuladores miden igual. Desde v3.245.0 la aguja también sale en técnicas y hechizos de daño, también los de área (`A.DexUI.useTech` / `castSpell`, `C.dexCtx`). Desde v3.248.0 la aguja tiene dificultad (`TIERS` en `js/views/combat-destreza.js`, `A.DexUI.attackLevel`), el dorado cambia de lugar y de tamaño, y si no frenás es roce (−40%). La tarjeta ya no muestra `e._intent` (Anibal no quiere saber qué va a hacer la criatura), aunque `enemyTurn` lo sigue usando. Desde v3.252.0 la aguja (`BAR_ON = false`), Apuntar y Cubrirse están apagados: la pelea vuelve a ser solo dados, como D&D. Apuntar está apagado (`AIM_ON = false` en `js/views/combat-destreza.js`): siempre se pega con `aim: 'lado'`; `BODY` y `AIM` quedan por si vuelve. El botón Cubrirse tampoco se muestra (las reglas `playerCover` siguen). Si sumás una familia nueva, dale sus puntos en `BODY`.
- **Dados 3D** (v3.280.0, v3.282.0 y v3.283.0, pedido de Anibal): `js/views/dado3d.js` dibuja dados de 4, 6, 8, 10, 12 y 20 caras en `<canvas>` (sin librerías). Al explorar, el D20 espera abajo de la escena y se tira con el click (`A.EscenaViva.waitDie`, en grupo rueda solo). En la pelea, `js/views/dados-mesa.js` + `css/dados-mesa.css` (`A.DiceTray`) es la cajita de abajo a la derecha: `A.DexUI.strike(done, lvl, dice)` y el Atacar de la mascota pasan por `A.DiceTray.gate`; se agarra apretando y al soltar los dados vuelan al medio del campo (`.cdt-table`, como en el Monopoly). Solo es lo que se ve: la tirada la hace el motor igual. `combat-fx.js` le pregunta a `A.DiceTray.claim(entry)` si el dado grande ya se tiró en la cajita (entonces aparece caído). v3.284.0: las habilidades de mascota tiran como en D&D (`foeSave` en skills.js: la criatura tira su d20 contra DC 11 para resistir efectos y esquivar alientos).
- **Tirar arrastrando** (v3.286.0, video de Anibal): `js/views/dado-lanzar.js` + `css/dado-lanzar.css` (`A.DiceThrow.start({ area, dice, header, onThrow })` y después `.land({ roll, bonus, total, dc, ok, verdict, faces })`). Física simple en pantalla, el dado al final se acerca y abajo hace la cuenta. La usan `event.js` (explorar; `body.dt-hold` esconde el resultado hasta que termina) y `dados-mesa.js` (la pelea; `entry._thrown` hace que combat-fx no muestre su dado del medio). El dado azul es el tono `base` de `dado3d.js` (el hueso de antes es `bone`). En la pelea (v3.290.0, "mejor en su cajita") va con `compact: true`: los dados ruedan y quedan dentro de la `.cdt-box` y la cuenta sale arriba de la cajita; las tiradas del enemigo y de los demás usan `felt` (un paño verde al lado de las acciones si no hay cajita). Los d6 de daño caen sin `flat` para que se vean como cubo. Desde v3.292.0 la barra de la pelea (`has-slots`, `A.DiceTray.slotsHtml()`) guarda dos lugares fijos: `.cb-dice-slot` (donde caen los dados de los demás) y `.cb-roll-slot` (la tarjeta con la cuenta, `o.card`); las filas del daño salen de `A.DiceThrow.rowsOf(entry)`.
- **Grupo de hasta 10** (v3.299.0, pedido de Anibal): `MAX_MEMBERS` en `js/net/party.js`. Del 5.º héroe en adelante las criaturas suben con `PARTY.perHeroBig` (`js/core/balance.js`), nunca hay más de 8 criaturas comunes en la arena (`maxEnemiesTop`) y el Kraken no pasa de 14 tentáculos. Con 5 equipos o más la pelea pasa a cuadrícula (`.is-horde`, `css/grupo-grande.css`): los equipos a la izquierda en filas de 4 debajo de la barra de turnos y las criaturas a la derecha. El panel Grupo, la columna "Tu grupo" y las caritas de a quién le das un objeto tienen su versión chica para más de 4.
- **Pantalla de pelea** (v3.297.0, Anibal eligió la mezcla de los bocetos A y C): `css/pelea-hud.css` (cargado al final) pone la escena de borde a borde con una franja abajo para las acciones y los dados; el nombre, la vida y los números van a los pies de cada figura sin tarjeta (desde v3.298.0) y los buffs arriba de la cabeza; Terminar turno y Lanzar/Usar son redondos. La barra de turnos de arriba a la izquierda queda como estaba.
- **Terminar turno** (v3.285.0, pedido de Anibal): el turno no se termina solo. `afterPlayerAction` deja `c.acted` (y `petCommand` deja `c.petActed`) y espera `A.Combat.playerEndTurn()` / la orden 'defend'. Solo si la vista puso `A.Combat.manualEnd(true)`: los simuladores siguen pasando el turno solos. Después de actuar solo se pueden usar objetos que no gastan el turno; huir fallido termina el turno.
- **Mascota con órdenes** (v3.257.0, pedido de Anibal: estilo compañero del explorador de D&D 2024): la mascota no tiene turno propio ni ataca sola. Va pegada detrás de su dueño en el orden (`gluePets` en `combat.js`) y cuando termina el héroe salen sus botones (`js/views/mascota-ordenes.js` + `css/mascota-ordenes.css`): Atacar, sus habilidades (`A.Skills.petOrders` / `petUse`) y "Terminar turno", que la deja defendiéndose (+4 de defensa hasta su próximo turno, `pet._defending`). La regla está en `C.petCommand` (`combat-aliados.js`) y en grupo pasa por la red como las demás acciones. Los simuladores le dan las órdenes con `petAI` de `tools/simulador.js` (`MASCOTA_IA=vieja` juega como antes, `MASCOTA_IA=defender` nunca le da órdenes).
- **Hechizos y objetos en la barra** (v3.261.0, pedido de Anibal: "que se vean como los botones de la mascota"): al tocar Hechizo u Objeto ya no se abre el cartel del cinturón: la barra de abajo cambia a botones grandes (`A.BeltUI` en `js/views/cinturon.js` + `css/cinturon-barra.css`, con las clases de la barra de la mascota) y la flecha Lanzar/Usar. El cartel viejo (`A.ModalViews['combat-spell'/'combat-item']`) queda por si algo lo abre.
- `js/net/` `link.js` (conexión), `party.js` (grupo), `plaza.js` (mundo compartido), `trade.js`
  (intercambio). `js/vendor/peerjs.min.js`.
- `js/views/` las pantallas (pelea, mapa, NPC como libro, ficha, grupo/campamento, efectos).
- `css/` muchos archivos por tema; el orden en `index.html` importa (el último pisa).
- `assets/` imágenes de Anibal: figuras HD, fondos de pelea (`escenarios/`), fichas.
- Partida en `localStorage` (hasta 6 personajes por cuenta).

### Sumar un mundo nuevo (no zonas sueltas: mundos enteros)
Un mundo tiene varias zonas, una aldea/base con NPC (herrero, posada), 7-11 misiones, 3-4 jefes, equipo propio y una **forma de llegar que tenga sentido** (cada mundo sale de un lugar relacionado: el Vacío por el Fin del Mundo, el Nácar bajando del Mar del Sur, Camelot por la Fortaleza Caída, Ginnungagap por el Fin del Mundo).
- Todo el mundo va en **su propio archivo** `js/data/seed-<mundo>.js` (mirá `seed-camelot.js` o `seed-nordico.js` como ejemplo), cargado en `index.html` **antes de `seed-jefes-ajuste.js` y `seed-trofeos.js`** (así los trofeos de jefes generan recetas).
- Tierra en el mapa: `js/views/mapa-tierras.js` (TERR, NAMES, FILL, BAND, arte). Los mundos que se entran por portal o barco son **islas** (`MapLands.ISLANDS`): quedan sueltas en el mar. Los demás se pegan al lugar del que salen, sin pisar otras tierras. El acomodo final lo hace `spreadOut` en `js/views/map.js`.
- **Tope de nivel 40** (v3.232.0, pedido de Anibal): `js/data/seed-tope40.js` corre al final de los seeds y pasa todo a la escala nueva (zonas, criaturas, equipo, objetos, hechizos, recetas, misiones y el "nivel N" de los textos). Del 1 al 20 no cambia; del 21 al 50 viejo se aprieta en el 21-40 (`A.Balance.Tope.lvNew`: 26->24, 35->30, 41->34, 45->37, 50->40). Las cuentas (vida, daño, precios, XP, poder del héroe) siguen en la escala vieja con `Tope.lvOld` / `Tope.effLevel(p)`: el 40 nuevo es el 50 de antes. **Los seeds se siguen escribiendo con la escala vieja (1-50)**; si escribís código que hace cuentas con un nivel o tier, pasalo por `Tope.lvOld` (o por las curvas de `A.Balance`, que ya lo hacen). Los poderes de escuela guardan su rango (r41) y se abren en `A.Schools.levelOf(rank)`.
- Mundos que ya hay (niveles nuevos, v3.233.0): Isla Calavera 20-23, Camelot 20-25, Reino de Nácar 22-25, Espacio y Marte 22-25 (el Ojo en el 40), El Otro Lado 26-29, Infierno 26-30 (Satanás 36), Jardín de los Titanes 30-32, Ginnungagap 32-34, Asgard 34-40, Cielo 35-39, el Vacío 33-40.
- **Jefes de nivel bajo** (v3.307.0, pedido de Anibal): `js/data/seed-jefes-bajos.js` tiene 7 jefes del nivel 1 al 14, cada uno con guarida, trofeo, objeto único y encargo (`sq_jefe_*`). Son 79 jefes en total. Un jefe con figura en `assets/figuras-b` no debe llevar `sprite: {...}` en el seed: con eso el juego lo toma como editado y muestra el dibujo viejo.
- **Jefes repartidos** (v3.233.0, pedido de Anibal): unos 14 jefes por cada tramo de 5 niveles del 21 al 40. `js/data/seed-reparto.js` mueve cada mundo entero (zonas, criaturas, equipo, materiales, recetas y misiones) con puntos [nivel de ahora, nivel nuevo]. Si sumás un mundo o un jefe arriba del 20, mirá la tabla de cuántos hay por tramo antes de elegirle el nivel.
- **Niveles por amenaza** (v3.224.0): el nivel sale de qué tan peligroso es cada uno en su mito (bestias 1-20, tierras perdidas 20-30, mitos 31-40, dioses y lo que los mata 41-50; Demonio mayor arriba del Balrog por pedido de Anibal; v3.235.0: el Balrog baja al 14 y la Kitsune al 12, también pedido de Anibal; no dejar huecos de jefes en los niveles bajos; Dios, Cthulhu, el Devorador, el Primer Silencio y el Ojo en el 50 viejo = 40 nuevo). El Espacio, el Infierno, el Cielo, el Vacío y algunos jefes sueltos se subieron en `js/data/seed-amenaza.js`, que cambia en memoria nivel, vida, daño, zonas, equipo y misiones: **el seed todavía dice el nivel viejo**. Un jefe nuevo va directo con su nivel en su seed.
- Equipo del mundo: épico, con `alto: true` (si no, el simulador no lo usa al medir). Vara: armas +1,2 de daño promedio y armaduras +0,4 de defensa por nivel sobre el equipo eterno del 25.
- Recompensas: misión común ≈ media pieza de equipo de su nivel en monedas + 8% de la XP del nivel; jefe ≈ una pieza + 20%; hablar/llegar ≈ 20% de pieza + 5%.
- Herreros nuevos: su `crafts` en el seed decide qué forjan.

### Sumar un jefe
- Escena en `js/views/jefes-escena.js` (+ su css), fondo en `js/views/pelea-fondo.js` (`BOSS`).
- Poder especial a media vida y equipo legendario propio.
- **Medilo con todo** (v3.255.0, pedido de Anibal: "con pociones, mascotas y todo eso"): `node tools/jefes-todo.js --jefes=<id>`. Meta: **50-75% de victorias** con el héroe **del mismo nivel** con 3 pociones, accesorio, forja al tope y mascota. Se afina en `FIX` de `js/data/seed-precision.js` (encima de `DND_BOSS`). (`tools/jefes.js` mide sin nada, como antes.) Ajustá hp/dmg del jefe en su seed, no le bajes la vida por las invocaciones: si la invocación es muy fuerte, bajale la vida a la invocación.

### Sumar criaturas
- En el seed del mundo, con su zona y nivel. Cada criatura necesita su figura (ver arte).
- Las criaturas **miran a la izquierda** (el juego no las espeja); los héroes a la derecha.

- **Botín con sentido** (v3.308.0, pedido de Anibal): cada criatura suelta partes suyas o algo que podría llevar encima; nunca una parte de otra criatura, huesos en bichos o moluscos, metal en animales sin armadura ni equipo muy por debajo de su nivel. Las correcciones están en `js/data/seed-botin.js` (corre después de `seed-forja.js` y antes de `seed-trofeos.js`: pisa lo que dice el seed de la criatura).

### Arte: "estilo B"
Todo el arte nuevo es estilo B, hecho con IA (Higgsfield) y recortado sin fondo:
- **Figuras** (criaturas, héroes, NPC): pixel art detallado de 32 bits, colores apagados y terrosos, contorno oscuro, cuerpo entero, fondo gris liso para recortar. PNG sin fondo en `assets/figuras-b/<id>.png`, **192 px** (lado mayor al 94%, apoyada abajo; voladoras al centro). Jefes y dragones a **384 px**. Después sumá el id en `js/core/figuras-b.js` (`ids`, `big` si es grande, y su recorte en `crop` para el círculo del mapa).
- **Fondos de pelea**: realista y sobrio (el "estilo B" del Pueblo Inicial), en `assets/escenarios/`.
- **Objetos**: íconos en `assets/objetos-b/<id>.png`, listados en `js/core/objetos-b.js` (`python3 tools/objetos-b.py --lista`). Desde v3.229.0 se cortan con `--suave --tam=128 --alfa=200 --solo-rembg=<ids>`: bordes suaves, sin pixelado ni halo (Anibal: "nada se debe ver pixelado"). Para acero, vidrio o plata grises sumá `--alfa=20 --sin-halo=<ids>`. Si la grilla sale con cuadraditos, pedila "smooth hand-painted, NOT pixel art". Las pociones se distinguen por tamaño de frasco de menor a mayor.
- **Íconos/botones**: `assets/iconos-b/` y `assets/iconos-ui-b/`. Efectos de pelea: `assets/efectos-b/`.
- Revisá siempre que no quede fondo gris, halo ni rayitas de la grilla alrededor de los recortes.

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

**Para seguir, empezá por [PENDIENTES.md](PENDIENTES.md)**: tiene un prompt listo y la lista de lo que falta, en orden.

- **Espacio y Marte.** [Boceto aprobado, ubicaciones y rutas](docs/espacio/README.md). Diseño integrado en v3.205.0. Jugable desde v3.213.0 (`js/data/seed-espacio.js`).

- **Cielo, mapa integrado en v3.204.0.** [Recorrido y nota para Claude](docs/cielo/README.md). La Cuna del Sol se conecta únicamente con El Empíreo.

### Los siete pecados del Infierno (hecho en v3.212.0)

Ya están: cada pecado es jefe en su círculo y abre el siguiente (`js/data/seed-infierno.js`). Lo de abajo era la idea original.

- Convertir en jefes a los siete pecados que ya existen (lujuria, gula, avaricia, ira, pereza, envidia y soberbia). Conservar sus identificadores, nombres y sprites. Darle a cada uno su propia guarida, estadísticas y habilidades de jefe.
- Usar el Limbo como entrada y los círculos II a VIII para los siete desafíos. Mantener a Satanás en el noveno círculo, en el lago helado. Definir el orden de los pecados y su correspondencia con los rótulos del mapa antes de implementar.
- Para pasar al círculo siguiente hay que vencer al jefe anterior. Mostrar cadenas y candados en las rutas bloqueadas. Guardar los desbloqueos por personaje de forma permanente, incluso cuando reaparezca el jefe para volver a conseguir botín.
- Antes de activar los bloqueos, resolver cómo conservar el acceso de las partidas avanzadas y cómo registrar las victorias en grupo.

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
- **Razas igualadas contra jefes en v3.236.0** (62-77% con 2 niveles más, contra los 72 jefes). Para seguir afinando: `tools/jefes.js --razas=<las 18>`. Las pasivas crecen hasta el 50 viejo (`GROW` en `passives.js`, 13 tramos; afuera `Passives.band` sigue de 0 a 4 para escuelas y técnicas). Las técnicas de guerrero pasan por `A.Balance.techMult` (lo de más sobre un golpe normal queda en el 40%) y los golpes repetidos al mismo enemigo bajan (`Techniques.REPEAT`).
- Receta barata del Elixir de vida (`r39_elixir_vida`, mandrágora + vendaje) sigue igual aunque el
  elixir ahora vale mucho más: preguntarle si la sube.
- El morado de la interfaz quedó solo para magia, maldición, épicos y jefes; si aparece morado en
  ventanas comunes, pasarlo a cuero/madera (paleta elegida en v3.151.0).

### Ideas viejas
- Mundo online "de verdad" (con servidor): por ahora se eligió la Plaza con PeerJS.
