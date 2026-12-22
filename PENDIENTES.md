# Pendientes de Aventurs: qué falta hacer

Este archivo está escrito para una IA o cuenta que **no vio ninguna charla anterior**. Todo lo que hace falta saber está acá y en `AGENTS.md`. Anibal es quien dirige el juego y decide.

Escrito el 22/12/2026 con el juego en la v3.305.0. Si ya pasó tiempo, mirá `CHANGELOG.md`: puede que algo de esto ya esté hecho.

**Resumen en orden:**

| # | Qué | Estado |
|---|---|---|
| 1 | Jefes nuevos de nivel bajo (1 al 15), para terminar de estabilizar los niveles | Pedido por Anibal. **Falta todo**; primero tiene que elegir la lista |
| 2 | La pantalla que a veces se pone toda negra | Pedido por Anibal. Se buscó y no se encontró la causa |
| 3 | Efectos de guarida para los otros 62 jefes | Aprobado por Anibal. Hechos 10 de 72 |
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

## 1. Jefes nuevos de nivel bajo (estabilización de niveles)

### Qué pidió Anibal
- "Equilibra bien a los jefes casi todos son de nivel muy altos"
- "tampoco me dejes sin jefes para las misiones de nivel bajo"
- "Están mal distribuidos entonces"
- **"Bien y hay que agregar más jefes de nivel 1-5 al 11-15"** ← esto es lo que falta

### Lo que ya está hecho (no repetir)
| Versión | Qué se hizo |
|---|---|
| v3.224.0 | El nivel de cada criatura y jefe sale de qué tan peligroso es |
| v3.230.0 | El Demonio mayor quedó arriba del Balrog y se repartieron los jefes bajos |
| v3.231.0 | El botín y la forja se acomodaron a los niveles nuevos |
| v3.232.0 | El tope bajó de 50 a 40 y se reacomodó todo |
| v3.233.0 | Los jefes del 21 al 40 se repartieron parejo (`js/data/seed-reparto.js`) |
| v3.235.0 | La Kitsune bajó al 12 y el Balrog al 14 |

Mover jefes ya no alcanza: abajo hay pocos. **Lo que falta es crear jefes nuevos.** No muevas a los que ya están.

### Cómo están repartidos hoy los 72 jefes
| Niveles | Cantidad | Jefes (nivel) |
|---|---|---|
| **1 a 5** | **2** | Rey Goblin (3), Reina Araña (5) |
| **6 a 10** | **4** | Ent Anciano (6), Archimago (7), Lich (8), Señor vampiro (10) |
| **11 a 15** | **6** | Kraken (11), Kitsune de nueve colas (12), Fénix Ancestral (12), Hidra (13), Balrog (14), Rey de la Escarcha (15) |
| 16 a 20 | 7 | Gólem Primordial (16), Tiranosaurio Rey (16), Volibear (17), Reina de las Sombras (18), Ysera (19), Alamuerte (20), OMEGA (20) |
| 21 a 25 | 14 | |
| 26 a 30 | 12 | |
| 31 a 35 | 14 | |
| 36 a 40 | 13 | |

Niveles sin ningún jefe: **1, 2, 4, 9**, 38 y 39. Anibal solo pidió la parte de abajo (1 a 15).

### Lista propuesta: 7 jefes
**Ojo: Anibal todavía no confirmó estos 7 nombres.** Mostrale la lista y esperá su ok antes de dibujar, porque los dibujos gastan créditos.

"Dónde vive" es lo que se propuso. "Zona del juego" es una sugerencia sacada de los datos: cada jefe necesita su guarida nueva, conectada a esa zona.

| Nivel | Jefe | Dónde vive | Zona del juego (id) | Ojo con |
|---|---|---|---|---|
| 1 | **Colmillo Viejo**, el jabalí de hierro | El bosque cerca del Pueblo | Bosque Sombrío (`bosque_sombrio`, nv 1-2) | Ya hay un "Jabalí rey" de nivel 21 en Camelot: que no se parezcan |
| 2 | **La Rata Reina** de las cloacas | Debajo del Pueblo | Pueblo Inicial (`pueblo_inicial`) | No existe ninguna zona de cloacas: la guarida sería esa |
| 4 | **Malvo el Tuerto**, jefe de bandidos | El camino | Camino Real (`camino_real`, nv 2-3) | Ya hay un tabernero "Tuerto Salvo" en Puerto Calavera: avisale a Anibal, los nombres se parecen |
| 7 | **La Mantícora Madre** | Las colinas | Pradera de los Cíclopes (`pradera_ciclopes`, nv 7-8) | Las Colinas Rotas (`colinas_rotas`) son nv 3-4, quedan bajas. La mantícora común (nv 7) ya vive en la Pradera |
| 9 | **Capitán Sal Negra** | Los piratas del puerto | Alta Mar (`alta_mar`, nv 6-7), que sale del Puerto | Ya hay un Capitán pirata común (nv 6) con su misión (`sq_capitan`) |
| 12 | **La Bruja de la Ciénaga** | Las ciénagas | Ciénaga Primordial (`cienaga_primordial`, nv 13-15) | El Pantano (`pantano`) es nv 3-4, queda bajo. La Hidra también vive en la Ciénaga |
| 14 | **El Basilisco Rey** | Una cueva | Bosque Petrificado (`bosque_petreo`, nv 11-13) | Ahí ya vive el basilisco común (nv 12) |

Con estos 7 quedaría: 1 a 5 → **5** jefes, 6 a 10 → **6**, 11 a 15 → **8**. Se cubren los niveles 1, 2, 4 y 9.

Cada uno lleva: **figura propia, escena de jefe, trofeo, objeto único y misión**.

### Otra lista que también se le mostró: 12 jefes al estilo D&D
Tampoco eligió. Sirve para sumar o para sacar ideas de habilidades. Varios son el mismo personaje que en la lista de 7 (ratas, bandidos, bruja, mantícora y basilisco): **no hagas los dos**.

| Nivel | Jefe | Su truco |
|---|---|---|
| 1 | Madre de las ratas | Es un enjambre: las armas le hacen la mitad, los ataques en área le pegan completo |
| 2 | Capitán de bandidos | Para un golpe por ronda |
| 2 | Lobo alfa | Pelea en manada y te derriba |
| 4 | Jefe orco | Grito de batalla: sus aliados tienen ventaja una ronda |
| 4 | Bruja del pantano | Ilusiones |
| 6 | Minotauro del laberinto | Embestida que derriba |
| 7 | Mantícora | Lluvia de púas a todos |
| 9 | Troll anciano | Se regenera, salvo que lo quemes o le tires ácido |
| 9 | Medusa reina | Mirada que petrifica |
| 10 | Faraón momia | Da miedo, su maldición no te deja curarte, y el fuego le duele más |
| 12 | Basilisco rey | Petrifica en dos pasos |
| 14 | Rey de la niebla | Tira rocas y a media vida se vuelve niebla |

**Recomendación:** hacer los 7 de la primera lista y usar los trucos de la segunda (la Rata Reina como enjambre, Malvo con la parada, la Mantícora con las púas, el Basilisco petrificando en dos pasos).

### Cómo se agrega un jefe, archivo por archivo
El mejor ejemplo para copiar es la **Reina Araña**. Buscá `reina_arana` (el jefe) y `nido_reina_arana` (su guarida) en todo el proyecto y vas a ver cada lugar que hay que tocar.

**Datos.** Conviene un archivo nuevo, por ejemplo `js/data/seed-jefes-bajos.js`, sumado en `index.html` después de `seed-espacio.js` y antes de `seed-amenaza.js`.
1. **El jefe**: `category: 'boss'`, su `tier` (el nivel), vida, daño, habilidades, botín y `regions: ['<id de su guarida>']`. Ejemplo en `js/data/seed-enemies.js`.
2. **La guarida**: una zona `type: 'lair'` con `boss: '<id>'`, `tier: [nivel, nivel]`, `connections` y `pos` (el lugar en el mapa). La zona de al lado también tiene que tener la guarida en sus `connections`. Ejemplo en `js/data/seed-regions.js`.
3. **El trofeo**: un material legendario propio, como `mat_corazon_reina_arana` en `js/data/seed-items.js`.
4. **El objeto único y su receta**: `js/data/seed-trofeos.js`.
5. **La misión**: con `hunt: true`, quién la da y el nivel. Ejemplo: `sq_jefe_arana` en `js/data/seed-quests.js`. Para los de nivel 1 y 2 sirven los del Pueblo: Tomas el guardia (`npc_guardia_pueblo`), Maela (`npc_tabernero_pueblo`) o Borgan (`npc_mercader_pueblo`).

**Pelea.**

6. **Habilidad propia** que ninguna otra criatura tenga: `js/systems/firmas-criaturas.js`.
7. **Truco a la mitad de la vida**: `PHASE` en `js/systems/identidad.js`.
8. Si llama ayudantes: `summons` en el jefe y su texto en `js/systems/skills.js`.
9. Efecto de guarida: `LAIRS` en `js/systems/guaridas-fx.js` (ver el punto 3 de este archivo).

**Dibujos.**

10. **Figura** en `assets/figuras-b/<id>.png`, 384 px, sin fondo. Después sumá el id en `js/core/figuras-b.js` (`ids`, `big` y `crop`).
11. **Escena de jefe**: `js/views/jefes-escena.js`.
12. **Fondo de pelea**: imagen en `assets/escenarios/` y su registro en `js/views/pelea-fondo.js`.
13. **La guarida en el mapa**: `js/core/atlas.js`, `js/core/atlas-mini.js`, `js/core/zona-disenos.js` y `js/views/escenas-lugares.js`.
14. **Íconos** del trofeo y del objeto único: `assets/objetos-b/` y `js/core/objetos-b.js`.

El estilo de cada tipo de dibujo está en `AGENTS.md`.

### Qué tan difíciles tienen que ser
Medilos con `node tools/jefes-todo.js --jefes=<id>,<id>`. Simula un héroe del mismo nivel que el jefe, con pociones, mascota y equipo mejorado. Los números se ajustan en `FIX`, en `js/data/seed-precision.js`.

- La meta escrita en el juego es ganar **entre 50 y 75 de cada 100** peleas.
- Hoy los jefes están **más difíciles que eso**, porque en la v3.291.0 Anibal pidió devolverles la vida a todos. Medido el 22/12: Rey Goblin 24%, Reina Araña 22%, Ent Anciano 17%, Archimago 13%, Lich 24%, Señor vampiro 15%, Kraken 10%, Kitsune 10%, Fénix 13%, Hidra 3%, Balrog 24%, Rey de la Escarcha 12%.
- **No les bajes la vida ni el daño a los que ya están sin preguntarle.**
- Para los nuevos se recomienda la meta de 50 a 75, porque son los primeros jefes que ve alguien que recién empieza. Es una recomendación: confirmala con Anibal.
- A todos los jefes el juego les multiplica el daño por 1,5 al cargar (`DND_BOSS`, en el mismo archivo). Tenelo en cuenta al elegir el daño.

### Está terminado cuando
- [ ] Anibal eligió la lista y los nombres.
- [ ] Cada jefe tiene figura, escena, fondo, trofeo, objeto único, misión, habilidad propia y truco a media vida.
- [ ] Se llega a la guarida caminando por el mapa y la misión se puede tomar, cumplir y entregar.
- [ ] Están medidos y probados en una pelea real en el navegador, sin errores en la consola.
- [ ] Changelog, versión y `VERSION` del grupo subidos.

---

## 2. La pantalla que se pone negra

**Qué dijo Anibal (21/12):** "Por alguna razon a veces se pone negra la pantalla". Y aclaró que todo se pone negro de la nada: la pantalla entera, también la barra de arriba.

**Qué se probó sin que pasara:** 15 peleas solo, grupos de 2 y de 6, las 18 razas, 131 zonas, los 72 jefes y unos 2.000 clics al azar. Ningún error en la consola.

**Sospecha, sin confirmar:** el navegador se queda sin memoria de video por la cantidad de imágenes y efectos.

**Qué falta preguntarle:** qué navegador usa, si vuelve sola al mover el mouse o cambiar de pestaña o solo con F5, qué estaba haciendo, y una captura si puede. No digas que está arreglado sin haber visto el problema.

---

## 3. Efectos de guarida para los demás jefes

En la pelea con algunos jefes, el lugar hace algo cada 3 rondas y avisa una ronda antes (al Rey Goblin se le cae el techo de chatarra, por ejemplo). Anibal aprobó el plan ("me gusta asi hazlos"): empezar con 10 y sumar los demás de a poco.

- **Hechos (10):** Rey Goblin, Reina Araña, Ent Anciano, Lich, Señor vampiro, Kraken, Fénix Ancestral, Rey de la Escarcha, Reina de las Sombras y Balrog.
- **Faltan:** los otros 62, más los jefes nuevos.
- **Dónde:** `LAIRS` en `js/systems/guaridas-fx.js`. Cada uno es una entrada con nombre, aviso, golpe, qué pasa si no resistís y qué pasa si resistís.
- Que cada efecto tenga que ver con el lugar y no se repita. Hacen más difícil la pelea: medí al jefe antes y después.

---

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
