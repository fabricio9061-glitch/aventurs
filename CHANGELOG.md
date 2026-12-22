# Aventurs: lo que cambió en cada versión

La más nueva arriba. Cómo correr el juego y cómo está armado: [README.md](README.md).

## 3.308.0

Pedido de Anibal: "fijate en los drops de las criaturas, que tengan sentido". Se revisaron las 405 y se corrigieron 35:

- **Nadie suelta partes de otro**: la Naga ancestral y el Sacerdote profundo dejaban escamas de sirena, la Cocatriz ojos de basilisco, el Anquilosaurio placas de estegosaurio, el Leviatán tinta de kraken y los androides circuitos de perro robot. Ahora cada uno deja algo suyo.
- **Nada que ese cuerpo no tenga**: la Araña colosal, el Ciempiés titán, el Calamar de la niebla y el Cangrejo titán ya no dejan huesos; el Kraken y el Leviatán no dejan caparazón; la anguila y el pez globo no dejan nácar; el Hombre lagarto no deja carne.
- **Metal y hielo donde van**: en Camelot el acero lo llevan los que pelean con armas o armadura, ya no el jabalí, el cuervo, el gato, el afanc ni la cría de dragón. El Lagarto de brasa no deja escarcha, el Fénix Ancestral no deja oricalco y el Lobo de hierro deja hierro negro en vez de hilo dorado.
- **Equipo que pega con quien lo lleva**: la espada Vengador sagrado ya no la tienen el Señor vampiro ni el Archimago: la lleva el Caballero de la muerte. El vampiro deja la Segadora de almas y el Archimago el Bastón sagrado. El Dracónido salvaje ya no anda con la Matadragones. El Pergamino de resurrección pasó del Demonio mayor al Ángel caído.
- La Naga ancestral, el Dracónido de élite y el Caballero del abismo (niveles 14 a 17) dejaban equipo de nivel 6 a 9: ahora es de oricalco.
- Casi todas las que perdieron un material caro dejan más seguido el suyo, para que cazarlas rinda parecido.
- El Talismán del Leviatán se hace con escamas de serpiente marina y una perla.
- En grupo: actualicen los dos (F5).

## 3.307.0

Pedido de Anibal: "hay que agregar más jefes de nivel 1-5 al 11-15". Siete jefes nuevos, cada uno con su guarida, su misión, su trofeo y un objeto único que se puede forjar:

- **Colmillo Viejo** (nivel 1), el jabalí de hierro, en el Claro del Jabalí (Bosque Sombrío). Te lleva por delante, y a media vida se le paran las lanzas del lomo. Misión de Borgan.
- **La Rata Reina** (nivel 2), en las Cloacas del Pueblo. Está hecha de ratas: los golpes a uno solo le sacan un tercio menos, los de área le hacen todo. Misión de Maela.
- **Malvo el Tuerto** (nivel 4), jefe de los bandidos, en una torre al lado del Camino Real. Para 1 de cada 5 golpes. Misión de Tomas.
- **La Mantícora Madre** (nivel 7), pasando la Pradera de los Cíclopes. Hace llover púas sobre todos. Misión de Vasko.
- **Capitán Sal Negra** (nivel 9), en su galeón de Alta Mar. Andanada de cañones, y sal en las heridas para que no te cures. Misión de Irena.
- **La Bruja de la Ciénaga** (nivel 12), entre el Jardín Carmesí y la Ciénaga Primordial. A media vida son tres. Misión de Orsolya.
- **El Basilisco Rey** (nivel 14), en una gruta del Bosque Petrificado. Te petrifica en dos pasos y pega más fuerte si ya te estás volviendo piedra. Misión de Seren.
- Los siete tienen figura propia, fondo propio en su guarida y dibujo para sus 14 objetos (hechos con Higgsfield).
- Con ellos hay 5 jefes del nivel 1 al 5, 6 del 6 al 10 y 8 del 11 al 15. En las siete guaridas el lugar también hace algo cada 3 rondas.
- Medido con `tools/jefes-todo.js` (héroe del mismo nivel, con todo): se les gana entre 53 y 75 de cada 100 peleas.
- En grupo: actualicen los dos (F5).

## 3.305.0

Anibal: "a veces se bug los dados al lanzarlos" y "los lanzo y como que no lanza la habilidad".

- **Tu habilidad ya no queda tapada por "¡Resiste!"**: cuando tu mascota (o vos) pegaba con una habilidad que además prende fuego, envenena o asusta, después salía otra tirada, la de la criatura para resistir el efecto, que borraba tu cuenta y dejaba un "¡Resiste!" grande, como si la habilidad no hubiera salido. Ahora tu tarjeta queda con tu golpe y su daño, y abajo un renglón dice si la criatura resistió el efecto o no.
## 3.304.0

Anibal eligió la propuesta para que los poderes de cada raza no se repitan (después del Infernal, en la 3.300.0). Cada raza se queda con lo suyo una o dos veces y los repetidos ahora hacen otra cosa:

- **Vampiro**: antes tenía cinco veces "+daño y robo de vida". **Sed eterna** (33) ahora es para todo el grupo. **Siervos de sangre** (37, era Rey de la sangre): levantás siervos que pelean a tu lado y te pasan vida. **Beso eterno** (45, era Noche sin fin): un mordisco grande que te cura y deja a la criatura hipnotizada un turno (los jefes no).
- **Dracónido**: antes tenía seis veces "escamas: +armadura y +daño". **Rugido de dragón** (17, era Corazón de dragón): asusta a todos. **Escamas espejo** (33, era Escamas eternas): el que te pega recibe parte de su golpe y se puede quemar. **Picada del dragón** (37, era Dragón primordial): caés en picada sobre uno y lo tirás al suelo. **Escamas de diamante** (45): los dos próximos golpes rebotan contra el que los tiró.
- **Elfo oscuro**: antes tenía cuatro veces "a todos, malditos y ciegos". **Sombras vivas** (33, era Manto de la noche): tu sombra pelea a tu lado y maldice lo que toca. **Ejecución en la sombra** (37, era Noche eterna): a uno, no falla, y si está maldito o ciego y casi muerto pega el doble.
- **Dríade**: curaba casi igual que el Ángel. **Bosque eterno** (33): vida por turno más larga (5 turnos) y espinas para todo el grupo. **Primavera eterna** (45): el polen envenena a los enemigos y cura a los tuyos.
- **Alienígena**: **Abducción masiva** (37, era Nave madre): la nave se lleva por el aire a las criaturas comunes un turno (a los jefes los marea). Antes era igual a la Luna llena del elfo.
- Los niveles son los de la escuela (el 33, 37 y 45 se abren en el 29, 31 y 37).
- Medido con `tools/jefes-todo.js` (con todo, contra todos los jefes): cada raza queda parecida a antes.
- En grupo: actualicen los dos (F5).

## 3.303.0

Pedido de Anibal: "necesito que equilibres las armas y armaduras todas y los objetos".

- **Cada tipo de arma tiene lo suyo, como en D&D.** Las dagas hacen crítico con 18, 19 o 20; los arcos, espadas y lanzas con 19 o 20. Hachas y martillos siguen pegando más y pesando más. Ya no conviene siempre el hacha. Ninguna arma pega menos que antes.
- **Armaduras del nivel 5 al 8**: las 20 que habían quedado atrás tienen +1 de armadura.
- **Mantos legendarios**: los 7 que tenían tanta armadura como la mejor placa quedan un poco abajo (siguen con su esquiva y su maná).
- **Accesorios que suben con tu nivel**: el daño, la armadura, la vida por turno y el maná de los accesorios crecen con tu nivel (el Guantelete de poder da +2 al 5 y +9 al 40).
- **Pociones grandes**: la Curación suprema cura sus dados o el 30% de tu vida (lo que sea más), la divina el 40% y el Elixir eterno el 60%. Lo mismo con las de maná suprema (30%) y divina (40%).
- **Pergaminos de daño**: pegan más si tu nivel pasa el del pergamino, hasta el triple.
- Medido: los jefes con todo pasan de 20% a 29% de victorias en promedio (del 31 al 40, de 22% a 37%, casi todo por las pociones).
- **Todos tienen que recargar (F5)**: cambiaron reglas del grupo.
## 3.302.0

Anibal: "no me gusta que cambie de tamaño".

- **La pelea ya no cambia de tamaño al abrir Objetos o Hechizos.** La franja de abajo queda siempre del mismo alto, así la escena y las figuras no se achican ni se corren.
- Los botones de objetos y hechizos son cuadrados del **mismo tamaño que Atacar**, en una sola fila. Si no entran, el último botón ("Más") pasa a los que siguen.
- El texto de la izquierda va en menos líneas y las caritas de a quién le das el objeto, en una fila (con el grupo grande, dos filas de caritas sin nombre; el nombre sale al pasar el mouse).
- **Arreglado:** en grupo contra muchas criaturas, todos quedaban chiquitos y amontonados arriba de la pelea. Ahora se paran en el piso como siempre.
## 3.301.0

Anibal: "la cajita no debería sobreponerse".

- **En Hechizos y Objetos la cajita de los dados ya no se monta sobre los botones**: tiene su propio lugar al lado, y los hechizos quedan todos en una fila también en pantallas más chicas.

## 3.300.0

Anibal: "revisa los poderes que hay algunos que son muy parecidos en el infernal y otros personajes".

El Infernal tenía 13 poderes, pero eran solo 3 repetidos con más dados (4 lanzas que explotan, 5 lluvias de fuego a todos y 3 pactos de sangre). Ahora cada uno hace algo distinto:

- **Infierno desatado** (17): ya no es otra lluvia: a todos los que ya se quemaban se les **explota la quemadura a la vez**. A los demás, a veces los prende fuego.
- **Apocalipsis** (25): sigue siendo fuego a todos, pero es **un fuego que no se apaga**: la quemadura dura 4 turnos (las demás, 2).
- **Diablillo del abismo** (29, era Lanza del infierno): **llamás a un diablillo** que pelea 3 turnos a tu lado y prende fuego lo que toca.
- **Pacto del abismo** (33): **el pacto lo paga el enemigo**: le arrancás el alma (daño que no falla) y por 3 turnos tus hechizos pegan un 70% más. No te cuesta vida.
- **Cadenas del infierno** (37, era Juicio de llamas): **cadenas al rojo atan a tu blanco**: pierde su turno, no se puede escapar y se quema. A los jefes no los frenan, pero los dejan al descubierto.
- **Contrato eterno** (45): además de que tus hechizos pegan casi el doble, **si te iban a matar mientras dura, quedás en pie** con un cuarto de tu vida (una vez por pelea).
- **Trono de fuego** (49): fuego a todos y **por 3 turnos la vida que les saca la quemadura pasa a vos**.
- Siguen igual: Ascua, Sello de cenizas, Lluvia de azufre, Pacto de fuego, Lanza de azufre y Tridente infernal.
- Los niveles son los de la escuela (el 29, 33, 37, 45 y 49 se abren en el 26, 29, 31, 37 y 39).
- Medido con `tools/jefes-todo.js` (40 peleas por jefe, con todo): el Infernal queda igual o un poco mejor que antes (del 26 al 30: 21% → 23%; del 31 al 35: 19% → 18%; del 36 al 40: 20% → 23%).
- En grupo: actualicen los dos (F5).
## 3.299.0

Anibal: "puedes hacer que el grupo sea 10 personas?".

- **El grupo ahora es de hasta 10.** Cualquiera abre el grupo y pueden entrar 9 más con el código.
- **La pelea con muchos**: con 5 o más en el grupo, los héroes con sus mascotas van a la izquierda en filas de 4 (debajo de la barra de turnos) y las criaturas a la derecha. Cada uno sigue con su nombre, vida y números a los pies.
- **Las criaturas suben con el grupo**: del 5.º en adelante cada uno suma más vida y daño a las criaturas y a los jefes. En la arena nunca hay más de 8 criaturas (lo demás lo pone la vida y el daño) y el Kraken no pasa de 14 tentáculos.
- **El panel Grupo y la columna "Tu grupo"** entran sin scroll con 10: figuras más chicas y una fila finita por compañero.
- **A quién le das un objeto**: con 10 (y sus mascotas) las caritas van más chicas, en dos filas.
- En el mapa los compañeros que están en el mismo lugar van en filas de 3, y las votaciones con muchos dicen "Fabri, Lu, Tomi y 5 más".
- **Todos tienen que recargar (F5)**: el grupo cambió y las compus tienen que tener la misma versión.

## 3.298.0

Anibal: "creo que es mejor ponerla a los pies como antes" y "lo que hay dentro de los demás botones no lo vas a poner con el mismo estilo?".

- **El nombre, la vida y los números vuelven a los pies de cada uno**, como antes, pero sin la tarjeta. Los buffs y debuffs vuelven arriba de la cabeza.
- **Hechizos y Objetos con el mismo estilo que la barra nueva**: el texto del hechizo u objeto sin cuadro, botones más grandes y Lanzar/Usar redondo (lila para hechizos, rosa para objetos).
- La barra es igual siempre, también con mucha gente y cuando le toca a otro: los botones, el lugar de los dados y la tarjeta de la cuenta (sin el texto "Turno de…").
- **A quién le das un objeto**: ahora son las caritas de cada uno (como en la barra de turnos) con su vida abajo, en vez de la lista de cuadritos.
- **En grupo de 4 (con mascotas) todo entra**: con mucha gente el nombre, la vida y los números se achican y el nivel se esconde, así nada se pisa.
- **En grupo de 4 todos parados en el piso**: la fila de atrás un poquito más chica, los enemigos en una sola fila y los números de cada uno en una sola línea.
- **Todos los botones cuadrados**, también Terminar turno, Lanzar y Usar.
- Las caritas de a quién le das un objeto son más grandes.

## 3.297.0

Anibal eligió la mezcla de los bocetos A y C ("me gusta más así", con la barra de turnos de siempre arriba).

- **La pelea ocupa toda la pantalla.** La escena va de borde a borde y termina arriba de una franja propia con las acciones, Terminar turno, la cajita de dados y la tarjeta de la cuenta. Nada tapa a las criaturas.
- **La franja de abajo, más simple**: se sacó el cuadro "Tu turno" (repetía lo que dice Atacar), los botones de acción son más grandes y Terminar turno es un botón redondo que se ilumina en verde cuando ya actuaste. La cajita de dados sale en el mismo lugar del botón, así nada se corre.
- **El nombre y la vida van arriba de cada figura**, sin tarjeta: el dado de defensa, el nombre, el nivel, la vida y el maná. Abajo de la vida, la precisión, el daño, la armadura y la velocidad.
- **El objetivo se ve sin flechita**: un aro blanco que late en el piso, a sus pies, y su barra de vida con borde blanco.
- **JEFE, SUPREMO, CAMPEÓN, ALFA y FUERTE** van en la misma línea del nombre, después del nivel, en color (ya no en una cajita arriba).
- **Los buffs y debuffs van arriba del nombre**: borde verde si ayudan y rojo si perjudican, los turnos que quedan en la esquina, "x2" si se apilaron y lo que hacen escrito abajo.
## 3.296.0
- Todas las habilidades se lanzan igual: tocás el botón y después tirás el dado. Antes Encantar (y las curas y mejoras) salían con un solo click.
- En Encantar y las demás que la criatura puede resistir, el dado que tirás es el de la criatura: arriba dice "DC resistir 11" y abajo si lo resiste o no.
- Las curas y mejoras que no se resisten dicen "Siempre funciona" y al caer el dado, "¡Listo!".

## 3.294.0

Anibal: "lancé un hechizo y volvió a desaparecer la tarjeta", "el problema es cuando ataco yo".

- **Los hechizos ahora llenan la tarjeta.** Cuando abrías la barra de Hechizos, esa barra no tenía el lugar de la tarjeta, así que la cuenta salía arriba de la cajita y no quedaba guardada. Ahora la barra de hechizos (y la de objetos) también tiene la tarjeta, y la cuenta queda ahí como con el ataque.
- La tarjeta dice el nombre del hechizo (por ejemplo "Dardo arcano") en vez de "Tirada".

## 3.293.0

Anibal: "lancé el ataque y ni vi el resultado, la tarjeta no aparece".

- **La cuenta queda en la tarjeta.** Antes la tarjeta de la derecha mostraba la cuenta un ratito y se vaciaba ("La cuenta de los dados"). Ahora la última tirada se queda ahí hasta la próxima, así la podés leer tranquilo después del golpe.
- La tarjeta sigue a la barra cuando cambia (sale la cajita y vuelve Terminar turno), así no queda corrida.

## 3.292.0

Anibal: "son muchos dados para sumar el daño, dejaría una tarjeta explicando todo", "que forme parte de los botones, todo abajo", "que nada quede sobrepuesto".

- **La cuenta de los dados va en una tarjeta abajo, a la derecha de la cajita.** Ahí sale quién tira, el número del d20 con su bono y si pega, y después la cuenta del daño: cuánto sumaron los dados (y qué salió en cada uno), los bonos, lo que agregan las pasivas, lo que para la armadura y el daño final.
- La cajita tiene su lugar fijo en la barra: cuando no es tu turno, los dados del enemigo y de tus compañeros caen ahí, sin tapar Huir ni otros botones.
- Ya no queda nada encima de la pelea: el cartel y la cuenta que salían arriba de la cajita ahora están en la tarjeta.

## 3.291.0

Anibal: "Quiero que le devuelvas la vida a todos".

- **Todas las criaturas tienen la vida de antes.** Las comunes (débiles, normales y fuertes) vuelven a la vida que tenían antes de la 3.255.0: entre 16% y 22% más que ayer.
- **Los jefes vuelven a la vida que tenían antes de la 3.281.0** (el doble que ayer). Siguen pegando 1,5 veces más fuerte, así que **son mucho más difíciles**: con un héroe de su nivel y todo, se les gana en promedio 20 de cada 100 veces.
- La Hidra vuelve a 84 de vida.
- En grupo todos tienen que actualizar (F5).
## 3.290.0

Anibal: "no me gustan los dados en el medio de la pantalla, ¿mejor en su cajita?".

- **En la pelea los dados quedan en su cajita.** Los tirás arrastrando como antes, pero ruedan y caen dentro de la cajita verde de abajo, no en el medio de la arena. La cuenta (número, bonus y si pega) sale justo arriba de la cajita.
- Las tiradas del enemigo y de tus compañeros también caen en la cajita.
- Los dados de 6 ya no se ven como un cuadrado plano: caen de costado y se ve que son un cubo.
- **Entran hasta 16 dados de daño** (las pasivas de 8d12 y las armas grandes de 16d6): el de 20 queda a la izquierda y los de daño en dos o tres filas al lado, tanto esperando en la cajita como después de tirar.
- Explorar no cambia.

## 3.289.0

Anibal: "que no puedas terminar turno si al menos no atacaste".

- **Terminar turno pide que hagas algo primero.** El botón queda apagado (dice "Primero atacá") hasta que atacás, usás una técnica, un hechizo, domás o usás un objeto que gasta el turno. Los objetos que no gastan el turno no alcanzan.
- Si estás aturdido el turno se sigue pasando solo, como antes. Huir y fallar también termina el turno.
- El "Terminar turno" de la mascota no cambia: ella puede quedarse defendiendo.
- En grupo todos tienen que actualizar (F5).

## 3.288.0

Anibal: "Sube el daño a la hidra a 4d8+6".

- **Cada mordida de la Hidra pega 4d8+6** (de 10 a 38, promedio 24). Antes 3d6+3. Contra armadura 5, unos 19 por mordida, y muerde 7 veces por turno.
- La vida (63), la precisión (+11) y la defensa (19) no cambian.
- Es mucho más difícil: con un héroe de su mismo nivel y todo (pociones, accesorio, forja y mascota) se le gana 6 de cada 100 veces; con 2 niveles más, 43.
- En grupo todos tienen que actualizar (F5).

## 3.287.0

Anibal: "casi no me pega la hidra".

- **La Hidra pega de verdad.** Cuando los jefes pasaron a pegar 1,5 veces más fuerte (3.281.0), a la Hidra no le llegó: sus mordidas seguían en 2d6+2 y tu armadura las dejaba en 3 o 4. Ahora **cada mordida es 3d6+3** (de 6 a 21): contra armadura 5, más o menos el doble que antes.
- Para que siga siendo de 50-75% de victorias tiene menos vida (63). Apunta igual que antes (+11).
- La Hidra joven no cambia.
- En grupo todos tienen que actualizar (F5).

## 3.286.0

- **Los dados se tiran como en tu video.** En la exploración y en la pelea:
  - El dado es **azul oscuro con números blancos y brillo** (los de daño, violetas; los de las criaturas siguen rojos).
  - **Lo agarrás con el mouse y lo arrastrás**: el dado te sigue, y al soltarlo **sale volando para el lado que lo tiraste**. Cuanto más rápido el gesto, más rueda. Rebota contra los bordes y entre ellos.
  - Cuando para, **se acerca y queda grande en el medio**, con lo que salió para arriba.
  - Abajo sale el **número**, después **tu bono vuela y se suma**, y al final el **cartel** (¡Éxito!, ¡Crítico!, Esquiva...). Arriba queda **qué se tira y la DC** (o la defensa de la criatura).
  - Al explorar: "Arrastrá el dado para tirar". En la pelea los agarrás de la cajita de abajo (también con ESPACIO).
  - Si solo hacés clic sin arrastrar, el dado sale igual para el medio.
  - **En grupo (hasta 4):** todas las tiradas se ven completas en la pantalla de todos, y la pelea espera a que termine cada dado antes de seguir con el próximo, así nadie se atrasa. Una tirada de otro nunca te saca los dados de la mano.
  - **Al explorar en grupo**, cuando todos deciden, el dado de la tirada rueda solo en la pantalla de todos, con quién tira, su bono y la DC.
  - **Los dados de las criaturas también**: salen solos de su carta, ruedan por el campo (rojos) y hacen la misma cuenta abajo: el número, su bono que se suma y contra tu defensa. Lo mismo tus tiradas para resistir.

## 3.285.0

- **El turno ya no se termina solo: lo terminás vos con el botón Terminar turno.**
  - Después de atacar (o lanzar un hechizo, usar una técnica...) el turno sigue siendo tuyo. Podés tomar una poción o comer algo, y cuando quieras tocás **Terminar turno** (abajo a la derecha).
  - Lo mismo con tu mascota: después de su orden, esperá a tocar Terminar turno. Si lo tocás sin darle una orden, se defiende como antes.
  - Si querés pasar sin hacer nada, también podés tocar Terminar turno.
  - Si no pudiste huir, el turno sí se termina solo (la criatura te aprovecha).
- En grupo los dos tienen que actualizar (F5).

## 3.284.0

- **Las habilidades de tu mascota tiran dados, como en D&D.**
  - Las que pegan (Fuego de zorro, rayos, mordidas, zarpazos...) tiran el **d20 para acertar y sus dados de daño**. Se tiran con la cajita de abajo, igual que Atacar. Si no acierta, no pega.
  - Las que pegan a todos (alientos, temblores) tiran **solo los dados de daño**, y **cada criatura tira su d20 para esquivar**: si lo saca, el aliento le hace la mitad y el temblor nada.
  - Las que solo hacen un efecto (Encantar, dormir, asustar...) no las tirás vos: **la criatura tira su d20 para resistir** (el dado rojo en el medio). Necesita 11 o más.
- En grupo los dos tienen que actualizar (F5).

## 3.283.0

- **Los dados se tiran como en el Monopoly.** Agarrás los dados de la cajita (mantené apretado el clic o ESPACIO) y al soltar **salen volando al medio del campo de pelea**, grandes, ruedan, rebotan y caen ahí con lo que salió. El cartel de si pegaste aparece abajo del dado.
- Con los dados esperando en la cajita **podés cambiar de hechizo** (o volver, o elegir otra acción): los dados se guardan y salen los del nuevo.
- Los dados de un hechizo son los de su nivel: si dice 2d6, salen dos dados de 6 (más el de 20 para ver si acierta).
- Si los dados anteriores quedaron trabados en el aire, el clic de tu mascota ya no se pierde.

## 3.282.0

- **Los dados de la pelea ahora son 3D y los tirás vos.** Cuando elegís Atacar (o Golpe fuerte, una técnica, un hechizo que pega, o Atacar de tu mascota), los dados aparecen en una **cajita abajo a la derecha**, donde está el botón Terminar turno: el de 20 para acertar y todos los del daño (si tu arma pega 2d6, salen los dos).
  - **Mantené apretado el clic** sobre la cajita (o ESPACIO): agarrás los dados y tiemblan en la mano.
  - **Soltá** y salen volando, rebotan y caen en lo que salió. Si no pegaste, los del daño quedan apagados.
  - Tocar de nuevo el mismo botón (o su número) los tira enseguida.
  - Cuando terminan de caer, la cajita se va y vuelve el botón Terminar turno.
- Hay dados de 4, 6, 8, 10, 12 y 20 caras, como los de mesa.
- **El dado grande del medio también es 3D**: el tuyo color hueso, el de las criaturas rojo. Si lo tiraste con la cajita, aparece ya caído (no se tira dos veces).
- Las reglas no cambian: la tirada la hace el juego igual que antes, también en grupo.

## 3.281.0

Anibal: "hay que equilibrar tanto héroes como criaturas y daños, defensa, todo como en D&D".

- **Peleas de jefe más cortas y más peligrosas, como en D&D.** Todos los jefes tienen la mitad de la vida y pegan 1,5 veces más fuerte. Antes una pelea de jefe duraba 15 a 35 rondas; ahora unas 10 a 17.
- Siguen igual de difíciles: con un héroe de su nivel, 3 pociones, accesorio, forja y mascota se les gana entre 50% y 75% de las veces (cada jefe medido aparte).
- La armadura queda como estaba: sigue restando daño a cada golpe.

## 3.280.0
- **El dado de explorar ahora es 3D.** Es un dado de 20 caras de verdad, con el 1 al 20 en sus caras. Cuando elegís algo que pide tirada, el dado aparece abajo de la escena y espera: **tocalo (o apretá Enter) para tirarlo**. Gira en el aire, rebota y cae con el número que salió mirando de frente. Brilla verde si alcanzó, rojo si no, dorado con el 20.
- Si tenés prendidas las pruebas, primero hacés la prueba y después tirás el dado.
- En grupo el dado rueda solo, como antes, para no hacer esperar a los compañeros.

## 3.279.0
- Los talleres se ven todos igual: en Casi, Listos y las demás secciones cada receta es un renglón con sus materiales → lo que sale, como en la herrera. Antes, si había muchas recetas, se apretaban en cuadritos sin los materiales.
- Si no entran todas, van en hojas: pasalas con las flechitas de abajo.

## 3.278.0

Anibal: "Ningun pergamino deberia agotar el turno".

- **Los pergaminos ya no gastan tu turno.** Funcionan como las pociones: los rompés y seguís pudiendo atacar o lanzar un hechizo. Cuentan dentro de los 3 objetos por turno.
- El Pergamino de escape te sigue sacando de la pelea como siempre.

Anibal: "El elixir de fuerza no solo debería aumentar la fuerza física sino también la mágica".

- **El Elixir de fuerza ahora también sube la magia:** +2 de daño y +2 de poder mágico por 5 turnos. Los hechizos de daño pegan 2 más (y las curaciones curan 1 más).

## 3.277.0

Anibal: "explicame cómo es posible que sumando 5d10 = 8+10+7+3+5 me haga 14 de daño" y "hacé un arreglo general".

- **En la crónica, los dados siempre cierran con el daño.** Al lado de lo que salió en los dados aparece una ficha por cada cosa que lo cambió: **crítico**, **furia**, **enfurecida**, el **truco propio** de un jefe, **emboscada**, la habilidad que usó (por ejemplo **mordida cruzada** o **látigo de llamas**), **encogida**, y en tus golpes **golpe fuerte**, la **técnica**, **sombras**, **suerte**, etc. Dados + fichas = el daño antes de la armadura, para criaturas, jefes, aliados y héroes.
- Si algo no tuviera nombre, sale como **otros** para que la cuenta cierre igual (probado en más de 3000 golpes: todos cierran).
- Si una pasiva o activa atraviesa parte de tu armadura, dice "− 2 arm. de 5".
- No cambia cuánto pega nadie: es solo lo que se ve.

## 3.276.0

Anibal: "en Casi deberían salir los objetos que se pueden craftear con lo que tienes en el inventario".

- **"Casi" ahora muestra todo lo que ya empezaste a juntar**: cualquier receta del taller para la que tengas al menos uno de sus materiales (antes solo salían las que te faltaban por un material, y casi siempre quedaba vacío). Por ejemplo, con un Corazón del Fénix en la mochila te sale la Espada del Fénix y ves qué más pide.
- Arriba van las que están más cerca de salir (las que te faltan menos materiales).

## 3.275.0

Anibal: "hay lag en las batallas", "mientras más turnos más lento el combate" y "bug en la barra".

- **La pelea ya no se pone más lenta con cada ronda.** La crónica guardaba un dibujito animado de cada personaje por cada ronda, y todos seguían moviéndose aunque la crónica estuviera cerrada; además se volvía a armar entera con cada golpe. Ahora las caritas de la crónica están quietas, con la crónica cerrada no se arma, y al abrirla solo se agrega lo nuevo. Medido: a la ronda 17 la compu trabajaba más del doble que al empezar; ahora trabaja lo mismo en la ronda 1 que en la 23.
- **Menos tirones en los turnos de las criaturas** (sobre todo con la Hidra y peleas grandes): la arena se acomodaba de nuevo con cada cosa que pasaba; ahora se acomoda una sola vez por cuadro.
- **Usar objeto: las barras de vida de cada compañero ya no se salen de su cuadro.**

## 3.273.0

Anibal, sobre Cuerpo de humo de la Kitsune: "lo último que dice no lo hace" y "no tiene mucho sentido que dos poderes hagan lo mismo".

- **Lo que una habilidad deja después ahora también pasa cuando la usa tu mascota.** Antes solo lo hacían las criaturas salvajes: tu Kitsune se volvía humo y ganaba la defensa, pero el resto del texto no pasaba nunca. Vale para todas las habilidades que dicen algo más al final (te deja expuesto, se cura un poco, anima a los suyos, etc.).
- **Cuerpo de humo ya no encanta** (para eso la Kitsune tiene Encantar): ahora el humo de colores le nubla la vista al enemigo y, si no lo resiste, queda encandilado (−4 de precisión).
- El texto de las órdenes de tu mascota habla del enemigo ("si no lo resiste, queda encandilado"), no de vos.

## 3.272.0

Anibal: "atacó al que lo encantó lanzando un ataque en área, arreglo general" (el Fénix Ancestral, encantado por una Kitsune, le tiró fuego a todos, también a la Kitsune).

- **Una criatura encantada nunca le hace daño al que la encantó**: ni con su golpe, ni con ataques a todos (alientos, temblores, soles de fuego), ni con hechizos o estados. A los demás sí les pega. Si quien la encantó es tu mascota, te puede pegar a vos pero no a ella; si fuiste vos, va contra tu mascota o tu aliado, y si no hay nadie más, no hace nada. En la crónica dice "está encantado: no le hace daño a ...".
- En grupo, la encantada elige a otro héroe en vez del que la encantó.
- Al revés también: si vos estás encantado, tus ataques a todos (hechizos, técnicas, el rayo que salta del arma) ya no le llegan a la criatura que te encantó.
- Probado con el código real: 300 turnos del Fénix encantado por la mascota = 0 de daño a la mascota (antes 5286); encantado por el héroe = 0 al héroe (antes 3515).

## 3.271.0

Anibal: "el mapa se pega un poco porque?".

- **El mapa ya no se traba al moverlo ni al acercar/alejar con la ruedita.** Cada vez que empezabas a arrastrar o girabas la ruedita, el juego armaba el mapa de cero y lo volvía a pintar entero, y otra vez al soltar. Ahora el mapa queda armado todo el tiempo: se corre y se agranda sin rehacerse, y solo se repinta una vez cuando parás. Con la ruedita se ven el doble de cuadros por segundo y la mitad de tirones.

## 3.270.0

Anibal: "lo importante era lo de los dados. Quiero que cada cabeza pegue lo que saca en sus dados".

- **Cada cabeza tira sus propios dados y pega exactamente lo que sale** (menos tu armadura entera). Antes la Hidra tiraba 5d10 y cada cabeza pegaba una parte (33 → 9), por eso la suma no coincidía.
- **Hidra: 7 mordidas de 2d6+2.** Con "Cabezas que rebrotan" cada mordida suma +2 (y +2 más con un cuarto de la vida). La ficha y el cartel de lo que va a hacer dicen "7 × 2d6+2".
- **Hidra joven: 3 mordidas de 2d10+4.** Cada mordida suya pega más que una de la Hidra, pero la Hidra pega más por ronda (unos 63 contra 33 antes de la armadura).
- Las mordidas no se multiplican por nada (ni la furia): lo que ves en los dados es lo que pega. El crítico sigue duplicando (se ve ×2).
- Medido con 60 peleas por raza: la Hidra y la joven se ganan más o menos igual que antes.

## 3.269.0

Anibal: "explicame cómo es posible que sumando 5d10 = 8+10+7+3+5 me haga 14 de daño −2 de armadura cuando tengo 5 de armadura. No quiero que la hidra ni ninguna criatura atraviese la armadura al menos que sea una pasiva o una activa" (y que el arreglo sea general).

- **Ninguna criatura atraviesa tu armadura con su ataque normal.** Antes, si tu armadura les paraba la mitad del golpe, "buscaban las junturas" y el golpe siguiente no contaba parte de tu armadura (un cuarto, la mitad o tres cuartos según lo lista que fuera). Eso se sacó para todas: ahora solo cambian de plan (usan más habilidades). Solo atraviesan armadura las pasivas y activas que lo dicen (Disparo certero, Garra de hoz, Ruptura...).
- **Las siete cabezas de la Hidra ya no atraviesan media armadura:** tu armadura frena entera cada mordida. Para que siga igual de difícil, cada mordida pega 0,28 de lo que sale en los 5d10 (antes 0,16).
- **El registro muestra la cuenta de cada mordida:** `5d10 8 10 7 3 5 = 33 → 9 por cabeza ×2` y después `18 − 5 arm.` Antes saltaba de 33 a 14 sin explicar que cada cabeza pega solo una parte.
- Medido: la Hidra se gana más o menos igual que antes (tools/jefes.js); contra criaturas comunes las razas ganan unos puntos más porque la armadura ya no se saltea.

## 3.268.0

Anibal: "no me gusta que cuando termina la batalla aparezca eso abajo y si morí por qué me sigue atacando la hidra" (y que sea un arreglo general, no solo la hidra).

- **Al terminar la pelea ya no aparece la barra vacía abajo.** Se ven las últimas animaciones y después sale el cartel del resultado, sin nada más.
- **Si caés, tu vida baja al ritmo de los golpes que se ven.** Antes la barra quedaba en 0 desde el primer golpe de la tanda y parecía que la criatura te seguía pegando estando caído. En realidad nadie le pega a un héroe caído: eran los golpes de antes que todavía se estaban mostrando. Vale para todas las criaturas, solo o en grupo.

## 3.267.0

Anibal: "la hidra joven sigue teniendo mejores estadísticas que la hidra".

- **La Hidra supera a la Hidra joven en todos sus números:** precisión 11 (joven 10), defensa 19 (joven 18), armadura 7 (joven 6) y daño 5d10 (joven 4d10). Antes tenía precisión 4, defensa 11, armadura 5 y 4d6+2.
- Para que se le pueda ganar, tiene la mitad de la vida: 109 (antes 218; la joven tiene 73). Cada una de sus siete mordidas pega una parte del 5d10 y atraviesa media armadura.
- Te saca unos 17 de vida por ronda (la joven 12). Con pociones, accesorio, forja y mascota, de tu nivel, se gana 57% (meta de los jefes: 50-75%).
- La Hidra joven no cambia.

## 3.266.0

Anibal: "me gustaría que equilibraras las estadísticas de los héroes, su precisión, defensa, maná, armadura, todo al comienzo del juego".

- **Las 18 razas arrancan más parejas.** Se midió cada una en las primeras peleas (nivel 1, 3 y 6) y a las que quedaban atrás se les subió lo que les faltaba. Antes, al nivel 6, los guerreros ganaban 35% de las rachas y los híbridos 55%; ahora 49% y 56%, y los magos 47%.
- **Casi todas suben +1 de armadura** al empezar (el humano, el dracónido, el elfo oscuro y la dríade quedan igual porque ya andaban bien). Además: orco, robot, gnomo, ángel y hada +6 de vida; enano +4 de vida; vampiro, robot y goliat +1 de daño; minotauro y licántropo +1 de precisión.
- **Humano y elfo bajan 1 de precisión**: eran los que más ganaban. El elfo sigue siendo el que mejor apunta.
- Al nivel 1 la precisión va de +1 a +3 (antes de 0 a +4), la defensa de 9 a 12 y la armadura de 1 a 3. El maná no se tocó: en las pruebas no cambiaba quién ganaba.
- **La ficha de "Nueva aventura" muestra los números de verdad.** Mostraba precisión y defensa viejas (al elfo le decía +6 de precisión y a todos defensa 14); ahora muestra lo mismo que usa la pelea, y el daño cuenta el +1 del arma.

## 3.265.0

Anibal: "cuando pongo el click sobre los buff o debuff en las batallas no me da información de qué hacen".

- **Ahora sí: tocá o pasá el mouse por una chapita de mejora o de mal en la pelea** (arriba de tu héroe o de la criatura) y te explica qué hace y cuántos turnos le quedan. Antes el clic pasaba de largo a la criatura.
- Tocar la chapita solo explica: no elige a la criatura ni ataca.

## 3.263.0

Anibal: "la barra de turnos tapa los buff".

- La **barra de turnos** ya no cruza toda la pelea: ocupa como mucho la mitad izquierda, del lado de tus personajes. Así no tapa los íconos de efectos que aparecen arriba de las criaturas grandes (como la Hidra). Si hay muchos turnos, los últimos se desvanecen.
- Anibal: "al atacar la hidra cambia por completo la barra". Cuando la Hidra atacaba, desaparecían sus otras cabezas de la barra. Ahora siguen ahí y se van de a una a medida que muerden, también en la ronda siguiente.
## 3.262.0

Anibal: "bug" (el cartel de 5d8+12 decía "1274055 a 1274090 de daño").

- **Arreglado el cartel del daño en la crónica de la pelea.** Al pasar el mouse por un golpe, juntaba los dados con los números que salieron (7 2 8 2 2) y hacía cuentas locas. Ahora 5d8+12 dice bien: "17 a 52 de daño · promedio 34,5".

## 3.261.0

Pedido de Anibal: que los botones de hechizos y objetos se vean como los de la mascota.

- **Hechizos y Objetos ahora son botones grandes**, como los de tu mascota: cada uno con su dibujo, su nombre y lo que hace (el daño, la cura o el efecto). Arriba a la derecha dice el maná que cuesta o cuántos te quedan.
- Ya no se abre un cartel aparte: la barra de abajo cambia a tus hechizos (u objetos). A la izquierda dice cuál elegiste y qué hace, y a la derecha está la flecha grande **Lanzar** (o **Usar**) que dice a quién va.
- Se usa igual que antes: un toque lo elige y el segundo toque (o Enter, o la flecha) lo usa. Las teclas 1 a 9 siguen andando. **Volver** (o Esc) te deja otra vez en los botones de siempre.
- Si tenés muchos, van en dos filas y el último botón, **Más**, muestra los que siguen.

## 3.260.0

Anibal: "el archimago me parece muy débil" y "las vidas que tienen los enemigos en el bestiario no son las mismas que en la batalla".

- **El Archimago ahora pelea como un archimago.** Cambia su hechizo común por la **Lluvia arcana**: estrellas de magia que le pegan a todos, héroes y mascotas. Suma **Detener el tiempo**: si no lo resistís, perdés tu próximo turno (antes su antimagia no le hacía nada al que no usa magia). A media vida, además de los espejos, cada 4 turnos los espejos tiran una Lluvia arcana. Tiene un poco más de vida (de 72 a 90). Con tus cosas y mascota, a su mismo nivel, antes le ganabas 64% de las veces; ahora, 52%.
- **El bestiario muestra la vida de la pelea.** Los jefes tienen más vida en la pelea que en el dato (un 30% más siempre, y más con mascotas o en grupo), y el bestiario mostraba la del dato. Ahora muestra la que tiene si vas solo, y abajo cuánto tiene con tu mascota y de a dos con mascotas. Los enemigos no suben con tu nivel: nunca lo hicieron.

## 3.259.0

Anibal: "debería ir cambiando acorde a quien le toque atacar, debe ir avanzando".

- La **barra de turnos ahora avanza con lo que ves**. Antes saltaba enseguida a tu turno mientras las criaturas todavía estaban tirando los dados y pegando. Ahora la carita grande es la del que está atacando en ese momento, y la ronda cambia cuando empieza de verdad.
- Con la **Hidra**, la carita grande va pasando de cabeza en cabeza (1, 2, 3... 7) a medida que cada una muerde, y las que ya mordieron se van de la barra.
## 3.258.0

Anibal: "la hidra quedó muy débil, incluso creo que la hidra joven es más fuerte".

- Tenía razón: la Hidra te sacaba unos 8 de vida por ronda y la Hidra joven 14. Las siete mordidas eran chicas y tu armadura se comía casi todo.
- **Las cabezas de la Hidra buscan los huecos de la armadura:** cada mordida atraviesa la mitad y pega más fuerte. Ahora te saca unos 14 por ronda, como la joven, pero conserva toda su vida (218, tres veces la de la joven), así que la pelea es mucho más larga.
- Para que se pueda ganar, apunta un poco peor. Con pociones, accesorio, forja y mascota, de tu nivel, se gana 51% (meta de los jefes: 50-75%).

## 3.257.0

Pedido de Anibal: que la mascota no ataque sola y que, al terminar el turno de tu héroe, te muestre los botones de tu mascota.

- **Vos le das las órdenes a tu mascota.** Ya no tiene turno propio ni ataca sola: juega justo después de tu héroe. Cuando tu héroe termina, abajo aparecen sus botones: **Atacar** y cada una de sus habilidades (las que están en espera salen apagadas y dicen cuántos turnos les faltan).
- A la derecha está el botón grande **Terminar turno**: si lo tocás sin darle una orden, tu mascota se defiende (+4 de defensa hasta su próximo turno).
- En la barra de turnos tu mascota va siempre pegada detrás de tu héroe.
- En grupo, cada uno le da las órdenes a su propia mascota. **Los dos tienen que recargar (F5).**
- Equilibrio medido con las 60 mascotas en los niveles 6, 12 y 20: con un jugador que usa sus habilidades, se gana entre 1 y 3 puntos más que antes en promedio (cada mascota entre −8 y +11). Si nunca le das órdenes, igual ayuda: protege y le pegan a ella.

## 3.256.0

Anibal: "al hacer click sobre estos números que te diga el daño, por ejemplo de 2 a 12", "que te dé el promedio" y "también al hacer click en un buff o debuff que explique qué hace".

- **Al pasar el mouse o hacer clic sobre un daño con dados** (2d6+5 en tu ficha, en las criaturas, en los objetos, en la pelea) sale un cartelito: "7 a 17 de daño · promedio 12".
- **Al pasar el mouse o hacer clic en una chapita de mejora o de mal** (Fuerza, Veneno, Derribado...) te explica qué hace y cuántos turnos le quedan. Las mejoras ahora dicen qué suben (antes decía solo "Fuerza"; ahora "+2 de daño y +1 de precisión").
## 3.255.0

Anibal: "creo que tendríamos que regular la precisión y la defensa" y "la idea es que los jefes sean difíciles teniendo en cuenta que hay ítems que te aplican mejoras y pociones".

- **Precisión y defensa parejas.** Antes cada número crecía a su ritmo: tu precisión llegaba a +52 y la defensa de las criaturas a 58, y con buen equipo casi nadie te pegaba. Ahora todos (vos, tu mascota, las criaturas y los jefes) suben 1 de precisión y 1 de defensa cada 2 niveles.
- **El equipo suma, pero con tope**: arma, armadura, accesorio, forja y mascota suman hasta +4 de precisión y +4 de defensa; las pociones y pergaminos de mejora, hasta +2 más mientras duran. Ningún equipo te hace intocable.
- Contra alguien de tu nivel: le pegás a un jefe 40-70% de las veces (según tu equipo) y él a vos 50-80%. A una criatura normal, 50-80%, y ella a vos 40-70%.
- **Jefes difíciles de verdad**: se midieron contra un héroe de su mismo nivel con 3 pociones, accesorio, forja al tope y mascota. Antes le ganaba 80% de las veces; ahora, 57%. Cada jefe se afinó por separado moviendo su precisión, su defensa o su vida: a ninguno se le bajó la vida ni el daño.
- Las criaturas comunes pegan más seguido y con el mismo daño; para que las peleas no se alarguen tienen un poco menos de vida. Sin equipo cuestan más que antes; con tus cosas, poco.
- Al subir de nivel ahora dice "+1 precisión, +1 defensa" cada 2 niveles. La ayuda de "¿Qué es cada uno?" explica los topes.

## 3.254.0

Anibal: "la hidra jefe tiene 7 cabezas no 3, la hidra joven tiene 3 cabezas, están mal las pasivas".

- **La Hidra tiene siete cabezas.** Su pasiva ahora es **Siete cabezas**: en cada turno muerden las siete, una tras otra (en grupo, cada una elige a quién). Cada mordida pega menos que antes, porque son más.
- Su truco a media vida ya no le suma cabezas (antes le crecían hasta 5). Ahora se llama **Cabezas que rebrotan**: siguen siendo siete, pero los cuellos cortados vuelven a brotar más fuertes y cada mordida pega un tercio más. Con un cuarto de la vida rebrotan otra vez, salvo que esté en llamas.
- **La Hidra joven tiene tres cabezas.** Cambia Doble ataque por **Tres cabezas**: muerde con las tres en cada turno.
- La pelea queda igual de difícil: contra la Hidra, con 2 niveles más, se gana 56% (antes 59%). Contra la Hidra joven, de tu nivel, 85% (antes 90%).
- Los textos del Lago de la Hidra, la misión del colmillo y el Corazón de la Hidra ahora dicen siete.

## 3.253.0

Anibal: "puede ser que hayas achicado el campo para poner lo de las rondas? lo hubieras puesto por encima".

- La **barra de turnos** ahora va **encima del escenario**, arriba a la izquierda, y ya no le quita lugar. El campo de pelea vuelve a ser alto (un poco más que antes de la barra).
- Anibal: "cada ataque debería salir en la ronda". Si una criatura ataca varias veces en su turno (las cabezas de la Hidra, o una habilidad de varios golpes como las Tres mordidas), en la barra sale **una carita por cada ataque**, con su número (1, 2, 3...).
## 3.252.0
- Pedido de Anibal: se saca la aguja ("no es fiel a D&D"). Atacar, las técnicas y los hechizos vuelven a ser con dados nomás, como antes.
- Pedido de Anibal: se saca Apuntar (costado, cabeza, patas): siempre pegás el golpe de siempre.
- Pedido de Anibal: se saca el botón Cubrirse de la pelea.

## 3.251.0

Anibal: "la hidra casi no me golpeó, yo tengo una defensa de 25" y "no solo los jefes, debe pasar lo mismo con las demás criaturas".

- **Los jefes y las criaturas apuntan mejor.** Tu defensa subía más rápido por nivel que la precisión de ellos, y cuanto más alto el nivel, más fallaban. Con buen equipo, un jefe te pegaba 1 de cada 5 golpes (la Hidra contra defensa 25: 20%).
- Ahora, contra un héroe de su nivel con equipo común, un jefe pega ~60% de las veces, una criatura fuerte ~55%, una normal ~50% y una débil ~45%. Con buen equipo te pegan menos, así que la defensa sigue sirviendo. El daño de cada golpe no cambia.
- La Hidra pasa de +8 a +11 de precisión: contra tu defensa 25 te pega 35% (antes 20%), y más cuando te estudia.
- Las peleas son más difíciles: contra jefes, con 2 niveles más, se gana 52% en promedio (antes 68%).

## 3.250.0

Pedido de Anibal: "mejora el sistema de turnos".

- **Barra de turnos nueva arriba de la pelea.** A la izquierda, la chapa con el número de **ronda**. Al lado, las caritas en el orden en que juegan: el que le toca va primero, más grande, con aro dorado y una flechita. Los enemigos van en ficha roja inclinada y los tuyos (héroe, mascota, invocados) en círculo.
- Después del número de la ronda siguiente siguen, más apagados, los que juegan en esa ronda, así ves quién viene aunque se termine la ronda.
- Al pasar el mouse por una carita dice quién es y cuánta vida le queda.
- Pedido de Anibal: el **Kraken bajo el agua** ya no tiene esa franja azul con línea encima: la parte de abajo se pierde en el mar de a poco. Revisé las demás criaturas que se hunden (calamares, cocodrilo titán, crías del abismo...) y no tenían la línea.
## 3.249.0

Anibal: "No me gusta que el juego me premie por hacer las cosas mal al explorar".

- Si una tirada de exploración sale mal, ya no da nada bueno: ni monedas, ni XP, ni objetos, ni comida, ni curarse. Lo malo (heridas, perder tiempo, la pelea) sigue igual. Lo controla `noReward()` en `js/systems/explore.js`, así que vale también para las escenas que se agreguen después.
- Se cambiaron los textos de las 27 opciones que antes premiaban al fallar (el pan duro del campamento, la miel de la colmena, el "premio consuelo" de la carrera, "te pagan igual" en la caravana, el cofre que se abría aunque fallaras, etc.), para que cuenten lo que pasa de verdad.
- Golpear la tapa del cofre y fallar ya no te da +2: no te das cuenta de nada y elegís de nuevo sin bonus.

## 3.248.0
- Pedido de Anibal: la aguja da más tiempo (va y vuelve tres veces) y es más difícil según el golpe. Un ataque normal es Fácil. Ataque fuerte, técnicas, hechizos o apuntar a un punto vital o a las piernas es Medio. Si sumás dos de esas cosas, o es un hechizo de área, es Difícil: la aguja va más rápido y el dorado es más chico.
- Pedido de Anibal, que el juego no premie hacerlo mal: el roce (frenar en el rojo o no frenar) ahora pega 40% menos en vez de 20%.
- Pedido de Anibal: las criaturas ya no muestran en su tarjeta lo que van a hacer en su próximo turno.
- El dorado y el verde cambian de lugar y de tamaño cada vez (más grandes o más chicos), y el rojo es lo que queda.
- Apuntar al punto vital ahora dice "−3 · +35%" (−3 al dado para acertar, +35% de daño), y al pasar el mouse lo explica.
- En grupo: actualicen los dos (F5).

## 3.247.1

- Arreglo, Anibal: "en Casi aparecen 4 objetos de los cuales no tengo ninguno". En la forja, "Casi" mostraba las recetas de un solo material aunque no tuvieras nada de ese material. Ahora solo salen las que te faltan por un material y ya tenés algo para hacerlas.

## 3.247.0

- Pedido de Anibal: **el botón de Cerrar es igual en todas las ventanas.** Antes había cinco distintos (cuadrado, redondo claro, sin borde, con la palabra "Cerrar"...). Ahora todas tienen la misma X redonda de cuero con borde dorado, arriba a la derecha: diario, grupo, bestiario, comercio, habitantes, objetos, menú, reglas, magia, viaje, inventario, el cinturón de la pelea y los avisos.

## 3.246.0

Anibal: "hay que optimizar los botones" (el final de una escena de exploración).

- Al final de una escena con expedición hay tres botones iguales, cada uno con lo que hace abajo: **Seguir explorando** (en qué paso vas a estar y cuánto va a valer la bolsa), **Volver con el botín** (lo que tiene la bolsa, monedas y XP, y lo que sumó esta escena) y **Quedarte acá** (la bolsa se guarda). Antes "Cerrar" era un botoncito y no decía qué hacía.
- Lo que la escena ya te dio va con el título "Ya es tuyo", separado de la bolsa. Antes se veía "+87 XP" al lado de "te llevás 58 XP" y parecía que los números no cuadraban: son dos cosas distintas (lo de la escena ya lo tenés, lo de la bolsa es aparte y lo cobrás al volver).
- En las opciones, "Ingenio +12" queda en una sola línea (Anibal: "no me gustó que se vaya el +12 para abajo"): la columna de la tirada es un poco más ancha.
- Lo que suma cada escena a la bolsa ya viene con el multiplicador de la expedición, así que da igual que la cuenta de arriba.

## 3.245.0
- Pedido de Anibal: se saca el anillo para cubrirse a tiempo, porque era muy fácil parar los golpes y casi nunca te pegaban. Las criaturas vuelven a pegar como antes.
- Siguen la aguja, lo que va a hacer cada criatura, la acción Cubrirse (te pegan la mitad hasta tu próximo turno) y los puntos débiles.
- La aguja ahora también sale cuando usás técnicas y hechizos de daño, también los de área: si parás en el dorado pegan más fuerte a todos.
- En grupo: actualicen los dos (F5).

## 3.244.0

- Pedido de Anibal: **explorar ya no es solo tocar un botón.**
- **La tirada se juega**: antes del dado hacés una prueba corta según lo que elegiste, y suma hasta +4 (o resta si te pasás):
  - Fuerza: mantené Espacio y soltá en el dorado. Agilidad: apretá las flechas que se iluminan. Ingenio: girá los discos hasta formar el símbolo. Puntería: tres tiros a un blanco que se mueve. Suerte: elegí el vaso con el trébol. Huir: apretá Espacio lo más rápido que puedas.
  - Se apaga y se prende con el botón del dado arriba de la escena.
- **Escena viva**: la escena pasa sobre el fondo de la zona, con tu héroe ahí parado. **Dado nuevo**: más limpio, con un solo número grande; rueda, rebota y cae. Lo que ganás vuela a la mochila, con sonido.
- **Expedición**: si seguís explorando la misma zona, cada escena que sale bien guarda monedas y experiencia en una bolsa, que vale +10% por cada paso. Más adentro hay más criaturas élite. Elegís "Seguir explorando" o "Volver con el botín". Si perdés una pelea, se pierde la mitad. Si te vas de la zona o descansás, se cobra solo.
- **Secretos de cada zona**: cada zona esconde un tesoro, alguien perdido y (donde hay criaturas) una guarida. Al salir bien de una tirada a veces encontrás una pista; con 3 pistas aparece la escena del secreto, una sola vez y con premio grande. En la zona se ve cuántos encontraste.
- **Mímicos**: algunos cofres muerden. Hay cuatro (Mímico, Mímico de hierro, Mímico dorado y Mímico abismal), cada uno con su habilidad propia, y una escena nueva: "Un cofre solo". En todo cofre podés "Golpear la tapa antes de abrir" para descubrirlo.
- Para jugar en grupo, actualicen todos (F5).

## 3.243.0

- Pedido de Anibal: **las peleas ya no son solo tocar un botón.** Se sumaron las cuatro ideas de los bocetos:
  - **Golpe a tiempo:** al atacar aparece una aguja que va y viene. Frenala con **Espacio** (o un clic): en el dorado el golpe pega **25% más**; en el rojo, 20% menos. Si no apretás nada, es un golpe normal.
  - **Cubrirse a tiempo:** cuando una criatura te va a pegar, un anillo rojo se cierra sobre tu héroe. Apretá **Espacio** justo cuando toca el dorado: **parada perfecta** (la mitad de daño y le devolvés un golpe) o **cubierto** (25% menos).
  - **Leer al enemigo:** cada criatura muestra en su tarjeta lo que va a hacer en su turno (atacar, curarse, llamar ayuda, un aliento a todos...) y lo cumple. Si la aturdís, se le corta el plan. Botón nuevo **Cubrirse**: gastás el turno y hasta tu próximo turno los golpes te pegan la mitad.
  - **Puntos débiles:** al lado de Atacar elegís dónde pegar (teclas **Q, W, E**). Lo vital (cabeza, núcleo, ojo...) cuesta 3 más acertar pero pega 35% más; lo que la frena (patas, alas, engranajes...) pega 20% menos pero la deja derribada, lenta o débil un turno. Cada tipo de criatura tiene los suyos.
- Nada queda encima de otra cosa: la aguja y el aviso de cubrirse salen en el lugar de la barra de botones, y lo que va a hacer cada criatura va adentro de su tarjeta.
- Con el mismo marco de madera y bronce que la barra: la aguja tiene riel dorado y puntas, el aviso de cubrirse trae un escudo y un reloj que se llena hasta la marca dorada al mismo tiempo que se cierra el anillo, y "Apuntar" tiene un dibujito por cada punto.
- En grupo, cada uno frena la aguja y el anillo en su compu. **Actualicen todos (F5).**

## 3.242.0

- Pedido de Anibal: **el ángel vuelve a ganar como antes.** Desde la 3.240.0 ya no tenía el Coro celestial del 49 desde el nivel 21, y contra los jefes ganaba 57% en vez de 67%.
- El **Coro celestial** (el del 21) ahora pega 6d8 a cada enemigo (antes 4d8) y además cura a tu grupo (4d8 y 3 de vida por turno durante 2 turnos).
- Medido con el ángel 2 niveles arriba contra los 72 jefes: gana 70%.
- Para jugar en grupo, actualicen todos (F5).

## 3.241.0

- **La Pereza ahora se mueve**: levanta las alas, respira con la panza y mueve la punta de la cola (antes solo parpadeaba y casi no se notaba).

## 3.240.0

- Pedido de Anibal: **tres poderes del nivel alto se llamaban por dentro igual que uno viejo** y el juego los mezclaba: el **Coro celestial** del ángel y el **Reino de los sueños** del hada (los del 49) y la **Masacre** del orco (la del 41).
  - En el ángel y el hada, el del 49 pisaba al viejo: el que aprendías en el 21 o el 25 ya era el fuerte del 49. La Masacre del 41 del orco directamente no existía.
- Ahora cada uno es un poder aparte: el del 21/25 vuelve a ser el de siempre y el del 49 lo enseña el maestro en su nivel. El orco ya puede aprender la Masacre del 41.
- **Nadie pierde nada:** si tu personaje ya sabía el Coro celestial o el Reino de los sueños, al entrar te quedás con los dos (el de antes y el del 49).
- Para jugar en grupo, actualicen todos (F5).

## 3.239.0

- **Los 7 pecados vuelven a moverse.** Desde que se agrandaron sus figuras (3.225.0) estaban quietos. Ahora los siete parpadean de nuevo, a Ira le titila el fuego y Soberbia mueve las alas, todo dibujado al tamaño grande nuevo: sin pixelado ni bordes.

## 3.237.0

- Pedido de Anibal: **cada criatura y cada jefe tiene algo suyo**, que va con lo que es. Se revisaron las 401 una por una.
- **131 criaturas de los mundos nuevos** (el Vacío, Nácar, el Jardín, El Otro Lado, el Norte, Camelot, los círculos del Infierno y Marte) no tenían nada propio. Ahora cada una tiene su habilidad. Por ejemplo, el Lobo de hierro tiene pelaje de metal, el Draugr te maldice y no te deja curarte, la Doncella del lago cura a los suyos, el Gato de Palug pega más al que sangra y el Fragmento errante se parte y esquiva.
- **19 jefes que tenían el mismo "Enfurecer"** ahora sacan su propio truco con la mitad de la vida:

  | Jefe | Su truco |
  |---|---|
  | Pereza | Te deja lento a vos y a todos, cada 3 turnos |
  | Gula | Se cura con lo que muerde, pero queda pesada |
  | Avaricia | El escudo de oro vuelve entero y más fuerte |
  | Envidia | Te saca las mejoras y se las queda |
  | Lujuria | Encanta a todos (no le podés pegar) |
  | Ira | Pega mucho más, no se cubre y contesta golpes |
  | Soberbia | Se saca de encima todo lo malo en cada turno |
  | Ratatöskr | Corre por el árbol y esquiva |
  | Freyr | Llama a su jabalí de oro y se cura de a poco |
  | Rey de los elfos | Flechas de luz que atraviesan la armadura |
  | Sindri | Se forja la armadura y te abolla la tuya |
  | Las Nornas | Ven venir tus golpes y cortan tu hilo |
  | Heimdall | Sopla el cuerno y llegan einherjar |
  | Reina de las Valquirias | Los suyos que caen se levantan una vez |
  | Odín | Llama a sus cuervos y su lanza casi no falla |
  | Reina del Enjambre | Pone huevos de larva |
  | Cazador Primordial | Se vuelve casi invisible |
  | Emperador marciano | Ordena que todos los suyos ataquen juntos |
  | El que mira desde afuera | Te saca las mejoras y te mira de piedra |

- **Jefes que hacían lo mismo**, ahora distintos: Mordred llama a sus soldados (antes era igual a Fenrir), Bastirón contesta golpes desde su torre (antes era igual a la Tarrasca), Vitrea te vuelve cristal, Thalvorn te empapa, la Reina Ahogada te encanta y el Caballero Verde, cuando cae, levanta su cabeza y vuelve.
- **Cosas que no encajaban**: los dioses del norte ya no tienen poderes de ángel ("Escudo de fe", "Juicio"): Odín tiene el Ojo de Mímir y sus runas, Heimdall nunca duerme y el Rey de los elfos brilla con la luz de Álfheim. Sindri, el enano herrero, ya no pisotea como un gigante: pega con su martillo. Los que no tienen cola ya no hacen "Coletazo": barren con el arma, con el látigo (Balrog), con las pinzas o con la torreta.
- **Unas 200 habilidades viejas que hacían lo mismo con otro nombre** (por ejemplo, 8 que solo te encandilaban o 19 escudos iguales) ahora suman algo suyo. El balde del grumete te empapa, el polen de la dríade te hace estornudar (pegás más flojo) y el escudo del caballero del abismo da miedo.
- Odín, Freyr, Sindri, Heimdall, Ratatöskr y los jefes con apodo ("Thalvorn, la Marea Negra") ahora se nombran bien en la pelea: dice "Odín levanta la lanza" y ya no "El odín".
- Medidos con las 18 razas y 2 niveles más, encima de la 3.236.0: los jefes que cambiaron quedan entre 50% y 75% de victorias, salvo Narvex (78%) y Sinmara (77%), que ya estaban así de fáciles en la 3.236.0. Al Rey de los elfos se le subió el daño porque perdió los poderes de ángel. A ningún jefe se le bajó la vida: cuando sus invocaciones eran muy fuertes, se les bajó la vida a las invocaciones.
## 3.236.0

- Pedido de Anibal: equilibrar las 18 razas y revisar sus pasivas y ataques. Medido con cada raza contra los 72 jefes, 2 niveles arriba (la meta es ganar 50-75%):

  | Razas | Antes | Ahora |
  |---|---|---|
  | Enano, orco, robot, goliat, minotauro, licántropo | 94-97% | 72-77% |
  | Humano, elfo, mediano, dracónido, vampiro, elfo oscuro | 47-54% | 62-70% |
  | Alienígena | 27% | 62% |
  | Hada | 39% | 62% |
  | Gnomo, infernal, ángel, dríade | 60-67% | 63-70% |

- **Pasivas**: casi todas dejaban de crecer en el nivel 17 y el juego ahora llega al 40. Ahora siguen creciendo hasta el tope (daño, cura y defensa; los porcentajes quedan igual).
- **Guerreros**: sus técnicas de varios golpes los hacían ganar en un turno.
  - Cada golpe repetido al mismo enemigo en una técnica pega menos (70%, 50% y después 35%). A enemigos distintos, igual.
  - Lo que una técnica pega de más sobre un golpe normal queda en el 40% (un golpe al 200% pasa a 140%). Los textos ya muestran el número nuevo.
  - Arrancan cada pelea con la mitad de la energía, y la energía máxima crece más despacio.
  - Un poco menos de maestría con armas y de vida por nivel.
- **Híbridos** (humano, elfo, mediano, dracónido, vampiro, elfo oscuro): media maestría, +1 de daño con el arma y +1 cada 6 niveles.
- **Humano**: Determinación te deja en pie con el 35% de la vida (era 20%).
- **Dracónido**: Sangre de dragón prende fuego el 40% de las veces (era uno de cada 3).
- **Alienígena**: la nave nodriza dispara cada 2 turnos desde el nivel 17 (eran 3), suma más de tu poder mágico y su dado sigue creciendo. Un poco más de vida por nivel.
- **Hada**: tus hechizos le pegan más a lo que está mareado o dormido, también a los jefes. Un poco más de vida.
- **Dríade**: desde el nivel 17 las espinas suman +1 por nivel (contra los jefes altos ya no hacían nada).
- Contra grupos, guerreros, híbridos y magos siguen parejos.
- Para jugar en grupo hay que tener los dos esta versión.

## 3.235.0

- Pedido de Anibal: el Balrog y la Kitsune bajan al tramo del 10 al 20. La Kitsune queda en el **12** (su santuario sale del Bosque de los Susurros) y el Balrog en el **14** (su grieta sale del Volcán). Sus misiones, sus guaridas, la Masamune y el Talismán de las nueve colas bajan con ellos.
- El Demonio mayor sigue arriba del Balrog (nivel 30) y se queda con la Armadura del vacío.
- Medidos con las 18 razas y 2 niveles más: Kitsune 54% y Balrog 60% (al Balrog se le bajó el daño para su nivel nuevo, no la vida).
- Del 11 al 15 ahora hay 6 jefes y del 26 al 30 quedan 12.

## 3.234.0

- Pedido de Anibal (ideas sacadas de D&D): **efectos de guarida**. En la pelea con 10 jefes, la guarida hace algo cada 3 rondas y avisa una ronda antes. Cada héroe tira para resistir: si resiste, recibe la mitad del daño o se libra del estado.

  | Jefe | Lo que hace su guarida |
  |---|---|
  | Rey Goblin | Se cae chatarra del techo: daño a todos |
  | Reina Araña | Baja una telaraña: un héroe queda lento |
  | Ent Anciano | Salen raíces: agarran a un héroe |
  | Lich | Frío de tumba: las curas sirven la mitad |
  | Señor vampiro | Nube de murciélagos: sangrado |
  | Kraken | Sube el agua: todos empapados |
  | Fénix Ancestral | El suelo arde: quemadura |
  | Rey de la Escarcha | Ventisca: todos lentos |
  | Reina de las Sombras | Se apagan las luces: ceguera |
  | Balrog | Salpica lava: daño de fuego a todos |

- **Cuatro estados nuevos**, con su dibujo:
  - **Encantado**: no podés atacar al que te encantó, pero sí curarte, tomar pociones o pegarle a otro. Lo hace "Encantar" (sirenas, la kitsune, Morgana...), que antes te hacía perder el turno.
  - **Lento**: jugás último en la ronda.
  - **Petrificándote**: la Mirada de piedra ahora va en dos pasos. Primero te endurecés (−2 de defensa) y, si no te lo sacás antes de tu turno, quedás de piedra: perdés ese turno, pero hasta el próximo los golpes te llegan a la mitad.
  - **Empapado**: el rayo te pega la mitad más y el fuego la mitad.
  - Las pociones y pergaminos que limpian todo lo malo también sacan estos.
- Medidos con las 18 razas y 2 niveles más. La Reina Araña, el Fénix y el Ent pegan un poco menos para que la guarida no los vuelva muy difíciles. A ninguno se le bajó la vida.

## 3.233.0

- Pedido de Anibal: los jefes estaban mal repartidos (23 entre el 36 y el 40). Ahora hay unos 14 por cada tramo de 5 niveles:

  | Niveles | Antes | Ahora |
  |---|---|---|
  | 21-25 | 9 | 14 |
  | 26-30 | 13 | 14 |
  | 31-35 | 10 | 14 |
  | 36-40 | 23 | 13 |

- Se movió cada mundo entero, con sus zonas, criaturas, equipo, materiales y misiones: Camelot 20-25, Nácar 22-25, Espacio 22-25, El Otro Lado 26-29, Infierno 26-30 (Satanás 36), Jardín de los Titanes 30-32, Ginnungagap 32-34 y Asgard 34-40, el Vacío 33-40. El Balrog queda en el 29, el Demonio mayor en el 30, la Tarrasca en el 31, el Leviatán en el 32 y Aurelion Sol en el 33.
- Del 1 al 20 no cambió nada, y en el 40 siguen los siete dioses.
- Medidos los 48 jefes del 21 al 39 con las 18 razas y 2 niveles más: todos quedan entre 58% y 76% de victorias. Con el tope 40 cada nivel vale más, así que 27 jefes que se ganaban muy fácil pegan un poco más fuerte. A ninguno se le bajó la vida.

## 3.232.0

- Pedido de Anibal: bajar el tope de nivel de 50 a **40** y acomodar todo de nuevo. Del 1 al 20 no cambia nada; del 21 para arriba cada 3 niveles viejos son 2 nuevos (26 pasa a 24, 35 a 30, 41 a 34, 45 a 37, 50 a 40).
- Cambia el número en todo: el bestiario, el mapa (zonas y avisos de "Antes del nivel..."), las misiones, el equipo, los objetos, los hechizos, las recetas y los textos. Dios, Cthulhu, el Devorador, Odín y Surtr quedan en el 40.
- Nada pierde fuerza: un héroe del 40 tiene la vida, el daño y el poder que tenía uno del 50, y una criatura del 40 es la del 50 de antes. Del 21 para arriba cada nivel da más (lo de 1 o 2 niveles viejos) y la experiencia total para llegar al tope es la misma.
- Pedido de Anibal: no se borra ninguna magia. Los poderes de escuela de los niveles 29, 33, 37, 41, 45 y 49 ahora se abren en el 26, 29, 31, 34, 37 y 39. El herrero llega a +11 en el 39.
- Para que no queden casi todos los jefes arriba: el Espacio y Marte bajan al 24-27 (Reina del Enjambre 24, Cazador 25, Emperador 26, Mente Colmena 27) y el Infierno al 27-32, un pecado por nivel, con Satanás en el 37.
- Las partidas guardadas pasan solas: un héroe del 46 queda en el 37 con todo lo que ganó (si su nivel nuevo junta niveles viejos que todavía no tenía, se los da). Las mascotas igual.
- Medido con las 18 razas y 2 niveles más: Reina del Enjambre 73%, Mente Colmena 67%, pecados 62-73%, Balrog 73%, Demonio mayor 72%, Satanás 74%; en el 40, Dios 43%, Cthulhu 49% y el Devorador 50%. El Balrog, el Demonio mayor y Satanás pegan un poco más (con 2 niveles nuevos el héroe gana más que antes); a nadie se le bajó la vida.
- Para jugar en grupo hay que tener los dos esta versión.

## 3.231.0

- Pedido de Anibal: que todas las recetas tengan sentido después de los niveles nuevos. Se revisaron las 261 recetas y todo el botín.
- Nueve materiales no salían en ningún lado y dejaban 18 recetas imposibles. Ahora sí: cobre y carbón los venden los herreros del Puerto y de Piedrahonda; el hilo, la tabernera del Pueblo y el buhonero de la Aldea de los Faroles; el corazón lo suelta el troll; la mandrágora, la bruja (y aparece en el Bosque de los Susurros); el diamante, el gólem; el hongo azul sale en las cuevas, la flor de maná en el Bosque de los Sueños y las torres, y el loto negro en las ciénagas del 13 para arriba.
- La plata solo caía en el Cielo (nivel 45) y la pedían recetas del 4 al 9: ahora la vende Grimbold en Piedrahonda. El acero lo vende Druss en el Puerto.
- El equipo del crepúsculo y eterno (23 y 25) pedía hierro infernal, que ahora es del Infierno (41+). Ahora también lo suelta Alamuerte y aparece en los volcanes del 20 para arriba.
- Lo único de cada jefe va con su nivel: Masamune y la Armadura del vacío quedan del 36 (Balrog y Demonio Mayor), el Bastón del vacío del 38, la Armadura de adamantina del 40 (Tarrasca), Gungnir del 20 y la Armadura de mithril del 19. Suben de daño y defensa como el resto del equipo de ese nivel.
- Los talismanes de la Kitsune, el Leviatán y Cthulhu quedan del nivel de su jefe y pegan más fuerte (+3 de velocidad, +5 de armadura, +5 de daño).
- Los jefes bajos ya no sueltan lo de los altos: el dragón anciano deja la Masamune y el titán la adamantina.
- La boticaria de Velmora ya no vende la Espada rúnica del 43.

## 3.230.0

- Pedido de Anibal: el Demonio mayor es más fuerte que el Balrog. Pasa del nivel 11 al **38** (el Balrog queda en 36), con su vida, su daño, su Círculo de Invocación y su misión del 38.
- Pedido de Anibal: que los jefes queden bien repartidos y no falten para las misiones de nivel bajo. Ahora hay un jefe casi en cada nivel del 3 al 50:
  - El **Kraken** vuelve al **11** (es un animal enorme, no un dios).
  - Movidas chicas para tapar huecos: Archimago 7, Lich 8, Señor vampiro 10, Hidra 13, Rey de la Escarcha 15, Volibear 17, Titán 21, Caballero Verde 23, Kitsune 31, Reina del Enjambre 33 y Pecado de la lujuria 41. Sus misiones y guaridas cambian igual.

## 3.229.0

- Pedido de Anibal: los objetos nuevos no tenían dibujo. Ahora los 316 que faltaban tienen el suyo: armas, armaduras, materiales, trofeos y comida del Vacío, Nácar, el Jardín de los Titanes, El Otro Lado, el norte (Ginnungagap y Asgard), Camelot, el Infierno y el Espacio.
- Los dibujos nuevos tienen bordes suaves, no se ven pixelados y no tienen fondo ni halo gris alrededor.
- Ningún dibujo de objeto se ve pixelado en ninguna ventana (antes algunas ventanas los mostraban con cuadraditos).

## 3.228.0

- Pedido de Anibal: al ver el mapa entero ya no quedan franjas oscuras ni la línea dorada a los costados. El mar sigue hasta el borde del recuadro.

## 3.227.0

- Pedido de Anibal: no se veía ninguna animación del Escudo de fe de Dios. El escudo sí se dibujaba, pero si Dios llamaba a un ángel justo cuando le pegabas, las tarjetas se corrían y el escudo quedaba en el lugar viejo (encima del ángel). Ahora los efectos siguen a la criatura aunque se corra.
- Se revisaron todas las pasivas de las criaturas en peleas contra las 400 criaturas. Las que salían en la crónica pero no se veían en la escena ahora tienen su dibujo: Enjambre, Marea, Toma aire, Martirio, Muda de piel, No descansa, Precio de sangre, Travesura y Glotón.
- El poder de cada jefe a media vida (Gloria de Dios, Abrazo del abismo del Kraken y los otros 51) tiene su dibujo según el jefe: fuego, hielo, agua, luz, sombra, raíces, rayos, coronas...
- Las pasivas que sumaban en silencio ahora se ven cuando ayudan: Olfato de bestia, Rastreo, Carroñero, Mole, Un solo ojo, Ojos de la noche, Formación, Entre la bruma y Raíces.

## 3.225.0

- Pedido de Anibal: en la ficha de los lugares (a la derecha del mapa) y en los viajes, el diario y los encuentros, muchos lugares nuevos mostraban el dibujo genérico del camino con el cartel.
- Ahora muestran el mismo dibujo que su círculo en el mapa: el Vacío, Nácar, el Jardín de los Titanes, El Otro Lado, el norte, Asgard, el Cielo, Camelot, el Infierno y el Espacio.
- Las 8 guaridas de Asgard (Copa del Árbol Eterno, Santuario de los Vanir, Palacio de la Luz, Gran Forja Enana, Cámara del Destino, Torre del Vigilante, Salón de los Caídos y Trono de los Dioses) tienen dibujo propio.
- Esas 8 guaridas y los 7 círculos de los pecados tienen ahora **su propio fondo de pelea** (antes usaban el de la zona de al lado): el nido de Ratatöskr, el huerto de Freyr, el palacio de cristal, la forja de Sindri, la rueca de las Nornas, el cuerno de Heimdall, la arena de las valquirias, el trono de Odín, el torbellino, el fango, las rocas de oro, la laguna negra, la niebla, el muro de ojos y la torre de mármol negro.
- Los seis coros del Cielo (Arcángeles, Principados, Potestades, Virtudes, Tronos y Querubines) también tienen su propio fondo de pelea.
- Las figuras de los 8 jefes de Asgard y los 7 pecados estaban a la mitad del tamaño de los demás jefes y se veían pixeladas en la pelea. Ahora están en grande (mismo dibujo). Los pecados dejaron de parpadear por ahora, porque esos cuadros eran del dibujo chico.

## 3.224.0

- Pedido de Anibal: los niveles de jefes y criaturas no tenían sentido (Dios en el 25, al lado de un dinosaurio). Ahora el nivel sale de qué tan peligroso es cada uno en su mito:
  - **1-20** bestias y monstruos del reino. **20-30** Isla Calavera, Camelot, Nácar, el Kraken (20) y la Kitsune de nueve colas (30).
  - **31-40** El Otro Lado, el **Espacio y Marte (33-37)**, los Titanes, el Balrog (36) y la Tarrasca (40).
  - **41-50** los nórdicos, el **Infierno (41-49, Satanás 49)**, el **Cielo (43-50)**, el **Vacío (46-50)**, el Leviatán (44) y Aurelion Sol (45). En el **50**: **Dios**, **Cthulhu**, el **Devorador de Mundos**, el Primer Silencio y el que mira desde afuera.
- Al subir de nivel, cada criatura sube vida y daño con la misma curva del juego, y el equipo de esos jefes sube con ellos.
- Esas zonas y guaridas ahora piden su nivel para entrar, así nadie llega por error.
- La historia sigue el orden de los niveles: después de Brasanegra vas a Nácar, El Otro Lado, la Mente Colmena, los Titanes, Ginnungagap, Satanás, Asgard, el Devorador y, al final, Dios.
- Las misiones de esos jefes piden su nivel nuevo y pagan como tal. Las pruebas de escuela del 25 ahora mandan a Camelot o Isla Calavera.

## 3.223.0

- Pedido de Anibal: el ángel perdía siempre contra los jefes altos.
- Nueva parte de la Bendición divina, **Luz que juzga**: lo que frenan tu Bendición y tus escudos de luz (Escudo de fe, Escudo celestial, Muralla del cielo) le pega al que te golpeó. Devuelve el 20% de lo frenado en el nivel 20 y sube 1% por nivel (50% en el 50). Cuanto más aguanta el ángel, más castiga.
- Desde el nivel 18, la Bendición frena un poco más del próximo golpe (antes se quedaba en 5 aunque los jefes peguen 70).
- La prueba de jefes ahora juega al ángel como un soporte de verdad: no tira curas grandes con la vida casi llena ni pone un escudo arriba de otro.

## 3.222.0

- Pedido de Anibal: los 51 poderes nuevos de los niveles 41, 45 y 49 tienen su propio dibujo en el libro de magia, el cinturón y la pelea (antes salía un libro genérico). Por ejemplo, el Agujero negro tiene su remolino con anillo de fuego y el Devorador de lunas, un lobo mordiendo la luna.

## 3.221.0

- Pedido de Anibal: las ventanas de Grupo, Menú, Magia y Comercio abrían lentas.
- Ahora van fluidas: la figura que se ve adentro de la ventana queda quieta mientras está abierta, y mientras dice "Conectando…" el fondo se oscurece en vez de ponerse borroso.

## 3.220.0

- Pedido de Anibal: revisión de misiones, botín y recompensas.
- El Infierno, el Espacio y el Cielo ahora tienen misiones: Seren (en el Bastión del Alba) te encarga, después del Devorador, los siete pecados uno por uno, los cuatro jefes del Espacio (Reina del Enjambre, Cazador Primordial, Emperador de Marte y el Ojo del Universo) y subir por los coros del Cielo hasta el Serafín.
- La historia principal ya no termina en Dios: sigue con un capítulo por mundo hasta el nivel 50 (Nácar, El Otro Lado, Titanes, Ginnungagap y Asgard), y cada uno te dice cómo llegar.
- Satanás, la Mente Colmena y Dios explican el camino nuevo (los círculos, la Luna Rota, los coros).
- Las pruebas de escuela ya no piden "2 pecados" ni mandan a lugares donde no están.
- Las misiones viejas del nivel 12 al 25 (guardianes, Pasado, Futuro, Isla Calavera, el Vacío, los jefes del Bastión) pagan las mismas monedas que las nuevas de su nivel. La experiencia no cambia.
- El demonio de los círculos deja más botín.
## 3.219.0

- Pedido de Anibal: no le gustaba la figura de **El que mira desde afuera** (jefe del Ojo del Universo, Espacio). Quería un ser cósmico tipo gusano gigante con tentáculos llenos de ojos que se come una estrella, con horror cósmico.
- Figura nueva hecha con Higgsfield usando de modelo figuras del juego (la Sierpe y el Horror del vacío) para que tenga el mismo pixel art: un gusano enorme de cielo estrellado cuya cabeza es una maraña de tentáculos con ojos rojos estrujando un sol. Anibal eligió esta entre cuatro.
- En el mapa, su ficha redonda muestra la cabeza con el sol.

## 3.217.0

- Pedido de Anibal: en el mapa del Editor, al hacer zoom la vista se iba a la derecha. Tiene que ser como el mapa normal.
- Ahora el zoom del Editor anda como el del juego: acerca y aleja hacia donde está el mouse, y al llegar al tope (lo más cerca o lo más lejos) la vista se queda quieta en vez de correrse.
- El mapa llena todo el recuadro, sin franjas a los costados, y se acomoda si cambiás el tamaño de la ventana.

## 3.216.0

- Pedido de Anibal: el mapa del Editor estaba desactualizado (el dibujo quedaba chico y los lugares se salían a la derecha y abajo). Tiene que funcionar como el mapa normal.
- Ahora el Editor usa el mismo acomodo que el mapa del juego: mismo tamaño de papel, los mundos separados igual (Cielo, Espacio, Asgard, Infierno, Camelot…) y cada lugar en el mismo punto. Se ven todas las tierras, también las que no exploraste.
- Arrastrar un lugar o poner una zona nueva sigue andando: lo que lo movés en el mapa se guarda en los datos y en el juego queda donde lo soltaste.

## 3.215.0

- Pedido de Anibal: "tarda un poco en cargar". **El juego carga mucho más rápido después de cada versión nueva.** Antes, cada versión obligaba al navegador a bajar de nuevo los 225 archivos del juego (unos 3 MB), aunque hubiera cambiado uno solo. Ahora cada archivo tiene su propia marca y solo se baja lo que cambió. En la prueba, abrir el juego después de una versión nueva bajó de casi 3 segundos a 0,2.
- **Ya no hace falta Ctrl+F5: alcanza con F5.** Ctrl+F5 obliga a bajar todo otra vez, también los dibujos, y por eso los retratos y los íconos quedaban vacíos un rato.
- **Mientras carga, en vez de la pantalla negra, sale "Aventurs, cargando el reino…"** con una barrita.
- Para jugar en grupo, recarguen todos (F5).

## 3.214.0

- Pedido de Anibal: volver a poner el **Editor** para poder ver todo.
- Vuelve el botón **Editor** (con el lápiz) en la barra de arriba, al lado de Bestiario, y en la pantalla de personajes. Como antes, solo lo ve la cuenta del dueño.
- Es el mismo editor que se había sacado en la 3.101, con todo lo que se sumó desde entonces: 227 lugares, 401 criaturas, 71 habitantes, 18 razas, 200 misiones, 687 objetos, 264 armas, 137 armaduras, 261 recetas y 198 hechizos. El mapa del editor ya muestra el mundo entero (Cielo, Infierno, Espacio, nórdico, Camelot…).
- Abrir una criatura tardaba unos 45 segundos (la prueba de combate medía las 400 criaturas). Ahora mide unas pocas de cada tipo y lo guarda: la primera vez tarda unos 4 segundos y después abre al toque.

## 3.213.0

- Pedido de Anibal: terminar el Espacio que dejó ChatGPT. **Los 28 lugares que tenían candado ya se pueden jugar.**
- Desde la Luna Rota salen cinco sectores, y cada uno termina en la guarida de su jefe:
  - **La Infestación** (nivel 22-23): una estación abandonada llena de parásitos. Jefa: **la Reina del Enjambre** (23), en el Nido parasitario.
  - **Marte** (22-24): colonias, canales y minas de los marcianos verdes. Jefe: **el Emperador marciano** (24), en el Trono de Marte.
  - **La Cacería** (23-24): el planeta donde cazan los cazadores de estrellas. Jefe: **el Cazador Primordial** (24), en el Templo del Cazador.
  - **La Colmena** (23-25): ahora a la Nave Nodriza se llega por el Puerto orbital y la Torre de enlace, o por el Campo de drones y los Criaderos. Jefa: la Mente Colmena, como antes.
  - **La Anomalía** (24-25): un rincón donde la realidad se rompe. Jefe: **El que mira desde afuera** (25), en el Ojo del Universo.
- 12 criaturas nuevas con su figura y su botín: Parásito estelar, Astronauta infectado, Acechador de conductos, Felino de cristal, Bestia alfa, Eco distorsionado, Fragmento errante, Explorador marciano, Soldado marciano, Gusano rojo, Minero mutante y Guardia imperial. Las criaturas del Espacio que ya había también aparecen en los sectores.
- Cada jefe nuevo tiene su escena, su fondo de pelea, su trofeo y un arma o armadura propia. Medidos con las 18 razas: entre 58 y 70% de victorias con 2 niveles más.
- El mapa del Espacio ya no tiene candados: los lugares se ven con "?" hasta que los explorás, como en el resto del mapa.
- Para jugar en grupo, actualicen todos (Ctrl+F5).

## 3.212.0

- Pedido de Anibal: terminar el Infierno que dejó ChatGPT. **Los siete pecados ahora son jefes**, cada uno en su propio círculo, y hay que vencerlos en orden para bajar hasta Satanás.
- El camino es: Río Estigia → II Lujuria → III Gula → Círculo de los Pecados → IV Avaricia → V Ira → Ciudad de Dite → VI Pereza → VII Envidia → VIII Soberbia → Trono de Satanás. Cada paso queda con cadenas hasta que vencés al pecado de antes. **Quien ya había llegado más abajo no pierde nada:** los caminos se abren solos.
- Cada pecado tiene su escena de jefe, su fondo de pelea, su trofeo y un arma o armadura propia (Velo de la Lujuria, Cuchilla de la Gula, Coraza de la Avaricia, Hacha de la Ira, Manto de la Pereza, Daga de la Envidia, Espada de la Soberbia). Medidos con las 18 razas: entre 58 y 75% de victorias con 2 niveles más.
- Los pecados ya no aparecen como enemigos comunes en los caminos. En su lugar hay criaturas nuevas del Infierno: el Condenado, el Demonio del círculo, la Furia y el Guardián de Dite, con su figura y su botín.
- Las misiones que pedían matar varios pecados ahora piden uno.
- Nuevo archivo [PENDIENTES.md](PENDIENTES.md): un prompt listo para que cualquier IA siga con lo que falta (el Espacio, íconos de poderes, el ángel, ventanas lentas).
- Para jugar en grupo, actualicen todos (Ctrl+F5).

## 3.211.0

- Pedido de Anibal: que los ángeles se parezcan a los de verdad (los de la Biblia). Revisé los nueve coros: seis ya eran como tienen que ser (ángeles con alas y forma de persona) y quedan igual. **Cambian tres:**
  - **Serafín:** ya no es una persona con túnica. Ahora es como la imagen que mandó Anibal: un abanico de unas dieciséis alas, sin cuerpo, llenas de ojos, con un ojo grande en el medio. Aletea y todos los ojos parpadean.
  - **Querubín:** ya no es un guerrero con cabezas de adorno. Ahora es de bronce, con cuatro caras (hombre, buey, león y águila), cuatro alas y patas de becerro.
  - **Trono:** ya no es una rueda plana. Ahora son anillos de oro cruzados, una rueda dentro de otra, llenos de ojos, con un ojo grande en el medio, alas y llamas.
- El Trono se llamaba "Thrones" y su material "Ojo de Thrones": ahora dicen "Trono" y "Ojo de trono".
- No cambia nada de cómo se pelea con ellos.

## 3.209.0

- Pedido de Anibal: "optimizá el juego, que va muy lento". Medí la carga, el mapa, las peleas y las ventanas. Las peleas y la carga andaban bien; lo pesado era el mapa y las ventanas. **No cambia nada de cómo se ve ni de cómo se juega.**
- **Arrastrar el mapa y la rueda del mouse van mucho más fluidos.** Antes el mapa entero (unas 5.000 piezas) se volvía a dibujar en cada movimiento del mouse. Ahora, mientras lo arrastrás, se corre como una foto, y se dibuja de nuevo una sola vez al soltar. En la prueba, el mismo arrastre bajó de casi 7 segundos a poco más de 1.
- **Abrir el mapa tarda menos:** la ubicación de los lugares se calcula una sola vez, en lugar de varias veces cada vez que lo abrías.
- **Las ventanas (mochila, bestiario, diario, reglas y otras) ya no se traban.** El fondo borroso de atrás se volvía a calcular en cada cuadro porque las figuras de atrás seguían moviéndose, y bajaba a unos 20 cuadros por segundo. Ahora, mientras hay una ventana abierta, lo de atrás queda quieto (igual no se ve, está borroso) y todo va a 60.
- Para jugar en grupo, actualicen todos (Ctrl+F5).

## 3.208.0

- Pedido de Anibal: terminar el Cielo. **Cada coro tiene su guardián.** Para pasar al coro siguiente tenés que vencer al guardián del coro donde estás: el Ángel en las Puertas, el Arcángel en Arcángeles, y así hasta el Serafín del Empíreo, que cuida la Cuna del Sol.
- El camino cerrado se ve con cadenas en el mapa y el lugar con candado. El guardián que te falta aparece mucho más seguido mientras estás en su coro.
- Si ya habías llegado más lejos, no perdés nada: los lugares donde ya estuviste quedan abiertos. Volver para atrás siempre se puede.
- Los seis coros nuevos tienen su dibujito en el mapa y su fondo de pelea.
- Para jugar en grupo, actualicen todos (Ctrl+F5).

## 3.207.0

- Pedido de Anibal: corregir lo que quedó mal en Asgard.
- **El mapa ya no muestra lo que no exploraste.** Asgard, el Cielo y el Espacio mostraban todos sus lugares, jefes y criaturas aunque no hubieras llegado. Ahora salen con "?" hasta que los conocés, como el resto del mapa. El dibujo de Yggdrasil aparece cuando llegás a Yggdrasil.
- **Cada lugar del mapa tiene su propio dibujito.** 53 lugares (el Vacío, Nácar, el Jardín, El Otro Lado, el norte y Camelot) tenían un ícono repetido.
- **Los ocho jefes nuevos de Asgard, arreglados:** van del nivel 46 al 50 (antes llegaban al 55, más alto que el tope). Cada uno suelta su propio trofeo y su propia arma o armadura legendaria (antes soltaban cosas de otros jefes). Tienen su escena de jefe y su fondo de pelea, y quedaron medidos con las 18 razas.
- **Ocho cacerías nuevas en Asgard**, una por jefe: las dan Brynja, Hild y Andvar en Valhalla y Ragna en Hrafnvik. Con los trofeos se pueden forjar sus piezas legendarias.
- Arreglado un error que podía trabar el mapa al mirar Valhalla.
- Para jugar en grupo, actualicen todos (Ctrl+F5).

## 3.206.0

- Pedido de Anibal ("hay que equilibrar todo", con el tope en 50): **cada raza aprende tres poderes más, en el 41, el 45 y el 49**, con su propio estilo, como los del 29, 33 y 37. Los enseña su maestro, pagando. Son 54 en total: 36 hechizos y 18 técnicas.
- Algunos: el humano aprende **El último duelo** (sella a todos los enemigos), el elfo **Lluvia de estrellas**, el vampiro **Banquete de sangre**, el gnomo arma un **Gran autómata**, la dríade despierta un **Bosque antiguo**, el orco hace **El fin de la guerra** (cinco golpes seguidos) y el licántropo se vuelve **Devorador de lunas**.
- **El ángel, por fin, puede pegar**: en el 41 aprende **Espada de luz** (13d8 que no falla y lo cura un tercio). Antes casi no tenía con qué lastimar.
- La ventana del maestro achica la lista para que entren los 13 poderes sin scroll.
- Jefes del norte medidos con las 18 razas y 2 niveles más: con los poderes nuevos quedan entre 53% y 71% de victorias (antes, 50% a 55%).

## 3.205.0

- El mapa del Espacio muestra Marte, la Infestación, la Colmena, la Cacería y la Anomalía. Los 28 puntos con candado son un adelanto. Los cuatro destinos de siempre mantienen sus viajes y encuentros.

## 3.204.0

- El Cielo tiene nueve regiones y seis paradas nuevas. Desde las Puertas, recorré los coros en orden hasta El Empíreo. Desde ahí sale el único camino a la Cuna del Sol.

## 3.203.0

- El Infierno ahora se ve como un cráter de nueve círculos. Seguí el camino en espiral hasta el trono sobre el lago helado. Los destinos y las distancias de viaje se mantienen.

## 3.202.0

- Ocho caminos nuevos llevan a las guaridas de Ratatöskr, Freyr, el Rey de los elfos, Sindri, las tres Nornas, Heimdall, la Reina de las Valquirias y Odín. Buscá sus coronas en el mapa de Asgard.

- El Jardín de los Titanes, el Cielo, el Espacio, el Vacío y el Infierno son ahora cinco islas independientes. Las otras cuatro islas siguen separadas. El mapa tiene costas irregulares, bahías y pasos de tierra más anchos. Un estrecho separa Ginnungagap de las Tierras Altas y mantiene su unión con Asgard. Todos los caminos de viaje se mantienen.
- Yggdrasil, el Pozo de Wyrd, Vanaheim, Alfheim, Nidavellir y las Puertas de Valhalla ya se pueden explorar. El mapa muestra qué criaturas los habitan y cuáles rondan el Puente Bifröst. El salón de Valhalla sigue siendo seguro. Para jugar en grupo, actualicen todos.

## 3.201.0

- Pedido de Anibal: **algunos mundos son islas** y no se pegan al continente. Anibal eligió los que se entran por portal: **el Pasado**, **el Futuro** y **El Otro Lado** (además de Isla Calavera) ahora quedan sueltos en el mar, con agua alrededor. Los demás mundos siguen pegados al continente.

## 3.200.0

- Pedido de Anibal (la 3.199.0 "quedó peor": los pasos largos parecían brazos): **los mundos ahora se tocan**, como las Tierras Altas con las Bajas. Cada mundo se acerca al lugar del que sale hasta compartir borde con el continente o con el mundo vecino, sin pisar a nadie. Quedó un solo continente con tierras de distintos colores.
- **Las islas siguen siendo islas**: Isla Calavera queda suelta en el mar y no se une por tierra.

## 3.199.1

- Pedido de Anibal: al **afanc** (Lago de la Dama, Camelot) le faltaba la punta de la cola. Ahora se ve entero.

## 3.199.0

- Pedido de Anibal: **uniones más naturales en el mapa**, como la de las Tierras Altas con las Tierras Bajas. Antes varios mundos (el Jardín de los Titanes, el Pasado, el Futuro, El Otro Lado, el Ginnungagap) quedaban sueltos en el mar, unidos con una rayita. Ahora todo mundo que sale de otro se une con un paso de tierra.
- **El Otro Lado** se movió abajo del centro, para que su paso desde el Lago Espejo no cruce el Infierno.

## 3.198.0

- Pedido de Anibal: **un reino nuevo, Camelot**, la ciudad del rey Arturo y la Mesa Redonda. Es para los **niveles 20 a 30**.
- **Cómo se llega**: pasando la **Fortaleza Caída** (la de los caballeros que siguen de guardia) sale el **Camino de Camelot** hacia el oeste. La primera misión la da **Tomas el guardia** en el Pueblo Inicial (a partir del nivel 20).
- **15 lugares nuevos**: el Camino de Camelot, la ciudad de **Camelot**, los Campos del Torneo, el Bosque de Brocelianda, el Lago de la Dama, las Colinas de Gales, la Tierra Baldía, la **Abadía de Glastonbury** (segunda base), el Castillo del Grial, las Brumas de Ávalon, la Llanura de Camlann y las guaridas de los jefes. En el mapa es la tierra azul de la izquierda.
- **Gente nueva**: el rey Arturo, Merlín, la reina Ginebra, Edric el herrero (equipo del nivel 24), Marta la posadera y el hermano Anselmo en la abadía (equipo del nivel 28).
- **22 criaturas nuevas** (caballeros negros, korrigans, el afanc, la Bestia Buscada, el Gato de Palug...) y **4 jefes**: **el Caballero Verde** (22), **el Dragón Rojo de Vortigern** (25), **Morgana** (28) y **Mordred** (30). Cada uno con su poder especial a media vida y su equipo legendario.
- **11 misiones** con la historia del reino. La última te da **Caliburno, la espada de la piedra**.
- Todos los dibujos (fondos de pelea y figuras) son nuevos, en estilo B.

## 3.197.0

- Pedido de Anibal: **el bestiario junta los niveles de a dos**. Cada pestaña es un par (1-2, 3-4... hasta 49-50), así hay la mitad de pestañas y cada página muestra las criaturas de los dos niveles, separadas con un renglón por nivel.

## 3.196.1

- Pedido de Anibal: **arreglo del bestiario**. Con el tope en nivel 50, las pestañas de niveles del costado no entraban y se cortaban arriba y abajo. Ahora se achican para que se vean las 50.

## 3.196.0

- Pedido de Anibal: **la comparación con lo que tenés puesto muestra todo lo que cambia**, no solo armadura, defensa y maná. En las armaduras ahora suma **poder mágico**, **contra hechizos** (armadura mágica), **qué no te afecta** (fuego, frío...; avisa si perdés alguna) y la **mejora del herrero**. En las armas, lo **especial** del arma y la mejora del herrero.
- El poder mágico de la armadura ahora también cuenta para decir si es mejor o peor.

## 3.195.0

- Pedido de Anibal: **el mapa con más sentido**. Cada mundo sale de un lugar que tiene que ver con él.
- **Reino de Nácar**: como es un mundo bajo el mar, la Campana del Buzo ahora baja desde el **Abismo Marino** (Mar del Sur), colgada de un barco, y ya no desde Isla Calavera. La misión de entrada la da **Irena la capitana** en el Puerto. En el mapa, el reino quedó debajo del Mar del Sur.
- **Ginnungagap**: el abismo de antes del mundo ahora está **pasando El Fin del Mundo**, y ya no tiene nada que ver con el Vacío. La primera misión la da **Velrith el sabio** (en la torre), después de vencer a Bramor. En el mapa, el norte antiguo quedó arriba a la derecha, entre el Espacio y Asgard.

## 3.194.0

- Pedido de Anibal: **todas las forjas te dicen qué se puede hacer**, aunque ese herrero no lo haga. Cada herrero (y cada encantador) muestra todas las recetas de forja y encantamiento del mundo.
- Las que ese no hace se ven más clarito, con un mapita, y al tocarlas te dice: **"Este no puede hacer este objeto. Lo forja tal, en tal lugar"**, el que te queda más cerca por los caminos.
- Los herreros que solo hacían pociones ahora también tienen su pestaña **Forjar**, para que sepas adónde ir. A la izquierda se puede filtrar por **"Lo hace él"** o **"En otro lado"**.

## 3.193.0

- Pedido de Anibal: **el tope de nivel sube a 50** y **un mundo nórdico en dos partes**. Experiencia hasta el 50, y el herrero ahora mejora hasta **+9 (nivel 41), +10 (45) y +11 (49)**.
- **Ginnungagap (niveles 41 a 45)**: el abismo de antes de la creación, con el hielo de un lado y el fuego del otro. Se llega desde el Mar de la Nada, al fondo del Vacío. Zonas: el **Ginnungagap**, **Niflheim**, **Muspelheim** y las **Raíces de Yggdrasil**. La base es **Hrafnvik**, el último puerto (Ragna la jarl, Eitri el herrero y Sölvi el skald). Jefes: **Hrimgar** el Jötun del Hielo Eterno (42), **Sinmara** la Guardiana de la Espada (44) y **Níðhöggr** el que Roe las Raíces (45).
- **Asgard (niveles 46 a 50)**: se sube por el **Bifröst**. Zonas: **Asgard**, **Járnviðr** el bosque de hierro y el **Mar de Midgard**. La base es **Valhalla** (Brynja la valquiria, Hild la armera y Andvar el cocinero). Jefes: **Fenrir** el Lobo Desatado (47), **Jörmungandr** la Serpiente del Mundo (49) y **Surtr** la Espada de Fuego (50).
- 21 criaturas nuevas, equipo épico de nivel 43 y 48 en los herreros, armas y armaduras legendarias de cada jefe, y 15 misiones (empiezan con la farera del Vacío). Figuras y fondos de pelea nuevos, todos en estilo B.
- **El mapa es más grande**: los mundos se separaron del centro para que no quede todo pegado, y el norte antiguo tiene sus dos tierras propias a la derecha.
- Jefes medidos con las 18 razas (2 niveles más que el jefe): quedaron entre 50% y 75% de victorias.

## 3.192.1

- Pedido de Anibal: **arreglo del bestiario**. Las criaturas sin ver que solo tienen figura nueva (casi todas las de los niveles altos) mostraban una silueta genérica de fantasma, o la de otro bicho. Ahora la silueta sale de su propia figura, así se adivina qué es antes de verla.

## 3.192.0

- Pedido de Anibal: **un mundo nuevo para los niveles 31 a 35: El Otro Lado**, el mundo del otro lado del espejo. Se entra por el **Reflejo del Lago**, un rincón del Lago Espejo donde el agua refleja otro cielo (desde el nivel 31, después de la puerta que tapaba el dragón).
- Es nuestro reino, pero al revés: el **Bosque del Revés**, el **Pueblo del Revés** (el Pueblo Inicial, gris y con vecinos sin cara), el **Laberinto de Espejos**, el **Mar de Vidrio** y los **Jardines de la Reina**. La base es **Villa Azogue**, con Odila (un reflejo que se escapó), Tomé el vidriero y Nela la posadera.
- 17 criaturas nuevas (lobos de cristal, espejos con hambre, tu doble oscuro, un coloso de azogue...) y tres jefes: **Narvex, el Ladrón de Caras** (32), **Vitrea, la Sierpe de Cristal** (34) e **Ilvane, la Reina del Revés** (35). Cada uno tiene su segunda fase y suelta un arma y una armadura legendarias. Medidos con las 18 razas: con dos niveles más se ganan entre la mitad y tres cuartos de las veces.
- Siete misiones nuevas: empieza Brenna, la tabernera de Piedrahonda.
- Equipo propio del mundo: armas de vidrio negro y azogue y armaduras espejadas de nivel 33, que vende Tomé.
- Los fondos de pelea son los de lugares conocidos, dados vuelta y en plata, como vistos en un espejo. Las figuras están en el estilo nuevo.

## 3.191.1

- Arreglo: la escama que suelta la Sirena de tinta del Reino de Nácar tenía el mismo nombre interno que la Escama de sirena de siempre y la pisaba. Ahora es la **Escama de sirena de tinta**, aparte, y la de siempre vuelve a ser como era.

## 3.191.0

- Pedido de Anibal: **un mundo nuevo para los niveles 36 a 40: el Jardín de los Titanes**. Sylveth, la druida del Santuario del Roble, te achica con su polvo y cruzás el **Cerco de los Titanes**: del tamaño de una bellota, el pasto es un bosque y una hormiga es un caballo.
- Cinco zonas (Cerco de los Titanes, Pastizal Alto, Huerta de los Titanes, Estanque del Rocío y Lecho de los Titanes), la **Aldea Dedal** (un pueblo adentro de una tetera rota) con su alcaldesa, un herrero y una posada, y 11 criaturas nuevas: hormigas, saltamontes, escarabajos, abejas, caracoles, libélulas, ranas y los sueños de los titanes.
- Tres jefes: **Krisza, la Reina Roja** (37), **Morgrú, el Sapo Rey** (39) y **Bramor, el Titán que Despierta** (40). Cada uno tiene su segunda fase y suelta un arma y una armadura legendarias. Medidos con las 18 razas: con dos niveles más se ganan la mitad de las veces.
- Ocho misiones nuevas: empieza Sylveth en el Santuario del Roble (desde el nivel 36).
- Equipo propio del mundo (nivel 38, en el herrero de la Aldea Dedal) para pelear bien hasta el 40.
- Figuras nuevas en estilo B para todas las criaturas y jefes, y fondos nuevos para el Pastizal Alto, la Aldea Dedal y la Almohada del Titán. Los otros seis lugares usan por ahora fondos que ya había; cuando vuelvan los créditos de Higgsfield se hacen nuevos.

## 3.190.0

- Pedido de Anibal: **un mundo nuevo para los niveles 26 a 30: el Reino de Nácar**, una ciudad entera bajo el mar, al oeste de Isla Calavera. Se baja en la **Campana del Buzo**, desde la Cumbre del Simio.
- Cinco zonas (Bosque de Algas Gigantes, Jardines de Coral, Ruinas Hundidas, Fosa de la Tinta y Chimeneas Hirvientes), la **Ciudad de Nácar** con su regente, un herrero y una posada, y 12 criaturas nuevas del fondo del mar.
- Tres jefes: **Bastirón, el Cangrejo Fortaleza** (27), **Sirelda, la Reina Ahogada** (29) y **Thalvorn, la Marea Negra** (30). Cada uno tiene su segunda fase y suelta un arma y una armadura legendarias.
- Siete misiones nuevas: empieza Neko el pescador de la Muralla, después de Tsunagor.
- Equipo propio del mundo: armas y armaduras de nácar (nivel 27) y abisales (nivel 30), para llegar bien armado a los mundos que vienen.
- Los fondos de pelea del reino son por ahora los del mar de siempre, con otros colores: cuando vuelvan los créditos de Higgsfield se pueden hacer nuevos.

## 3.189.0

- Pedido de Anibal: **los jefes quedan más parejos**. Los medí a todos contra las 18 razas: con dos niveles más que el jefe, ahora casi todos se ganan entre la mitad y tres cuartos de las veces (peleando solo).
- Más difíciles (tenían más vida o pegan más): Rey Goblin, Tarrasca, Demonio mayor, Hidra, Gólem Primordial, Reina de las Sombras, Aurelion Sol y Nhalia, la Tejedora del Vacío.
- Más fáciles (pegan un poco menos; a ninguno se le bajó la vida): Ent Anciano, Lich, Gorrak, Tsunagor, Dios y la Mente Colmena. Al Ent, Tsunagor, Dios y la Mente Colmena también se les bajó algo de armadura, porque a las razas con magia les costaban muchísimo.
- Los demás jefes ya estaban en la medida y no cambian.

## 3.188.0

- Pedido de Anibal: **tres poderes nuevos para cada raza, en los niveles 29, 33 y 37** (54 en total). Cada uno sigue el estilo de su raza: por ejemplo, el ángel suma Escudo celestial, Luz redentora y Ascensión; el orco, Carnicería, Grito sangriento y Señor de la guerra; el gnomo, Rayo iónico, Torreta pesada y Tormenta perfecta.
- Los enseña tu maestro, pagando, al llegar a cada nivel. En el libro de magia y en la ventana del maestro ya aparecen, con su dibujo.

## 3.187.0

- Pedido de Anibal: **el nivel máximo sube de 25 a 40** (para vos, tu mascota y las criaturas). Del 25 al 40 cada nivel pide un poco más de experiencia que el anterior.
- El herrero mejora hasta **+8**: +6 desde el nivel 29, +7 desde el 33 y +8 desde el 37 (piden 6, 7 y 8 gemas de temple).
- Las criaturas y los jefes de nivel 26 a 40 siguen la misma curva que hasta ahora, con dados más grandes.
- Esto es la primera parte: después vienen poderes nuevos en los niveles 29, 33 y 37, el rebalanceo de los jefes y tres mundos nuevos para los niveles 26 a 40.

## 3.186.0

- Pedido de Anibal: **un mundo nuevo, El Vacío** (nivel 21 a 25). Una nada antigua y con hambre que quiere borrar el reino. Se entra desde el Fin del Mundo o el Trono del Vacío.
- Seis zonas: Umbral del Vacío, Islas a la Deriva, Jardín de los Ecos, Mar de la Nada y Corazón del Vacío, más el Faro de la Última Luz, el campamento de la resistencia en el borde (el vacío no tiene pueblos).
- Once criaturas del vacío nuevas y tres jefes: **Nhalia, la Tejedora del Vacío** (22), **Ommoth, el Leviatán de la Nada** (24) y **El Primer Silencio** (25), cada uno con su guarida, su fase con media vida y sus trofeos (con recetas).
- Seis misiones (empiezan con Seren en el Bastión del Alba, después de vencer al Devorador), tres personas en el Faro (farera, herrero y cartógrafo), armas y armaduras nuevas.
- Todo con figuras y fondos de pelea en estilo B, y el Vacío tiene su propia tierra en el mapa.

## 3.185.0

- Pedido de Anibal: las recompensas de las misiones ahora son parejas para su nivel. Una misión común paga más o menos media pieza de equipo de su nivel; un jefe, una pieza entera.
- Las de nivel alto (12 en adelante) y los jefes pagan bastante más monedas; las de nivel 1 a 7 que pagaban de más bajan un poco (por ejemplo, las perlas de Irena).
- Ya no hay misiones que no den monedas o experiencia (polvo arcano, pesadillas, huargos, la bruja, dientes de lobo).
- Morvaith, el lich, ahora paga como los demás jefes.
- Pedido de Anibal: las misiones ya no dan pociones de premio: en su lugar pagan lo que valían en monedas.
- Pedido de Anibal: los jefes siempre dan su experiencia entera, aunque ya tengas más nivel que ellos (antes casi no daban).
- Hay que actualizar los dos (Ctrl+F5) para jugar en grupo.

## 3.183.4

- Pedido de Anibal: en el mapa ningún jefe queda cortado por el círculo (cola del leviatán, cabeza de Tsunagor).

## 3.183.3

- Pedido de Anibal: en el mapa los jefes se ven enteros y sobre un fondo claro, así se distinguen bien.

## 3.183.2

- Pedido de Anibal: en el mapa, los jefes y tus compañeros se ven más grandes. La figura llena el círculo, y los círculos de los jefes son un poco más grandes.

## Versión 3.183.1 — Jefes que se mueven y figuras nuevas en el mapa

- Pedido de Anibal: los jefes supremos (como el Fénix ancestral) ahora también se mueven y parpadean, con su color de supremo. El Gólem primordial parpadea.
- En el mapa, las fichas de tus compañeros de grupo muestran las figuras nuevas.
- La espada del héroe infernal se ve bien: hoja ancha con filo de brasa.

## Versión 3.183.0 — Las armaduras mágicas suman poder mágico

- Pedido de Anibal: que las armaduras mágicas que ya existen ayuden a la magia. Las 24 (túnicas, mantos, vestiduras, Placa de dragón...) ahora dan poder mágico: +1, +2 desde el tier 8, +3 desde el 16 y +4 desde el 24. Siguen bajando un 25% el daño de los hechizos de las criaturas.
- El poder mágico sube el daño de tus hechizos y todo lo que suma tu magia (como la nave del alienígena). Se ve en la ficha de la armadura y en el inventario.

## Versión 3.182.0 — Invisible de verdad

- Pedido de Anibal: "usa un ataque que dice que es inmune por un turno y no lo es". Vuelo de dragón (y las pociones y pergaminos de invisibilidad) solo paraban los golpes comunes: los alientos, temblores, hechizos y miradas de las criaturas te alcanzaban igual. Ahora, mientras estás invisible, tampoco te encuentran: no te hacen daño ni te dejan estados.

## Versión 3.181.1 — Precios con tres monedas en la tienda

- Pedido de Anibal: en la tienda (por ejemplo, Brunhild la herrera), los objetos que cuestan oro, plata y cobre tenían el precio cortado o pisado con la tarjeta de al lado, y la grilla se podía correr de costado. Ahora las monedas que no entran bajan al renglón de abajo y nada se sale de la tarjeta.

## Versión 3.181.0 — Etiqueta "Fuerte" que se lee

- Pedido de Anibal: "casi no se ve el tag de fuerte". En la ventana de "Apareció…" la etiqueta de dificultad tenía letra marrón oscura sobre el fondo oscuro.
- Ahora las etiquetas Débil, Normal, Fuerte, Jefe y Mini jefe tienen fondo lleno de color (verde, marrón, naranja, rojo y violeta) con letra clara.

## Versión 3.180.0 — Cada poder con el mismo dibujo en todos lados

- Pedido de Anibal: "los dibujos son diferentes". La barra de hechizos de la pelea y el libro de magia mostraban dibujos distintos para el mismo poder (por ejemplo, Señal orbital era un planeta en el libro y la nave en la pelea, y Abducción tenía el mismo rayo que Rayo de plasma).
- Ahora cada hechizo y cada técnica tiene un solo dibujo (las láminas del libro de magia) y se usa igual en el libro, la barra de pelea, la lista de hechizos y técnicas, el botón de la técnica de nacimiento, el maestro y la creación del personaje.
- Los poderes nuevos tienen un dibujo que va con lo que hacen y ninguna raza repite dibujo entre sus poderes: Abducción es la nave, Bombardeo orbital el meteoro, Torreta tesla el núcleo, Pacto de fuego la gota de sangre, Escudo de fe el escudo, Espejismo la burbuja, Árbol guardián el árbol, Nube de murciélagos el murciélago, Vuelo de dragón las alas, Cambiazo el escudo, Sobrecarga el sol, Encierro el puño y Forma de lobo las garras, entre otros.

## Versión 3.179.0 — Técnicas con identidad: enano, orco, robot, goliat, minotauro y licántropo

- Pedido de Anibal: tercera tanda. Las técnicas que eran "un golpe más fuerte" pasan a hacer algo propio de cada raza.
- **Enano, Provocación** (antes Martillo de la montaña): por 2 rondas todos los enemigos te pegan a vos (no a tu mascota ni a tus compañeros), con más armadura, y el que te pega recibe el 25% del golpe.
- **Orco, Golpe de sangre** (antes Golpe brutal): cuanto menos vida te queda, más pega (del 150% al 300%), y hace sangrar.
- **Robot, Reparación** (antes Descarga de núcleo): recuperás el 15% de la vida y te sacás los estados malos. **Sobrecarga** (antes Protocolo de exterminio): un golpe calculado y todas tus otras técnicas quedan listas, con la energía llena.
- **Goliat, Agarrar y lanzar** (antes Pisotón titánico): agarrás a tu blanco y lo tirás contra otro; el tuyo queda en el suelo.
- **Minotauro, Encierro** (antes Furia del laberinto): tu blanco queda atrapado 3 turnos y le pegás con más precisión y daño.
- **Licántropo, Forma de lobo** (antes Llamado de la manada): dos zarpazos ahora y 3 rondas con más daño y robo de vida.
- Medido con `tools/jefes.js` (60 peleas por jefe, niveles 14 a 22): el enano sube un poco (era el más flojo); los demás quedan parecidos.
- Cambian las reglas de pelea: el grupo en red pide que todos actualicen.

## Versión 3.178.0 — Poderes con identidad: elfo, mediano, dracónido, vampiro y elfo oscuro

- Pedido de Anibal: segunda tanda de poderes que hacen algo propio de cada raza (el humano ya tenía los suyos: sellos y eco en el arma).
- **Elfo, Flecha al corazón** (antes Rayo de luna): no falla nunca y, contra un blanco expuesto, pega un 60% más.
- **Mediano, Cambiazo** (antes Veneno de la ciénaga): un truco de manos rápido; el próximo golpe que te tiren se lo come el que lo tiró.
- **Dracónido, Vuelo de dragón** (antes Garra ígnea): caés en llamas sobre todos los enemigos y, hasta tu próximo turno, desde el aire no te alcanzan.
- **Vampiro, Nube de murciélagos** (antes Marea carmesí): una nube que muerde sola 3 veces y te pasa el 40% de lo que muerde como vida.
- **Elfo oscuro, Paso de sombra** (antes Toque de la penumbra): daño y maldición, y tu próximo golpe con arma a un maldito o ciego es crítico.
- Medido con `tools/jefes.js` (60 peleas por jefe, niveles 14 a 22): quedan parecidas a antes; los murciélagos se bajaron un poco porque pegaban de más.
- Cambian las reglas de pelea: el grupo en red pide que todos actualicen.

## Versión 3.177.0 — Poderes con identidad: gnomo, alienígena, infernal, ángel, hada y dríade

- Pedido de Anibal: que los poderes de cada raza no se parezcan tanto. Primera tanda de seis razas: los poderes que eran "más dados con otro color" pasan a hacer algo que solo esa raza hace.
- **Gnomo, Torreta tesla** (antes Bobina de Tesla): armás una torreta que pelea a tu lado y dispara sola 3 veces, a veces electriza. Los enemigos también le pueden pegar.
- **Alienígena, Abducción** (antes Lanza de plasma): la nave se lleva a un enemigo 2 turnos (no pelea) y lo deja ionizado; a los jefes solo los marea. **Dominio mental** ahora además hace que el enemigo (si no es jefe) le pegue con todo a otro de su lado.
- **Infernal, Pacto de fuego** (antes Llamarada del abismo): pagás el 8% de tu vida y por 2 turnos tus hechizos de daño pegan un 50% más. Es rápido.
- **Ángel, Escudo de fe** (antes Rayo de justicia): una capa de luz sobre el más herido del grupo que se come los próximos 20 de daño (28 desde el nivel 17).
- **Hada, Encoger** (antes Polvo de estrellas): el enemigo se achica y pega la mitad 2 turnos (los jefes, un cuarto menos). **Espejismo** (antes Rayo feérico): además del rayo, aparecen 3 copias tuyas que se comen los próximos golpes.
- **Dríade, Raíces atrapadoras** (antes Espinas del bosque): atrapan, envenenan y le hacen perder el turno. **Árbol guardián** (antes Furia del bosque): un árbol pelea a tu lado y su savia cura al grupo.
- Medido con `tools/jefes.js` (60 peleas por jefe, niveles 14 a 22): las seis razas quedan parecidas o un poco mejor que antes; las que andaban más flojas (alienígena, hada) suben un poco.
- Los que ya tenían esos hechizos los conservan: cambia lo que hacen, no hace falta volver a aprenderlos.
- Cambian las reglas de pelea: el grupo en red pide que todos actualicen.

## Versión 3.176.0 — Los duelos no quitan vida real

- Pedido de Anibal: al terminar un duelo, cada uno vuelve a la vida y el maná que tenía antes de empezar. Pelear de amigos ya no te deja herido.
- Lo que gastaste en el duelo (pociones, comida) sí se gasta, y lo malo que traías de antes vuelve, como hasta ahora.
- En grupo, los dos tienen que actualizar (Ctrl+F5).
## Versión 3.175.0 — Todos los hechizos con recarga

- Pedido de Anibal: que los hechizos funcionen por recarga y que ninguno quede sin ella. Se queda el maná, y ahora todos esperan turnos.
- Los 17 que no tenían recarga ahora se usan un turno sí y otro no (recarga 2): los de nacimiento de Humano, Elfo, Mediano, Gnomo, Alienígena, Infernal, Ángel, Vampiro, Hada y Dríade, y Chispa, Llama, Rayo helado, Misil arcano, Quemar, Estática y Nube venenosa. En el turno de espera, el arma o el Disparo mágico.
- Para que esas razas no pierdan fuerza, sus hechizos de nacimiento pegan un dado más: Descarga, Ascua infernal y Chispas de hada arrancan en 1d8 (hasta 3d10) y Rayo de plasma en 1d10 (hasta 4d8). Medido con el simulador y contra los jefes: quedan parejos con antes.
- Cambian las reglas de pelea: el grupo en red pide que todos actualicen.

## Versión 3.174.0 — Tu héroe y tu mascota comen solos

- Pedido de Anibal: cuando la panza baja de la mitad, tu personaje come solo lo que tenga en la mochila. Elige lo más barato primero, no desperdicia comida llenándose de más y nunca toca la comida mágica (ambrosía, huevo de fénix). En el diario queda qué comió.
- Tu mascota también: cuando su saciedad baja de la mitad, come sola de tu mochila lo que le gusta.
- Aviso cuando te estás quedando sin comida: si lo que tenés en la mochila no alcanza ni para llenarte una vez, aparece un cartel y una nota en el diario. Otro aviso cuando no te queda nada. Lo mismo con la comida de tu mascota.
- En grupo, los dos tienen que actualizar (Ctrl+F5).

## Versión 3.173.4 — Las pociones se ven de menor a mayor

- Pedido de Anibal: las pociones de curación y de maná ahora se distinguen por nivel a simple vista. La menor es un tubito finito, la normal un frasco redondo chico, la mayor un frasco grande con lacre, correa y etiqueta, la suprema un frasco de cristal con filigrana de plata y una gema de tapón, y la divina sigue con alas doradas.
- Además van creciendo de tamaño: la menor es la más chica y la divina la más grande.

## Versión 3.173.3 — Objetos sin fondos ni rayitas

- Pedido de Anibal: se sacaron los restos de fondo que quedaban en algunos objetos (el cuadrado gris de la poción divina, el brillo claro alrededor de la perla purificadora y otros parecidos) y las rayitas que se veían debajo de algunos. Todos son PNG sin fondo.
- El ala de Alafeliz ahora es un ala de dragón hada (con huesos y membrana lila), no de pájaro.

## Versión 3.173.2 — Un solo diseño en todas las ventanas de los habitantes

- Pedido de Anibal: cada pestaña de los habitantes tenía su propio estilo (Vender con tarjetas negras, Hablar y Posada como un libro claro, Mejorar oscuro...). Ahora todas son iguales:
  - el fondo de la ventana es siempre el cuero oscuro;
  - la información va en paneles de papel claro (la ficha, el mostrador, los encargos, la posada, el espejo de Lucirse, la escuela, la herrería);
  - los objetos, recetas y opciones son tarjetas crema con letra marrón oscuro, con el dibujo sobre un hueco claro;
  - títulos con la misma letra, verde para lo que tenés o te conviene y rojo para lo que falta.

## Versión 3.173.1 — Medusa con cola de serpiente

- Pedido de Anibal: Medusa ya no tiene piernas ni arco. Ahora es mitad mujer, mitad serpiente, con cabellos de víboras, y se mueve y parpadea como las demás criaturas.

## Versión 3.173.0 — Ventanas de los habitantes ordenadas

- Pedido de Anibal: en Comprar, Forjar, Encantar y Alquimia ahora cada objeto muestra su nombre debajo del dibujo (antes había que tocarlo para saber qué era). El precio va en un solo renglón.
- El nombre del objeto en la ficha de la derecha se lee bien (dorado sobre la franja oscura; antes era marrón sobre marrón).
- Todas las letras de la ficha usan los mismos colores: marrón oscuro para el texto, verde para lo que tenés y rojo para lo que te falta. Los materiales de los talleres ya no son cajas negras sobre el papel.
- Las categorías largas ("Encantamiento", "Pociones y remedios") ya no se pisan con el número.
- Si hay muchísimas recetas y la pantalla es chica, se achican solas para que entre todo sin scroll.

## Versión 3.172.0 — Héroes, gente y kitsune animados

- Pedido de Anibal: los héroes de todas las razas, la gente de los pueblos y de los viajes, y los maestros parpadean.
- El ángel y el hada mueven las alas.
- Tu kitsune mueve las colas y parpadea, en todas sus etapas de 1 a 9 colas. Con 9 colas el fuego azul de las puntas se mueve.
- Tu kitsune muestra sus colas también fuera de la pelea.
- Pedido de Anibal: el héroe alien tiene figura nueva, un alien gris con armadura de runas celestes y espada.
- Pedido de Anibal: los guivernos tienen 2 patas, con las alas como brazos.
- La Hidra jefe tiene ahora la figura grande de muchas cabezas, y la que se llamaba Hidra primordial pasa a llamarse Hidra joven, con tres cabezas y más chica.

## Versión 3.171.3 — Balrog más difícil

- Pedido de Anibal: el Balrog era muy fácil. Ahora tiene más vida (145), más armadura (4), pega un poco más fuerte y apunta mejor, y cuando se enfurece con el Látigo de llamas también pega 15% más.
- Medido: un héroe solo de su nivel le ganaba 9 de cada 10 veces (el orco) y ahora 1 de cada 2; dos héroes juntos de su nivel pasan de ganar 3 de cada 4 a 1 de cada 4. Con dos niveles más se le sigue ganando casi siempre.
- Actualicen los dos (Ctrl+F5): cambian las reglas de la pelea en grupo.

## Versión 3.171.2 — Vender sin que se mueva la lista

- Pedido de Anibal: al tocar la espiga dorada (o el último objeto de la lista) para venderla, la lista cambiaba de 3 a 2 columnas y el objeto se escapaba del mouse. Ahora la lista se queda quieta y se vende normal.

## Versión 3.171.1 — Precios legibles en la tienda

- Pedido de Anibal: en la cuadrícula de dibujos de Comprar casi no se veían los precios (amarillo claro sobre la tarjeta clara). Ahora van en marrón oscuro, más grandes y en negrita; los que no te alcanzan, en rojo oscuro.

## Versión 3.171.0 — Todos los objetos en estilo B

- Pedido de Anibal: los 770 objetos del juego tienen dibujo nuevo con el mismo estilo que las criaturas, los efectos y los íconos: armas, armaduras, mochilas, pociones, comida, pergaminos, accesorios, gemas, materiales y trofeos de jefes.
- Se ven en la mochila, en lo que tenés puesto, en la tienda, en la ficha del objeto y en todos lados donde aparece un objeto.
- Si se agrega un objeto nuevo desde el editor, usa su dibujo de antes hasta que se le haga uno.

## Versión 3.170.1 — Chapitas alineadas

- Pedido de Anibal: las chapitas que tienen algo escrito abajo (PIERDE TURNO, −2 DEF) quedaban más arriba que las demás. Ahora todos los cuadritos están a la misma altura y lo escrito cuelga abajo.

## Versión 3.170.0 — Botones del juego en estilo B

- Pedido de Anibal: todos los íconos de la interfaz pasan al mismo estilo del arte nuevo (pixel art detallado, colores apagados): barra de arriba (música, sonido, Grupo, Intercambiar, Bestiario, Menú), barras de vida, maná, comida y XP, botones de los habitantes (Comercia, Lucirse, Alquimia, Encargos), Misiones, Crónicas, el menú, la ficha y los hechizos fuera de pelea.
- Los botones grandes del pueblo (Explorar, Descansar, Dormir, Viajar y el del jefe) tienen dibujo nuevo.
- Los íconos nuevos tienen un borde claro suave para que se lean bien sobre el fondo oscuro.

## Versión 3.169.0 — Mejoras y estados arriba de la cabeza

- Pedido de Anibal: las chapitas de mejoras y estados (quemado, veneno, aturdido, fuerza, escudo...) ahora van siempre arriba de la cabeza de cada figura, centradas, y la flechita del objetivo queda justo encima de la cabeza. Si hay muchas, crecen hacia arriba.
- Las chapitas tienen colores más apagados y un marco oscuro, como el resto del arte nuevo, y flotan apenas, cada una a su ritmo. La que está por terminar titila suave.

## Versión 3.168.0 — Los caminos largos se hacen de una

- Pedido de Anibal: al elegir un destino lejano en el mapa, el botón ahora dice "Viajar hasta el final" y el viaje sigue solo de parada en parada hasta llegar. Antes te dejaba en la primera parada.
- Arriba del viaje se ve en qué tramo vas y hasta dónde sigue. Si querés quedarte en la parada a la que vas, tocá "Parar en …" (por ejemplo "Parar en Camino Real").
- En grupo se propone el camino entero una sola vez. Los dos tienen que actualizar (Ctrl+F5).

## Versión 3.167.0 — Las criaturas se mueven

- Pedido de Anibal: casi todas las criaturas tienen ahora un poco de vida. Parpadean (animales incluidos) y, según cómo son, mueven la cola, aletean o les tiembla el fuego.
- Solo aletean las que tienen alas en su dibujo: a los aliens, al kaiju y a otras que no las tienen ya no les aparecen alas.
- El hombre lagarto lleva el escudo en una mano y la lanza en la otra.

## Versión 3.166.0 — Ficha de objeto nueva, oscura y con el dibujo grande

- Pedido de Anibal: la ficha de cada objeto ahora es toda oscura, como el resto del estilo nuevo. A la izquierda va el dibujo grande y centrado, con el nombre y sus chapitas; a la derecha, qué te da, la comparación con lo que tenés puesto y para qué sirve.
- Al ser más ancha entra entera sin scroll, y ya no repite la línea de números arriba cuando la lista de "Qué te da" los explica.

## Versión 3.165.2 — La chapita "Mejor" se lee bien

- Pedido de Anibal: en la ficha de un objeto, la chapita "Mejor" al lado del nombre se veía borrosa. Ahora es una pastilla verde nítida con letra clara. "Peor", "Puesto" y "Parecido" también se ven limpias.

## Versión 3.165.1 — Arreglo: el botón Hechizo no abría

- Pedido de Anibal: con Señal orbital o Bombardeo orbital aprendidos, el botón Hechizo no abría la lista. Ya abre de nuevo y la nave se ve en su ícono.

## Versión 3.165.0 — Botones e íconos de pelea en estilo B

- Pedido de Anibal: los botones de pelea (Disparo mágico, Atacar, Hechizo, Objeto, Huir, Rendirse, Golpe fuerte, Técnicas y Domar) tienen íconos nuevos en el mismo pixel art apagado de las figuras y los fondos.
- Los hechizos del cinturón y las habilidades también: cada tipo de hechizo (fuego, hielo, rayo, curación, vacío, luna, escudos, cortes...) tiene su dibujo nuevo. Los hechizos mayores llevan una estrellita dorada en la esquina.
- Las chapitas de estado sobre las criaturas y tu personaje (quemado, veneno, sangrado, frío, aturdido, maldición, miedo, derribado, mejoras de fuerza o escudo, etc.) usan los dibujos nuevos, con su cuadrito de color y su número de turnos como antes. Los dibujos de las chapitas son más grandes y tienen borde oscuro para que se vean bien; la mejora de fuerza ahora es un puño (las espadas casi no se veían).

## Versión 3.164.1 — Grietas de la Tarrasca en su lugar

- Pedido de Anibal: una grieta quedaba sobre el cráneo del fondo y no tenía sentido. Ahora las grietas van solo en la arena abierta.

## Versión 3.164.0 — Escenas de jefes en estilo B

- Pedido de Anibal: las rayas naranjas de la pelea contra la Tarrasca eran grietas dibujadas antes del estilo B y no pegaban con el fondo nuevo. Ahora las grietas son pixel art: oscuras en la arena y al rojo cuando la Tarrasca se enfurece. Las de lava de Alamuerte también.
- Los ojos de Cthulhu son nuevos: se abren, miran a los costados, parpadean y se cierran (rojos cuando se enfurece).
- Libros del Archimago, candelabros del Señor Vampiro y la vela de la Reina de las Sombras en el mismo estilo, con las llamas y las hojas moviéndose.
- Se sacaron los tronos, telarañas y huevos dibujados con código que tapaban los que ya tiene el fondo (Rey Goblin, Rey de la Escarcha, Satanás y Reina Araña).

## Versión 3.162.0 — Figuras que se mueven (prueba)

- Pedido de Anibal: primera prueba de figuras animadas en estilo B. El goblin, el minotauro y el hombre lagarto parpadean; el jabalí, el león y el gato mueven la cola; el águila y el dragón joven baten las alas; y el kitsune de nueve colas tiene el fuego azul de las colas moviéndose.
- El goblin vuelve a mirar hacia el héroe.

## Versión 3.161.0 — Efectos de pelea animados y los que faltaban

- Pedido de Anibal: los efectos que eran una imagen quieta ahora se animan cuadro a cuadro. Los golpes y las pasivas aparecen desde el centro y se deshacen en cuadraditos, los círculos mágicos se dibujan girando, los escudos suben desde el suelo, los proyectiles titilan mientras vuelan y los rayos corren.
- Quemado, veneno, sangrado, frío, electrizado y maldición se ven sobre la criatura con dibujos nuevos que se mueven mientras dura el estado.
- La nave del alienígena (Apoyo orbital) está dibujada de nuevo en estilo B.
- También son nuevos las chispas del golpe, el polvo al tirarse a pegar, el aro de las mejoras (Guardia, Vigor...), debilitado, miedo, ceguera, silencio, aturdido y el alma que sale cuando cae una criatura.
- Las habilidades de las criaturas muestran el círculo mágico nuevo del color de su habilidad.
## Versión 3.160.2 — Jefes nítidos

- Pedido de Anibal: los jefes (como la Tarrasca) se veían borrosos en la pelea porque se muestran más grandes. Ahora sus figuras tienen el doble de resolución y se ven nítidas.

## Versión 3.160.1 — Los jefes del mapa con su figura nueva

- Pedido de Anibal: en el mapa, las guaridas de los jefes ahora muestran la figura nueva del jefe en estilo B en lugar del dibujo viejo.

## Versión 3.160.0 — Las colas del kitsune y la gente de los viajes

- Pedido de Anibal: el kitsune tiene su propio dibujo en estilo B para cada etapa, de 1 a 9 colas. Es siempre el mismo zorro del mismo tamaño; solo le van creciendo las colas, y con nueve se le prende el fuego azul.
- La gente que aparece en los viajes (el mercader ambulante, el herido en el camino) y los demás personajes sin retrato propio también tienen figura en estilo B. El herido ahora está dibujado tirado en el suelo.
## Versión 3.159.0 — Nueva aventura rearmada y fondo nuevo

- Pedido de Anibal: la pantalla de entrar y la de nueva aventura tienen un fondo nuevo en el mismo estilo de los escenarios: una terraza en ruinas de noche, con niebla, un lago y un castillo en el risco.
- Las figuras de las razas ahora se ven bien: el recuadro de cada raza y el retrato grande tienen un fondo claro y un borde fino, en vez del marrón oscuro donde casi no se distinguían.
- Pedido de Anibal: la pantalla de nueva aventura está rearmada. Todas las razas van en una tira arriba y abajo la figura grande de la raza elegida, con sus poderes y números a los costados.
- El infernal tiene figura nueva: la espada salía cortada; ahora lleva su bastón de ascuas, que es el arma con la que empieza.
- Las barras de la raza suman la comida: cuánto aguanta la panza de cada una, para comparar.
## Versión 3.158.0 — Efectos de pelea en estilo B

- Pedido de Anibal: los efectos de la pelea se dibujaron de nuevo en el estilo B, el mismo pixel art apagado de los fondos y las figuras. Son 98 dibujos nuevos.
- Las magias de cada raza tienen su propio proyectil que viaja hasta el blanco y su explosión al llegar: fuego, hielo, rayo, arcano, luz, sombra, veneno, naturaleza, luna, hada, plasma, sangre, piedra y acero.
- Al lanzar un hechizo o técnica aparece el círculo mágico de su raza o escuela.
- Las 17 pasivas de raza tienen su dibujo (Piel de roca, Sangre de dragón, Suerte, Furia, Bendición...). La nave del alienígena queda como estaba.
- Los golpes de arma cambian según el arma: tajo, estocada, mazazo, mordida y zarpazo.
- Los estados de las criaturas también: piedra, ceguera, silencio, maldición, miedo, aturdido, sueño, telaraña, encantar y abducción. Lo mismo las curas, el maná, los escudos y los rayos.
- Si algún efecto todavía no tiene dibujo nuevo, sigue el de antes.

## Versión 3.156.0 — Figuras nuevas en estilo B

- Pedido de Anibal: se dibujaron de nuevo todas las figuras en el estilo B, pixel art con los colores apagados de los fondos nuevos. Son las 257 criaturas, las 18 razas del héroe y los 47 personajes de los pueblos, cada una sin fondo, de cuerpo entero y todas del mismo tamaño en la pelea. Respiran suave y las que vuelan flotan.
- Los dragones se ven más grandes que el resto en la pelea.
- Las criaturas élite y las brillantes siguen teniendo su color distinto.
- Ojo: el héroe ahora tiene el arma dibujada fija, así que ya no cambia al equipar otra arma. Las variantes de colas del kitsune usan el mismo dibujo.

## Versión 3.155.0 — Escenarios de pelea nuevos

- Pedido de Anibal (rehacer los escenarios de las batallas con el estilo B que eligió): se dibujaron de nuevo los fondos de pelea de los 103 lugares, incluidas las guaridas de los jefes y los cuatro momentos del día del Bosque Sombrío. Ahora todos tienen el mismo estilo, más detallado y con el suelo libre para que se vean bien los personajes.

## Versión 3.154.4 — El clima de cada pelea según el lugar

- Pedido de Anibal (revisar los escenarios de las batallas): se revisaron los 103 lugares y los 31 jefes; todos cargan su fondo correcto. Lo que estaba mal era el clima animado encima del dibujo:
  - En la Fosa del Leviatán, el Abismo Marino y el Altar de Cthulhu, que son bajo el agua, llovía. Ahora suben burbujas.
  - En el Refugio de la Resistencia, la Torre de Datos y el Núcleo Omega, que son lugares cerrados, llovía adentro. Ahora queda polvo en el aire.
  - En el Cráter Luminoso, que es de hielo y aurora, caían brasas naranjas de volcán. Ahora suben chispas de luz.

## Versión 3.154.3 — Nombres enteros al vender

- Pedido de Anibal: en la lista para vender, los nombres largos se cortaban a mitad de palabra ("Pocio / n de curac / ión") porque la cantidad y el precio les sacaban lugar. Ahora el nombre va arriba a todo lo ancho y abajo quedan la descripción, la cantidad y el precio.

## Versión 3.154.2 — Márgenes del equipo en la ficha

- Pedido de Anibal: en la ficha del héroe, cada objeto equipado tenía una placa oscura que llegaba hasta el borde del dibujo y el nombre quedaba pegado a su cuadro. Se sacó la placa y el nombre tiene más aire.

## Versión 3.154.1 — Vuelven los dibujos nuevos de las criaturas

- Pedido de Anibal: se sacaron otra vez los dibujos viejos de las criaturas y vuelven los nuevos en las 257, en el bestiario, la exploración y las batallas.

## Versión 3.154.0 — Vuelven las criaturas clásicas

- Las 257 criaturas recuperan los dibujos y animaciones anteriores al rediseño en el bestiario, la exploración y las batallas. Los héroes y los escenarios conservan su aspecto actual.

## Versión 3.153.3 — Historias y resultados de exploración

- Las historias y las tiradas ahora muestran el paisaje del lugar junto a las decisiones o al resultado. Los pasos, las recompensas y el botón para continuar quedan a la vista.

## Versión 3.153.1 — Encuentros con criaturas

- Antes de pelear, ves a las criaturas en su entorno y podés comparar las opciones, sus riesgos y las probabilidades de éxito en una sola lista.

## Versión 3.153.0 — Cuero, madera y magia en combate

- El acceso, la ficha, la mochila, las tiendas, el mapa y el grupo comparten terminaciones de madera, cuero y latón. Renovamos 51 íconos y cinco dibujos de los botones de combate.
- El plasma deja una estela recta y los dardos apuntan hacia su destino. Las pasivas usan destellos breves sin tapar a tu héroe con un sello.
- En grupo, el efecto de robo de vida parte del blanco de cada vampiro. Dos héroes que lanzan la misma magia al mismo enemigo ya no se ocultan los impactos entre sí.

## Versión 3.152.2 — Un solo reloj

- En el pueblo se veían dos relojes con el día y la hora: uno en la barra de crónicas y otro encima del dibujo del lugar. Quedó solo el de la barra, que se ve en todas las pantallas.

## Versión 3.152.1 — Fondo nuevo y ojos de Cthulhu

- Los ojos que se abren en lo oscuro detrás de Cthulhu parecían puntitos verdes y negros. Ahora son más grandes, con forma de ojo, brillo y pupila de rendija que mira a los costados, y parpadean. Se rojizan cuando se enfurece.
- Ya no aparecen encima de Cthulhu: quedan a los costados de la escena.
- Fondo nuevo del Altar de Cthulhu (hecho con Canva y elegido por Anibal): un trono de piedra negra con runas verdes en el fondo del mar, más oscuro, para que Cthulhu y los personajes resalten.

## Versión 3.152.0 — Cthulhu más difícil

- Cthulhu era muy fácil, sobre todo en grupo: solo pegaba a uno por vez. Ahora tiene **Tentáculos de R'lyeh**: azota a todos a la vez y el que no lo resiste queda atrapado.
- Más fuerte: vida 140 → 170, daño 3d10+3 → 3d10+4, precisión 7 → 8, defensa 18 → 19, armadura 4 → 5, velocidad 9 → 10. Llama a 2 profundos (antes 1).
- Con la mitad de la vida (Despierta), además de mostrarles el abismo a todos, pega 20% más y cada 3 turnos usa los tentáculos.
- Medido (tools/jefes.js y tools/grupo.js): ahora cuesta más o menos como el Kraken. Solo con 2 niveles más: guerrero 65%, híbrido 15%, mago 5% (antes 100/70/48). De a dos con 2 niveles más: 25% (antes 83%).

## Versión 3.151.0 — Menos morado y íconos nuevos

- Las ventanas (inicio, crear héroe, diario, grupo, menú, tiendas, mochila, grimorio y la ficha) dejan el fondo morado y pasan a cuero y madera. El morado queda solo para la magia, la maldición y los objetos épicos.
- En crear héroe, los cuadros de "Al explorar" ya se leen: antes tenían fondo claro con letra clara.
- 26 íconos usan los dibujos nuevos de los objetos: puño, bota, libro, puntería, trébol, corazón, monedas, calavera, llave, corona, mochila, poción, pergamino, comida, pluma, escudo, ojo, brújula, mapa, fuego, espadas y más. Los hechizos también: arcano, fuego, hielo, aliento, veneno y curación. Luna, sol, estrellas, chispa, estrella y antena se dibujaron nuevos en el mismo estilo (tools/iconos-pintar.py).

## Versión 3.136.1 — Cartel del día arreglado

- En la escena de la zona, el cartel "Día · hora" quedaba tapado por su propio dibujito estirado. Ahora el dibujito queda chico al lado del texto.

## Versión 3.136.0 — Sprites pulidas

- Revisamos una por una las 257 criaturas, las 18 razas y los 47 NPC nuevos.
- Bordes blancos: el borde que quedó aclarado por el fondo blanco del dibujo original vuelve al color de adentro. El blanco de verdad (pelo, alas, fantasmas, nubes) no cambia.
- Huecos grises del fondo que habían quedado adentro del dibujo: Reina de las sombras (entre el pelo y el manto), basilisco (dentro de la boca) y sirena (debajo del brazo y de la mano).

## Versión 3.133.0 — Atlas del reino

- Las 103 regiones tienen una panorámica y una miniatura ilustrada. En las guaridas se mantiene el retrato del jefe sobre el mapa.
- La ficha adapta la ilustración al espacio disponible y prioriza los controles de viaje. Las zonas desconocidas siguen ocultas.

## Versión 3.132.0 — Nuevos dibujos de los ítems

- Rediseñamos las siluetas y los adornos del catálogo de objetos, armas, armaduras y mochilas.
- Las pociones muestran su función y potencia con símbolos y frascos distintos. Los materiales, comidas y equipos tienen variantes según su familia.
- Los cambios son visuales. Se conservan las estadísticas, las recetas y los identificadores de las partidas.

## Versión 3.131.0 — Arte de inventario

- Renovamos los sprites de objetos, armas, armaduras y mochilas. Comparten iluminación, contornos y texturas según el material.
- Nuevos dibujos para pociones, monedas, panes, mochilas y colas de zorro, entre otros. Los pergaminos conservan el símbolo del hechizo.
- Se mantienen los identificadores, estadísticas, recetas y partidas guardadas.

## Versión 3.130.0 — Panel de objetos y hechizos

- El panel reserva su altura en combate para dejar visibles las fichas de ambos equipos.
- Los objetos y hechizos se distribuyen por filas según el ancho disponible, sin desplazamiento horizontal.

## Versión 3.129.0 — Ilustraciones de combate

- Colas de zorro y Encantar tienen dibujos propios. Los avisos simultáneos se acomodan en filas según el espacio disponible.
- Nuevos iconos estáticos en los botones y el selector de hechizos. Se conserva la nave de las magias orbitales.

## Versión 3.128.0 — Controles de combate

- Se retiraron los emblemas automáticos que aparecían al lanzar hechizos, activar técnicas y pasivas o anunciar habilidades de criaturas. Se conservan las animaciones propias de cada habilidad y los estados del objetivo.
- La barra de acciones muestra el objetivo, la tirada necesaria, el acierto y el daño. Hechizos y Objetos muestran el detalle completo y separan el tiempo de espera del coste de maná.
- Señal orbital y Bombardeo orbital usan la miniatura de la nave. Se conservan los atajos, el apuntado y los límites de uso.

## Versión 3.127.0 — Efectos en la arena y marcas de puntería

- Cuatro esquinas animadas dejan libre el centro de la criatura al fijar un blanco. La señal orbital y Ojo certero usan la misma forma con su propio color.
- Nuevos efectos de órbita, curación, invocación, transformación, alientos, estados y golpes. Se conserva la nave de apoyo orbital.
- Se incorporan 33 habilidades de criaturas y mascotas a las animaciones de combate. No cambian el daño, los turnos ni las partidas guardadas.

## Versión 3.126.0 — Magia en la arena

- Apoyo orbital estrena nave, emisor de plasma y disparo dirigido a cada criatura. El impacto ya no lleva encima el círculo arcano.
- Los proyectiles cambian de forma y color según la escuela. También se renovaron rayos, meteoros, drenaje, barreras, rugidos y zarpazos múltiples.
- Se mantienen los tiempos de los turnos, las reglas de daño y la actualización individual de las tarjetas.

## Versión 3.125.0: la pelea cambia solo la tarjeta que cambió

- Sigue el pedido de Anibal de que el juego no vaya a tirones.
- Antes, cuando le pegabas a una criatura, se volvían a armar **las 6 tarjetas** de la arena (dibujos, animaciones, todo). Ahora se cambia solo la tarjeta de quien cambió; las demás siguen como estaban, con su animación sin cortarse. Medido en una pelea de 6: de 72 tarjetas rehechas a 16.
- Si cambia la forma de la arena (alguien cae y desaparece, entra un invocado), se rehace entera como antes.
- El CSS se midió: el navegador tarda 17 ms en leerlo al abrir el juego y casi no influye en la pelea, así que no se tocó.
## Versión 3.124.0 — Magia, técnicas y pasivas en pixel art

- Las 18 razas tienen un emblema animado. Las activas se muestran a la derecha del personaje y las pasivas a la izquierda. Los siete rangos de escuela cambian el dibujo que rodea al emblema.
- Los hechizos comunes usan símbolos por familia. Las habilidades anunciadas de criaturas y mascotas usan el símbolo de su categoría. Los rasgos permanentes sin evento siguen sin interrumpir la pelea.
- Nuevos impactos y estados en pixel art. Se conservan los recorridos, las cifras y los tiempos de combate.

## Versión 3.123.0 — Diez efectos nuevos en pixel art

- Veneno, oscuridad, luz sagrada, tierra, sangrado, guardia, enredaderas, telaraña, encanto y sueño tienen animaciones de diez cuadros sobre el personaje.
- El daño periódico usa una animación más pequeña para veneno y sangrado. Calambre evita superponer las estrellas de aturdimiento a la descarga.
- Se mantienen los tiempos de combate y los efectos anteriores como alternativa.

## Versión 3.122.0: el juego ya no va a tirones

- Pedido de Anibal: el juego iba a tirones.
- **La pelea se rehacía entera todo el tiempo.** Cada dibujo animado (héroe, criaturas) llevaba un número que cambiaba en cada redibujo, así que el juego creía que todo era nuevo y volvía a armar la arena, la fila de turnos y la crónica cada vez (también la ficha del costado). Ahora el dibujo sale igual si nada cambió y solo se rehace lo que de verdad cambió. Medido en una pelea de 6: las partes rehechas bajaron de 48 a 12-20 por cada 50 redibujos y los cuadros trabados (más de 50 ms) de 10 a 4.
- **La arena no se vuelve a medir si no cambió nada** (ni la ventana): cada medida obligaba al navegador a recalcular toda la pantalla.
- **Mapa:** la primera vez que se abría tardaba unos 0,3 s en dibujar las tierras. Ahora ese dibujo se guarda en el navegador y las siguientes veces abre al toque (con cada versión nueva se rehace una vez).
## Versión 3.121.0 — Un escenario por raza

Cada una de las 18 razas tiene su propio escenario en la ficha. El fondo cambia con el personaje y las partículas se desactivan si se prefiere reducir el movimiento. El equipo conserva sus acciones y colores de rareza. Las barras se dividen en segmentos para facilitar la lectura.

## Versión 3.120.0: chapitas de efectos en estilo pixel

- Pedido de Anibal: las chapitas de efectos de la pelea ya no pegaban con los sprites nuevos. Eligió el boceto C.
- Cada efecto ahora es un **cuadrito con su dibujo** y el borde del color de lo que hace: verde ayuda, rojo daño, violeta control, rosa debilidad (veneno, frío y rayos con su color propio). Los turnos que quedan van en la esquina de abajo, las cargas (x2, x3) arriba, y lo que hace (−2 DEF, PIERDE TURNO…) escrito debajo con letra pixel.
- Los carteles que aparecen al recibir un estado (Encantado, Aturdido, ¡Envalentonado!…) también usan la letra pixel con borde negro, sin la cajita redonda.
- "½ CURA" ahora dice "MEDIA CURA" y tiene dibujo (antes no tenía ícono).

## Versión 3.119.0: ojos rojos en su lugar y menos blanco en los bordes

- **Ojos rojos de alfas y campeones:** antes se pintaba un óvalo rojo donde el juego creía que estaba el ojo, y en muchas criaturas caía corrido (en la frente, la mejilla o el hocico). Ahora solo se pintan de rojo los píxeles que de verdad son ojo (los que se distinguen de la piel de alrededor en el dibujo original). Si no encuentra el ojo, no pinta nada encima de la cara. Revisadas las 176 criaturas con ojos marcados.
- **Blanco en los bordes:** se limpiaron restos que quedaban en la sierpe del vacío, el dragón de tormenta, el heraldo del vacío y el gólem primordial.

## Versión 3.118.1: blancos de la poción sin encimarse

- Arreglo pedido por Anibal: en Usar objeto, con 3 o 4 a quién curar (vos, compañeros y mascotas), los nombres, las barras y el "queda…" se pisaban.
- Con 3 o más blancos ahora van en columnas parejas, sin el dibujito: nombre, barra de vida y cuánto le queda (por ejemplo 67–74). Con 5 o más pasan a una segunda fila. Con 1 o 2 sigue igual que antes.
- Vale también para el hechizo Curación.

## Versión 3.118.0: dientes del lobo y Cthulhu sin rectángulo

- La limpieza de la 3.117.0 se pasaba: borraba también **dientes, garras y brillos** blancos pegados al borde (Anibal lo vio en el lobo). Ahora no toca lo blanco chico que está pegado a la boca ni lo encerrado dentro del cuerpo; solo borra las manchas de fondo grandes y el borde claro. Revisadas las 33.
- **Cthulhu** (y la hidra jefe): la escena del jefe ponía agua adelante para que pareciera que salía del mar. Con el dibujo nuevo y el fondo del altar quedaba como un rectángulo oscuro tapándole medio cuerpo. Ahora están parados en el piso como los otros jefes grandes.

## Versión 3.117.0: sprites sin restos de fondo

- Pedido de Anibal: algunos dibujos nuevos tenían píxeles blancos o grises del fondo sin borrar.
- Revisé las 257 criaturas. En **33** quedaban restos: manchas grises entre patas, alas, cuellos y cola, y un borde claro alrededor. Las más notorias: sombra viviente, horror del vacío, heraldo del vacío, demonio de las sombras, ángel caído, naga ancestral, sierpe del vacío, hidra joven, basilisco, gárgola antigua, caballero del abismo, roc, fénix ancestral (tenía fondo color durazno), lobo, yeti anciano, rey de escarcha y las de cristal y hielo.
- Se limpian en la pelea grande y en la miniatura. **No se tocó ningún dibujo**: la lista de píxeles de fondo está aparte, en `js/core/sprites-limpieza.js`, y se borran al cargar.
- Los héroes y las otras 224 criaturas ya estaban limpios.

## Versión 3.116.0: habilidades de criaturas más variadas

Anibal notó que muchas habilidades solo bajaban la defensa. Hay cuatro efectos nuevos y 41 habilidades propias cambiaron:

- **Debilitado**: −2 de daño (Muñeco de trapo de la bruja, Perfume, Mano de niebla, Ala rota…).
- **Armadura rota**: −2 de armadura (Colmillos de mamut, Pasar por encima, Hachazo salvaje, Pinza titánica, Mazo de la cola…).
- **Te saca maná** (Beso robado, Eco, Cobrar el pasaje, Nombre olvidado…). Si no tenés maná, quedás débil.
- **Te borra las mejoras** (Quiero lo tuyo, Deshacer, Error del sistema, Abanico de seda…).

Antes había 57 habilidades que bajaban defensa y 3 que bajaban armadura; ahora 35 bajan defensa, 17 armadura, 15 el daño, 5 sacan maná y 4 borran mejoras. Las mascotas que las tienen: "sacar maná" le corta la magia un turno a la criatura y "borrar mejoras" le saca su guardia o su ánimo. Debilitado y armadura rota se curan con lo mismo que el resto y siguen después de la pelea como el ácido.

## Versión 3.115.0: alfas, campeones y brillantes con los dibujos nuevos

- Pedido de Anibal: revisar si los alfas/campeones y los brillantes quedan bien con los sprites nuevos. No se tocó ningún dibujo, solo cómo se pintan encima.
- **Alfa / campeón / mayor:** antes quedaba una estatua de oro lisa (se perdían cara, ojos y contornos). Ahora el oro respeta la luz del dibujo: sombras oscuras, brillos claros y un poco del color propio. Las criaturas oscuras (cuervo, araña) se aclaran para que el oro brille igual. Los ojos rojos se ven enteros, no un solo píxel.
- Las criaturas que **ya son doradas** (fénix, escorpión gigante, dragón anciano, el trono) tienen élite en **oro rojo**, así se nota la diferencia.
- **Brillante:** toda la figura gira a un mismo tono (antes quedaba manchada). Lo negro o gris ya no sale verde barro: un lobo o cuervo negro sale plateado azulado, con el contorno oscuro.
- Mismo color en la miniatura y en la pelea grande.

## Versión 3.114.0 — Cada pestaña del NPC, cómoda y sin hojas

- **Comprar, Forjar y Alquimia:** todo entra en una sola vista. Si hay mucho, la lista se aprieta y al final pasa a una cuadrícula de dibujos, como un libro de recetas (verde si lo podés hacer ya). El nombre sale al pasar el mouse y la ficha de la derecha dice todo.
- **Escuela y Aprender:** a la izquierda todos los poderes con su estado (lo tenés, precio, prueba, nivel) y a la derecha el elegido con todo su texto y un botón grande.
- **Lucirse:** es un probador. Tocás un marco o un título, lo ves puesto en tu retrato y abajo lo comprás o te lo ponés.
- **Posada:** a la izquierda cómo estás (vida, maná, comida) y a la derecha la cama y el plato, cada uno con lo que te cambia (10 → 26).
- **Hablar:** si hay muchas misiones, primero se achican las tarjetas antes de pasar de hoja.

## Versión 3.112.0: el Bestiario como libro

- Pedido de Anibal: cambió de opinión y prefirió el boceto A. El Bestiario ahora es un **libro abierto**.
- **Hoja izquierda:** las criaturas del nivel elegido, en tarjetas. **Hoja derecha:** la ficha de la que tocás (vida, daño, precisión, armadura, velocidad, dónde vive, cuántas venciste y, si la conocés a fondo, cómo pelea, sus habilidades y qué suelta).
- **Separadores** al costado del libro, uno por nivel: dorado si ya descubriste todas, apagado si no viste ninguna.
- "Ver ficha completa" (o doble clic) abre el libro de la criatura, y "Volver al bestiario" te deja en el mismo nivel.
- Sin scroll: probado con todos los niveles y todas las fichas a 1280×720, 1600×900 y 1920×1080.

## Versión 3.111.0 — Vender con mostrador

Vender ya no usa hojas: toda la mochila entra en una sola vista y, si tenés mucho, la lista se aprieta sola. Cada clic pone uno en el mostrador de la derecha; Mayús + clic (o clic derecho) pone todos los que tenés de eso, y "Poner todo esto" pone toda la sección que estás viendo. En el mostrador ajustás con − y +, sacás con ×, ves cuánto te pagan en total y vendés todo junto con un solo botón. Si algo lo pide una misión, te avisa antes.

## Versión 3.110.1 — Colores originales en combate

Quitamos los tintes de la tarde, la noche y el clima que tapaban los detalles del Cementerio y los demás paisajes. La hora cambia la intensidad de las sombras. Se conservan la lluvia, la niebla, las partículas de cada región y las cuatro ilustraciones del Bosque Sombrío.

## Versión 3.110.0 — Contornos y primeras animaciones de magia en pixel art

El lobo comparte el dibujo gris oscuro en la lista del bestiario, la ficha y el combate. Se atenúan los píxeles blancos del borde de los personajes y criaturas, incluidas las nueve formas de Kitsune.

Los impactos de fuego, hielo, electricidad y magia arcana, la curación y la recuperación de maná estrenan animaciones de diez cuadros. También aparecen en Calambre, Dardo arcano y Curación. Se conservan los tiempos y las reglas de combate.

## Versión 3.109.0 — Escenarios de combate en alta resolución

Renovamos 100 paisajes, entre ellos Colinas Rotas. Ahora tienen 1020 × 408 píxeles y conservan los cambios de luz, clima y ambiente de cada zona. Camino Real, Bosque Sombrío y Aldea de los Faroles conservan sus ilustraciones.

## Versión 3.108.1 — Parpadeo de héroes y criaturas

Cada figura con parpadeo tiene zonas de ojos propias, compartidas entre los dibujos de 64 y 192 píxeles. El cierre es más breve y respeta el color del rostro. Las figuras sin párpados conservan el reposo sin saltar al final del ciclo.

## Versión 3.108.0 — Héroes y criaturas más nítidos en combate

Las 18 razas jugables y las 257 criaturas ahora usan dibujos de 192 × 192 píxeles en combate. Kitsune conserva el detalle en sus nueve etapas. Los iconos pequeños mantienen su tamaño original y, mientras se descarga cada lámina, el juego muestra el dibujo anterior.

## Versión 3.107.1: el dibujo del lugar entra en el círculo

En la cabecera del lugar (arriba, al lado del nombre) el dibujo se salía del círculo dorado por arriba. Ahora es un poco más chico y queda entero adentro del medallón.

## Versión 3.107.0: el unicornio con cuerpo de caballo

Anibal dijo que la pesadilla parecía más caballo que el unicornio. Ahora el unicornio usa la misma forma de caballo (cuello arqueado, cabeza chica, patas finas con cascos) pero blanco perlado, con crin y cola celestes, cuerno dorado en espiral y ojo azul.

## Versión 3.106.0: la ventana del habitante con índice y libro de recetas

Anibal eligió el boceto A: en Comprar, Vender y los talleres (Forjar, Encantar, Alquimia) la ventana ahora tiene tres partes.

- **A la izquierda, las secciones.** En la tienda: Todo, Armas, Armaduras, Comida... En los talleres, primero **Listos** (lo que ya podés hacer con lo que tenés en la mochila, como un libro de recetas) y **Casi** (te falta un solo material). Después, cada parte del taller (Botín de jefes, Forja, Encantamiento).
- **En el medio, la lista en una sola columna.** Los nombres entran enteros. En los talleres, cada renglón se lee como una receta: los materiales en casilleros (verdes los que tenés, rojos los que faltan) → lo que sale.
- **A la derecha, la ficha** de lo que elegiste. La comparación con lo tuyo ahora es una tablita (Esto / Cambio); en los accesorios, lo nuevo y lo tuyo van uno al lado del otro.
- Sin scroll: si la lista no entra, se pasa de hoja con las flechitas. Se acuerda en qué sección estabas.

## Versión 3.105.0: más criaturas para domar

- Pedido de Anibal: había animales que no se podían domar sin motivo (como el Lobo de la bruma). Casi ninguna bestia de nivel 9 para arriba estaba marcada. Ahora se pueden domar 88 criaturas (antes 38), y hay mascotas hasta nivel 23.
- Nuevas: Lobo de la bruma, Lobo de escarcha, Grifo de la tormenta, Mamut, Roc, Cocatriz, Basilisco, los dinosaurios que faltaban (dilofosaurio, estegosaurio, anquilosaurio, espinosaurio, raptor alfa, braquiosaurio, pteranodonte de fuego), animales de mar (serpiente marina, calamares, medusas, pez abisal, cangrejos, serpiente de la niebla, cría del abismo), bichos (escarabajo minero, escorpiones, araña colosal, ciempiés titán, larva luminosa, Polilla del Sol, sanguijuela), gaviota ladrona, murciélagos, yetis, los cuatro gusanos gigantes, Bestia de sangre, Sabueso infernal, Cancerbero, Simio de cresta plateada, Varano de hueso, Cocodrilo titán, Cangrejo titán, Medusa estelar y Perro robot.
- Los animales de mar se doman con pescado, los que comen plantas con semillas (el simio con manzana) y el Perro robot con una lata de aceite (come aceite o baterías rúnicas).
- Siguen sin poder domarse los jefes, la gente, los demonios, los no muertos, los dragones, las máquinas (salvo el perro robot) y los espíritus.
- Las salvajes pelean igual que antes: no cambió ninguna habilidad.
- Lista con el porqué de cada una: `domar/lista-domables.md` en los archivos del proyecto.
- Grupo: VERSION 77 (actualicen los dos).

## Versión 3.104.0: cada criatura con algo propio

- Pedido de Anibal: cada criatura tiene que tener algo que solo tiene ella, como la Merienda de bambú del panda. Ahora las 257 lo tienen: 215 estrenan una habilidad propia (el lobo **Acorrala**, la tortuga se **Esconde** en el caparazón, el gato tiene **Siete vidas**, el loro te hace un **Remedo**, la esfinge te tira un **Acertijo**...). Las otras 42 ya tenían algo suyo (los trucos de cada jefe, el cuervo carroñero, la lengua del sapo...).
- La lista entera está en `habilidades-propias/lista.md`.
- **La conservan de mascota:** si domás una criatura, usa su habilidad propia a tu favor. Tu mascota también conserva el olfato de bestia, el carroñero del cuervo, los ojos de la noche del búho y el rastreo del perro.
- En la ficha del bestiario, la habilidad propia va primero, con borde dorado y la etiqueta "solo ella".
- Archivo nuevo: `js/systems/firmas-criaturas.js`.
- Grupo: VERSION 76 (actualicen los dos).
## Versión 3.103.2: tarjetas de pelea todas iguales

- En la línea del nombre va solo el nombre y el nivel, en todas las tarjetas. Las chapitas (Alfa y otras élites, Aliado, Nave, gotas de sangre, Bajo el agua...) cuelgan del borde de arriba a la izquierda, y FUERTE/JEFE del borde de arriba a la derecha.
- Las élites (Alfa...) ahora también muestran su nivel.

## Versión 3.103.1: hechizos y objetos en el lugar de los botones

- Al tocar **Hechizos** u **Objetos**, el cinturón ocupa el lugar de los botones de abajo (ya no se abre encima ni tapa la pelea).
- Para los hechizos ya no hay tarjeta del enemigo: el blanco se elige **tocando al enemigo** en la pelea; la ficha dice "a Lobo A · tocá otro enemigo para cambiar" y se actualiza al apuntar.
- Todo en una sola barra: casilleros a la izquierda y la ficha del elegido a la derecha (nombre, efecto, descripción y a quién va).

## Versión 3.103.0: el Bestiario en su propia ventana

- Pedido de Anibal: el Bestiario separado del Diario, con diseño propio. Eligió el boceto B, la **vitrina oscura**.
- El botón **Bestiario** de arriba abre su ventana: **todas las criaturas de una mirada**, ordenadas por nivel (el número dorado marca dónde empieza cada nivel), sin scroll.
- **Filtros por familia** arriba (Bestias, No muertos, Dragones...): apagan las que no son de esa familia.
- Tocás una criatura y su **ficha aparece al costado**: vida, daño, precisión, armadura, velocidad, dónde vive y cuántas venciste. Si la conocés a fondo, también cómo pelea, sus habilidades y qué suelta. "Ver ficha completa" (o doble clic) abre el libro de la criatura, y "Volver al bestiario" te deja en la misma.
- El Diario queda con Misiones y Crónicas.

## Versión 3.102.0: ficha de criatura nueva y las mismas habilidades salvaje o mascota

- Pedido de Anibal: la ficha de cada criatura (bestiario y encuentros) ahora es un **libro de dos hojas** (boceto A). A la izquierda: nombre, nivel, rareza, el dibujo sobre el paisaje de su lugar, dónde vive, los 5 números y el dado. A la derecha: habilidades en dos columnas, cómo pelea, qué puede soltar y cómo es de mascota. Entra todo sin scroll (si no alcanza, la hoja se aprieta sola).
- **Salvaje = mascota:** las habilidades que antes una criatura aprendía solo de mascota (Regeneración, Furia, Escurridizo…) ahora las tiene también salvaje. La ficha muestra una sola lista. El rasgo de familia (por ejemplo "Olfato de bestia") sigue siendo solo de salvaje y lo dice.
- Pedido de Anibal: se revisaron las habilidades que aprendían de mascota. **Regeneración** queda solo para las que de verdad se regeneran: salamandra (la cola), cangrejo (las pinzas) y fénix. Se la sacamos a lobo, huargo, rata gigante, tortuga, oso, león, panda, sapo, tiburón, mantícora, quimera y los dinosaurios. También se sacaron Piel gruesa al perro salvaje y al slime (ya es gelatinoso), Picadura paralizante al compsognato y Furia a la araña (ahora aprende Picadura paralizante). La rata gigante y la tortuga aprenden Mordida feroz.
- Para que el principio no se vuelva más difícil, las criaturas de nivel 1 a 6 que ganaron habilidades tienen menos vida: 12% menos por cada habilidad nueva, hasta 40% (por ejemplo, el lobo pasa de 15 a 11 y el perro salvaje de 10 a 6). Medido: sin compensar, en nivel 1 y 3 se ganaban unos 15 puntos menos; ahora la diferencia es de 0 a 6 puntos, y de nivel 10 para arriba queda casi igual. Las mascotas que perdieron Regeneración pegan igual pero aguantan menos en peleas largas.
- Grupo: VERSION 75 (actualicen los dos).

## Versión 3.101.1: las tiradas en el resumen de la crónica

- Pedido de Anibal: en la crónica por ronda no se veía cuánto salió en cada dado, y había que abrir "Ver tiradas" para verlo.
- Ahora cada acción del orden de turnos trae abajo sus tiradas: el d20 con el bono contra la defensa, cada dado de daño (2d6: 5 y 3…), lo que restó la armadura y la vida que le queda. También las tiradas para resistir y las curaciones con dados.
- **Apoyo orbital** muestra el dado de la nave y lo que salió para cada criatura.
- Cada acción va en su renglón para que no se mezclen.

## Versión 3.101.0: barra de arriba más limpia y Bestiario rápido

- Pedido de Anibal: en la barra de arriba se sacó **Diario** y se puso **Bestiario** (abre directo las criaturas). El Diario sigue a mano desde "Misiones" y desde la barra de Crónicas.
- **Bestiario sin trabarse:** antes dibujaba las 257 criaturas (3 cuadros cada una) antes de abrir y el juego se quedaba pegado más de un segundo. Ahora abre al toque y los dibujos aparecen de a poco, sin trabar; la segunda vez ya están listos.
- **Se quitó el Editor** del juego por completo (botón de la barra, botón de la pantalla de personajes y sus archivos). Lo que ya estaba guardado del editor en tu compu se sigue respetando.
- En GitHub hay que borrar a mano (si subís a mano): `js/editor/` entera, `js/views/editor.js`, `css/editor.css` y `css/editor2.css`.

## Versión 3.100.0: objetos y armas más lindos

- Pedido de Anibal: los dibujos de objetos y armas eran feos ("si necesitás más píxeles, agregalos").
- **El doble de píxeles:** todos los objetos, armas y armaduras se dibujan a 64×64 (antes 32×32) con la misma luz y sombra con volumen que las criaturas. Achicados en la mochila o la tienda se ven suavizados.
- **Armas más gruesas:** espadas, hachas, martillos, mazas, lanzas, bastones y varitas ya no son palitos finitos; las cabezas de bastones, varitas, cetros y mazas son más grandes, y las dagas también. Si un arma no entra en el cuadro, se achica sola para no quedar cortada.
- Arcos con la madera más gruesa.
- **Hongos:** el tallo quedaba separado del sombrero; ahora está pegado y tiene forma.
- **Collar de perlas:** se ven las perlas una por una (antes era un tubo blanco).
- El brillo de los objetos ahora es un reflejo de luz arriba a la izquierda (antes era un rayado), y en comidas y plantas la tira que envolvía se cambió por destellos.

## Versión 3.99.2: objetos sin dibujos rotos

- Pedido de Anibal: algunos objetos tenían el dibujo roto (Polvo arcano, Amuleto de fuego, Gel de algas…). Revisé los 524.
- Un detalle que se sumaba al azar era un **chorro rojo que goteaba**: quedaba como sangre en polvos, amuletos, frutas y geles (37 objetos). Ahora es un **brillo de luz** sobre el objeto.
- Otro detalle era una **raya negra en la esquina** que parecía un palito suelto (42 objetos, como la Moneda de cobre o el Hongo rojo). Ahora es una **tira que envuelve** el objeto.
- Las grietas, el brillo y la tira ahora se pintan solo encima del objeto, nunca en el aire.

## Versión 3.99.1: criaturas más listas para salvarse

- Pedido de Anibal: que las criaturas sepan salvarse, salvar al jefe y a sus compañeros, elijan bien qué activa usar y respeten su enfriamiento.
- **Todas** eligen con cabeza, no solo las más listas: no se curan con la vida casi llena, se cubren cuando están heridas y, si estás por caer, te rematan en vez de gastar el turno en un hechizo sin daño.
- **Salvarse:** si una criatura está por caer (poca vida o menos que tu mejor golpe) y no tiene cura lista, usa Vigor o Guardia para aguantar.
- **Salvar a los suyos:** Sanar va primero al jefe herido y después al más herido; Bendición de vida sale cuando alguno de los suyos se está por caer; cualquier criatura se pone delante del jefe cuando está en peligro.
- El enfriamiento se respeta siempre: lo que está enfriándose no se usa (ya era así; lo revisé de nuevo).
- Grupo: versión 74 (actualicen los dos).
## Versión 3.99.0: la ficha "medallón"

- Pedido de Anibal: la ficha del costado no se veía integrada; eligió el boceto A. Ahora es **toda oscura y de una pieza**: arriba tu nombre y los botones; tu personaje en un **pedestal que brilla** con el nivel debajo; el **equipo engarzado en círculos dorados** alrededor (el color del aro dice la rareza, con su número al lado y el nombre abajo); tu habilidad y las barras; los números y la mochila en el mismo tono.
- Se sacó "Tu maestro" de la ficha: ya lo marca el mapa.
- El amuleto quedaba pegado al personaje cuando la ficha era angosta: ahora el equipo tiene su espacio fijo a los costados. Probado a 330 px y a 1280×720 sin scroll.

## Versión 3.98.0: cada criatura con su identidad

- Pedido de Anibal: las habilidades de las criaturas eran muy repetitivas y todas se sentían genéricas. Antes: de 257 criaturas solo 12 tenían algo propio, los 31 jefes tenían la misma Furia de jefe y había 10 habilidades distintas que hacían lo mismo (perdés tu turno).
- **Jefes:** ya no se enfurecen todos igual. Con la mitad de la vida cada uno saca **su truco propio** (se ve en su ficha como "truco de jefe"). Algunos: la Hidra echa una cuarta cabeza (y una quinta con un cuarto de vida, si no la quemaste); el Lich esconde el alma en la filacteria y se levanta una vez; el Rey Goblin se esconde detrás de los suyos (recibe la mitad); el Titán levanta una roca que se ve venir y la tira al turno siguiente; el Devorador se come a los suyos; Omega carga un rayo final en dos turnos; el Leviatán arma un remolino con olas cada 3 turnos.
- **Habilidades parecidas, ahora distintas** (mismos nombres): Polvo de sueño y Bostezo te duermen (el primer golpe te despierta y pega 50% más); Encantar también deja quieta a tu mascota; Mirada de piedra te endurece y, si te vuelve a mirar, quedás de piedra; Chillido, Rugido, Oscuridad y Bostezo les llegan a todos; Cabezazo y Embestida dejan abierta a la criatura; Picadura bombea el doble si ya tenías veneno; cada escudo se rompe distinto (con el de fe la criatura se arrodilla a rezar, el campo de fuerza devuelve una descarga, el de monedas te encandila, el de rayos les pega a todos); un crítico da vuelta a los de caparazón; Vuela ya no se deja tirar al suelo; y más (ver cada ficha).
- **Rasgo de familia** (se ve como "rasgo de su familia"): bestias huelen la sangre, no muertos a veces se vuelven a armar (no con fuego ni crítico), constructos se recalientan después de una habilidad, dragones **toman aire** antes del aliento (se ve venir: ese turno pegan normal y el siguiente sueltan el aliento más fuerte), demonios pagan con su sangre para pegar más, el enjambre se altera cuando cae un insecto, la marea sube cada 3 rondas, los celestiales al caer encienden a los suyos, y así las 16 familias.
- **Especies que eran copia de otra** tienen algo suyo: Cíclope (un solo ojo), Ogro (glotón), Cuervo (carroñero), Búho (ojos de la noche), Perro salvaje (rastreo), Espectro (lamento a todos), Lobo de la bruma, y 15 más. Ninguna criatura tiene ya exactamente las mismas habilidades que otra.
- **Criaturas que curan, curan cuando sirve** (pedido de Anibal): si una criatura tiene una curación lista y un compañero (o ella misma) está por caer, o le queda menos que tu mejor golpe, lo cura antes de atacar. Prefiere salvar al jefe y después al más herido. Esto vale para todas, no solo para las más listas, y también le gana al truco fijo de un jefe.
- Sin topes de acumulación y nada que pegue más por ronda que pasa. No cambió ningún nombre.
- Medido con jefes, equilibrio y hordas antes y después; se ajustaron los jefes que quedaban mucho más difíciles. Quedó un poco más difícil en general (de 1 a 4 puntos menos de victorias según el nivel); casi todos los jefes a ±10.
- Grupo: versión 73 (actualicen los dos).
- Código: `js/systems/identidad.js` (A.Ident: tablas PHASE, TWEAKS, FAMILY; lo llaman skills.js y combat-*.js).

## Versión 3.97.1: la ficha del costado ya no se pisa

- Bug que mandó Anibal: con la ficha más angosta (otra pantalla o tipografía), en el equipo el dibujo tapaba el nombre ("Ropajes oscuros", "Mochila avanzada", "Amuleto vampírico") y la etiqueta ARMADURA se pisaba con el +1; en "Tus números" se pisaban ARMADURA y VELOCIDAD.
- Ahora cada pieza del equipo lleva el dibujo y su número arriba y el nombre entero abajo (hasta 2 renglones); los números van en dos filas de tres. Probado con la ficha a 330 y 358 px de ancho y con piezas mejoradas (+1, +2), sin scroll a 1280×720.

## Versión 3.97.0: la Plaza, todos en un mismo mundo

Anibal pidió que estemos todos conectados en un solo mundo y que podamos juntarnos con todos o solo con algunos. Eligió hacerlo con PeerJS (gratis, sin servidor ni cuentas).

- **En el mundo ahora.** Apenas abrís el juego con tu personaje entrás a la Plaza. En el panel **Grupo** ves a todos los que están jugando: raza, nivel, dónde están, si andan solos o en el grupo de alguien, y si están peleando o viajando. El botón Grupo muestra un numerito con cuántos más hay.
- **Invitar a todos o a algunos.** "Invitar a todos" o marcás a quiénes y "Invitar a los elegidos". Si no tenés grupo, se abre solo. A ellos les aparece un cartel abajo a la derecha: **"Fulano te invita a su grupo"** con Unirme / Ahora no. Ya no hace falta pasar el código (sigue andando igual para quien lo quiera usar).
- **Pedir jugar.** Al lado de cada uno: le aparece "Fulano quiere jugar con vos"; si acepta, entrás a su grupo solo.
- **Sin servidor.** El primero que abre el juego sostiene la Plaza; si se va, otro la toma solo en unos segundos y todos se vuelven a anotar. Si se corta la Plaza, el grupo sigue igual.
- **No aparecer.** Abajo de la lista, para que nadie te vea ni te invite (se vuelve con "Aparecer en el mundo").
- Los grupos siguen siendo de hasta 4.
- Código: `js/net/plaza.js` (A.Plaza), `js/views/plaza.js` (lista, carteles, numerito) y `css/plaza.css`. En el panel de grupo, el botón "Mundo" muestra la lista estando en grupo.

## Versión 3.96.0: la crónica nueva y el cinturón de objetos y hechizos

Anibal pidió que la crónica muestre el daño de las pasivas y que se entienda el orden de ataque, y que las ventanas de pelea no scrolleen. Eligió el boceto D para la crónica y el C para las ventanas.

- **Crónica por ronda.** Cada ronda es una tarjeta: arriba, cómo quedó cada uno (barra de vida con lo que perdió rayado) y de dónde vino cada daño ("Lobo A 15", "Sangrado 3"). Las pasivas van en violeta: **Apoyo orbital** ahora dice cuánto le hizo la nave a cada uno (antes ese daño no aparecía). Los que no cambiaron van chiquitos en "Sin cambios".
- **El orden de los turnos, numerado:** 1, 2, 3… en una línea por turno, con quién, qué hizo (el nombre de la habilidad o el hechizo), a quién y cuánto.
- **"Ver lo que pasó contado"** abre las frases de siempre de esa ronda; con "Ver tiradas" muestran los dados. Igual en "Ver entera".
- **Usar objeto y Lanzar hechizo como cinturón:** una barra baja arriba de los botones, con los objetos (o hechizos) por tipo (Curar, Maná, Mejoras, Comida, Pergaminos / Daño, Contra ellos, Protegerte, Curar) y teclas 1-9. Arriba, la ficha del elegido con lo que hace en números (+12–40 de vida, 2d8 de daño), cuántos usos sin gastar el turno te quedan o tu maná, y a quién: tocá a vos, a tu mascota, a un compañero o al enemigo. Tocar el mismo casillero otra vez o Enter lo usa; Esc cierra. La pelea se sigue viendo.
- **Arreglo:** en la pantalla de Victoria, "Leer la crónica completa" se desplegaba abajo y quedaba cortada (la pantalla no tiene scroll). Ahora abre la crónica en grande.
- Código: crónica en `chronicleHtml`/`roundHtml` de `js/views/combat.js` (la de frases quedó como `storyHtml`) y `css/cronica.css`; cinturón en `js/views/cinturon.js` (registra los modales `combat-item` y `combat-spell`) y `css/cinturon.css`.
## Versión 3.95.1: el grupo ya no redibuja todo con cada cosa

- Pedido de Anibal: en grupo, cada vez que alguno hacía algo (aunque fuera abrir el menú o guardar) a los demás se les volvía a dibujar la ficha del costado (dos veces), la barra de crónicas, el botón del grupo, la pantalla del viaje y la de la pelea, aunque nada hubiera cambiado.
- Ahora cada foto que manda el anfitrión se compara con lo que ya hay y **solo se redibuja lo que cambió de verdad** (tu héroe, los compañeros, el lugar, la hora, el viaje, la pelea).
- El anfitrión **no manda una foto si es igual a la última** que le llegó a ese compañero.
- La ficha, las crónicas y el botón del grupo no se tocan si quedaron iguales. El mapa solo se rehace si alguien del grupo cambió de lugar, y la ficha del lugar ya no vuelve arriba sola.
- Medido con 2 jugadores de prueba: 20 guardadas del anfitrión antes redibujaban unos 260 pedazos de pantalla del compañero en el pueblo y 350 en la pelea; ahora 0 en el pueblo, y en la pelea solo lo que pasa de verdad (los turnos de cada uno).
- Revisión general: crear personaje, ventanas, mapa, NPC y varias peleas seguidas sin errores en la consola; el chequeo de datos da 0 avisos; no quedan oyentes colgados al entrar y salir de pantallas. Grupo probado con 2 y 3 jugadores (pelea juntos, viaje votado, separarse y juntarse).
- No cambian los mensajes del grupo (sigue la versión 72), pero conviene que actualicen todos.

## Versión 3.95.0: los objetos también tienen su propio dibujo

- Pedido de Anibal ("faltan los objetos"): después de las armas y armaduras (3.90.0), quedaban 348 objetos que eran el mismo dibujo con otro color (todas las escamas iguales, todas las plumas, los colmillos, los ojos, las gemas, los cuernos, los corazones, las alas, las pieles, los frascos, las coronas, las monedas…).
- Ahora cada familia tiene formas de verdad distintas: una gema puede ser corazón, gota, esmeralda, ovalada, estrella o un grupo de cristales; un cuerno puede ser en espiral, de carnero, astas de ciervo, de caza; los ojos tienen pupila de gato, varias pupilas, ojo compuesto, con tentáculos; las alas son de murciélago, de plumas, de insecto, de polilla, de piedra, de hada…
- Las formas siguen al nombre cuando se puede (astas para el ciervo, pinza para el cangrejo, tintero para la tinta, ámbar con su mosquito, chip y circuito para los del futuro, la tortuga isla con pasto encima).
- Encima va un detalle propio (grietas, brillos, un cordón para colgar, manchas, una gota de sangre, una esquina rota, una etiqueta…), así no hay dos iguales.
- Los grupos chicos que se parecían (llaves, hongos, telas, colas, cráneos, cuerdas…) mantienen su dibujo con un detalle distinto cada uno.
- Resultado: los 520 objetos tienen forma distinta entre sí. Nada cambia de cómo funcionan: solo el dibujo. Código nuevo en `js/core/item-materiales.js`.
## Versión 3.94.0: cada raza con su propia panza

- Pedido de Anibal: la comida máxima se quedaba en 20 para todas las razas y no crecía nunca.
- Ahora **cada raza aguanta distinto** en nivel 1: hada 16, gnomo 18, elfo/ángel/elfo oscuro/dríade 20, humano/alienígena 22, vampiro 24, infernal 26, dracónido/enano/orco 28, mediano/licántropo 30, goliat/minotauro 32, robot 34 (tanque de aceite).
- **Crece con el nivel**: +1 cada 2 niveles (en nivel 25, +12). Al subir de nivel lo dice ("+1 comida máxima") y te llena ese punto.
- Lo que come cada raza no cambia (ya era distinto desde v3.1). La creación de personaje y la barra de comida dicen cuánto aguanta.
- Las partidas guardadas se acomodan solas al cargar. Grupo: versión 72 (actualicen los dos).

## Versión 3.93.0: cada lugar con su propio dibujo

- Pedido de Anibal: que los dibujos de las zonas y los pueblos sean todos distintos y vayan con su nombre. Antes los 103 lugares compartían el dibujo de su tipo (todas las aldeas iguales, todas las cuevas iguales, todos los mares iguales…).
- Ahora cada lugar tiene **su ícono** (el redondo del mapa, de la cabecera del lugar, del viaje y del diario) y **su silueta** al fondo de la cabecera:
  - Pueblo Inicial con techos de paja y el pozo; Piedrahonda con la fragua y el pico; Aldea de los Faroles con guirnaldas de faroles azules; Bastión del Alba con la muralla blanca y los estandartes dorados.
  - Minas Olvidadas con vigas, rieles y la vagoneta; Cuevas Ancestrales con la boca tallada y dibujos antiguos; Lago Espejo con la montaña y la luna reflejadas; Puerto con muelle, grúa y barcos.
  - Las guaridas muestran lo suyo: la telaraña de la Reina Araña, el trono de chatarra del Rey Goblin, el remolino del Kraken, las tres cabezas de la Hidra, el círculo con velas negras, el ojo rojo del Núcleo Omega…
- Nada cambia de cómo se juega: solo los dibujos. Si se agrega un lugar nuevo sin dibujo propio, usa el de su tipo como antes.
- Código: íconos en `js/core/zona-disenos.js` ('zone-<id>'), siluetas en `js/views/escenas-lugares.js` (A.Scenes.addById).
## Versión 3.92.0: la carta de la taberna y la ficha nueva

- Pedido de Anibal: eligió el boceto D. **La ventana de cualquier habitante es un libro abierto**, en todas sus pestañas (Hablar, Comprar, Vender, Forjar, Encantar, Alquimia, Posada, Escuela, Aprender, Mejorar, Lucirse).
- **Comprar y Vender** son una carta: cada cosa en un renglón con puntitos hasta el precio, por secciones. Un puntito de color en el dibujo avisa si es mejor o peor que lo tuyo, si lo tenés puesto, si te encanta o rinde poco, o si lo pide una misión (la explicación va abajo). A la derecha, la ficha del objeto con el precio colgando como etiqueta y el botón siempre a la vista.
- **Talleres** igual: las recetas en renglones con "Listo" o "Faltan N", y la ficha a la derecha.
- La frase del habitante pasó a la cabecera. **Nunca scroll**: si algo no entra, se pasa de hoja con las flechitas ("Hoja 1 de 4"); la hoja se acuerda y salta a lo que elegiste. Si la ficha del objeto es larga, la letra se achica un poco.
- **Ficha del costado**: arriba tu personaje grande con el equipo alrededor (arma y accesorio a la izquierda, armadura y mochila a la derecha) y el nivel debajo; después tu nombre, tus habilidades y las barras; los números en una tira; la mochila con una barrita de lugares y el dinero abajo (ya no se pisa con el título).
- Código: `css/carta.css`, `css/ficha.css`; `menuRow`/`menuBook`/`setupPages` en `js/views/npc.js`; `renderSidebar` y `equipTile` en `js/views/shell.js`.

## Versión 3.91.0: el mapa marca dónde tenés misiones

- Pedido de Anibal: que el mapa muestre en qué ciudades tenés misiones pendientes.
- Cada lugar del mapa que ya conocés lleva un globito arriba a la izquierda cuando alguien de ahí tiene algo para vos:
  - **?** dorado: una misión lista para entregar, o alguien con quien tenés que hablar.
  - **!** oscuro: una misión nueva para tomar.
- Si hay de las dos, gana el **?** (lo de entregar va primero). Al pasar el mouse dice cuántas hay de cada una.
- Son las mismas marcas que ya tenían los retratos de los habitantes en la ficha del lugar.

## Versión 3.90.1: la tarjeta del Kraken bajo el agua

- Bug que mandó Anibal: en la tarjeta del Kraken, las etiquetas JEFE y BAJO EL AGUA se salían de la tarjeta y tapaban el nombre. Ahora BAJO EL AGUA va colgada del borde de arriba de la tarjeta y el nombre entra entero.

## Versión 3.90.0: cada objeto con su propio dibujo

- Pedido de Anibal: que cada arma, armadura, comida y objeto tenga un dibujo distinto. Antes 257 objetos compartían dibujo con otro (todas las espadas, hachas, martillos, bastones, lanzas y arcos eran el mismo dibujo con otro color, igual que muchas armaduras y pergaminos).
- **Armas** armadas por partes: la espada tiene hoja (recta, de hoja, ondulada, dentada, curva, de cristal, ancha, partida…), guarda, pomo y empuñadura; el hacha tiene filo, espalda, punta y mango; el bastón tiene cabeza (luna, estrella, sol, ojo, calavera, rama, jaula, colmena…) y vara; igual martillos, mazas, lanzas, arcos, varitas y cetros.
- **Armaduras** con hombreras, cuello, cinto, emblema, ruedo y dibujo de la tela (escamas, bandas, circuitos, panal, plumas, telaraña…).
- Los **juegos de equipo** tienen su color y su adorno: oricalco (olas turquesa), astral (estrellas), alba (sol), crepúsculo (luna), eterna (brillo), estelar, plasma (circuitos), infernal (llamas), hueso de dino y kaiju, araña, colmena…
- **Pergaminos** con el dibujo del hechizo en el centro y la tinta de su elemento (llama, copo, rayo, cruz, escudo, calavera, reloj de arena…).
- **Comidas y materiales** que se repetían tienen un detalle propio (el tomate con sus hojitas, la cebolla con raíces, el filete con marcas de parrilla, la miel con su cucharón, el diente de tiburón triangular, el ídolo de R'lyeh con tentáculos…).
- Nada cambia de cómo funcionan los objetos: solo el dibujo. Las mochilas siguen teniendo un dibujo cada una (la del inventario y la equipada son la misma).
- El código nuevo está en `js/core/item-disenos.js`. Si se agrega un objeto nuevo, toma solo una combinación que no use otro de su familia.

## Versión 3.89.0: la armadura de las criaturas cuenta en todos tus ataques

- Pedido de Anibal: los ataques de los jugadores no contemplaban la armadura del enemigo. Los golpes y los hechizos ya la restaban entera (desde 3.77.0, el caso del Ettin con "16 − 1 arm."), pero quedaban tres ataques que la ignoraban:
  - las **técnicas que pegan a todos** (la descarga de área),
  - el **rayo que salta** de un arma a otra criatura,
  - el **Apoyo orbital** de la nave nodriza.
- Ahora los tres restan la armadura real de cada criatura (con corrosión, caparazón y demás), y como la magia hacen al menos 1. La crónica muestra "daño − armadura", igual que en los golpes.
- Lo que sigue sin mirar la armadura, a propósito: las quemaduras, venenos y sangrados por turno, y el daño que devuelven las espinas o los campos al que te pega.
- Si juegan en grupo, actualicen todos (Ctrl+F5).

## Versión 3.88.3: la comida de mascota se apila según qué comida es

- Pedido de Anibal: en la v3.82.1 toda la comida de mascota pasó a apilarse hasta 99, y era una exageración. Ahora depende de la comida: lo chico apila más, lo grande menos.
  - **50:** semillas, bayas.
  - **40:** carne seca, carne de insecto.
  - **30:** carne cruda, de bestia, de ave, de reptil, de pez, pescado fresco, carne salada, pan, queso, manzana, zanahoria.
  - **20:** cactus carnoso.
  - **15:** carne de gigante, carne de dragón, pan élfico.
- Si juegan en grupo, actualicen todos (Ctrl+F5).

## Versión 3.88.2: la hidra ya no trae su charco a todos lados

- Pedido de Anibal: la Hidra primordial salía con un pedazo de agua debajo aunque peleara en el pasto o en el pueblo, y no pegaba con el lugar.
- **Ahora las dos hidras están paradas en el piso**, con cuatro patas cortas con garras y la cola enroscada atrás. Así encajan en cualquier fondo.
- En el Lago de la Hidra se sigue viendo metida en el agua, porque el agua la pone el lago y no el dibujo.

## Versión 3.88.1: la Mochila arcana ya no se regala

- Pedido de Anibal (captura en el Bastión del Alba): Seren la sabia vendía la **Mochila arcana** (32 espacios, la mejor del juego) a 90 de plata, menos que un bastón de nivel 12. Con lo que tenés al llegar al Bastión te la llevabas enseguida.
- **Ahora cuesta 5 de oro** (50.000 de cobre), entre el Bastón astral y el Bastón estelar que vende ella misma. Venderla te sigue dando lo mismo que antes (10 de plata), así no se puede comprar y vender para ganar.
- Las otras mochilas quedan igual (reforzada 4 de plata, grande 11, avanzada 31).
- Se revisó que los cambios subidos hoy (v3.80.1 a v3.88.0) no hayan pisado nada anterior: no se perdió ningún cambio.

## Versión 3.88.0: la ficha de zona del mapa, ordenada por criatura

- Pedido de Anibal: la ficha de cada lugar en el mapa estaba desordenada, había que bajar para verla entera y las gemas que casi nunca caen quedaban arriba de todo.
- Eligió el boceto B. **Ahora cada criatura tiene su fila con lo que suelta al lado**, así ves de una a quién cazar para conseguir algo. Lo que cae poco se ve apagado; lo que pide una misión tiene borde dorado. Pasá el mouse por un objeto para ver su nombre y qué tan seguido cae.
- Una fila más con lo que se encuentra **en el camino y explorando**, y otra con lo **muy raro** (gemas de las brillantes y Gema de temple).
- La descripción va en dos líneas, los habitantes en dos columnas y el botón de viajar es más finito. **Todas las zonas entran sin bajar** en la pantalla de Anibal; si alguna no entra, la ficha se achica sola.

## Versión 3.87.0: el panel del grupo como un campamento

- Pedido de Anibal: acomodar el panel **Jugar en grupo**. Eligió el boceto D entre 4.
- **Ahora:** cada lugar es una escenita con los personajes parados y su mascota al lado. Los que van juntos comparten escena ("Juntos en Puerto Calavera"); el que anda por su cuenta tiene la suya con el nombre del lugar, y si está de viaje dice a dónde va. El fondo cambia según el lugar (mar, bosque, volcán, noche...).
- Cada uno muestra la vida y el maná con números, su raza y nivel, y el botón **Intercambiar** (antes se caía debajo del retrato).
- Si hay lugar, aparece un lugar libre con el código para pasarle a un amigo.
- Abajo, siempre a mano: el código (con botón de copiar), **Duelo** (abre los equipos en el mismo panel, con "Volver al grupo"), Juntarme / Separarme y Salir.
- Todo entra sin scroll.

## Versión 3.86.1: en la guarida de un jefe ya no se cortan las Misiones

- Arreglo pedido por Anibal (captura en la Cripta del Lich): con la ficha del jefe y su altar, el panel de abajo (Misiones) quedaba cortado y no se veían las misiones.
- Ahora la ficha del jefe es más compacta (lo que pide el altar va en una sola línea) y, si igual no entra, se achica ella y deja lugar al panel de abajo.

## Versión 3.86.0: entrar al grupo aunque tu compañero esté peleando

- Pedido de Anibal: si el que guía el grupo estaba peleando o viajando, el que quería entrar se quedaba esperando con la ruedita hasta que terminara.
- El motivo: lo que comparten (peleas, viajes, escenas) corre en la compu del que guía, y no se puede sumar a alguien en medio de una pelea que ya empezó.
- **Ahora:** entrás al grupo al instante, pero afuera (por tu cuenta). En tu barra dice "Peleando, ya viene" y, apenas termina la pelea o el viaje, **se juntan solos** si siguen en el mismo lugar.
- Lo mismo si ya estabas en el grupo por tu cuenta y tocás "Juntarme" mientras el otro pelea: queda anotado ("Esperando…") y se juntan solos al terminar.

## Versión 3.85.0: los kaijus de verdad, y Tsunagor vive en el mar

- **Tsunagor, el Rey del Abismo**, tiene dibujo propio: un lagarto gigante parado en dos patas, patas como columnas, cola enorme, la boca rugiendo y dos filas de placas dentadas en el lomo con una luz azul adentro. Sus crías (Cría del abismo) son igual pero chicas y cabezonas.
- **Tsunagor ya no vive en la Isla Calavera: vive en el mar.** La Bahía del Abismo ahora está mar adentro y se llega desde el Mar de la Niebla (ya no desde la Costa de los Titanes). La misión "La luz azul de la bahía" lo dice. La pelea es desde la cubierta de un barco, de noche, con la luz azul subiendo del fondo.
- **Todas las criaturas de la isla son kaijus**, cada una con su dibujo: Gorrak y los simios (jorobados, brazos largos con los nudillos en el piso), Varano de hueso (cabeza de calavera, se arrastra con dos brazos), Cocodrilo titán (lomo de cuernos de roca), Araña colosal (patas como torres), Ciempiés titán (se levanta como una torre de placas), Murciélago colosal (cara de calavera, garras en las alas), Pteranodonte de fuego (piedra con grietas de lava), Polilla del Sol (alas como velas con ojos), Larva luminosa, Cangrejo titán (pinza gigante), Tortuga isla (con palmeras en el caparazón), Calamar y Serpiente de la niebla (salen del agua).
- Los nombres no cambiaron.

## Versión 3.84.1: el Elixir de vida más caro y cada poción con su frasco

- Pedido de Anibal: el **Elixir de vida** estaba muy barato al lado de las otras pociones de curación. Te cura **toda** la vida (a nivel 17-20 son unos 150 a 240 puntos), y la Poción de curación divina cura unos 74 y valía 2800. Ahora el elixir vale **6000** (antes 567): en tienda sale como 10 veces más que antes. El Elixir eterno sigue siendo el más caro.
- Pedido de Anibal: **cada poción tiene su propio dibujo**. Antes eran casi todas el mismo frasco redondo con otro color. Ahora:
  - Curación: menor en tubo de ensayo, normal con un hilo atado, mayor con sello de lacre y cruz, suprema tallada como diamante, divina con alitas y aureola.
  - Maná: menor en frasquito cónico, normal en botella alta con estrella, mayor en matraz con luna, suprema en bola de cristal sobre un pie dorado, divina en frasco de plata con una gema y estrellas adentro.
  - Antídoto con hoja, purificadora en forma de gota con un sol, fuerza en botellón con aros de hierro, lodo en vasija de barro, piel de piedra en frasco de piedra, velocidad con un ala, regeneración con un brote, invisibilidad casi transparente, contra el fuego con escudo y llama, contra el frío con bufanda, vial de sangre con tapón negro, elixir de vida en forma de corazón con corona y elixir eterno en tres capas (luz, fuego y estrellas).
- Los dibujos van por el id de cada poción, así que si le cambiás el nombre no se pierden.

## Versión 3.84.0: los duelos ya no te devuelven la vida y el maná

- Al terminar un duelo, la vida y el maná de cada jugador quedan como terminó la pelea (antes volvían a como estaban antes de empezar).
- Sigue siendo amistoso: nadie muere, el que cae queda con 1 de vida.
- Los efectos del duelo se borran y vuelve lo malo que traías de antes (como hasta ahora).
- Cambian las reglas del grupo: actualicen los dos (Ctrl+F5).

## Versión 3.83.0: cada dado que salió, a la vista

- Pedido de Anibal: cuando un golpe tira varios dados (por ejemplo **4d6+5**) o una poción cura con dados (**4d8+8**), ahora el registro te muestra **cuánto salió en cada dado**, en cuadraditos al lado de la fórmula: `4d6+5 [3] [5] [1] [6] +5 → 20 de daño`.
- Vale para los golpes de las criaturas, tus ataques, los hechizos, las pociones y los hechizos de curación.
- El dado que salió **al máximo** se ve dorado; el que salió **1**, rojizo.
- En un **crítico** aparece **×2** (o lo que multiplique) después de los dados, así se entiende de dónde sale el número.
- Se ve con la tilde **Ver tiradas** de la crónica, como el resto de las tiradas.

## Versión 3.82.2: peleas con muchos enemigos más claras

- Pedido de Anibal: con muchos enemigos no se veía el nivel (la etiqueta **FUERTE** lo tapaba). Ahora el nivel se ve siempre: en las tarjetas angostas FUERTE/JEFE sube al borde de arriba de la tarjeta y el nombre se corta antes que el nivel.
- Pedido de Anibal: en la fila de turnos ya no aparecen los que murieron.

## Versión 3.82.1: la comida de mascota se apila mucho más

- Pedido de Anibal: la comida de las mascotas se apilaba muy poco (10 a 20 por casilla).
- **Ahora toda la comida que comen las mascotas se apila hasta 99 por casilla**: carnes (cruda, de bestia, de ave, de reptil, de insecto, de gigante, de dragón, seca), pescado fresco, carne de pez, carne salada, semillas, bayas, pan, queso, cactus, manzana, zanahoria y pan élfico.
- Si juegan en grupo, actualicen todos (Ctrl+F5).

## Versión 3.82.0: juntarse con cualquier compañero que esté en tu mismo lugar

- Pedido de Anibal: en el Pueblo Inicial no podía juntarse con La Joya, aunque estaban los dos ahí. El problema: solo podías juntarte con el que creó el grupo (Aragok, que estaba en Velmora). Lo que comparten (peleas, viajes, escenas) corre en la compu del que guía el grupo, así que dos compañeros lejos de él no tenían cómo juntarse.
- **Ahora:** si un compañero está en tu mismo lugar, por su cuenta, aparece el botón **Juntarme con…** (en la barra del grupo y en el panel). Al tocarlo, **vos pasás a guiar el grupo**: el grupo se abre de nuevo desde tu compu y todos se pasan solos en unos segundos. Los que están en tu lugar quedan juntos con vos; los demás (también el que guiaba antes) siguen en el grupo, por su cuenta donde estaban, y pueden juntarse cuando lleguen.
- Si el que guía ya anda con alguien, no se puede: hay que viajar hasta donde están ellos (así no se corta lo que estaban haciendo).
- Si alguno está peleando o de viaje por su cuenta, se pasa al grupo nuevo apenas termine. Si no puede entrar, le avisa el código nuevo para entrar a mano.
- Arreglado de paso: al crear un grupo (o entrar a otro) estando ya en uno, la conexión nueva se podía cortar sola al instante.
- Si juegan en grupo, actualicen todos (Ctrl+F5).

## Versión 3.81.0: la Isla Calavera y sus kaijus

- Pedido de Anibal: una isla nueva con criaturas gigantes al estilo de los kaijus. Son todas propias del juego (nombres y dibujos nuevos), inspiradas en el simio gigante, el lagarto que escupe luz, la polilla gigante y compañía.
- **Cómo se llega:** desde el **Mar de las Calaveras** sale un camino nuevo al **Mar de la Niebla** (nivel 20), y de ahí a la isla. En el mapa aparece abajo a la izquierda, como una tierra propia: **Isla Calavera**.
- **Los lugares (nivel 20 a 24):**
  - **Aldea de la Muralla** (zona segura): pescadores que viven al lado de una muralla gigante. Hay una guardiana con pociones y misiones, una herrera que trabaja con huesos de kaiju y un pescador con posada.
  - **Selva Colosal** (20-21), **Ciénaga de los Huesos** (21-22), **Cráter Luminoso** (22-23) y **Costa de los Titanes** (23-24).
  - Dos guaridas: **Cumbre del Simio** (nivel 22) y **Bahía del Abismo** (nivel 24).
- **Los jefes:**
  - **Gorrak, el Simio Colosal** (nivel 22): ruge, te agarra, pisa fuerte y llama a sus simios. Suelta el **Puño de Gorrak** (pega más fuerte contra los gigantes) y la **Piel de Gorrak**.
  - **Tsunagor, el Rey del Abismo** (nivel 24): un lagarto del tamaño de una montaña con las espinas del lomo azules. Tiene una habilidad nueva, **Aliento atómico** (un rayo a todos que electriza), levanta olas y llama a sus crías. Suelta el **Colmillo del Abismo** y las **Escamas de Tsunagor**.
  - Los dos tienen su pelea propia: fondo, presentación y cosas que se mueven. Con sus trofeos, el herrero forja su equipo, como con los demás jefes.
- **14 criaturas nuevas:** calamar y serpiente de la niebla, araña colosal, ciempiés titán, simio de cresta plateada, varano de hueso, cocodrilo titán, murciélago colosal, larva luminosa, pteranodonte de fuego, **Polilla del Sol**, cangrejo titán, **tortuga isla** y cría del abismo.
- **Botín nuevo:** hueso de kaiju, **cristal atómico** (lo que hace crecer a los gigantes), seda colosal, escamas de la polilla y más. En la herrera, armas y armaduras de nivel 22 hechas con partes de kaiju. Comida nueva: **fruta colosal**.
- **5 misiones** en cadena: empiezan con Tuerto Salvo, el tabernero de Puerto Calavera (desde el nivel 20), y terminan con Tsunagor.
- En el camino por la isla se encuentran cosas propias (no las del Pasado): los lugares pueden tener un paisaje propio (`paisaje` en el lugar) sin cambiar el dibujo.
- Medido con `tools/jefes.js` (60 peleas, guerrero / híbrido / mago). Gorrak: 73 / 0 / 25 a su nivel y 93 / 5 / 65 con dos niveles más (parecido al Titán y al Devorador). Tsunagor: 78 / 0 / 15 y 100 / 0 / 27 (más fácil que los jefes del nivel 25).
- Si juegan en grupo, actualicen los dos (Ctrl+F5).

## Versión 3.80.3: una sola Cuerda

- Pedido de Anibal: había dos objetos distintos que se llamaban "Cuerda" (uno lo soltaban los bandidos y los piratas, el otro lo vendían los mercaderes y salía explorando), y en el mapa aparecía dos veces. Ahora hay **una sola Cuerda**, que sirve para todo: las recetas (arco corto, armadura de huesos), las escenas que piden una soga y las tiendas.
- Ahora se apila (hasta 40) y no pesa, como los demás materiales.
- Partidas guardadas: las cuerdas que tenías en la mochila, de las dos clases, se juntan en una sola pila.
- Si juegan en grupo, actualicen los dos (Ctrl+F5).

## Versión 3.80.2: el mapa muestra todo lo que se consigue en cada lugar

- Pedido de Anibal: en el mapa, "Se consigue" estaba desactualizado y le faltaban cosas que sí se consiguen. Antes solo mostraba lo que sueltan las criaturas y los hallazgos fijos del lugar. Ahora también muestra:
  - **lo que se encuentra en el camino** según el paisaje (hierbas, minerales, conchas...),
  - **lo que dan las escenas al explorar** (cofres, viajeros, nidos...),
  - **lo que pide una misión en curso** y suelta una criatura de ahí,
  - la **Gema de temple** de las élite y los jefes,
  - las **gemas de las criaturas brillantes**.
- Pasando el mouse por cada cosa dice de dónde sale (una criatura, "en el camino", "explorando", "las élite"...) y qué tan seguido.
- Lo que no entra en la primera tanda ya no queda escondido en "+N más": se abre con **Ver N más**.
- El mapa usa las mismas listas que la pelea, el viaje y las escenas, así no se vuelve a desactualizar cuando cambian.
- Arreglo: en el mar, las "escamas de pez" del camino apuntaban a un objeto que no existía y nunca salían. Ahora dan **Escama**.

## Versión 3.80.1: la calavera pirata sirve en el altar del Lich

- Pedido de Anibal: el Altar de hueso de la Cripta del Lich pedía 3 cráneos y no aceptaba la calavera pirata. Ahora **cada calavera pirata cuenta como un cráneo** y se pueden mezclar (por ejemplo, 1 cráneo y 2 calaveras).
- Al invocarlo se gastan primero los cráneos y se completa con calaveras piratas.
- En la guarida se lee "3 × Cráneo o Calavera pirata".
- Los altares ahora aceptan objetos que valen igual (`alts` en el altar de la región).

## Versión 3.80.0: las mascotas aprenden habilidades nuevas

- Pedido de Anibal: en vez de bajar a la kitsune y al unicornio, subir a las demás. Ahora casi todas las mascotas **suman habilidades que solo usan con vos** (como criaturas salvajes siguen igual). Se ven en el bestiario, en "De mascota además aprende".
- Algunas: el lobo suma Furia, Escurridizo y Regeneración; el oso Piel gruesa, Rugido y Regeneración; el grifo Picada, Furia y Escurridizo; el fénix Regeneración; los dinos del Pasado Furia, Regeneración y algo propio (el pterodáctilo Ráfaga, el triceratops Caparazón y Pisotón...).
- Las más raras suman más: así cada rareza sigue arriba de la anterior.
- Medido con `tools/mascotas.js` (niveles 6, 12 y 20). Puntos que suma la mascota a las rachas ganadas, en promedio: común 31 (antes 28) · poco común 40 (antes 32) · rara 48 (antes 39) · épica 56 (antes 49) · legendaria 66 (antes 54). La kitsune (65) y el unicornio (56) ya no se despegan.
- Los números (vida, daño, armadura, precisión) quedan como en 3.79.0.
- En el editor: "Habilidades que suma de mascota".
- Si juegan en grupo, actualicen los dos (Ctrl+F5).

## Versión 3.79.0: una mascota más rara nunca tiene peores números

- Pedido de Anibal: un león (rara) tenía más vida que un grifo (épica). Pasaba porque cada especie movía sus números. Ahora, **a igual nivel, todas las mascotas de una rareza tienen la misma vida, daño, armadura y precisión**, y cada rareza está arriba de la anterior. Por ejemplo, al nivel 12:
  - Rata (común): 90 de vida, 2d6+1 · Lobo (poco común): 98, 2d8 · León (rara): 107, 2d8+1 · Grifo (épica): 115, 3d6, +1 armadura · Fénix (legendaria): 123, 3d6+1, +2 armadura.
- Rareza → vida / daño: común +10% / −10% · poco común +20% / igual · rara +30% / +10% · épica +40% / +20% · legendaria +50% / +30% (más armadura y precisión las más raras).
- Lo que diferencia a dos mascotas de la misma rareza ahora son sus habilidades y su velocidad.
- Con el ok de Anibal, araña, perro salvaje, slime y tortuga bajan un poco de vida, y búho y zorro un 3%, para quedar parejas con las de su rareza. Las demás suben.
- Se saca el ajuste por especie de 3.78.0 y 3.78.1.
- Medido con `tools/mascotas.js` (niveles 6, 12 y 20). Puntos que suma la mascota a las rachas ganadas, en promedio: común 28 · poco común 32 · rara 39 · épica 49 · legendaria 54. La kitsune (65) y el unicornio (55) siguen arriba por sus habilidades.
- Si juegan en grupo, actualicen los dos (Ctrl+F5).

## Versión 3.78.1: la kitsune, un poco más baja

- Pedido de Anibal: la kitsune como mascota era la más fuerte de todas (sumaba 55 puntos a las rachas ganadas, el resto de las legendarias 48 a 51). Ahora pega menos (daño ×0,72 en vez de ×0,85) y suma 51, igual que las otras legendarias. La vida no cambia.
- `tools/mascotas.js --mascotas=kitsune` mide solo las que pidas.
- Si juegan en grupo, actualicen los dos (Ctrl+F5).

## Versión 3.78.0: las mascotas tienen rareza

- Pedido de Anibal: antes una rata de nivel 20 era igual de fuerte que un fénix de nivel 20 (solo cambiaban las habilidades). Ahora cada mascota tiene **rareza**, y cuanto más rara, mejor:
  - **Común** (cuervo, rata, búho, zorro, halcón...): como antes.
  - **Poco común** (lobo, jabalí, slime, tortuga, águila...): +7% vida y daño.
  - **Rara** (oso, león, salamandra, ciervo astral, huargo...): +14% vida y daño, +1 precisión.
  - **Épica** (tiburón, unicornio, mantícora, grifo): +22% vida y daño, +1 armadura, +1 precisión.
  - **Legendaria** (fénix, quimera, kitsune y los dinosaurios del Pasado): +30% vida y daño, +2 armadura, +2 precisión.
- La rareza se ve en la ficha de tu mascota (al lado del nombre) y en el bestiario de las criaturas que se pueden domar. En el editor se puede cambiar ("Rareza como mascota").
- También igualé a las mascotas de una misma rareza: las que quedaban flojas (oso, salamandra, lobo, loro, cangrejo, quimera, pterodáctilo, triceratops...) suben vida y daño; las que se pasaban (kitsune, polilla, compsognato, águila, slime, ciervo) pegan un poco menos. A ninguna se le bajó la vida.
- Medido con la prueba nueva `tools/mascotas.js` (humano con la mascota de su nivel, rachas de 3 peleas contra parejas, niveles 6, 12 y 20). Cuántos puntos suma cada mascota a las rachas ganadas, en promedio:
  - Común 26 (antes 26) · Poco común 31 (antes 27) · Rara 36 (antes 26) · Épica 41 (antes 28) · Legendaria 50 (antes 27).
  - Dentro de cada rareza ahora están cerca (antes el oso sumaba 21 y la polilla 32, las dos del mismo nivel).
- Tu mascota de antes recibe su rareza sola al cargar la partida.
- Si juegan en grupo, actualicen los dos (Ctrl+F5).

## Versión 3.77.0: los hechizos restan la armadura entera

- Pedido de Anibal: antes los hechizos restaban **la mitad** de la armadura (por eso un Ettin con armadura 2 recibía Ascua infernal con "16 − 1 arm."). Ahora restan **toda** la armadura, igual que los golpes y las técnicas. La magia sigue haciendo al menos 1.
- Vale para todos: tus hechizos y pergaminos, el Eco arcano, los rayos de las mascotas y los hechizos que te tiran las criaturas.
- Ahora también cuentan las subas y bajas de armadura del blanco (corrosión, caparazón...), que antes los hechizos no miraban.
- Si juegan en grupo, actualicen los dos (Ctrl+F5).

## Versión 3.76.1: los jefes vuelven a tener su vida

- Pedido de Anibal: no bajarles la vida. La Reina Araña vuelve a **85**, el Archimago a **80**, el Lich a **125**, Cthulhu a **140**, Dios a **222** y Satanás a **296**.
- Lo que invocan sigue llegando fuerte (como en 3.75.0 y 3.76.0), así que estas peleas ahora son más difíciles.

## Versión 3.76.0: los que invocan los jefes ya no son de relleno

Como con la Reina Araña, lo que llaman estos jefes y criaturas ahora llega a **dos niveles menos** que quien lo llama (antes venían mucho más flojos):

- **Nigromante** (nv 6): esqueleto de nv 2 → nv 4.
- **Capitán pirata** (nv 6): grumetes de nv 3 → nv 4.
- **Momia real** (nv 8): momia de nv 5 → nv 6.
- **Archimago** (nv 9): aprendices de nv 3 → nv 6 (tres menos, porque son dos). El Archimago tiene **55 de vida** (antes 80).
- **Lich** (nv 9): momias de nv 5 → nv 7. El Lich tiene **80 de vida** (antes 125).
- **Kraken** (nv 10): tentáculo de nv 7 → nv 8.
- **Cthulhu** (nv 10): profundo de nv 6 → nv 8. Cthulhu tiene **125 de vida** (antes 140).
- **Dominación** y **Comandante gris** (nv 24): ángel y gris de nv 21 → nv 22.
- **Dios** (nv 25): ángel de nv 21 → nv 23; tiene **210 de vida** (antes 222). **Satanás** (nv 25): cancerbero de nv 21 → nv 23; tiene **275 de vida** (antes 296).
- A los jefes que se ponían mucho más difíciles les bajé la vida para que el peligro quede repartido entre ellos y lo que llaman. Medido con tools/jefes.js: en promedio quedan parecidos a antes (el gnomo sufre un poco más contra el Archimago).

## Versión 3.75.0: las crías de la Reina Araña ya no son de nivel 1

- La **Reina Araña** (nv 5) llamaba arañas comunes de nivel 1 (10 de vida, 1d4) que casi no hacían nada. Ahora sus crías llegan con **nivel 3**: 17 de vida, 1d6+1 de daño y mejor puntería, defensa y armadura. Las que llegan después siguen siendo jóvenes (menos vida), pero también de nivel 3.
- Para que la pelea no quede imposible, la Reina tiene **60 de vida** (antes 85): ahora el peligro está repartido entre ella y sus crías.
- Medido con tools/jefes.js (60 peleas, solo, dos niveles más que ella): orco 95% → 97%, humano 67% → 58%, gnomo 70% → 45%.
- Por dentro: los jefes pueden pedir que lo que invocan suba de nivel con `summons: { id, count, lift: N }` (llega N niveles debajo del jefe). Por ahora solo la Reina Araña lo usa.

## Versión 3.74.3: en el viaje ya no se corta nada

- Arreglado: con la columna del grupo a la izquierda, el escenario del viaje queda angosto y bajito, y algunos sucesos se cortaban abajo (por ejemplo **"Aparecieron 3 enemigos"**: no se veían Pelear / Evitar).
- Ahora el escenario mide lo que le queda de pantalla y lo que se achica es el **dibujo** (criaturas, bandidos, mercader, herido): los textos y los botones siempre entran.
- Con el escenario angosto: títulos un poco más chicos, las cosas del mercader una debajo de la otra, los botones en dos columnas y el cartel de cofres/tesoros más compacto.
- Los carteles de grupo son más cortos: "Voten entre todos: gana lo más votado y, si empatan, decide un dado." y "Cualquiera puede elegir. Si hay que pagar, lo pone el que toca."
- Probado con criatura sola, 2 y 3 criaturas, mercader, herido, 2 y 3 bandidos, tesoro, camino vacío y avance rápido, solo y en grupo, con y sin la columna del grupo, en 5 tamaños de pantalla: nada se corta y no hay scroll.

## Versión 3.74.2: los bandidos y su cartel, bien acomodados

- Arreglado: con **varios bandidos** el globo de lo que dicen quedaba en una columna finita (una palabra por renglón), se cortaba abajo y no se veían los botones de Pagar / Pelear / Escaparse.
- Ahora el grupo de personajes va más juntito a la izquierda y el globo tiene siempre su lugar a la derecha.
- Cuando viajan en grupo, el aviso "Cualquiera puede elegir…" va debajo del globo en vez de ocupar una fila entera, y los botones van en una sola fila.
- Las cosas del mercader son más compactas (precio y "Caro/Barato" en el mismo renglón).
- Probado con mercader, herido, 2 y 3 bandidos, solo y en grupo, a 1600×782 y 1366×680: todo entra sin scroll.

## Versión 3.74.1: la franja del viaje ya no se aplasta

- Arreglado: en el viaje, cuando aparecía alguien en el camino con mucho para mostrar (por ejemplo el **mercader con dos cosas**), la franja de arriba (Origen → Destino) se aplastaba y los dibujos de los lugares se veían cortados a la mitad. Ahora la franja mide siempre lo suyo.
- Para que todo entre sin scroll, la gente del camino se acomoda distinto: el que habla a la izquierda y lo que dice al lado, y lo que vende el mercader en dos columnas.
- En pantallas bajitas la franja se pone más finita (medallones más chicos) en vez de cortarse.

## Versión 3.74.0: el daño ya no sube con las rondas

- **Sacamos la Concentración y el Ritmo de combate** (de la v3.63.0). Antes, desde el nivel 5 y la ronda 4, las razas de estilo mago (hechizos) e híbrido (golpes y hechizos) pegaban +1 más por cada ronda (+2 desde el nivel 13, +3 desde el 21). Ahora se pega igual en la ronda 1 que en la 20.
- Se borró la mención en la ficha de cada estilo.
- Grupo: versión 57 (actualicen los dos).

## Versión 3.73.0: sin efectos dobles

- Algunas habilidades mostraban **dos efectos a la vez**: el suyo propio (de la 3.69.0) y el genérico de antes. Por ejemplo, el Rayo de plasma dibujaba su rayo verde y además le caía un rayo del cielo. Ahora se ve **solo el propio**.
- Arreglado en todos los casos:
  - Hechizos con dibujo propio (Rayo de plasma, Toque vampírico, Luz sagrada, Meteoro, Lanza de luz…): ya no viaja además la bola del elemento ni cae el efecto viejo encima.
  - La nave del Alienígena ya no repite el rayo del hechizo en cada disparo.
  - Técnicas de guerreros (Pulso de interferencia): sin los rayos del cielo de más.
  - Habilidades de criaturas y mascotas (alientos, Rompecielos, Juicio, Rayo desintegrador, Estallido…): ya no viaja además una bola por cada blanco.
  - Mordidas, zarpazos y venenos de criaturas: ya no se dibujan dos veces los colmillos o las garras.
  - Curas y mejoras con dibujo propio: sin la luz verde o el brillo genérico encima.
- Solo cambia lo que se ve.

## Versión 3.72.0: botones de la pelea en ranuras (boceto C)

- Los botones de abajo ahora son **ranuras cuadradas al centro**, con el ícono grande (como una barra de habilidades). El ataque es la ranura dorada.
- Cada ranura tiene su **número**: apretá **1, 2, 3...** en el teclado para usarla sin el mouse.
- La explicación del turno ("Para acertarle necesitás...") va **a la izquierda** de las ranuras, así la arena gana lugar.
- Arriba, "Combate / Ronda" y el **orden de turnos** van centrados; el orden muestra solo las caritas, con el nombre del que le toca.
- Los carteles de **Lanzar hechizo**, **Usar objeto** y **Técnicas** son oscuros con borde dorado, en **dos columnas**, y los datos (daño, acierto, maná...) van en chapitas.
- El dragoncito de las criaturas **alfa** (élite) ya no flota suelto: va **adentro de la chapita ALFA** de la tarjeta.

## Versión 3.71.2: el jefe como en el boceto, y Alafeliz sin "Mini jefe"

- La tarjeta del jefe tiene el **marco dorado que brilla** y la etiqueta **JEFE** dorada con letra blanca, como en el boceto D.
- **Alafeliz** ya no muestra el título de "Mini jefe" (ni en la pelea, ni en el mapa, ni en el bestiario). Ahora aparece como "Fuerte". Sus reglas siguen iguales.

## Versión 3.71.1: la tarjeta igual al boceto D

- Los cuatro números (precisión, daño, armadura, velocidad) van en **una sola línea** con íconos, como en el boceto.
- El nivel va como texto chico ("nv 7") al lado del nombre, y "JEFE" es una etiqueta al lado del nombre (antes era una cinta arriba de la tarjeta).
- Las tarjetas son un poco más anchas cuando hay lugar y quedan más bajas que antes.
- Si la tarjeta queda angosta (peleas muy llenas), los números pasan a dos líneas para que se lean.

## Versión 3.71.0: tarjeta de pelea nueva (compacta)

- Las tarjetas de la pelea son nuevas: **el dado de defensa va a la izquierda de cada tarjeta**, con su lugar propio y la palabra "Defensa". Ya no flota suelto arriba de las criaturas y se ve enseguida de quién es.
- A la derecha: nombre y nivel, la vida más gruesa con el número adentro (y la barrita de maná), y los números (precisión, daño, armadura, velocidad) con íconos.
- Son más bajas que antes, así queda más lugar para los dibujos.
- En peleas muy llenas el dado se achica y se esconde el nivel para que entre el nombre.
- El dado se sigue poniendo verde o rojo cuando un efecto le sube o le baja la defensa.

## Versión 3.70.0: la tarjeta del jefe debajo de él

- En las peleas de jefe con la arena llena (el jefe parado en el piso del fondo, como la Kitsune de nueve colas en el torii), **la tarjeta del jefe ahora va justo debajo de él**, no al final de la fila.
- Sus criaturas se reparten a los costados para que la tarjeta quede lo más al medio posible, y el jefe se para arriba de su tarjeta.

## Versión 3.69.0: cada habilidad con su efecto

- Las habilidades que solo mostraban su cartel y un brillo ahora tienen **dibujo propio** en la pelea:
  - **Técnicas de los guerreros** (de nacimiento y de maestro): Guardia de piedra levanta una cúpula de piedra, Rugido de guerra suelta ondas rojas y sacude la arena, Terremoto y Pisotón titánico rajan el suelo bajo los enemigos, Cornada y Estampida dejan polvo y cuernos, Lanzamiento de roca tira una piedra desde el cielo, las de los licántropos sacan la luna, las de "rey" ponen una corona...
  - **Hechizos**: los de raza (Enredadera saca raíces, Toque vampírico te trae la sangre, Rayo de plasma es un rayo verde, Luz sagrada baja una columna de luz...) y los de mejora o cura (Escudo arcano, Piel de piedra, Escamas ardientes, Pacto carmesí, Voto protector, Santuario luminoso, Racha de suerte...), que antes decían solo "Mejora".
  - **Activas de criaturas y mascotas** que no tenían: Mordida feroz (colmillos y sangre), Zarpazo, venenos que gotean, Ácido, Drenar vida y Beber sangre (la vida vuelve a la criatura), alientos de fuego, hielo y sueño que viajan hasta vos, Pisotón y Terremoto, Ola gigante, Ráfaga de alas, Caída del cielo, Rompecielos, Juicio, Sanar, Guardia, Aullido, Grito de guerra...
  - **Pasivas de criaturas cuando actúan**: Caparazón y Gelatinoso, los escudos (de fe, de fuerza, de rayos, de monedas) y cuando se rompen, Escurridizo, Etéreo e Ilusiones (copias que se desvanecen), Regeneración, Renacer, Estallido, Sumergirse, Dividirse...
- Las que ya tenían dibujo propio (pasivas de raza, Telaraña, Encantar, Polvo de sueño, Mirada de piedra...) siguen igual.
- Solo cambia lo que se ve: las reglas son las mismas.

## Versión 3.68.0: habilidades de criaturas con porcentaje fijo

- Maldición, Encantar, Telaraña, Rugido, los alientos y todas las habilidades de criaturas que antes se resistían con el dado más tu Fuerza, Agilidad o Ingenio ahora funcionan con un **porcentaje fijo, igual para todas las razas**:
  - De una criatura común: funciona el 40% de las veces (resistís el 60%).
  - De un jefe: 50%. De una élite: 5% más.
  - Las que dicen "más difícil" (como la Mirada de piedra): 5% más por cada punto.
- Se sigue tirando el dado para que lo veas, y el registro dice qué porcentaje tenías de resistir.
- Se fue el +2 para resistir que les quedaba a las razas que antes eran guerreras.
- La Suerte del Mediano (volver a tirar los 1) sigue funcionando.
- Cambian las reglas del grupo: los dos tienen que actualizar.

## Versión 3.67.0: pasivas de raza, segunda vuelta

- Segunda vuelta de igualar razas, cada una por su lado fuerte. Ahora todas van de 66 a 72 en el puntaje (rachas, grupos y jefes), salvo la Dríade (76), que gana curando y aguantando.
- Licántropo: en forma bestial se cura más por turno (2/3/4/5/6 según el nivel, antes 1/2/3/4/5) y puede curarse más por pelea (6/8/10/12/15, antes 4/6/8/10/12).
- Humano: Determinación te deja en pie con el 20% de tu vida (antes 10%).
- Mediano: Suerte hace fallar el 18% de los golpes que te iban a pegar (antes 15%).
- Dracónido: gana 7 de vida por nivel (en la 3.66.0 había quedado en 8).
- Dríade: Enredadera deja sin moverse al 20% (antes 30%).

## Versión 3.66.0: cada raza con su vida por nivel

- Primera vuelta de igualar raza por raza (medido en rachas, contra grupos y contra jefes). Antes la más floja quedaba en 55 y la más fuerte en 82; ahora van de 64 a 76.
- Vida que gana cada raza al subir de nivel:
  - Suben: Humano, Elfo y Dracónido 8 (antes 6); Mediano, Elfo oscuro, Hada, Infernal y Gnomo 7 (antes 6); Licántropo 11 (antes 10).
  - Bajan: Goliat, Robot y Minotauro 9 (antes 10); Dríade 5 (antes 6).
  - Igual: Vampiro, Alienígena y Ángel 6; Enano y Orco 10.
- Corteza espinosa (dríade): las espinas suben 1 cada 6 niveles (antes cada 4).
- Si tu personaje ya subió de nivel, recibe (o devuelve) la diferencia de vida por cada nivel, y lo anota en la crónica.

## Versión 3.65.0: sin clases (paso 1)

- Ya no hay guerreros, híbridos ni magos: **cada raza pelea a su manera**. Todavía nadie pelea distinto que antes; esto prepara el terreno para igualar raza por raza.
- Al crear personaje, las 18 razas están juntas (sin grupos). Debajo del nombre de cada una dice lo que trae: vida por nivel, su barra (energía o maná) y sus armas.
- Cada raza tiene ahora su propia vida y maná por nivel en sus datos (antes salía de la clase).
- Los textos que decían "solo magos", "solo híbridos" o "tu clase" ahora hablan de tu raza o de las armas mágicas.
- La ayuda explica las razas en lugar de las clases.

## Versión 3.64.0: energía para las técnicas de los guerreros

- Las técnicas que los guerreros aprenden en su escuela ahora gastan **energía**, igual que los hechizos gastan maná. Así en las peleas largas el guerrero también se cansa.
  - Arrancás cada pelea con la energía llena: 8, y 1 más cada 4 niveles.
  - Vuelve 1 al empezar cada turno tuyo.
  - Cada técnica cuesta lo mismo que su espera (4 a 7), y además sigue esperando sus turnos.
- En el botón **Técnicas** ves cuánta energía tenés, y en la lista cuánto cuesta cada una.
- La técnica de nacimiento (una vez por pelea) no gasta energía.
- Cambian las reglas del grupo: **los dos tienen que actualizar** (Ctrl+F5).

## Versión 3.63.0: Concentración y Ritmo de combate (magos e híbridos en peleas largas)

Medí las 18 razas contra cada jefe: al mismo nivel, los guerreros ganaban el 62%, los magos el 27% y los híbridos el 11%. En las peleas largas el guerrero no se cansa, y a los demás se les acaba el maná.

- **Concentración (magos):** desde el nivel 5, a partir de la ronda 4 de una pelea, cada hechizo de daño pega +1 por cada ronda que pasó (×2 desde el nivel 13, ×3 desde el 21). Sin tope.
- **Ritmo de combate (híbridos):** lo mismo, para sus golpes con arma **y** sus hechizos.
- En las peleas cortas casi no se nota; contra jefes, sí. Se ve en el detalle del daño ("concentración" o "ritmo").
- Cómo quedó, contra jefes al mismo nivel: guerreros 60 a 69%, magos 41 a 46%, híbridos 33 a 53%. Todavía no están parejos del todo: sigo.
- Cambian las reglas del grupo: **los dos tienen que actualizar** (Ctrl+F5).

## Versión 3.62.0: sin Golpe fuerte (menos botones, todos parejos)

- **Se va el Golpe fuerte** (y la furia). Con él listo nadie usaba "Atacar", y el guerrero tenía más botones de daño que los demás. Los **híbridos** tampoco lo tienen: ya pegan con arma y con magia.
- Ahora cada clase tiene lo mismo: **Atacar** (o el Disparo mágico del mago) y lo que aprende en su escuela, más su técnica o hechizo de raza.
- Para que el guerrero no quede abajo:
  - **Maestría con armas:** +2 de daño con las armas comunes y 1 más cada 3 niveles (antes +1 y 1 más cada 4).
  - **Vida:** gana 10 por nivel (antes 8).
- Cambian las reglas del grupo: **los dos tienen que actualizar** (Ctrl+F5).

## Versión 3.61.0: combate parejo, parte 2 (furia y disparo mágico)

- **Furia:** el Golpe fuerte ya no espera turnos, gasta furia. Arrancás cada pelea con furia para uno.
  - **Guerreros:** juntan 1 de furia cada vez que aciertan un golpe y 1 cada vez que les pegan. El Golpe fuerte (doble daño) gasta 4.
  - **Híbridos:** ahora también tienen **Golpe fuerte** (la mitad más de daño). Juntan 1 de furia cada vez que aciertan con el arma, y gasta 3.
  - La furia no tiene tope. En el botón ves cuánta tenés y cuánto gasta.
- **Disparo mágico:** el ataque del mago con su bastón, varita u orbe ahora se llama **Disparo mágico**, no gasta maná y, si acierta, **te devuelve maná** (1, y 1 más cada 8 niveles).
- **Magos:** ganan 6 de vida por nivel (antes 5). Con las defensas parejas de la 3.60.0 quedaban un poco abajo.
- Cambian las reglas del grupo: **los dos tienen que actualizar** (Ctrl+F5).

Lo que sigue: igualar las clases contra grupos grandes y contra cada jefe (hoy el guerrero gana bastante más contra jefes).

## Versión 3.60.0: combate parejo, parte 1 (las defensas frenan igual golpes y hechizos)

Se deshacen los tipos de daño de la 3.59.0 (debilidades y resistencias): siempre le daban ventaja a alguna clase. Ahora hay **un solo daño**, y cada defensa de las criaturas trata igual a todas las clases:

- **Ilusiones**, **Escurridizo** y **Etéreo** engañan igual a los golpes y a los hechizos.
- **Caparazón**, **Gelatinoso**, **Piel gruesa** y la **Coraza de basalto** frenan igual los golpes y los hechizos.
- **Espinas**, **Cuerpo de fuego**, **Cuerpo de hielo** y **Horror del abismo** castigan igual al que pega y al que lanza un hechizo (una vez por hechizo, en tu blanco).
- Cambian las reglas del grupo: **los dos tienen que actualizar** (Ctrl+F5).

Lo que sigue: que las tres clases tengan la misma estructura (ataque básico gratis, su propia energía y una técnica fuerte), y después igualarlas con las pruebas, también contra cada jefe.

## Versión 3.59.0: tipos de daño, debilidades y resistencias

Primera parte del cambio grande del combate (que ninguna clase tenga ventaja sobre otra).

- **Cada golpe y cada hechizo tiene un tipo:** físico (armas, mordidas) o una magia: fuego, hielo, rayo, naturaleza, sombra, luz o arcano. Cada magia es distinta.
- **Cada criatura tiene debilidades y resistencias:** si es débil a algo, le pega la mitad más; si lo resiste, le entra un cuarto menos. Algunas resisten **toda la magia** (dragones, gólems, los de mente arcana). Se ve en su ficha del bestiario ("Tipos de daño") y al pasar el mouse por su tarjeta en la pelea. En la pelea sale el cartel **¡Débil!** o **Resiste**.
- **Las pasivas que castigaban solo a las armas cambiaron:**
  - **Ilusiones** y **Escurridizo** ahora engañan también a los hechizos (1 de cada 5).
  - **Caparazón**, **Gelatinoso** y **Etéreo** son resistencia al daño físico, pero cada uno tiene su debilidad (el rayo al caparazón, el hielo al gelatinoso, la luz al etéreo).
  - **Piel gruesa** le saca 1 (o 2) a cada golpe **y a cada hechizo**.
- **El fuego infernal** (raza Infernal) atraviesa la resistencia al fuego.
- Algunos ejemplos: el **Ent Anciano** es débil al fuego y al rayo; la **Kitsune** resiste el fuego y lo arcano, pero la luz y la sombra le duelen; el **Kraken** resiste el fuego y el rayo le duele.
- Cambian las reglas del grupo: **los dos tienen que actualizar** (Ctrl+F5).

## Versión 3.58.3: la vida del jefe en su lugar

- **La tarjeta del jefe vuelve abajo:** en peleas con mucha gente, la tarjeta con la vida del jefe quedaba arriba, pegada a su dibujo (la Kitsune de nueve colas la tenía metida en el torii). Ahora va abajo, a la derecha, en la misma fila que las demás tarjetas; el dibujo del jefe sigue parado en el piso del fondo.
- **Cuando se le acaban las criaturas,** el jefe baja a la fila de todos como en una pelea normal (antes se quedaba solo arriba, encima de los héroes).

## Versión 3.58.2: la Savia de corteza tiene dibujo propio

- La **Savia de corteza** usaba el mismo frasco que las pociones y se confundía. Ahora es un trozo de corteza de roble con la savia ámbar chorreando por una grieta, un poco de musgo y una gota que cae.

## Versión 3.58.1: el zoom del mapa ya no se corre

- En el **Mapa del reino**, al llegar al tope de acercar (o de alejar), cada clic en **+** / **−** corría el mapa a la derecha. Ahora el zoom queda centrado en lo que estás mirando.
- Con la **rueda**, el lugar que está bajo el cursor queda quieto.

## Versión 3.58.0: las criaturas que parecían fantasmas tienen dibujo propio

Varias criaturas usaban el dibujo del fantasma (o el del Titán) sin serlo. Ahora cada una tiene el suyo:

- **Titán celeste**: un gigante de mármol que sostiene un pedazo de cielo con estrellas. Ya no es igual al **Titán**, que queda como estaba.
- **Virus de la IA**: un virus de máquina con una pantalla de cara, ojos cuadrados, patitas y unos y ceros flotando alrededor.
- **Pesadilla** y **Pesadilla esmeralda**: caballos de humo con costillas de luz; la crin y las patas se deshacen en humo.
- **Durmiente**: un aventurero sonámbulo con gorro de dormir, los brazos estirados, los ojos siempre cerrados y zetas que suben.
- **Sombra viviente**: una sombra larga que sale de un charco oscuro y estira la mano hasta tus pies.
- **Eco del vacío**: un bicho partido en dos mitades que se separan, con un ojo y media boca cada una, y ecos alrededor.
- **Aparición**: una figura alta con velo, un solo ojo verde que se ve entre el pelo, manos de hueso y el vestido hecho jirones.
- **Alma condenada**: un alma encorvada con grilletes que arrastra una bola de hierro y llora brasas.
- Los fantasmas de verdad (Fantasma, Banshee, Espectro, Espectro de la bruma) siguen con el dibujo de fantasma. No cambió ningún nombre.
- Planes nuevos en `js/core/sprites.js`: `skyTitan`, `virus`, `nightmare`, `shadow`, `echo`, `apparition`, `damned`.

## Versión 3.57.0: cada dragón con su dibujo propio

Ningún dragón usa ya el dibujo genérico. Cada uno tiene pose y forma propias (de perfil, mirando a la izquierda):

- **Dragón joven**: chiquito, cabezón y naranja, sentado sobre la cola, con ojos grandes, alitas cortas y humito saliendo de la nariz.
- **Dragón rojo**: parado en las patas de atrás, con las garras en el aire, las alas abiertas de par en par y un chorro de fuego.
- **Dragón de la tormenta**: volando sobre una nube de la que caen rayos, cuerpo largo, alas con venas de rayo, cresta de plumas blancas y la cola con punta de rayo.
- **Dragón esmeralda**: echado y medio dormido, con las alas plegadas, cristales verdes en el lomo y un aliento de niebla verde en espiral.
- **Guiverno**: de dos patas, con las alas como brazos, pico ganchudo con un cuerno, cresta rojiza y cola de látigo con aguijón. El **Guiverno ancestral** es igual pero marrón.
- **Hidra**: metida en el lago, con tres cuellos de serpiente a distintas alturas, aletas y lengua bífida. La **Hidra primordial** tiene dos cabezas y musgo entre las escamas.
- Planes nuevos en `js/core/sprites.js`: `youngDragon`, `redDragon`, `stormDragon`, `emeraldDragon`, `wyvern`, `hydra`.

## Versión 3.56.2: la Maldición se ve

- Cuando una criatura te maldice, la chapita ya no muestra solo la calavera y los turnos: dice cuánto te baja, por ejemplo "−2 PREC −2 DEF" (sube si se acumula). Al pasar el mouse también lo explica.
- Mientras estás maldito, una niebla violeta late detrás de tu personaje (o de la criatura maldita), así se nota sin leer la chapita.
- Otras chapitas que no decían nada ahora sí: Maldición de sangre "½ CURA", silencio "SIN MAGIA", aturdido "PIERDE TURNO".
- La tirada de ingenio para resistir y el golpe violeta al caer ya estaban; no cambiaron.

## Versión 3.56.1: el juego ya no abre una ventana sola al cargar

- Al abrir o recargar el juego aparecía abierta la última ventana que habías dejado (por ejemplo la ficha de un objeto). Pasaba porque la ventana abierta se guardaba en la partida. Ahora no se guarda y al cargar siempre arranca sin ninguna ventana abierta (`State.load`/`persist` en `js/core/state.js`).

## Versión 3.56.0: el dragón anciano con dibujo propio

- El **Dragón anciano** deja el dibujo genérico de dragón rojo: ahora es un dragón viejo y pesado, agachado con la cabeza baja y la boca abierta. Piel gris azulada con escamas oscuras y púas negras por todo el lomo y la cola, melena de púas alrededor de la cabeza, panza clara manchada, colmillos largos, ojo amarillo chiquito y alas rojas levantadas con huesos negros y la tela rasgada (plan `elderDragon` en `js/core/sprites.js`).

## Versión 3.55.1: el dragón estelar, rehecho

- El jefe de la Cima Estelar ahora está en la pose de Nemora: de perfil, con patas y alas azules con estrellas, casco dorado con cresta y gema celeste, rayas celestes que brillan por el cuerpo, brazaletes dorados en las patas, crin fucsia en la nuca y una estrella en la punta de la cola.

## Versión 3.55.0: el dragón de la Cima Estelar con dibujo propio

- El jefe de la Cima Estelar deja el dibujo genérico de dragón: ahora es una serpiente que flota, con piel de cielo de noche (estrellas y nubes de nebulosa), casco dorado de caballero con cresta para atrás y gema celeste, aletas de nebulosa, bigotes de luz y una estrellita en la punta de la cola (plan `starDragon` en `js/core/sprites.js`, especie `dragon_estelar`).

## Versión 3.54.4: Brasanegra como Nemora

- **Brasanegra** ahora está en la misma pose que Nemora: de perfil, echado sobre las patas de adelante y con el cuello alto. Cuerpo de basalto con grietas de lava, alas rojo oscuro con el borde en brasa, púas de roca por el lomo, la nuca y la cola, cuernos gruesos, ojo de fuego y la boca abierta con lava adentro.

## Versión 3.54.3: Alafeliz como Nemora

- **Alafeliz** rehecha con el mismo estilo que Nemora: de perfil mirando a la izquierda, con cuello, cabeza de rana grande, ojo amarillo saltón y sonrisa abierta con la lengua rosa. Vuela con las patitas violetas colgando. Alas de mariposa: la de adelante celeste, violeta y rosa con borde naranja (deja ver el cuerpo a través), la de atrás asomando, y un ala chiquita naranja abajo. La cola rayada termina en espiral.

## Versión 3.54.2: los caídos se van y el jefe pisa el suelo

- **Los enemigos caídos se desvanecen:** quedan un segundo con el cartel "Caído" y después se van apagando hasta desaparecer, así no llenan la arena. Pasa en todas las peleas. Si alguno vuelve a la vida (el Fénix, el Lich…), aparece de nuevo.
- **El jefe parado en el piso:** cuando la pelea tiene mucha gente y el jefe va solo arriba, antes quedaba flotando en el cielo del fondo (la Kitsune de nueve colas se veía suspendida arriba del torii). Ahora se para en el suelo del dibujo, al medio (la Kitsune delante del torii, al pie de la escalera), más grande, con su tarjeta al costado. La Reina araña sigue colgando del techo.

## Versión 3.54.1: Nemora, la dragona que sueña

- La dragona verde del Sueño Esmeralda ahora se llama **Nemora** y tiene dibujo nuevo, propio: verde musgo, tranquila, con el cuello alto y los ojos celestes medio cerrados que brillan. Dos cuernos largos color hueso que se curvan para atrás, aletas violetas en la nuca y la quijada, alas verde clarito que dejan ver el cuerpo a través, florcitas y hojas en el lomo, y la punta de la cola es una hoja grande. Alrededor flotan lucecitas de sueño.
- Su trofeo es la **Escama de Nemora** y las misiones la nombran así.

## Versión 3.54.0: Brasanegra, el dragón de lava

- El jefe más fuerte de los dragones ahora se llama **Brasanegra** y tiene dibujo nuevo, propio: de frente, con el cuerpo de basalto, las alas abiertas con el borde encendido, cuernos que se tuercen hacia atrás, ojos de brasa y la boca con fuego adentro. Por el pecho le corren ríos de lava que salen del corazón.
- Su guarida es el **Trono de Brasanegra** y su trofeo la **Escama de Brasanegra**. Las misiones lo nombran así.
- Sus placas de metal ahora son una **Coraza de basalto**: hace lo mismo (−4 a cada golpe de arma hasta la mitad de la vida, después se le parte).

## Versión 3.53.15: Alafeliz nueva

- **Alafeliz** tiene dibujo propio: una dragoncita-hada verde, como lagartija-rana, con ojos amarillos saltones y una sonrisa enorme con la lengua rosa. Alas de mariposa celestes, violetas y rosas con borde naranja, bracitos y patitas violetas, cola rayada que se enrosca y polvito de hada alrededor. Vuela y aletea.

## Versión 3.53.14: Querubín de alas blancas y Leviatán nuevo

- **Querubín:** las alas ahora son blancas, con los ojos celestes y un párpado para que se vean.
- **Leviatán:** cabeza grande de perfil con la boca bien abierta y dos filas de colmillos, siete ojos rojos en fila, zarcillos colgando, cuello grueso en S con costillas, aletas con púas y tentáculos gruesos con ventosas. En su pelea el agua es más baja, así se le ve el cuello.

## Versión 3.53.13: el Leviatán

- El Leviatán ya no es una serpiente común: sale del agua con un cuello largo azul verdoso, las costillas marcadas y aletas con púas en la nuca. Tiene la cabeza alargada con la boca abierta llena de colmillos finos, zarcillos que le cuelgan, siete ojos rojos que brillan y dos tentáculos gruesos enroscados a los costados.

## Versión 3.53.12: el Querubín de cuerpo blanco

- El cuerpo del Querubín ahora es blanco (las alas siguen negras con ojos).

## Versión 3.53.11: la cara de la Esfinge

- La Esfinge tiene cara nueva: de frente, como la de los personajes, con ojos celestes, boquita roja, pelo rubio largo con trenzas a los costados y diadema de oro.

## Versión 3.53.10: la Esfinge griega

- La Esfinge ahora es la griega: cabeza de mujer con pelo rubio, trenzas y diadema de oro, cuerpo de león y alas grises de águila.

## Versión 3.53.9: la Quimera, como la de la imagen

- La Quimera tiene alas blancas de plumas, melena con púas y colmillos. La cabeza de carnero (gris azulada, con el cuerno enrulado) le sale del pecho, abajo de la de león, y la cola es una serpiente verde.

## Versión 3.53.8: el Serafín, blanco

- El Serafín ahora es blanco: alas blancas con manchas rojas abajo, ojos celestes con párpado, y una fila de ojos al medio con el grande en el centro.

## Versión 3.53.7: el Serafín, sin cuerpo

- El Serafín ya no tiene cuerpo de persona: es un núcleo oscuro lleno de ojos (uno grande al medio y siete alrededor), envuelto por seis alas oscuras con ojos. Dos alas suben abiertas, dos van a los costados y dos bajan y se cierran en punta. Los ojos arden en naranja.

## Versión 3.53.6: cinco criaturas que no eran lo que decían

- **Serafín:** seis alas de fuego. Con dos se tapa la cara, con dos los pies y con dos vuela.
- **Esfinge:** cuerpo de león con alas y cara de persona con el tocado de rayas azules y doradas.
- **Quimera:** león con una cabeza de cabra que le sale del lomo y la cola de serpiente con su cabeza.
- **Devorador de almas:** un ojo arriba y una boca redonda llena de dientes que se traga almas (fantasmitas celestes).
- **Horror del vacío:** una masa oscura sin forma fija, con estrellas adentro, muchos ojos verdes y tentáculos.

## Versión 3.53.5: la Mente Colmena, un cerebro de verdad

- La Mente Colmena ya no es una bola rosa con un ojo: ahora es un cerebro gigante con pliegues, venas que brillan y tres ojos verdes. Tiene un aura psíquica alrededor y seis cables que bajan hasta los enchufes de la colmena. Late al respirar y parpadea.

## Versión 3.53.4: Thrones

- El Trono ahora se llama **Thrones** y tiene dibujo nuevo: ruedas de oro entrelazadas llenas de ojos azules en el centro, resplandor y aureola, seis alas blancas alrededor y seis ojos en llamas que giran.
- El material que deja ahora es "Ojo de Thrones".

## Versión 3.53.3: el querubín se entiende mejor

- Las cuatro caras del Querubín se distinguen: el león tiene melena naranja, el águila es blanca con pico amarillo y corona, el buey es marrón con cuernos claros y la cara de hombre queda al frente.
- Cada ala tiene plumas separadas (una más clara, una más oscura) y los ojos de las alas son más grandes, con blanco, iris y pupila.
- Tiene una aureola dorada detrás de las cabezas.

## Versión 3.53.2: el querubín, como es de verdad

- El Querubín ya no es un león con alas blancas: ahora es el querubín de la Biblia. Tiene cuerpo de hombre oscuro y cuatro caras: hombre adelante, león a un lado, buey con cuernos al otro y un águila con corona arriba. Lo rodean cuatro alas grandes y negras llenas de ojos.
- Flota en el aire (no pisa el piso) y aletea al respirar.

## Versión 3.53.1: Savia de corteza, contra las espinas

- Poción nueva: **Savia de corteza**. Por **6 turnos** las **Espinas** no te lastiman ni te dejan sangrando cuando golpeás con el arma. Pensada para los guerreros que pelean de cerca contra el **Ent** y el **Ent Anciano**.
- Se toma en la pelea como cualquier poción, y se puede volver a tomar sin límite (se acumula).
- La venden **Sylveth la druida** (Santuario del Roble, al lado del Bosque de los Sueños), **Tobin el buhonero** (Aldea de los Faroles), **Mara la contrabandista** (Puerto Calavera), **Orsolya la boticaria** (Velmora) y **Seren la sabia** (Bastión del Alba). Cuesta poco.
- También se prepara en **alquimia** con 1 Madera dura y 1 Hierba curativa.
- Probado: un orco nivel 7 contra el Ent Anciano pasa de ganar 46 de 60 peleas a 53 de 60 con la savia, y no recibe ni una espina.

## Versión 3.53.0: cada habilidad se ve en la pelea

- Las habilidades que antes solo hacían brillar a la criatura ahora **viajan hasta su blanco** y se ven:
  - **Polvo de sueño**: una nube de polvo brillante que vuela hasta vos y te cae encima.
  - **Bostezo**, **Chillido**, **Aterrar**, **Rugido**, **Telepatía**: ondas que salen de la criatura (de colores distintos).
  - **Telaraña**: una red que gira por el aire y se te pega.
  - **Encantar**: corazones que vuelan hasta vos y te dan vueltas.
  - **Mirada de piedra**, **Ojo antimagia**, **Visión del abismo**: un rayo que sale de sus ojos.
  - **Calambre**: un rayo en zigzag. **Maldición** y **Maldición de sangre**: una bola oscura o roja.
  - **Oscuridad**, **Nube de tinta**, **Tierra a los ojos**: manchas que vuelan y te tapan la vista.
  - **Abducción**: un rayo verde que te levanta. **Destello**: un fogonazo de luz.
- Si te pierde el turno, se nota **por qué**: "Dormido" con "Zzz" (Polvo de sueño, Bostezo, Aliento del sueño, Sueño compartido, El reino de los sueños), "Encantado" con corazones, "De piedra" (te ponés gris), "Abducido", "Acalambrado". Antes todo decía "Paralizado" con estrellitas.
- Si **resistís**, la habilidad se deshace en el aire antes de tocarte. Cuando tu **mascota** la usa y la criatura la resiste, ahora se ve "Resiste".
- Las mismas habilidades se ven igual cuando las usa **tu mascota** contra las criaturas.
- El **robo de monedas** hace saltar monedas. Los gritos que desequilibran a todos (técnicas de raza) se ven en cada criatura.
- El estado aparece recién cuando la habilidad llega (como en la 3.50.1).
- Solo cambia cómo se ve: las reglas son las mismas.

## Versión 3.52.0: lo malo te sigue después de pelear

- Si terminás una pelea **envenenado, sangrando, con frío, maldito, ciego, sin voz, con miedo, aturdido, electrizado o con ácido**, eso **te sigue**: entrás a la próxima pelea con los turnos que le quedaban (afuera de la pelea no corre ni te hace daño). Lo mismo con tu mascota. Ganes o huyas.
- Al empezar la pelea siguiente, el narrador te lo recuerda ("Venís con veneno (3 turnos) de la pelea anterior").
- Lo que es del momento (fuego, derribado, atrapado, en guardia, las mejoras de pociones) se termina con la pelea, como antes.
- En la **ficha** aparece abajo de las barras: "Te quedó: Veneno 3". Si tenés con qué curarlo en la mochila, **un clic** lo usa. Si no, al pasar el mouse te dice qué comprar.
- Se cura con: **Antídoto** (veneno), **Venda limpia** (sangrado, nueva) o **Poción purificadora** (todo lo malo, nueva; también le saca lo malo a tu mascota). Ahora se pueden usar fuera de la pelea. También sirven los pergaminos y hechizos que limpian.
- Las tres se venden en todas las tiendas que venden pociones de curación (y en los vendedores del camino).
- Caer y que te rescaten te deja limpio. Dormir en la posada no lo cura. Un duelo no lo cura: al terminar volvés con lo que traías.
- En grupo funciona igual para todos. **Actualicen los dos** (cambió la versión del grupo).

## Versión 3.51.4: a la mascota la despierta solo la hierba de la vida

- Si tu mascota queda **inconsciente**, las pociones ya no la despiertan: hace falta una **hierba de la vida** (o descansar). El botón de la ficha de la mascota muestra la hierba cuando está inconsciente y la usa directo.
- El Pergamino de curación masiva cura a tu mascota solo si está despierta.
- Las pociones la siguen curando como siempre cuando está despierta.

## Versión 3.51.3: los números de la pelea se pintan con los efectos

- En la tarjeta de pelea, PREC, DAÑO, ARM y VEL se ponen **verdes** si un efecto los sube (poción de fuerza, grito de guerra...) y **rojos** si los bajan (miedo, ácido, ceguera...), igual que el dado de defensa. Vale para tu personaje, tus compañeros y las mascotas (las criaturas ya lo tenían).
- El daño de la mascota ahora muestra el +1 o −1 del grito o del miedo (antes se aplicaba pero no se veía).

## Versión 3.51.2: las espinas hacen sangrar

- **Espinas (pasiva):** si golpeás con un arma a una criatura con espinas, además del daño de siempre quedás sangrando por 2 turnos (se acumula sin límite: cada golpe suma una carga). A tu mascota le pasa lo mismo. La tienen la Dríade, el Ent, el Ent Anciano, la Medusa abisal, el Estegosaurio, el Árbol soñador y el Pecado de la envidia.
- Jugar en grupo: cambiaron las reglas, así que los dos tienen que tener esta versión.

## Versión 3.51.1: la tienda no salta arriba al comprar o vender

- Al comprar, vender o tocar un objeto en la tienda (y en los talleres), la ventana se queda donde estabas. Antes subía hasta arriba del todo.

## Versión 3.51.0: duelos entre jugadores

- **En grupo pueden pelear entre ustedes:** 1 contra 1, 2 contra 2 o disparejo (1 contra 2, 1 contra 3...). En el panel del **Grupo** (o con el botón **Duelo** de la barra del costado) elegís de qué lado va cada uno (Rojos o Azules) y tocás "Proponer duelo". Empieza cuando todos dicen "¡Listo!".
- Se pelea con todo lo de siempre: ataques, golpe fuerte, técnicas, hechizos, pociones y efectos (sangrado, aturdido, frío...). Cada uno juega su turno y ve a los rivales del lado de los enemigos, dibujados como su personaje.
- Es amistoso: nadie muere ni pierde nada. Al terminar, todos vuelven a la vida y el maná que tenían antes (lo que usaron, como pociones, se gasta). Se pueden curar entre compañeros de equipo.
- "Huir" en un duelo es **Rendirse**: si sos el último de tu equipo, perdés el duelo; si no, te corrés y tu equipo sigue.
- Las mascotas miran desde afuera. Cada personaje lleva la cuenta de sus duelos ganados y perdidos.
- Todos tienen que tener esta versión (cambian los mensajes del grupo).

## Versión 3.50.1: los efectos aparecen recién cuando el golpe llega

- En la pelea, las chapitas de efecto (quemado, veneno, aturdido, −DEF...) ya no aparecen en las criaturas antes de que el ataque o el hechizo las toque. Antes se veía cuáles iban a quedar afectadas antes del golpe.
- Con hechizos de área, cada criatura muestra su efecto cuando le llega su parte, una por una. Lo mismo para el dado de defensa, los números que bajan por un estado y los turnos que le quedan a cada efecto.
- En grupo funciona igual para todos (cada acción guarda cómo quedaron los efectos: `_ef` en `addLog`, `js/systems/combat-final.js`; la vista los usa con `withShownEffects` en `js/views/combat.js`).

## Versión 3.50.0: todo entra en la pantalla, sin scroll

- En la PC la página ya no scrollea: la cabecera queda arriba y las tres columnas ocupan justo el alto de la ventana.
- La zona: el encabezado es más bajo (la descripción en dos renglones) y las acciones más finitas.
- Abajo, Habitantes, Criaturas y Misiones van en un panel con pestañas. En los pueblos arranca en Habitantes y en las zonas de peligro en Criaturas; recuerda la última que elegiste. Si una misión tiene algo para hacer acá, la pestaña dice "Acá".
- El aviso de descansar/dormir flota abajo y se va solo a los 9 segundos (o con la ×).
- Las fichas de los costados (tu personaje y la mascota/grupo) ya no tienen scroll propio.
- Si igual algo no entra (ventana chica, mochila enorme, victoria con mucho botín), el juego lo achica un poco para que entre, en vez de mostrar la barra de scroll (`fitScreen` en `js/views/shell.js`, estilos en `css/sin-scroll.css`).

## Versión 3.49.0: tiendas ordenadas por zona y vender con tarjetas

- **Cada tienda vende equipo de su zona:** cuanto más lejos (y más nivel pide el lugar), mejor el equipo. Pueblo Inicial (nv1) → Piedrahonda (nv2) → Puerto y Torre del Mago (nv3) → Faroles y Puerto Calavera (nv4-5) → Santuario del Roble (nv5) → Velmora (nv7). Las del Bastión, el Ámbar y el Refugio no cambiaron.
- **En cada pueblo hay algo para las 3 clases:** armas comunes para guerreros e híbridos, armas de mago (bastones, varitas, cetros, orbes, tomos) y armaduras, también las mágicas para los magos.
- **El Pueblo Inicial vende cosas mejores que el kit de inicio de cualquier clase:** Garrote, Hoz y Espada corta (pegan más que las armas de raza), Bastón (ahora 1d6 y +3 de maná, mejor que las varitas de inicio), Cuero reforzado (+2 de armadura) y Túnica de mago. Se sacaron la Daga, la Varita, la Túnica de cuero y la Ropa acolchada, que eran iguales a lo que ya tenías.
- Velmora ahora vende equipo de nivel 6 y 7 (antes casi nada): Claymore, Hacha y Martillo de guerra, Lanza de caballero, Bastón arcano, Grimorio, Cetro ígneo, Bastón rúnico, Armadura de placas, Tablillas, Armadura rúnica y Manto de brujo.
- La flechita de "mejor/peor" ahora cuenta el maná que da el arma o la armadura, y que la armadura sea mágica, si usás magia.
- **Vender se ve como comprar:** tarjetas por sección (Armas, Armaduras, Accesorios, Pociones, Comida, Materiales...) con lo que te pagan, y al costado la ficha del objeto con "Vender" y "Vender los N".
- Jugar en grupo: los dos tienen que tener esta versión.

## Versión 3.48.0: intercambio entre jugadores

- El intercambio tiene su propia pantalla: botón **Intercambiar** arriba (al lado de Grupo), cuando hay alguien en el grupo. También desde la ficha de cada compañero en el panel del grupo.
- Le proponés a un compañero; a él le aparece un cartel abajo a la derecha ("te propone intercambiar") y elige "Ver la mesa" o "Ahora no".
- La mesa: a la izquierda lo que das, a la derecha lo que te da el otro, y abajo tu mochila. Tocás un objeto para ponerlo (uno por toque) y lo tocás en la mesa para sacarlo. Las monedas se ponen escribiendo cuánto cobre.
- Los dos tocan "Acepto el cambio". Si alguno cambia algo, se borran los dos "Acepto" (nadie te cambia la oferta a último momento).
- Se cambia todo junto. Si a alguno no le entra en la mochila, está peleando o se corta, no se hace y cada uno se queda con lo suyo.
- Si el otro no pone nada, es un regalo ("Acepto regalarlo").
- Las cosas de misión no se cambian. Si empieza una pelea, la mesa se cierra sola.
- Del panel del grupo se sacó "Darle monedas" (ahora va por la mesa). "Dar a" desde un objeto de la mochila sigue igual.
- Hay que actualizar los dos (el grupo pide la misma versión).

## Versión 3.47.0: criaturas con más detalle

- Todas las criaturas (y también los personajes, las mascotas y los habitantes) se dibujan con el doble de detalle: antes eran 32×32 cuadraditos, ahora 64×64, con la misma forma y las mismas animaciones.
- Luz y sombra con volumen: cada parte del cuerpo se ve redonda (más clara arriba a la izquierda, más oscura abajo), las sombras tiran a violeta y los brillos a crema.
- Línea oscura donde una parte tapa a otra del mismo color (la pata sobre el cuerpo, la cabeza sobre el cuello), así ya no se ven como un bloque.
- Brillo en los ojos y las narices, textura suave en el pelo, las escamas y la piedra, y contorno más fino.
- La tortuga tiene patas con forma y uñas, y se le ven las cuatro.
- En tamaños chicos (listas, mapa, grupo) el dibujo se achica suavizado para que no se rompa.

## Versión 3.46.7: el dado sin números abajo

- Se sacó la chapita +3 / −3 de abajo del dado de defensa: ahora solo cambia de color (verde si sube, rojo si baja). Al pasar el mouse por el dado sigue diciendo cuánto es.

## Versión 3.46.6: el dado se ve mejor

- El dado de defensa (el número que hay que sacar para pegarle a alguien) ahora es un D20 dibujado de verdad: caras con luz y sombra, borde marcado y el número más claro. Es el mismo estilo que el dado grande que rueda al atacar.
- Cuando la defensa sube (guardia) el dado entero se pone verde; cuando baja (derribado, frío, expuesto) se pone rojo.
- La chapita de abajo (+3 / −3) quedó centrada debajo del dado, con borde blanco.
- El dado nuevo también aparece en el mapa, el bestiario y las escenas.

## Versión 3.46.5: las pasivas, siempre que se cumple su condición

Una pasiva no se recarga por turnos: se activa cada vez que se da lo que dice. Se sacó la recarga de la v3.46.4 y se reescribieron las 11 que solo servían una vez:

- **Caparazón y Gelatinoso:** cada golpe de arma le hace un cuarto menos (los críticos no). Antes, solo el primero hacía la mitad.
- **Escurridizo:** esquiva 1 de cada 5 golpes de arma que le iban a acertar (los críticos no). Antes, solo el primero.
- **Ilusiones:** 1 de cada 5 golpes de arma que le iban a acertar pega contra una ilusión (los críticos no). Antes, los dos primeros.
- **Emboscada:** mientras nadie la haya lastimado, ataca con +2 de precisión y un cuarto más de daño.
- **Aguante:** 1 de cada 3 golpes que lo iban a voltear lo dejan en pie con 1 de vida.
- **Renacer:** al caer renace, salvo que esté helado; la primera vez con un cuarto de la vida y la segunda con un octavo.
- **Escudos (de fe, de fuerza, de monedas, de rayos):** frenan el daño hasta romperse y se vuelven a formar de a poco (un quinto por turno).
- Las de tu mascota funcionan igual.
- Cuánto cambia (simulador): peleas normales, casi igual que la v3.46.4. El Fénix Ancestral quedó más difícil (renace más), y los que tenían Ilusiones (Archimago, Kitsune) un poco más fáciles al principio de la pelea.
- Jugar en grupo: cambiaron las reglas, así que los dos tienen que tener esta versión.

## Versión 3.46.4: todo con enfriamiento y la mejor jugada

- **Sin "una vez por pelea":** todas las activas de las criaturas tienen enfriamiento y se usan las veces que haga falta. Aullido y Grito de guerra, cada 5 turnos; Vigor y Bendición de vida, cada 6; Curarse y Merienda, cada 4 (sin límite); Robar, cada 5; Invocar y Llamar a la manada, cada 5 (si se quedó sola llega uno más joven); Llamar a las crías, cada 4.
- **Las pasivas que se gastaban se recargan:** Caparazón, Gelatinoso y Escurridizo, a los 4 turnos; Ilusiones y Emboscada, a los 5; Aguante, a los 6; Renacer, a los 8; los escudos (de fe, de fuerza, de monedas, de rayos), a los 6 de romperse. La crónica avisa cuando vuelven a estar listas. Las de tu mascota también.
- **Sin dado:** cuando tienen algo listo que sirva, usan lo que más conviene en ese momento (curarse si están mal, bajarte la defensa si es alta, llamar a los suyos si se quedaron solas...). El ataque normal queda para cuando todo se está enfriando, o cuando nada vale más que un golpe. Después de un hechizo sin daño (miedo, oscuridad, maldición), al turno siguiente prefieren pegar.
- Cuánto cambia (simulador): las peleas normales, entre 3 y 7 puntos menos de victorias. Los jefes, en general más difíciles (Kitsune, Archimago, Tiranosaurio Rey, Titán, Volibear); algunos quedaron más fáciles (Reina de las Sombras, Señor vampiro, Satanás) porque usan hechizos que pegan menos que su golpe.
- Jugar en grupo: cambiaron las reglas, así que los dos tienen que tener esta versión.

## Versión 3.46.3: invocar con enfriamiento

- **Invocar, Invocar a dos e Invocar a tres** ya no son una vez por pelea: tienen enfriamiento de 5 turnos y se pueden usar hasta 3 veces. La primera vez llegan todos; las siguientes, solo si la criatura se quedó sola, y llega uno solo y más joven (menos vida y pega menos). En grupo vienen más.
- Las únicas (como Alafeliz de Ysera) siguen llegando una sola vez.
- Cuánto cambia (simulador): los jefes que invocan quedaron más difíciles; por ejemplo, el Rey Goblin, el Señor vampiro y el Devorador de Mundos, entre 20 y 35 puntos menos para el guerrero. Contra criaturas comunes, casi igual.
- Jugar en grupo: cambiaron las reglas, así que los dos tienen que tener esta versión.

## Versión 3.46.2: la Reina Araña llama a sus crías más de una vez

- **Llamar a las crías (activa nueva de la Reina Araña):** en vez de invocar una sola vez, ahora llama a dos crías hasta 3 veces por pelea (cada 4 turnos), cuando le quedan pocas al lado. Las que llegan la segunda y la tercera vez son crías jóvenes (menos vida y pegan menos). En grupo vienen más.
- Antes traía 3 de una sola vez y nunca más.
- Cuánto cambia (simulador): para el guerrero quedó un poco más difícil y para el mago un poco más fácil (le conviene que lleguen de a dos).
- Jugar en grupo: cambiaron las reglas, así que los dos tienen que tener esta versión.

## Versión 3.46.1: las criaturas usan bien lo que tienen

- **Menos azar, más cabeza:** las criaturas que piensan y los jefes ya no dejan al dado lo importante. Lo usan cuando tiene sentido:
  - **Curarse a tiempo:** con menos de un tercio de la vida, se curan sí o sí (si saben). El curandero cura a la compañera que se está cayendo.
  - **Los jefes llaman a los suyos temprano:** desde la segunda ronda o apenas los lastimás, no cuando ya es tarde. La Reina Araña llama a sus crías en la ronda 2 (antes podía tardar 10 rondas o no hacerlo nunca si moría rápido). Sigue siendo una vez por pelea: no invocan de más.
  - **Si tu defensa es muy alta, te la bajan:** usan primero lo que la baja (derribar, ácido, frío, maldición).
- **Habilidad nueva, Romper la guardia:** la usan las criaturas que piensan y los jefes que no tienen nada para bajarte la defensa, solo cuando casi no te pueden pegar. Si no resistís con agilidad, quedás expuesto (−2 de defensa, −3 desde el nivel 10) por 2 turnos. Sale en la chapita como "−2 DEF".
- **Las pasivas:** las revisé todas y ya funcionaban.
- No huyen más que antes.
- Cuánto cambia (simulador): casi nada en promedio (entre 2 puntos a favor y 2 en contra). Algunos jefes quedaron más difíciles y otros un poco más fáciles.
- Jugar en grupo: cambiaron las reglas, así que los dos tienen que tener esta versión.

## Versión 3.46.0: no perdés el premio de una misión por la mochila llena

- Si vas a entregar una misión (o un contrato de jefe) y el premio no te entra en la mochila, no te deja entregarla: te avisa "No tenés lugar en la mochila. Hacé espacio" y la misión queda lista, esperando.
- La tarjeta de la misión muestra el aviso en rojo y cuántos lugares tenés que hacer. Cuenta lo que entregás (las misiones de juntar) y lo que se apila con lo que ya tenés.
- Las misiones que se cobran solas esperan a que hagas lugar, te avisan una vez en la crónica y se cobran apenas tengas espacio.

## Versión 3.45.4: pociones según lo lejos que está el pueblo

- Cuanto más lejos, mejores pociones:
  - Pueblo Inicial y Piedrahonda: menores (Piedrahonda antes no vendía).
  - Puerto: curación normal y maná menor (antes curación menor).
  - Torre, Puerto Calavera, Faroles y Santuario: curación y maná normales (Calavera suma maná).
  - Velmora: curación y maná mayores (ya no las normales).
  - Bastión: el posadero vende maná mayor en vez de maná normal.
  - Refugio de la Resistencia: el comandante suma las divinas.

## Versión 3.45.3: poción en la Aldea de los Faroles

- **Ilda la posadera** ahora vende **Poción de curación** en vez de Poción de curación menor.

## Versión 3.45.2: cargas sin tope

- **Los efectos se acumulan sin límite:** ya no se frenan en x3. Cada vez que se repite un efecto suma una carga más: más daño por turno, más bonus o más penalización, y la chapita muestra el número que sea (x4, x7...).
- Aturdido, silencio y herida maldita suman un turno por carga, también sin tope. A los jefes, el aturdido igual les dura un solo turno.
- Robar vida y espinas siguen llegando como mucho al 90% del golpe.
- Medido con las herramientas de equilibrio: no cambió nada fuera del azar.
- Jugar en grupo: cambiaron las reglas, así que los dos tienen que tener esta versión.

## Versión 3.45.1: ahora sí se acumula todo

- **La guardia se acumula:** retroceder, cubrir a una compañera y los escoltas del jefe ya no ponen guardias sueltas: suman cargas (hasta 3), igual que todo lo demás.
- **El vigor se acumula:** si una criatura lo vuelve a usar, cada carga suma otra vez la vida de más (y al terminar se va toda).
- **Las criaturas y tu mascota repiten efectos:** antes, si ya tenías veneno, miedo, ceguera, etc., no te lo volvían a tirar, y la guardia, el ánimo y el vigor no los repetían. Ahora sí, hasta llegar a las 3 cargas.
- Medido con las herramientas de equilibrio: no cambió nada fuera del azar.
- Jugar en grupo: cambiaron las reglas, así que los dos tienen que tener esta versión.

## Versión 3.45.0: en grupo deciden todos ("¿están listos?")

- **Cualquiera del grupo propone a dónde viajar**, no solo el que creó el grupo. Elegís el lugar en el mapa como siempre.
- **Sale el cartel "¿Están listos?"** arriba, para todos (también encima de la tienda o la mochila). Cada uno toca **"¡Listo!"** o **"Esperá un momento"**. Salen recién cuando están todos listos, así nadie se queda comprando, comiendo o curándose.
- **Se ve qué está haciendo cada uno:** "está comprando", "está con la mochila", "está con la mascota"...
- **"Mejor no"** cancela lo propuesto (el que lo propuso ve "Cancelar").
- **Explorar:** si alguno está ocupado (comprando, con la mochila...), también sale el cartel antes de explorar. Si nadie está ocupado, se explora enseguida como antes.
- Jugar en grupo: cambiaron las reglas, así que los dos tienen que tener esta versión.

## Versión 3.44.4: se ve cuánto le bajó la defensa

- **Abajo del dado de cada criatura** sale cuánto le cambió la defensa: "−3" en rojo si está derribada, "+3" en verde si está en guardia. El número del dado ya cambiaba (9 → 6), pero no se notaba.
- **Las chapitas de los efectos dicen qué hacen:** "−3 DEF" (derribada), "−4 PREC" (ciega), "−2 PREC" (miedo o agarrada), "−2 ARM" (ácido), "+3 DEF" (guardia), además de los turnos que le quedan.

## Versión 3.44.3: los héroes ya no quedan cortados arriba en la pelea

- **Arreglado:** en grupo, con la pantalla un poco más chica (o con zoom), los equipos (héroe + mascota) no entraban en una fila y uno se iba arriba, afuera de la pelea: se veían solo los pies y las tarjetas flotando arriba a la izquierda. Ahora las tarjetas y los dibujos se achican lo justo para que todos entren en una sola fila.

## Versión 3.44.2: derribar, cegar y asustar ya duran lo que dicen

- **Arreglado:** cuando le ponías a una criatura un efecto de 1 turno (derribada, ciega, con miedo, agarrada...), se le iba al empezar su turno, antes de servir. Por eso la derribabas y cuando volvía tu turno ya estaba de pie. Ahora le dura hasta después de su próximo turno: si la derribás, tu próximo golpe la encuentra en el suelo (−3 de defensa).
- **Aturdir siempre anduvo bien:** la criatura aturdida pierde su próximo turno. Ojo que derribar no es aturdir: la derribada sigue atacando, pero se defiende peor.
- **La crónica dice qué hace cada efecto:** "Lobo sufre derribado (−3 de defensa)", "sufre aturdido (pierde su próximo turno)", "ceguera (−4 de precisión)", etc. Si la criatura es inmune (por ejemplo los gigantes no caen al suelo), también lo dice.
- Jugar en grupo: cambiaron las reglas, así que los dos tienen que tener esta versión.

## Versión 3.44.1: la guardia de las criaturas se ve

- Cuando una criatura se pone en guardia, el número de su dado (la dificultad para pegarle) se pone verde y con brillo. Pasando el mouse dice de dónde sale: "Dificultad del dado: 12 (9 + 3 de guardia)". Si le bajó (frío, derribada), se pone rojo.
- La guardia ya funcionaba bien (le subía la defensa); lo que confundía es que el escudito con "0" de la tarjeta es la armadura, no la defensa.

## Versión 3.44.0: con el botín de los jefes se forja equipo mejor

- **Los trofeos de los jefes ahora sirven para fabricar.** Cada jefe suelta siempre su trofeo (la Corona del Rey Goblin, el Corazón del Ent…). Llevalo a cualquier herrero, pestaña **Forjar**, grupo nuevo **Botín de jefes**, y te forja el equipo de ese jefe.
- **El equipo único que soltaban los jefes ya no depende de la suerte.** Masamune, Gungnir, Lamento helado, la Armadura del vacío, la de adamantina, el Fin del Mundo, la Crematoria… se forjan con trofeos de ese jefe y uno o dos materiales que también suelta. Cuanto más raro era que cayera, más trofeos pide (de 2 a 5). Como el jefe vuelve al día siguiente, en unos días lo tenés.
- **Los jefes que no soltaban equipo ahora tienen el suyo, nuevo:**
  - Rey Goblin: Espada del Rey Goblin (2d4+2, sangrado), Cetro del Rey Goblin (de mago, +1 poder y +4 maná) y Anillo del Rey Goblin (+1 precisión, +40% monedas).
  - Reina Araña: Daga (2d6+1, veneno), Bastón (de mago, veneno) y Colgante (inmune al veneno, +2 defensa).
  - Ent Anciano: Hacha del Corazón del Bosque (2d8+2), Báculo del Ent (de mago, +6 maná) y Amuleto (+2 vida por turno, curas +30%).
  - Leviatán: Talismán (+2 armadura y devuelve daño). Kitsune de nueve colas: Talismán (+2 velocidad, más críticos). Cthulhu: Amuleto del Ojo de R'lyeh (+2 daño y robo de vida). Hidra: Colgante (doble golpe, +3 vida por turno, inmune al veneno).
- Las recetas de un jefe aparecen cuando ya le ganaste o tenés su trofeo; en cada una dice de qué jefe es. El trofeo, en su ficha, dice para qué sirve.
- Las peleas no cambian.

## Versión 3.43.0: cada zona con su música

- **Cada tipo de lugar tiene su canción, con una melodía compuesta** (ya no son notas al azar). Son 31: el pueblo con laúd y flauta, el bosque con flauta y arpa, la arboleda con campanitas, las llanuras con silbido y trompa, las colinas con gaita y tambor de marcha, las montañas con trompa épica, las ruinas con chelo, los bosques oscuros con caja de música, el bosque de sangre con cuerdas y latidos, las cuevas con gotas de kalimba, las guaridas con metales graves, las criptas con órgano y coro, el cementerio con caja de música, lo gótico con clavecín, el pantano con clarinete, la costa y el mar con ritmo de olas, los piratas con una canción de taberna, el abismo con cantos de ballena, el desierto con oud y darbuka, lo arcano y los sueños con campanas, el cielo con flauta, el espacio con sintetizador, el volcán y el infierno con coro y tambores de guerra, la selva con marimba, las máquinas y fábricas con secuencias, los portales con escalas raras.
- **Cada canción tiene sus instrumentos, su ritmo y su escala**, y se va turnando: la melodía, la melodía con otro instrumento y un rato de descanso.
- **De noche** suena la misma canción de la zona, más lenta, más grave y sin batería.
- **En la pelea y con los jefes** la melodía la toca el instrumento de la zona (en el desierto, la caña; en la cripta, el órgano…).
- Las reglas no cambian.

## Versión 3.42.0: criaturas que se coordinan y pelean según su especie

- **Se coordinan:** cuando vienen varias que piensan, la más lista marca a uno (vos, tu mascota o, en grupo, un compañero) y las demás le pegan todas juntas. En la crónica sale "marca a ... : le pegan todas juntas". Al que quedó aturdido, dormido, agarrado o en el suelo lo aprovechan.
- **Cuidan a sus heridas:** una compañera se pone delante de la que está muy mal (+2 de defensa por 2 turnos). La que está muy herida y tiene un curandero al lado retrocede y se cubre (+3 de defensa) para que la curen. El curandero sigue curando primero a la peor.
- **Cada especie pelea a su manera:**
  - *Cazadora* (bestias y reptiles): va contra el más herido y lo remata; si tu mascota está mal, va por ella.
  - *Enjambre* (insectos): siempre que son varias te rodean (+1 de precisión).
  - *Implacable* (no muertos): no se olvida de lo que aprendió de vos y casi no mira a tu mascota.
  - *Táctica* (humanoides): va primero contra el mago y el que cura, y cubre a los suyos.
  - *Hechicera* (magos, seres de luz y hadas): prefiere sus hechizos.
  - *Rompe armaduras* (gigantes y gólems): encuentra el hueco de la armadura más rápido.
  - *Orgullosa* (dragones): va contra el más fuerte del grupo.
  - *Cruel* (demonios y aberraciones): va contra el más débil y el que tiene miedo.
  - *Acechadora* (espíritus): usa más el miedo, la ceguera y el sueño.
  - *Bruta* (las demás): pega a lo que tiene más cerca.
- **Dónde se ve:** pasando el mouse por la tarjeta de la criatura en la pelea ("Cómo pelea") y en el bestiario, arriba de sus habilidades.
- Cuánto más difícil (simulador): entre 1 y 5 puntos menos de victorias. Son más listas, pero no más fuertes.
- Jugar en grupo: cambiaron las reglas, así que los dos tienen que tener esta versión.

## Versión 3.41.0: cada criatura, hechizo y golpe con su sonido

- **Cada criatura tiene su voz**: los lobos ladran y aúllan, los osos y leones rugen, los dragones braman, las ratas y murciélagos chillan, las arañas y escorpiones chasquean, las serpientes sisean, los zombis gimen, los esqueletos traquetean, los fantasmas lloran, los demonios gruñen grave y feo, los gólems y robots suenan a metal, los slimes chapotean, las criaturas del mar burbujean, los ángeles cantan, las hadas se ríen, los goblins chillan, los vampiros y liches se ríen con eco… Amenazan antes de atacar, se quejan cuando les pegás y cada una cae a su manera. Cada criatura tiene un tono un poco distinto, y las grandes y los jefes suenan más graves.
- **Cada hechizo con su firma**: la bola de fuego viaja y explota, los rayos y dardos silban, los alientos rugen, el trueno retumba, la ventisca y las lluvias caen de a muchas, drenar vida chupa y late, las maldiciones susurran, las enredaderas crujen, la singularidad se traga el sonido, lo lunar y estelar brilla, lo divino canta en coro, lo de plasma hace "piu". Escudos, prisa, furia, invisibilidad y suerte también suenan distinto. Las curas grandes traen coro.
- **El golpe suena según contra qué pegás**: metal (gólems, armaduras, robots), hueso (esqueletos), babosa, fantasma (pasa de largo), madera (árboles) y piedra.
- **Tus armas**: el arco hace vibrar la cuerda, la ballesta cruje, las armas de fuego truenan y las espadas cantan al pegar. Tu héroe se queja cuando le pegan (más grave si es enano u orco, más agudo si es elfo o mediano).
- **Situaciones**: al empezar una pelea suena un golpe de tambor y la criatura se hace oír; con un jefe suena un gong y el jefe ruge. Con poca vida (menos de un cuarto) se escucha tu corazón.
- Las reglas no cambian.

## Versión 3.40.0: el Pueblo Inicial en el centro del mapa

- **Un solo jefe por lugar:** en el Abismo de las Sombras había dos guaridas y ahora hay una sola. La **Cumbre de la Tormenta** se alcanza desde las **Ruinas Celestes**, el **Remolino del Kraken** desde el **Mar de las Calaveras**, la **Cima Estelar** desde el **Nido de Dragones** y el **Cubil de la Tarrasca** solo desde el **Desierto**.
- **El mapa rearmado desde el medio:** el **Pueblo Inicial** está en el centro y el resto se ubica alrededor según cómo se conecta. Las Tierras Altas quedan al este, el Mar del Sur abajo a la izquierda, el Cielo y el Espacio arriba, el Infierno abajo y el Futuro abajo a la derecha. El Pasado es una isla al oeste, a la que se llega por la grieta.
- **Tierras con fronteras:** cada tierra tiene la forma de sus lugares y sus caminos, ya no es un rectángulo. Entre dos tierras hay una frontera de línea cortada y alrededor de todo, la costa y el mar. Sacamos la línea blanca entre las Tierras Bajas y las Altas.
- Si habías movido lugares con el editor, vuelven a su lugar nuevo. Las zonas nuevas que creaste se ubican solas al lado de un vecino.
- En grupo: **actualicen los dos**, porque cambió la versión del grupo (cambiaron los caminos de los jefes).

## Versión 3.39.4: Tierras Altas con más aire

- **Las Tierras Altas estaban saturadas**: ahora son mucho más anchas (el mapa creció hacia la derecha y el Futuro y el Espacio se corrieron).
- **Los jefes ya no se amontonan**: cada guarida (las de corona) queda separada de las otras, aunque salgan del mismo lugar.
- Todo lo demás sigue igual: caminos, distancias y niveles. Si habías movido zonas con el editor, se acomodan solas.

## Versión 3.39.3: cada lugar al lado de sus vecinos

- **Las grietas, junto a su tierra:** la **Grieta del Pasado** ahora sale de la **Fortaleza Caída** (al oeste, pegada a la Era de los Dinosaurios) y la **Grieta del Futuro** sale del **Desierto de Cristal** (al este, pegada al Mundo de las Máquinas). Antes salían del Bastión del Alba y de la Ciénaga Primordial, en el medio del mapa. Seren te sigue dando las misiones en el Bastión.
- **Todo el mapa rearmado según cómo se conecta:** cada lugar quedó cerca de los lugares a los que lleva, los caminos son más cortos y parejos, ninguno pasa por encima de otro lugar y no quedan lugares pegados. Solo queda un cruce de caminos, cerca del Desierto de Cristal.
- El Infierno subió un poco para que no quede tanto vacío entre el mar y el Infierno.
- En grupo: **actualicen los dos** (cambió la versión del grupo, porque cambiaron los caminos de las grietas).

## Versión 3.39.2: los lugares reacomodados

- **Reacomodé los lugares del mapa** para que se lea mejor: ningún camino se cruza con otro, ningún camino pasa por encima de un lugar y no quedan lugares pegados.
- Los que más se movieron: Cumbre del Mundo (más arriba, cerca del Cielo y el Espacio), el Palacio de las Sombras, la Cumbre de la Tormenta, el Nido de la Reina Araña y el Desierto de Cristal. El resto quedó cerca de donde estaba.
- Caminos, distancias y niveles: iguales.

## Versión 3.39.1: el mapa más natural y con más aire

- **Las tierras de alrededor ya no parecen recortes**: el Pasado, el Futuro, el Cielo, el Espacio y el Infierno tienen orillas que ondulan, como un mapa dibujado a mano, con un borde en tinta y el color que se desvanece suave.
- **Las Tierras Bajas y Altas tienen más aire**: los lugares están más separados (un 30 % más a lo ancho y un 45 % más a lo alto), así los nombres no se pisan.
- Abajo a la izquierda, el **Mar del Sur** sigue al mar de las Tierras Bajas, con olas.
- La línea de puntos de las grietas es más suave y solo aparece cuando ya conocés las dos puntas (antes cruzaba todo el mapa).
- Caminos, distancias y niveles: iguales. Si habías movido zonas con el editor, se acomodan solas.

## Versión 3.39.0: el mapa crece para todos lados

- **El mapa ya no crece solo hacia la derecha.** Ahora es más cuadrado y cada tierra está en su lado:
  - Al medio, las **Tierras Bajas** (donde empezás) y las **Tierras Altas**, igual que antes.
  - A la izquierda, **El Pasado** (la Era de los Dinosaurios). A la derecha, **El Futuro** (el Mundo de las Máquinas).
  - Arriba, **El Cielo**, y en la esquina de arriba a la derecha, **El Espacio**.
  - Abajo, el **Mar del Sur** y **El Infierno**.
- Los caminos, las distancias y los niveles no cambian: solo dónde se dibuja cada lugar. Las grietas siguen saltando con su línea de puntos que brilla.
- El mapa arranca mostrando lo que conocés. El botón del mapa (abajo a la derecha) aleja hasta ver casi todo; en el celular entra mucho más que antes.
- El editor usa el mapa nuevo. Si habías movido zonas con el editor, se acomodan solas.
- En grupo: no cambió la versión del grupo, pero actualicen los dos.

## Versión 3.38.0: las grietas del pasado y del futuro

- **Dos grietas nuevas en el mapa.** El mapa se agranda a la derecha, pasando el Cielo, el Espacio y el Infierno, con dos tierras nuevas pintadas: **La Era de los Dinosaurios** (arriba) y **El Mundo de las Máquinas** (abajo).
  - **Grieta del Pasado** (al lado del Bastión del Alba, nivel 12): se abre cuando terminás con el Heraldo de la Ceniza. Lleva al **Campamento del Ámbar**, la **Selva de Helechos**, el **Pantano de Brea**, el **Valle de los Volcanes** y el **Nido del Tirano**. Nivel 12 a 16.
  - **Grieta del Futuro** (al sur de la Ciénaga Primordial, nivel 17): se abre cuando cae el Gólem Primordial. Lleva al **Refugio de la Resistencia**, la **Ciudad en Ruinas**, la **Fábrica sin Fin**, la **Torre de Datos** y el **Núcleo Omega**. Nivel 17 a 20.
  - Mientras están cerradas se ven con candado. Dios, Satanás y la Colmena siguen siendo lo más fuerte del juego (nivel 25).
- **22 criaturas nuevas**, con dibujo animado: compsognato, velocirraptor, raptor alfa, dilofosaurio, pterodáctilo, triceratops, estegosaurio, anquilosaurio, espinosaurio, braquiosaurio y cazador de la tribu; dron cazador, perro robot, nanoenjambre, androide soldado, araña mecánica, tanque oruga, mech de guerra, virus de la IA y exterminador.
- **Dos jefes nuevos** con su escena: el **Tiranosaurio Rey** (nivel 16, con corona y raptores) y **OMEGA** (nivel 20, la IA que manda a las máquinas, llama drones y apaga tu magia).
- **Gente nueva:** Lía la exploradora, Ruk el cazador y Yara la chamana en el campamento; Kael el comandante, Nova la ingeniera y Ada la médica en el refugio. Venden armas y armaduras de hueso de dinosaurio (nivel 15) y de plasma (nivel 19), comida y pociones.
- **10 misiones nuevas** (aparte de la historia principal): 5 del pasado y 5 del futuro, que las empieza Seren en el Bastión del Alba. Al final se descubre que las dos grietas están conectadas… y siguen abiertas.
- Fondos de pelea nuevos (selva, ciudad de las máquinas, fábrica) y sonidos de cada lugar.
- **Partidas que ya existían:** no se rompen. Si ya ibas más adelante en la historia, las grietas ya están abiertas.
- En grupo: actualicen los dos (cambió la versión del grupo).
- Medido: el Tiranosaurio Rey queda parejo con el Gólem Primordial y OMEGA un poco más difícil que Alamuerte (es el final del futuro). Los dinos fuertes de nivel 14 a 16 se bajaron un poco para que las peleas del nivel 15 queden como antes (equilibrio y hordas dentro del azar).

## Versión 3.37.0: misiones de principio a fin, con jefes

- **La historia ahora tiene 28 capítulos** y va del nivel 1 al 25, sin huecos:
  - Después de los kobolds, Grimbold te manda contra el **Rey Goblin**.
  - Después del sueño, Sylveth te pide dormir al **Ent Anciano**.
  - Después del Lich, Seren (Bastión del Alba) te manda contra los **cuatro guardianes** de Alamuerte: **Fénix Ancestral**, **Rey de la Escarcha**, **Gólem Primordial** y **Reina de las Sombras**. Recién ahí va **Alamuerte** (nivel 21).
  - Después: el **Devorador de Mundos** (con las cuatro reliquias de los guardianes) y los tres caminos: **Satanás**, la **Mente Colmena** y **Dios**.
  - La historia no termina: al final se abren dos grietas en el cielo (bestias antiguas y máquinas). Sigue en otra actualización.
- **Contratos de jefes**: 15 encargos para matar a cada uno de los otros jefes, que los pide alguien que vive cerca (Reina Araña, Leviatán, Kitsune, Archimago, Balrog, Kraken, Tarrasca, Cthulhu, Demonio mayor, Señor vampiro, Hidra, Volibear, Titán, Ysera y Aurelion Sol). En el diario dicen "Contrato de jefe". Ahora la Aldea de los Faroles y el Bastión del Alba también dan misiones.
- Niveles corregidos: varios capítulos decían nivel 1. El Kraken pasó a nivel 11, el Señor vampiro a 10 y la Hidra a 15, y dan más experiencia.
- **Partidas que ya existían:** no se rompen. Si ya ibas más adelante, los capítulos nuevos que quedaron atrás (Rey Goblin, Ent, guardianes) igual se ofrecen, pero son opcionales. Si ya habías matado a Alamuerte, Seren te espera con el Devorador.
- En grupo cada uno tiene sus misiones, como siempre. Actualicen los dos.

## Versión 3.36.1: el narrador, arriba

- **El parlante del narrador va en la barra de arriba**, al lado de la nota de música: se prende o apaga desde cualquier pantalla. Se sacó de la cabecera del lugar y del viaje (en las escenas sigue estando).
- Las reglas no cambian.

## Versión 3.36.0: varios personajes por cuenta

- **Tus personajes**: una cuenta puede tener hasta 6 personajes, cada uno con su partida. En el Menú está la lista: con cuál estás jugando, "Jugar" para cambiar a otro y el tachito para borrar uno (pregunta antes).
- **Empezar una nueva partida** reemplaza a "Borrar todo": te lleva a crear otro personaje y los que tenías quedan guardados. En el creador hay un botón "Volver" por si te arrepentís.
- Si estás en un grupo y cambiás de personaje, salís del grupo (te avisa antes). En plena pelea no se puede cambiar.
- **Sacamos Exportar e Importar** del Menú.
- Las partidas de antes siguen andando: tu personaje de siempre es el primero de la lista.
- Las reglas no cambian.

## Versión 3.35.0: el grupo, más simple

- **Se ve claro si tu compañero va con vos**: abajo de su tarjeta hay una franja. Verde "Con vos en (lugar)"; dorada "Acá, por su cuenta" si está en tu mismo lugar pero separado; y si no, "En (lugar)" o "Yendo a (lugar)". La tarjeta del que va con vos tiene borde verde; la del que anda solo, borde de rayitas.
- **Juntarse y separarse sin abrir el panel**: debajo de tu grupo hay un botón directo. Invitado: "Separarme" o "Juntarme con…" (verde, titila). Si está en otro lugar, "Ir a (lugar)" te abre el mapa ahí. El que creó el grupo ahora también puede: "Juntarme con…" (le avisa al otro y se junta solo) y "Separarnos".
- **En el celular**, tu grupo va arriba, justo abajo de tu ficha.
- **Un solo botón de música**: se sacó la nota de la cabecera del lugar y del viaje (queda la de la barra de arriba). El parlante del narrador sigue.
- **Arreglado**: yendo juntos, después de viajar tu compañero aparecía en el mapa en el lugar de antes. Ahora los que van con vos están siempre donde estás vos.
- Cambian los mensajes del grupo: **actualicen los dos** (Ctrl+F5).

## Versión 3.34.0: el Menú y la barra de arriba, nuevos

- **Barra de arriba**: madera oscura con filo dorado, el logo en un escudito, cada botón es una ficha con su ícono (Grupo, Diario, Editor con lápiz) y el **Menú en dorado**.
- **Botón de sonido arriba**: la nota musical prende o apaga todo el sonido desde cualquier pantalla.
- **Menú ordenado en partes**: tu cuenta (con "Salir" al costado), Sonido, Partida y Guardar y cargar. Cada cosa tiene su ícono pixel en un marquito y una línea que dice para qué sirve.
- **Voz y sonido** con interruptor de prender/apagar, y barras de volumen con ícono que se llenan en dorado.
- **Borrar** quedó abajo de todo, aparte, en rojo suave.
- En el celular: la versión va abajo del nombre, los botones son fichas con el nombre abajo y el menú va en una columna.
- Las reglas no cambian.

## Versión 3.33.0: el juego suena

- **Sonidos en la pelea**: el dado al rodar, cada golpe según el arma o la boca (espada, hacha, maza, lanza, daga, flecha, mordida, zarpazo, picotazo, puño, bastón), críticos con estruendo, esquivas, pifias, hechizos por elemento (fuego, hielo, rayo, veneno, luz, oscuridad, arcano), curas, maná, mejoras, estados, aturdido, muertes, invocaciones, domar, huir y pasivas. Al ganar, perder o subir de nivel suena una musiquita.
- **Ambiente por lugar**: viento, olas, pájaros, grillos de noche, gotas en las cuevas, cuervos, ranas en el pantano, campanas en el pueblo, crujidos en el volcán, campanitas en lo mágico… En la pelea baja solo.
- **Música**: se va armando sola y nunca es igual. Cambia según dónde estés (pueblo, campo, noche, lugares oscuros, mágicos, mar, desierto), y hay una para pelear y otra para los jefes.
- **Todo está hecho en el navegador** (WebAudio): no hay archivos de audio.
- **Botón de la nota** al lado del parlante del narrador (en el lugar, el viaje, las escenas y la pelea): prende o apaga todo el sonido.
- **En el Menú**: "Sonido y música" con volumen de música, efectos y ambiente por separado. Queda guardado en esa compu o celular.
- En el celular arranca cuando tocás la pantalla por primera vez. Si cambiás de pestaña se calla.
- Las reglas no cambian.

## Versión 3.32.0: las armaduras mágicas y la Matamuertos hacen lo que dicen

- **Las armaduras mágicas dispersan los hechizos** (Tabardo arcano, túnicas, mantos, vestiduras: las 21 que dicen "mágica"). Los hechizos que te tiran las criaturas te hacen un 25% menos de daño (nunca menos de 1). La crónica dice cuánto dispersó tu armadura. Antes no hacían nada.
- **La Matamuertos pega +3 de daño a los no muertos** (esqueletos, zombis, fantasmas...). Antes les pegaba igual que a todos.
- Las dos cosas aparecen en "Qué te da".
- Cambian reglas: el grupo pide que los dos actualicen.

## Versión 3.31.2: la comida de mascota la venden los que tienen sentido

- **El sabio de la Torre, la boticaria de Velmora y la capitana del Puerto ya no venden comida para animales.** La druida del Santuario sigue con semillas y bayas, pero no carne ni pescado.
- **Nuevos vendedores:** Hilda la almacenera en el Puerto (carnes, pescado, semillas, frutas) y Vasko el montero en Velmora, que cuida los animales de la condesa (carnes, carne de gigante, pescado, semillas, bayas).
- Se sigue consiguiendo en tabernas y posadas (Pueblo inicial, Piedrahonda, Puerto Calavera, Faroles, Bastión). En la Torre del mago no hay: la más cerca es la posada de Faroles.

## Versión 3.31.1: la ficha de armas y armaduras dice todo lo que dan

- **La esquiva de la armadura ahora dice que sube tu Defensa** (el número de tu ficha). Antes decía "esquiva" y no se entendía por qué subía la defensa (por ejemplo, el Tabardo arcano: +2 de armadura y +2 de defensa).
- En la chapita de arriba y en la comparación con lo que tenés puesto también dice "defensa".
- **La mejora del herrero se ve en la ficha**: "Mejorada +2 por el herrero: +1 de armadura y +1 de defensa".
- **Las armas y armaduras grandes avisan que ocupan 2 espacios** en la mochila.
- El maná de las armaduras y armas de mago ahora se ve siempre; si no usás magia, dice que a vos no te sirve.
- Al pasar el mouse por Defensa y Armadura en tu ficha dice cuánto pone tu armadura.
- Nuevo `node tools/efectos-objetos.js`: revisa que cada efecto de armas, armaduras y accesorios se muestre en la ficha. Si se agrega uno nuevo y nadie lo muestra, avisa.
- Las reglas no cambian.

## Versión 3.31.0: las criaturas se mueven y cada una es lo que dice su nombre

- **Todas las criaturas se mueven en loop**, como los personajes de la v3.28: respiran, parpadean, y las que vuelan o flotan aletean y suben y bajan (murciélagos, aves, dragones, polillas, medusas, fantasmas, elementales, el dron). Cada una lleva su propio ritmo, y al caer se quedan quietas.
- **Dibujos corregidos para que sean lo que dice el nombre:**
  - Escarabajo minero: antes era un escorpión; ahora es un escarabajo con caparazón, cuerno y vetas de mineral.
  - Soldado de la colmena: antes escorpión; ahora una hormiga soldado con pinzas y alas.
  - Larva de la colmena: antes serpiente; ahora una larva gorda en anillos.
  - Gusano de arena, de la ciénaga, de cristal y lunar: antes serpientes con lengua; ahora gusanos en anillos que salen de la tierra con boca redonda y dientes.
  - Sanguijuela gigante: antes serpiente; ahora sanguijuela arqueada con ventosa.
  - Calamar y Calamar gigante: antes pulpos; ahora calamares (manto largo con aletas y dos tentáculos largos).
  - Medusa abisal y Medusa estelar: antes fantasmas; ahora medusas con campana y tentáculos.
  - Polilla onírica: antes murciélago; ahora polilla con antenas y ojos dibujados en las alas.
  - Dron explorador: antes un robotito caminando; ahora un dron volador con hélices y lente.
  - Elemental del rayo: ahora una nube de tormenta con rayos. Fuego fatuo: ahora una llamita flotante.
  - Basilisco: antes una naga con tridente; ahora una serpiente grande con corona.
  - Cocatriz: ahora gallo con cresta y cola de serpiente.
  - Ettin: las dos cabezas ahora se ven separadas.
- El editor tiene las formas nuevas (Escarabajo, Hormiga, Gusano, Larva, Calamar, Medusa, Polilla, Dron).
- Es solo para mirar: no cambian reglas.

## Versión 3.30.1: comida para mascotas en todos los pueblos

- **Carne cruda, semillas y pescado fresco se venden en todos los lugares con tienda**: Pueblo inicial, Puerto, Torre del mago, Piedrahonda, Puerto Calavera, Santuario del roble, Velmora, Aldea de los faroles y Bastión del alba. Antes la carne cruda y las semillas estaban solo en el Pueblo inicial y el pescado solo en los dos puertos.
- En el Santuario también hay bayas negras, y en el Bastión carne de gigante (llena más).

## Versión 3.30.0: las mascotas aguantan más sin comer

- **La saciedad depende del tamaño de la criatura** (antes todas tenían 10):
  - Chicas (cuervo, murciélago, rata, búho, araña, gato, halcón, loro, serpiente): **14**.
  - Medianas (zorro, perro, rata gigante, lobo, jabalí, slime, águila, escorpión, sapo, salamandra, polilla, kitsune): **18**.
  - Grandes (tortuga, cangrejo, oso, león, panda, ciervo astral, huargo, unicornio, fénix): **24**.
  - Enormes (tiburón, mantícora, quimera, grifo): **30**.
- Siguen gastando igual: 1 por pelea y 1 cada 2 pasos de viaje. Así una grande aguanta más del doble que antes.
- Las grandes comen bocados más grandes: cada comida les llena más, para no tener que darles el doble.
- La mascota que ya tenés se actualiza sola al entrar y gana la saciedad que le falta.
- En la barra de comida de la mascota (pasando el mouse) dice de qué tamaño es y cuánto aguanta.

## Versión 3.29.0: cada jefe con su lugar en pixel art

- **Los 26 jefes y el Kraken tienen fondo dibujado en pixel art**, como los lugares de la v3.26: la cueva de chatarra del Rey Goblin, la guarida con capullos de la Reina Araña, el claro con troncos gigantes del Ent, la cubierta del barco en la tormenta (Leviatán y Kraken), el santuario con torii y cerezos del Kitsune, la terraza de la torre con libros del Archimago, el mausoleo del Lich, el salón con ventanal y alfombra roja del Vampiro, el puente sobre el fuego del Balrog, el palacio de hielo con aurora del Rey de la Escarcha, el laboratorio de la Mente Colmena, el portón de huesos de Satanás y el resto.
- Lo que se mueve (chispas, hojas, lluvia, murciélagos, rayos, huevos, telas) sigue igual, arriba del dibujo.
- Arreglado: en la v3.26 un jefe que aparecía en un pueblo perdía su fondo.
- Es solo para mirar: no cambian reglas.

## Versión 3.28.3: "Apoyo orbital" una sola vez

- Cuando la nave del alienígena dispara, el cartel "Apoyo orbital" sale una sola vez (antes salía también un "¡Apoyo orbital!" debajo).

## Versión 3.28.2: la nave nodriza en pixel art

- **La nave del alienígena ahora es pixel art,** como el resto del juego: cúpula de vidrio con un alien verde adentro, casco de metal con brillo y sombra, una fila de luces que titilan y tres propulsores abajo.
- Se ve nítida en la compu y en el celular (se dibuja con cuadraditos, no se borronea al agrandar).
- Es solo para mirar: no cambian reglas.

## Versión 3.28.1: ojos parejos

- **Arreglado:** en los personajes jugables, el ojo derecho quedaba un píxel corrido (se notaba en el infernal, el goliat y el orco). Ahora los dos ojos, los colmillos del orco y del vampiro quedan simétricos en todas las razas.

## Versión 3.28.0: personajes que se mueven

- **Las 18 razas jugables ahora se mueven en loop, como un gif:** respiran (los hombros y la cabeza bajan un poquito), parpadean, y algunas tienen su propio movimiento: el hada y el ángel aletean, la cola del dracónido y la del infernal se mueven, al robot le titila el núcleo del pecho, al alienígena la gema del cinto, y alrededor del hada y del ángel brillan chispitas.
- **Dibujos mejorados, cada raza con su detalle:** humano con correa cruzada y bolsita, elfo con diadema dorada y gema verde, enano con trenzas doradas en la barba, orco con hombrera de metal con pinchos, mediano descalzo, gnomo con antiparras, robot con núcleo en el pecho, dracónido con púas en la cola, goliat con tatuajes, infernal con ojos de color, vampiro con cuello alto de capa, minotauro con brazaletes, elfo oscuro con diadema de plata y dríade con flores en el pelo. Todos tienen hebilla en el cinto.
- Se ve en la pelea, la ficha, el grupo, el mapa, la creación del personaje y el celular. Cada personaje arranca el movimiento en un momento distinto para que no se muevan todos juntos. Si caés en la pelea, tu dibujo se queda quieto.
- Solo visual: no cambian reglas.

## Versión 3.27.1: ícono del grupo estirado al votar

- **Arreglado:** en los eventos en grupo, la franja "Fulano ya votó. Te toca elegir." mostraba a la izquierda un dibujo roto y estirado. Era el ícono del grupo, que se estiraba como si fuera el texto. Ahora queda chiquito al lado del texto. Lo mismo pasaba al votar en el camino.

## Versión 3.27.0: mochilas, kit de inicio y oro parejos

- **Comida de arranque pareja:** antes cada raza arrancaba con muy distinta comida (de 9 puntos el humano o el orco a 36 el licántropo). Ahora todas arrancan con lo que les gusta comer y unos 15 puntos (hada y licántropo, 18). Ej.: el elfo con manzanas, el enano con cervezas, el gnomo con galletas, el minotauro con zanahorias, el dracónido con huevos.
- **Pociones según la clase:** todos arrancan con dos pociones de curación. La tercera: los guerreros, otra de curación; los híbridos y magos, una de maná (los híbridos no recuperan maná solos).
- **60 de cobre al empezar** (antes 30, que no alcanzaba ni para una poción de 32).
- **Las monedas ya no ocupan lugar en la mochila:** el dinero se ve arriba de la mochila. Antes cobre, plata y oro podían comerse 3 de los 10 espacios.
- **Mochilas:** la grande pasa de 16 a 18 espacios (antes daba solo 2 más que la reforzada, que cuesta tres veces menos). La avanzada (24) ahora se compra en Velmora (antes no la vendía nadie) y la arcana (32) en el Bastión del Alba (antes estaba en la Torre del Mago, una zona de nivel 3).
- Escalera: básica 10 · reforzada 14 · grande 18 · avanzada 24 · arcana 32.
- Cambian reglas: los dos tienen que actualizar (grupo versión 25).

## Versión 3.26.0: fondos de pelea en pixel art

- **Cada lugar tiene su fondo dibujado:** antes las peleas tenían un degradé con manchas redondas. Ahora el fondo se pinta en pixel art, igual que los personajes: cielo, lejanía, horizonte, piso con textura y cosas a los costados, dejando el medio libre para la pelea.
- 20 fondos: bosque (con sendero y rayos de sol), bosque oscuro (luciérnagas y hongos que brillan), bosque de sangre, campo, pueblo (casitas y molino), cueva (túnel, estalactitas, cristales y antorchas), cripta (nichos con calaveras), cementerio de noche, pantano, costa (mar, barco y palmeras), fondo del mar, montaña nevada, desierto (pirámide y cactus), ruinas, torre arcana (círculo de runas), volcán (lava en el piso), infierno (lago de lava), sueño (islas flotando), cielo (mar de nubes) y espacio (planeta con anillo).
- Se pinta una sola vez por lugar, así no pesa. Los jefes siguen con su escena propia.
- Es solo para mirar: no cambian reglas.

## Versión 3.25.2: la nave va de criatura en criatura

- **La nave del alienígena llega después de tu hechizo:** antes salía al mismo tiempo que tu hechizo y se mezclaba todo. Ahora primero pega tu hechizo, después baja la nave.
- **Va de una criatura a la otra:** se pone encima de cada criatura, le tira el rayo (con su daño), pasa a la siguiente y al final se va volando.
- Los dados de las criaturas esperan a que la nave termine.
- Es solo para mirar: no cambian reglas.

## Versión 3.25.1: la nave del alienígena crece con vos

- **Apoyo orbital escala con el nivel:** además de su dado, la nave suma la mitad de tu poder mágico al blanco y un tercio a cada una de las demás criaturas. El poder mágico sube con el nivel y con tu arma de mago, así que contra criaturas fuertes ya no hace 1 o 3.
- Ejemplo al nivel 20 con el cetro del principio: 2d6+5 al blanco y 6 a las demás (antes 2d6 y 3).
- Medido (todas las pruebas de los magos): el alienígena sube 4 a 7 puntos en los niveles 3 a 15 y 14 en el 25, donde estaba 12 abajo del promedio. Ahora queda en el promedio de los magos.
- Cambian reglas del grupo: VERSION 24. **Actualicen los dos.**

## Versión 3.25.0: cada pasiva de raza se ve en la pelea

- **Revisada la pasiva del alienígena (Apoyo orbital):** anda como dice. Con tu hechizo de daño la nave le pega a tu blanco con su dado y a cada una de las demás criaturas un daño fijo; después espera 3 turnos tuyos y vuelve a disparar (probado: dispara en los turnos 1, 4 y 7).
- **Cada pasiva tiene su dibujo cuando actúa:**
  - Alienígena: la nave nodriza cruza por arriba de la arena y tira un rayo sobre cada criatura.
  - Humano (Determinación): un escudo de luz y "¡En pie!".
  - Elfo (Ojo certero): una mira verde que se cierra sobre el blanco en el crítico.
  - Mediano (Suerte): tréboles, una moneda que gira y "¡Suerte!".
  - Dracónido (Sangre de dragón): una llamarada que va de vos a la criatura.
  - Vampiro (Sed de sangre): gotas de sangre que vuelven a vos; en el Frenesí, murciélagos.
  - Enano (Piel de roca): placas de piedra que frenan el golpe.
  - Orco (Instinto salvaje): aura roja y zarpazos.
  - Robot (Núcleo de sobrecarga): el núcleo brilla y suelta un arco eléctrico.
  - Goliat (Golpe de gigante): el suelo se raja bajo la criatura.
  - Minotauro (Embestida): cuernos y polvo.
  - Gnomo (Ingenio): engranajes que giran.
  - Infernal (Llama interior): fuego violeta del infierno en el blanco.
  - Ángel (Bendición divina): una columna de luz que baja y plumas.
  - Hada (Polvo de hada): un chorro de polvo brillante y "zzz".
  - Licántropo (Sangre lunar): luna llena, aullido y "Forma bestial".
  - Elfo oscuro (Cazador de sombras): humo oscuro sobre la criatura.
  - Dríade (Corteza espinosa): espinas que salen y pinchan al que te pegó.
- Es solo para mirar: no cambian reglas.

## Versión 3.24.2: los jugadores ordenados en la pelea

- **Cada uno con su mascota, juntos:** en grupo, cada héroe va al lado de su mascota (y de lo que invocó), como un equipo. Un equipo nunca se parte entre dos filas. Antes iban todos seguidos y la mascota podía quedar en la otra fila, lejos de su dueño.
- **Tu equipo primero,** con el piso dorado. Los demás tienen el piso plateado.
- **Al equipo que le toca jugar se le ilumina el piso.**
- **Con 4 jugadores que no entran en una fila:** de a dos (2 arriba y 2 abajo), no 3 y 1.
- **En el celular:** un equipo por fila (el héroe y su mascota uno al lado del otro).
- La mascota se ve un poco más chica que su dueño.
- Es solo para mirar: no cambian reglas.

## Versión 3.24.1: jefes en grupo

- **Peleas de jefe en grupo de 3 o 4 (con mascotas):** el jefe va solo arriba, al medio y más grande, y sus criaturas abajo. Antes, con mucha gente, el jefe quedaba chiquito en una punta y las crías de la Reina Araña colgaban encima de las otras tarjetas.
- Si sobra lugar arriba (jefe sin criaturas), el jefe crece; si no entra, se achica.
- Probado con grupo de 4, todos con mascota, en la compu y en el celular.
- Es solo para mirar: no cambian reglas.

## Versión 3.24.0: cada jefe con su propia pelea

- **Los 26 jefes (además del Kraken) tienen su propia arena:** el lugar, cosas que se mueven en el fondo, cómo se para el jefe y dónde van sus criaturas. Algunos ejemplos:
  - *Rey Goblin:* sentado en su trono de chatarra, con antorchas; sus goblins a los costados.
  - *Reina Araña:* telas gigantes y huevos; sus crías cuelgan del techo con su hilo.
  - *Kitsune:* nueve fuegos en arco detrás de ella, uno prendido por cada cola que tiene.
  - *Archimago:* flota sobre un círculo de runas que gira, con libros volando; sus aprendices flotan a los lados.
  - *Señor vampiro:* ventanal con la luna, velas y murciélagos. *Balrog:* en un puente sobre un abismo de fuego.
  - *Leviatán, Cthulhu e Hidra:* metidos en el agua (mar en tormenta, ciudad hundida con ojos que se abren, pantano).
  - *Reina de las Sombras:* todo oscuro menos una vela; sus súbditos son sombras. *Titán:* con nubes a la cintura.
  - *Aurelion Sol:* cielo de estrellas y estrellas fugaces. *El Devorador:* un planeta a medio comer y todo se va para adentro.
  - *Dios:* rayos de luz que giran y aureola. *Satanás:* trono de huesos y la puerta del infierno. *Mente Colmena:* adentro de su tanque.
- **Cuando se enfurece, el lugar cambia:** la luna se pone roja, los ojos de Cthulhu se vuelven rojos, el tanque de la Mente Colmena se raja y suenan alarmas, la tierra de Alamuerte tiembla, etc.
- **Presentación al empezar:** el nombre del jefe y una frase, unos segundos (tocá para saltarla).
- **En el celular:** el jefe arriba, grande, y sus criaturas abajo.
- Es solo para mirar: no cambian reglas, no hace falta que el grupo actualice a la vez (igual conviene).

## Versión 3.23.4: Manto de oscuridad le pega a 3

- **Manto de oscuridad (elfo oscuro):** ya no le pega a todos los enemigos, solo a 3: tu blanco y dos más. Si hay 3 o menos, les pega a todos.
- El texto del hechizo ahora dice "a 3" (en la ficha, el libro de hechizos y la pelea).
- Cambian reglas del grupo: actualicen los dos (Ctrl+F5).

## Versión 3.23.3: el Kraken es una sola criatura

- **El Kraken y sus tentáculos van juntos:** el Kraken queda al medio, grande y medio tapado por el agua, y los tentáculos salen del agua a los dos lados, en arco (los de cerca, más arriba). Antes cada tentáculo era una tarjeta suelta en fila.
- **Tarjetas chicas para los tentáculos:** su letra y su vida. Precisión, daño, armadura y velocidad salen al pasar el mouse por encima. Se apuntan igual, tocándolos.
- **Tentáculo cortado:** queda solo el agua moviéndose en su lugar, así los otros no se corren.
- **En el celular:** el Kraken arriba y los tentáculos abajo, de a cuatro por fila (A B C D / E F G H).
- Cuando cortás todos y sale a la superficie, se ve como antes (grande, como cualquier jefe).
- No cambian reglas: no hace falta que el grupo actualice a la vez (igual conviene).

## Versión 3.23.2: los efectos se acumulan

- **Todos los efectos se acumulan:** si a alguien le volvés a poner el mismo efecto, suma una carga (hasta 3). Se ve en la chapita como x2 o x3, y la crónica lo cuenta ("sufre veneno (x2)").
  - *Veneno, fuego y sangrado:* el daño por turno se suma (veneno de 2 tres veces = 6 por turno). Sangrado y veneno ya no salen en chapitas sueltas: es una sola con su x.
  - *Maldición, expuesto, desequilibrado, envalentonado y en guardia:* el número se multiplica por las cargas.
  - *Frío, ceguera, derribado, miedo, atrapado y ácido:* suben la mitad por cada carga de más (frío x3: −4 de defensa y −2 de precisión).
  - *Choque:* cada carga suma chance de quedar aturdido.
  - *Aturdido, silencio y herida maldita:* cada carga suma un turno (a los jefes, igual, solo un turno de aturdido).
  - *Mejoras* (pociones, hechizos de escuela, técnicas, el ánimo de la mascota): tomar o lanzar la misma otra vez multiplica lo que da. Robar vida y espinas suben la mitad; esquivar el próximo golpe y la ventaja no se multiplican.
  - Al volver a ponerlo, los turnos se renuevan.
- Medido con las herramientas de equilibrio: no cambió nada fuera del azar.
- Jugar en grupo: cambiaron las reglas, así que los dos tienen que tener esta versión.

## Versión 3.23.1: criaturas más inteligentes contra los que se defienden bien

Antes, si tenías mucha defensa o mucha armadura, las criaturas seguían pegando igual y casi siempre fallaban o no te hacían nada. Ahora se dan cuenta y cambian:

- **Te estudian:** cada ronda que les esquivás ganan +1 de precisión contra vos (los animales hasta +1, las que piensan un poco hasta +2, las listas y los magos hasta +3). Cuando te aciertan pierden 1. En la crónica sale "te estudia: ya adivina para dónde vas a esquivar".
- **Buscan el hueco de la armadura:** si tu armadura les para la mitad del golpe o más, el próximo va a una juntura y no cuenta parte de tu armadura (un cuarto, la mitad o tres cuartos según cuán listas son).
- **Te rodean:** si de frente casi no te pueden pegar y son varias, se abren y te atacan por los costados (+1 de precisión).
- **Cambian de plan:** contra el que no le pueden pegar usan más alientos, hechizos, temblores, golpes que atraviesan la armadura y estados (lo que no depende de tu defensa). Las que piensan usan sus habilidades más seguido, y se cubren cuando están mal heridas.
- **Van contra el más fácil:** si a vos no te pueden pegar, le pegan más a tu mascota; en grupo eligen al compañero al que sí le pueden acertar.
- Los jefes te estudian un poco menos (ya pegan fuerte), y las ráfagas y las tres cabezas de la Hidra no buscan el hueco.
- Cuánto más difícil (simulador): en las rachas de peleas, entre 2 y 12 puntos menos de victorias; con equipo muy bueno (más defensa y armadura), unos 5 puntos menos; contra muchas criaturas juntas, unos 10 a 20.
- Jugar en grupo: cambiaron las reglas, así que los dos tienen que tener esta versión.

## Versión 3.23.0: escenas que siguen y puntos de explorar

- **Historias en varios pasos:** muchas escenas ya no terminan en un click. Lo que elegís abre otro paso (subir la torre del mago piso por piso, seguir un mapa en una botella, rescatar a un chico perdido, escoltar una caravana, las tres pruebas del círculo de piedras...). 8 historias nuevas para ir solo y 4 para el grupo (un puente caído, el guardián de piedra, las fiestas del pueblo, un barco encallado). En grupo se vota en cada paso.
- **Escenas de antes, mejoradas:** 15 escenas que ya existían ahora tienen un paso más (el cofre con fondo falso, el ermitaño que te enseña, la granja del perro perdido, la sala detrás de la puerta de palancas, la bestia que vuelve a buscarlos...).
- **Puntos de explorar:** algunas historias te dejan +1 para siempre en Fuerza, Agilidad, Ingenio, Puntería o Suerte. Y lograr una tirada muy difícil (30% o menos) es una **hazaña**: +1 en ese número. Hasta +3 en cada uno; se ve en "Tus números al explorar".
- **Ventana nueva:** el paisaje del lugar arriba, qué tipo de escena es (suceso, historia, en grupo, criatura), los pasos de la historia con puntitos y lo que ya elegiste, y cada opción muestra con iconos qué puede salir bien y qué mal (monedas, botín, herida, pelea, +1 para siempre). Color al costado según el número que pide. La barra de votar ya no corta el texto.
- Party: versión 20 (actualicen los dos).

## Versión 3.22.3: inicio sin scroll y barra del grupo nueva

- **Nueva aventura entra entera:** en la compu (también con Windows al 125%, unos 1536x730) se ve todo sin bajar: las razas, la ficha y "Comenzar". La ficha está más apretada: los cuatro números en una fila, la escuela pasó a la derecha y lo que arranca con vos, a la izquierda. Si la pantalla es muy baja, scrollea solo la ficha por dentro y el botón queda siempre abajo a la vista.
- **Tu grupo:** cada compañero tiene su tarjetita oscura como la de tu personaje: medallón dorado con el nivel (y su marco de Lucirse), nombre, raza, si está con vos o lejos, su mascota en un circulito con su vida, y vida y maná con números.

## Versión 3.21.7: nivel de las criaturas y Vigor

- **Nivel de las criaturas:** las tarjetas de los enemigos muestran su "Nv", igual que las de tus compañeros, también cuando hay mucha gente en la pelea (antes se escondía para que entrara el nombre).
- **Estados sin tapar:** el veneno, el fuego y los demás van a la izquierda del dado de dificultad y, si son muchos, bajan a una segunda fila. Antes se metían abajo del dado. En el celular también.
- **Vigor (estado nuevo):** la criatura gana vida máxima de más, y esa vida, por 4 turnos. Al terminar, la vida de más se va. Se ve como un corazón verde sobre la criatura.
  - *Vigor* (una vez por pelea, cuando ya lo lastimaron): un quinto más de vida. Lo usan los guerreros grandes: Orco, Hobgoblin, Ogro, Minotauro, Ettin, Cíclope, Contramaestre, Capitán pirata, Caballero de la muerte y Titán.
  - *Bendición de vida* (una vez por pelea): los curanderos se la dan a todo su grupo (un poco menos de vida cada uno). Dríade, Ciervo astral, Unicornio, Sacerdote profundo, Cultista del dragón, Gran sacerdote del dragón, Principado y Virtud.
- Las herramientas de equilibrio (tools/) andan de nuevo con el ?v= de la versión.
- Jugar en grupo: cambiaron las reglas, así que los dos tienen que tener esta versión.

## Versión 3.21.6: dónde vive tu maestro

- **En la ficha:** al lado de la pasiva hay una chapita "Tu maestro: (lugar)". Tocándola se abre el mapa con esa zona elegida.
- **En Tus hechizos / Tus técnicas:** una tarjeta con la cara de tu maestro, su nombre, dónde vive y el botón "Ver en el mapa".
- **En el Diario (Misiones):** "Maestros de raza" con el tuyo arriba y la lista de los 18 (raza, maestro y lugar).
- **En el mapa:** la zona de tu maestro lleva un libro dorado (espadas si tu raza aprende técnicas). Aunque todavía no hayas llegado, se ve su nombre, el nivel y quién vive ahí.

## Versión 3.21.5: que el celular se actualice

- El celular se quedaba con la versión vieja guardada. Ahora cada versión le avisa al navegador que baje los archivos nuevos, así la tarjeta grande del personaje aparece arriba sin tener que borrar nada.

## Versión 3.21.4: el juego en el celular

- **La página entra en la pantalla:** la cabecera (Grupo, Diario, Menú) era más ancha que el teléfono, así que el celular achicaba todo y quedaba una franja oscura a la derecha. Ahora los botones van con su dibujo y el nombre chiquito abajo, y todo entra justo.
- **Sin el personaje repetido:** arriba de todo va la cabecera grande de tu ficha (retrato con el nivel, raza y clase, la pasiva, y las barras de vida, maná, comida y experiencia). La franja chica de antes se fue, y la ficha de abajo sigue con tus números, el equipo y la mochila.
- **La crónica de arriba:** en el celular muestra solo la última, con el texto entero en dos renglones (antes salían puntitos).
- **Las criaturas "???":** la silueta se dibuja en el dibujo mismo; en el iPhone se veían vacías.
- **Pequeñas cosas:** las chapitas del pueblo ya no quedan abajo del botón del sonido, y las pestañas del Diario entran en la pantalla.

## Versión 3.21.3: tienda ordenada, ficha del objeto nueva y mejoras más caras

- **Tienda:** el dibujo de cada cosa queda centrado en su círculo, y las etiquetas "Te encanta", "Rinde poco" y "No come" van al lado del precio: ya no tapan el nombre.
- **La ficha del objeto, nueva:** cabecera oscura con el dibujo en un medallón que brilla del color de la rareza, el nombre grande y los datos en chapitas (rareza, tipo, nivel, daño). Abajo, la descripción en un globo y "Qué te da" y "Para qué sirve" en tarjetas; el precio de venta en una chapita al lado de los botones.
- **Mejorar en el herrero cuesta bastante más** (además de las Gemas de temple): +1 pide el doble del valor de la pieza (mínimo 1 de plata), +2 cuatro veces (mínimo 2 y media), +3 siete veces (mínimo 5), +4 once veces (mínimo 9) y +5 dieciséis veces (mínimo 15).

## Versión 3.21.2: la pantalla del final de la pelea, más linda

- **Arriba, una cabecera oscura** con el paisaje del lugar donde peleaste: el trofeo (o la calavera) en un medallón dorado con rayos de luz, y el título grande.
- **El campo de batalla:** tu personaje (y tu mascota, y en grupo tus compañeros) parado y festejando de un lado; las criaturas caídas, grises, del otro. Si perdés, el que queda gris sos vos.
- **Lo que ganaste** va en fichas con relieve (la rareza se ve en una rayita de color) y abajo, la barra de experiencia con lo que te falta para el próximo nivel.
- **Viaje:** el botón "Seguir hacia..." ya no se corta con nombres largos (baja de renglón).

## Versión 3.21.1: la parte de abajo del viaje, a la altura de la cabecera

- **El escenario es un panel oscuro** con el paisaje de la zona al fondo (de la que saliste hasta la mitad del camino, después la del destino). De noche se prenden las luces.
- **Las criaturas salen grandes y paradas en el suelo**, con su sombra y respirando. El título del encuentro va arriba y los botones abajo.
- La gente del camino (mercader, herido, bandidos) también aparece parada en el escenario; lo que dicen va en un globo.
- **La bitácora ahora es un diario de viaje:** una línea de tiempo con el paso en que pasó cada cosa, un círculo de color según qué fue (criatura, hallazgo, peligro, gente) y lo último resaltado. Abajo de todo, de dónde saliste.

## Versión 3.21.0: gente en el camino (`js/systems/gente.js`)

Viajando, a veces te cruzás con alguien y tenés que decidir qué hacer. El viaje no sigue (ni se puede dar la vuelta) hasta que elijas.

- **Mercader ambulante:** te ofrece dos cosas (pociones, comida, a veces una Hierba de la vida). Algunas están baratas y otras caras: fijate la etiqueta. Comprás lo que quieras y seguís.
- **Herido en el camino:** le podés dar una poción de vida o compartir tu comida (6). Te lo agradece con monedas y experiencia. En zonas con bandidos, a veces es una trampa: se levanta riendo y te atacan primero (no perdés lo que ibas a darle).
- **Bandidos:** te cobran peaje. Pagás, peleás o intentás escaparte (con la misma tirada que para esquivar criaturas; si te ven, atacan primero). Solo aparecen en zonas no tan bravas.
- Sale más o menos una persona cada uno o dos viajes, nunca dos seguidas.
- **En grupo:** cualquiera puede elegir. Si hay que pagar o dar algo, lo pone el que tocó el botón (el peaje lo paga por todos).
- Cambian las reglas del grupo: **los dos tienen que actualizar** (versión 17).

## Versión 3.20.4: sin comidas, gemas más caras y un viaje más lindo

- **Se quitaron las comidas especiales de la posada.** Quedan la cama y el plato caliente de siempre.
- **La Gema de temple cuesta 10 de plata en los herreros** (antes 1 de plata y 50 de cobre). Si la vendés te siguen dando 25 de cobre, y la siguen dejando las criaturas élite y los jefes.
- **La pantalla de viaje, nueva:**
  - Arriba, una cabecera oscura con el paisaje del lugar de donde salís y del que vas: mientras avanzás, uno se apaga y el otro aparece. De noche se prenden las luces.
  - Tu personaje camina por un sendero de tierra, en un medallón; los hitos son rombos que se prenden al pasarlos.
  - Origen y destino en medallones dorados; el destino brilla más cuanto más cerca estás.
  - Lo que pasa en el camino y la bitácora van en tarjetas con relieve, con los dibujos en círculos.
- **En el celular** lo que pasa en el camino ya no queda aplastado por la bitácora: va uno arriba del otro.

## Versión 3.20.3: sin carruaje, y la ventana de los habitantes más linda (`css/habitante.css`)

- **Se quitó el carruaje.** Saltar de un pueblo a otro pagando rompía las ganas de explorar: ahora hay que ir caminando otra vez.
- **La ventana de cada habitante** tiene el paisaje de su lugar detrás de la cabecera, el retrato en un medallón dorado y su oficio en una chapita.
- Lo que dice va en un globo con comillas, y las pestañas (Hablar, Comprar, Vender, Alquimia, Posada...) son botones; la elegida resalta.
- **Comprar:** cada cosa en una ficha con su dibujo en un círculo y una rayita del color de la rareza; la ficha de la derecha tiene marco dorado.
- **Vender, Alquimia, Posada, Mejorar:** filas con relieve, el precio en una chapita y los dibujos en medallones.
- Las comidas quedan igual por ahora.

## Versión 3.20.2: cada lugar con su paisaje (`js/views/escenas.js`)

- **La cabecera de cada lugar tiene una silueta al fondo** según el tipo de zona: casas con ventanas en los pueblos, pinos en el bosque, robles en el santuario, tumbas y un árbol seco en el cementerio, arcos en las catacumbas, picos nevados en la montaña, un faro y un barco en la costa, torres en la Torre del Mago, castillo en Velmora, dunas y una pirámide en el desierto, columnas rotas en las ruinas, estalactitas en las cuevas, el volcán con lava, púas y llamas en el infierno, nubes e islas en el cielo, un planeta y estrellas en el espacio...
- Cada lugar sale un poco distinto aunque sea del mismo tipo.
- **De noche se prenden las luces:** las ventanas, los faroles, la lava y los cristales brillan más.
- La silueta se va apagando hacia la izquierda para que el texto se lea bien.

## Versión 3.20.1: la pantalla del pueblo, más linda (`css/pueblo.css`)

- **La cabecera del lugar** tiene un marco dorado finito, el dibujo en un medallón que brilla (de noche, con luz azulada) y una línea dorada debajo del nombre.
- **Descansar, Viajar y Explorar:** el dibujo en un medallón con borde dorado y una flechita a la derecha que se mueve al pasar el mouse.
- **Habitantes:** el retrato en un medallón redondo y lo que ofrece cada uno en chapitas con dibujo (Comercia, Forja, Mejora, Alquimia, Posada, Carruaje, Lucirse, Encargos). Si son muchas, muestra dos y "+N"; al pasar el mouse, la lista entera.
- **Misiones:** cada una con una barrita de avance (por ejemplo 1/3) y el título entero.

## Versión 3.20.0: en qué gastar la plata (`js/systems/oficios.js`, `css/oficios.css`)

**Los dos tienen que actualizar:** cambió la versión del grupo (16), porque el equipo mejorado cuenta en la pelea.

### Herrero: mejorar el arma y la armadura (pestaña "Mejorar")
- Los herreros (Druss en el Puerto, Grimbold en Piedrahonda y Brunhild en el Bastión) mejoran lo que tenés puesto, de +1 a +5.
- **Es caro a propósito:** cada nivel pide monedas (cada vez más, según lo que vale la pieza: llegar a +5 sale unas 15 veces su precio) y **Gemas de temple** (1, 2, 3, 4 y 5: quince en total).
- **La Gema de temple** la venden los herreros (1 plata 50) y a veces la dejan las criaturas élite (12%) y los jefes (35%).
- **Cada + da un punto:** el arma suma precisión en +1, +3 y +4 y daño en +2 y +5; la armadura, defensa y armadura igual.
- **Según tu nivel:** +1 desde el nivel 5, +2 desde el 9, +3 desde el 13, +4 desde el 17 y +5 desde el 21. Así no se rompe el equilibrio al principio, que es cuando un punto pesa más.
- La mejora queda en esa pieza aunque la guardes. En el equipo de la barra se ve el "+N" en la esquina.

### Posada: comidas de la casa
- Además del plato caliente, cada posada tiene cuatro comidas: **Guiso del cazador** (+1 de daño), **Sopa espesa** (+1 de armadura), **Pastel de miel** (+1 de precisión) y el **Banquete de la casa** (las tres juntas, mucho más caro).
- Llenan la comida y duran un día entero del juego. Una por vez: la nueva reemplaza a la anterior.

### Carruaje (pestaña en cada posada)
- Te lleva a cualquier pueblo que ya conozcas, sin peleas en el camino. Pasa el tiempo pero llegás entero.
- El precio depende de cuán lejos queda y de lo peligrosa que es la zona.
- En grupo lo toma el anfitrión, paga él y viajan todos.

### Lucirse (pestaña en los mercaderes)
- **Marcos para tu retrato:** bronce, plata, esmeralda, zafiro, rubí, amatista, obsidiana y estelar (este último brilla, desde el nivel 15).
- **Títulos** que van debajo de tu nombre: "de los Caminos", "Sin Miedo", "Corazón de Hierro"... hasta "Leyenda Viva" (nivel 18).
- No te hacen más fuerte. Tu compañero de grupo ve tu marco.

### Barra de la derecha
- **Los números que suben se ven en verde y los que bajan, en rojo** (con una flechita). Al pasar el mouse dice cuánto y por qué (equipo, herrero, comida, el peso...).
- Se fue el cartel "Arma de mago: +2 de poder mágico..." (ahora es la Magia en verde). Solo queda el aviso cuando el arma no te sirve.
- Se fue la barrita de abajo para moverse de costado, y el título de la mochila se lee entero.

### Medido (equilibrio, hordas y jefes)
- Simulé a cada raza con el arma y la armadura en lo máximo que deja su nivel (`node tools/equilibrio.js --mejora=tope`; también `--mejora=3` o `--mejora=5`).
- **Equilibrio:** nv1 y nv3 no cambian (todavía no se puede mejorar nada). nv6 +2 a +3 puntos, nv10 +4 a +6, nv15 a nv25 entre +2 y +7. La distancia entre clases sigue en meta (incluso bajó) y no aparece ninguna falla nueva.
- **Hordas:** entre +5 y +15 puntos en las peleas difíciles de nivel 10 en adelante.
- **Jefes:** es donde más se nota: con todo mejorado, los jefes de nivel 9 a 25 se ganan entre 10 y 30 puntos más seguido. Es el premio por gastar tanto.
- Antes de poner el tope por nivel, con +3 y +5 desde el nivel 1 las rachas al nivel 1 y 3 subían 30 a 40 puntos: por eso el tope y por eso cada + da un solo punto.

## Versión 3.19.7: tu personaje, con el estilo de la mascota

- **El retrato va en un medallón redondo** con el nivel abajo ("Nv 9"), igual que la mascota.
- **Vida, maná y comida de a una por renglón**, con barras más gruesas (la comida en verde), y **la experiencia al final**, dorada y con brillo.
- La cabecera tiene un marco dorado finito y el nombre más grande.
- **Tus números, el equipo y la mochila** tienen más relieve: fichas con brillo arriba y sombra abajo, los huecos vacíos de la mochila hundidos y el equipo con el color de su rareza.
- Los títulos de cada parte llevan un rombito dorado y no se parten en dos renglones.
- **El nombre del equipo se lee entero** (hasta tres renglones), por ejemplo "Orbe de regeneración".
- La barra de experiencia de la mascota también brilla.

## Versión 3.19.6: la experiencia de la mascota, abajo

- La barra de experiencia de la mascota vuelve abajo, como tercera barra después de la vida y la comida (dorada, con los números).
- El nivel ("Nv 8") pasa a una medalla dorada al pie del medallón del dibujo.
- Las tres barras tienen el mismo largo.

## Versión 3.19.5: la tarjeta de la mascota, nueva

- **La experiencia va arriba:** una franja oscura con el nivel en una medalla dorada ("Nv 8"), la barra que brilla y los números (140/1850 XP).
- **El dibujo en un medallón** redondo con borde dorado y una luz suave atrás; la mascota respira despacito.
- **Nombre más grande**, con la especie al lado y lo que te da abajo.
- **Vida y comida** con barras más gruesas (la comida ahora en verde) y **los botones de curar y dar de comer** al costado, más grandes y con relieve.
- **Liberar** queda como una crucecita chiquita arriba a la derecha.
- Con hambre el borde se pone rojizo; inconsciente, el dibujo se pone gris.
- Se ve igual en la columna de la izquierda y, en pantallas más angostas, en la barra de la derecha.

## Versión 3.19.4: que todo se lea entero

### Barra de la derecha
- **Tus números** van de a tres por fila, con el nombre completo (Precisión, Daño, Defensa, Armadura, Velocidad, Magia) y el valor entero (ya no "2d...").
- **El equipo** muestra el nombre en dos renglones ("Tabardo arcano", "Mochila arcana") en vez de cortarlo.
- **La pasiva de la raza** ("Bendición divina") va en un solo renglón.

### Columna de la izquierda
- **La mascota y el grupo** van sin el marco grande de afuera.

### Mapa
- **Nunca muestra lo de afuera del papel:** se acabaron las franjas oscuras, también al alejar o arrastrar. Alejar llega hasta que el mapa llena el alto.
- **"Tierras Altas"** se movió y achicó para que ningún jefe le quede encima.
- En la ficha del lugar, **el nombre y "Estás acá"** ya no se parten raro.

## Versión 3.19.3: mascota y grupo a la izquierda (`css/pantalla.css`)

- En pantallas anchas (desde 1280 de ancho), **la mascota y tu grupo van en una columna a la izquierda**. En el centro queda lo de siempre y a la derecha tu personaje, tus números, el equipo y la mochila, que ahora tiene más lugar.
- Si no tenés mascota ni grupo, la columna no aparece.
- En la pelea y en el mapa la columna no se muestra. En pantallas angostas todo sigue a la derecha como antes.

## Versión 3.19.2: la crónica se esconde a la derecha

- En la pelea, **la crónica arranca escondida** y la arena y los botones usan todo el ancho (las criaturas se ven más grandes).
- Para verla, tocá **la pestaña con la flecha** que está en el borde derecho, a media altura. La crónica sale desde la derecha, y con la misma flecha se vuelve a esconder.
- Con la crónica escondida, la pestaña muestra **cuántas frases nuevas** hay.
- El juego se acuerda si la dejaste abierta o cerrada.
- En pantallas angostas (menos de 1100 de ancho) sigue como antes, abajo.

## Versión 3.19.1: el mapa, centrado y a todo lo alto

- El mapa **siempre llena el recuadro**: se acabaron las franjas oscuras arriba y abajo, también al agrandar o achicar la ventana (o con el zoom del navegador).
- Arranca **centrado en lo que conocés**. Si ya conocés más de lo que entra, se centra en donde estás.
- Si acercaste o moviste el mapa, al cambiar el tamaño de la ventana se respeta lo tuyo. El botón de abajo (el del mapita) vuelve a la vista entera.
- La primera región tiene nombre: **Tierras Bajas** (abajo, junto al mar).
- Se fue la brújula dibujada del rincón.

## Versión 3.19.0: la pelea más limpia, con más efectos y la crónica por turnos (`css/pelea2.css`)

### Limpieza
- Se van los íconos de habilidades de las criaturas: lo que hace cada una se ve al pasar el mouse por la criatura.
- Se van el **VS** del medio y el cartel oscuro de abajo de la arena, que repetía la crónica. El botón de la voz pasó a la cabecera de la crónica.

### Efectos
- **Números de daño** más grandes y con rebote.
- **Crítico:** la arena se frena un instante y se acerca al golpe.
- **Al morir, la criatura se desarma en cuadraditos** con los colores de su dibujo.
- **Quemado, veneno, sangrado, frío, electrizado y maldito se ven sobre la criatura** mientras duran.
- Los hechizos abren una **onda** al explotar y la bola de fuego es más grande.
- **Foco en quien juega:** los demás se apagan un poco.

### Crónica
- **Una tarjeta por turno:** arriba quién y a quién ("León → Vos"), y debajo lo que pasó.
- Lo que pasa solo (quemaduras, regeneración, caídas, estados) va en **renglones chicos** dentro del turno de quien lo sufre.
- **Las tiradas en una fila de fichas:** dado, bonus, total, "contra 12 ✓", daño, armadura y vida que queda.
- Las reglas del arranque (orden por velocidad, empates) van juntas en **una sola línea que se abre**.

### Viaje
- Arreglado: en grupo, el cartel de votar mostraba un dibujo estirado (venía de la v3.18.2).

## Versión 3.18.2: el viaje, ordenado (`css/viaje.css`)

- **Lo que pasa en el camino y la bitácora miden lo mismo de alto.** La bitácora ya no estira la pantalla: si hay muchos sucesos, se baja adentro.
- El hallazgo va **centrado**, y "Avanzando rápido..." es una etiqueta chica debajo (antes quedaba pegada al costado).
- **El encuentro ocupa todo el lugar:** criaturas más grandes, el texto debajo del título (antes quedaba en una columnita) y los botones abajo, con Pelear bien grande.
- En pantallas bajas todo entra sin bajar.

## Versión 3.18.1: la pelea, ordenada

- **Todas las tarjetas miden lo mismo** y quedan alineadas: las habilidades de la criatura ahora van en una columnita al costado del dibujo, no debajo de los números.
- Hasta 6 en la pelea (por ejemplo vos, tu mascota y 3 criaturas) va **todo en una fila**, con la crónica al costado. El ancho de las tarjetas se calcula según la pantalla para que nunca se partan en dos filas.
- Los dibujos crecen según el lugar que hay en la arena (más grandes en pantallas grandes) y la pelea usa más ancho en monitores anchos.
- Con más de 6 (grupos) sigue el modo apretado: botones y crónica lado a lado abajo.

## Versión 3.18.0: la pantalla de pelea, más clara (también en grupos de 4)

### Criaturas (`css/pelea.css`)
- **Jefe**, **mini jefe** y **fuerte** van como una cinta arriba de la tarjeta (dorada, violeta o roja), y los jefes brillan. Así el nombre entra entero ("Gárgola B" ya no se corta).
- Debajo de sus números se ven **sus habilidades** como íconos: rojos los que usan, azules las pasivas. Lo que hace cada una aparece al pasar el mouse. Con mucha gente en la pelea no entran en la tarjeta y se ven al pasar el mouse por la criatura.

### Turnos
- La fila de turnos de arriba muestra **la carita de cada uno**: borde rojo las criaturas, azul los compañeros, verde las mascotas y dorado vos. Con más de 6, solo las caritas, y el que juega muestra su nombre.

### Crónica
- Cada línea tiene **el color de su bando** en el borde (dorado vos, azul tus compañeros, verde las mascotas, rojo las criaturas).
- Al final de cada frase hay una **etiqueta con lo que pasó**: −6, −12 crítico, +5, esquiva, pifia, sin daño (la armadura lo paró), cae o huye.
- Las líneas de reglas que aparecen con "Ver tiradas" ("Te emboscaron", el orden por velocidad) van chicas y apagadas, ya no en letra grande.

### Pantalla
- **Con pocos en la pelea**, la arena usa todo el alto y los dibujos son más grandes (en pantallas de 740 de alto o más). Ya no queda el espacio vacío abajo de los botones.
- **Con mucha gente** (grupos de 3 o 4 con mascotas), los botones van de a dos y la crónica queda al lado, abajo de la arena. Así se ve todo sin bajar (medido con 4 héroes, 3 mascotas y 7 criaturas en 1536×760).

Las reglas de la pelea no cambian, así que el equilibrio es el mismo.

## Versión 3.17.1: la mascota y el grupo, más claros

### Mascota (barra de la derecha)
- Tarjeta más baja: el dibujo con su nivel en la esquina, el nombre y al lado **lo que te da** en corto ("+1 magia", "+1 precisión"...). El texto entero aparece al pasar el mouse.
- Si no te ayuda, en vez de eso aparece en rojo **Inconsciente** o **Tiene hambre**, y el botón de comida titila.
- Vida y comida van en dos barras finitas, y la experiencia es una rayita dorada abajo de la tarjeta. Lo que come aparece al pasar el mouse por la comida.
- Liberarla queda como una cruz chiquita y apagada, para no tocarla sin querer.

### Grupo (barra de la derecha)
- Una fila finita por compañero: cara con su nivel, nombre, vida con el número adentro, maná abajo, el dibujo de su mascota con su vida y un ícono que dice si está con vos o por su cuenta.
- Si a un compañero le queda poca vida, su barra titila.
- Con 3 compañeros y mascota, la mochila sigue entrando sin bajar (medido en 1536×760).

## Versión 3.17.0: todo a la vista y comprar con la mochila llena

### La barra de la derecha entra sin bajar (`css/pantalla.css`)
- Vida, maná, comida y experiencia van de a dos por fila.
- Tus números (precisión, daño, defensa, armadura, velocidad y magia) van en una sola fila. Lo que es cada uno se ve al pasar el mouse.
- La mascota ocupa menos: lo que hace va en dos líneas como mucho (entero al pasar el mouse).
- Medido con la mochila más grande (32 lugares) y una mascota: la mochila entra entera sin bajar en pantallas de 1920×950, 1536×760 (una de 1920 con el navegador al 125%) y 1366×680. Antes había que bajar 70 a 150 píxeles.

### Arreglo
- **Comprar con la mochila llena**: si ya tenés ese objeto y su pila no está llena, ahora lo podés comprar (se apila y no ocupa lugar nuevo). Antes el botón decía "Mochila llena". Un objeto que no tenés sigue sin entrar si la mochila está llena (`State.canAddItem`).

Las peleas no cambian (no se tocó nada de las reglas), así que el equilibrio es el mismo de la v3.16.

## Versión 3.16.0: la pelea se ve mejor y el código está ordenado

### Efectos de la pelea (`css/efectos.css` y `js/views/combat-fx.js`)
- **Golpes con peso**: la arena se sacude según cuánto duele el golpe (los críticos, más fuerte), un anillo marca el impacto y, cuando te pegan, los bordes de la arena se ponen rojos.
- **Hechizos que viajan**: la bola sale del que la lanza y llega a su blanco dejando chispas. Cada elemento pega distinto: brasas que suben (fuego), astillas de hielo, un rayo que cae del cielo (electricidad), burbujas (veneno), una columna de luz (sagrado) y un círculo de runas (arcano).
- **Barras de vida**: además de bajar despacio con su estela, brillan en blanco cuando bajan y en verde cuando suben.
- **Respiración y embestida**: cada personaje respira a su ritmo (los jefes, más pesado) y el que ataca primero toma impulso y se tira con rayas de velocidad.
- **Botín**: la criatura que cae suelta una bolsita que rebota (la que huye, no). En la pantalla de victoria cada objeto tiene el color de su rareza; los épicos y legendarios brillan.
- **Estados**: las burbujas tienen color según lo que hacen (rojo daño por turno, violeta control, verde mejoras), el número de turnos se lee mejor, titilan cuando les queda el último turno y al pasar el mouse dicen qué hacen.
- Si la compu tiene "reducir movimiento" activado, los efectos nuevos no se mueven.

### Código ordenado (el juego es el mismo)
- **Los parches juntos**: los 11 archivos de cambios (`seed-extra`, `seed-skills` y `seed-v39` a `seed-v315`) ya están aplicados en los archivos de siempre (`seed-enemies.js`, `seed-items.js`...). Las escuelas y los objetos retirados quedaron en `seed-escuelas.js`.
- **La pelea partida en 8 archivos** (`js/systems/combat*.js`, antes 3.600 líneas en uno solo). El código de adentro es el mismo.
- **El README es corto** y la historia de las versiones pasó a este archivo.
- Comprobado: los datos del juego son idénticos a la v3.15.0 (todas las criaturas, objetos, razas, misiones...) y `equilibrio.js --rapido`, `hordas.js` y `jefes.js` dan los mismos números (alguna vez 1 punto distinto, por un azar que ya tenía la v3.15.0 al medir). El equilibrio no cambia.
- El grupo sigue en la versión 15: las reglas son las mismas.

## Versión 3.15.0: botín con sentido, criaturas que piensan y clases parejas

### Botín con sentido (las 219 criaturas, `js/data/seed-v315-botin.js`)
- Cada criatura suelta **su objeto propio** (188 nuevos): Pluma de cuervo, Pluma de búho, Cola de zorro, Colmillo de jabalí, Caparazón de tortuga, Melena de león, Ojo de medusa, Ojo de cíclope, Ojo de contemplador, Pluma de grifo, Pluma de roc, Cola de kitsune, Linterna de pez abisal, Lámpara del djinn, Óbolo del barquero, Mapa del tesoro, Filacteria del lich... y un **trofeo para cada jefe** (Corona del Rey Goblin, Corazón de la Reina Araña, Caparazón de la Tarrasca, Ojo del Kraken, Corona del Sol...). El escorpión suelta su Aguja de escorpión y la Corona de escarcha y el Corazón del Fénix siguen siendo los trofeos de sus jefes.
- Se terminaron los drops sin sentido: nada de madera en los elementales ni en las serpientes, plumas en dragones, demonios o el contemplador, pergaminos en zombis, ettins o la medusa, el Bastón del trueno en la gárgola, la Túnica de mago en el kobold ni la Piel de oso en el mamut y el yeti.
- Cada objeto propio **vale según el nivel** de la criatura (`Balance.Economy.materialValue`): la Pluma de roc (nivel 18) vale 3.046 de cobre; la Pluma de antes, 11.
- Chances: objeto propio débil 40%, normal 45%, fuerte 55%, jefe 100% · otros materiales que tengan que ver 25% (los caros, 6%) · equipo 4%, **solo los humanoides** y solo lo que usan (el pirata, su espada curva; la noble vampira, su amuleto). Los jefes conservan sus armas, armaduras y elixires únicos; el Dragón anciano, su tesoro.
- **Monedas**: las bestias, insectos, plantas, elementales, babosas, gólems y bichos del mar ya no cargan monedas (`Economy.carriesCoins`); para compensar, su objeto propio es raro (y su trofeo, legendario). Humanoides, muertos vivientes, demonios, dragones, gigantes, arcanos y espíritus siguen dando monedas.
- Los pergaminos que soltaban los zombis y compañía ahora los sueltan los que hacen magia: aprendices, drows, magos oscuros, nigromantes, brujas, cultistas y sacerdotes profundos.
- **Íconos**: salen del nombre como siempre, con palabras nuevas (corona, mapa, yelmo, máscara, lámpara, óbolo, filacteria, halo, pinza, garfio, apuntes, crin) y tres dibujos nuevos (yelmo, máscara y lámpara). Cada objeto puede traer sus colores en `tint`.
- **Plata por nivel** (peleas, contando lo que se vende a la mitad): en los niveles 1 a 6 se gana entre 1% y 15% más que en la v3.14; del 7 en adelante, entre 20% y 40% más. Para que un arma común de tu nivel siga costando lo mismo comparado con lo que ganás, el equipo en las tiendas pasa de ×4 a **×4,5** (`Economy.SHOP_MARKUP`; las lecciones de la escuela también).

### Criaturas más inteligentes (`js/systems/tactics.js`)
- **Tres niveles**: simples (animales, bichos, plantas, gólems, zombis y esqueletos), normales (humanoides, gigantes, espíritus, hadas, dragones jóvenes) y listas (magos, demonios, aberraciones, celestiales, dragones grandes y todos los jefes). La élite sube un nivel.
- **A quién atacan**: las simples, a cualquiera. Las demás rematan al más herido y prefieren al de menos armadura; las listas van primero contra el que se cura (ángel, dríade, vampiro) y contra tu mascota si es la que cura. Si a vos te falta poco, te rematan a vos; si a tu mascota le falta poco, a ella.
- **Habilidades en su momento**: no se curan con la vida llena; con poca vida se curan, invocan o se enfurecen casi seguro; las listas aturden o duermen al que está entero y le cortan la curación al que se cura.
- **En equipo**: la manada se tira sobre el mismo blanco; el chamán cura a los suyos cuando están mal; los escoltas se ponen delante del jefe herido (+2 de defensa).
- **Huir**: las débiles y las cobardes (goblin, kobold, bandido, contrabandista, aprendiz, hobgoblin, rata gigante, diablillo) que quedan solas y heridas a veces salen corriendo: **no dejan botín** y dan la mitad de experiencia (y no cuentan para las misiones).
- **Cortar la curación** (nuevo): la **Herida maldita** (un golpe: necrófago, huargo, sabueso infernal, bestia de sangre, caballero de la muerte, demonios, Cancerbero, la Ira y el Balrog) y la **Maldición de sangre** (un hechizo: nigromante, bruja, banshee, Lich, sacerdote profundo, cultista, heraldo del vacío, noble vampira, la Envidia, la Reina de las Sombras y Satanás). Si no resistís, durante 3 turnos te curás la mitad (pociones, hechizos y sangre).

### Equilibrio que quedó abierto en la v3.14
- El **respiro al ganar** (solo magos e híbridos) sube: magos 25% e híbridos 30% (antes 15% los dos). Nadie más se cura con magia: el ángel, la dríade y el vampiro siguen siendo los únicos.
- El **gnomo** y el **alienígena** tienen un poco más de vida (−10 → −4 y −8 → −3).
- Grupo: la versión del grupo sube a 15 (las criaturas piensan y algunas huyen: los dos tienen que tener la misma).

### Equilibrio (`node tools/equilibrio.js --rapido`, con una poción por racha)
Guerrero / híbrido / mago:

| | nv3 | nv6 | par | nv10 | nv15 | nv20 | nv25 |
|---|---|---|---|---|---|---|---|
| v3.14 | 67 / 60 / 68 | 91 / 86 / 84 | 57 / 34 / 41 | 93 / 84 / 86 | 95 / 89 / 93 | 91 / 88 / 89 | 97 / 92 / 90 |
| v3.15 | 68 / 74 / 80 | 91 / 90 / 89 | 59 / 46 / 45 | 95 / 93 / 91 | 93 / 97 / 97 | 92 / 96 / 95 | 97 / 97 / 94 |

La prueba "de a dos" pasa (14 puntos entre clases; antes 23) y todas las distancias entre clases dan bien. El gnomo pasa de 63 a 88 en el nivel 3 y de 75 a 84 en el 10; el alienígena, de 60 a 82 y de 73 a 90. El ángel y la dríade siguen arriba en los niveles altos (100%), pero ahora hay criaturas que les cortan la curación. Quedan algunas razas más de 8 puntos abajo de su clase en "de a dos" (humano, gnomo, alienígena y hada) y el ángel en el nivel 3.
Contra grupos (`tools/hordas.js`) casi no cambia (±0 a 5 puntos). Contra jefes (`tools/jefes.js`) unos se hicieron más difíciles y otros más fáciles (los magos ganan más seguido); ninguno quedó imposible. `seed-jefes-medidos.js` está medido de nuevo.

### Pruebas viejas
Las pruebas `v33/engine/scroll_spells_test.js`, `v34/engine/classes_test.js`, `v39/engine/rules_test.js`, `v312_test` y `v313_test` no están en el repo: quedan para cuando estén.

## Versión 3.14.0: la magia es de tu raza, escuelas hasta el 25 y precios de verdad

### La magia es solo la de tu raza
- Los sabios (Velrith, Sylveth y Seren) **ya no enseñan** hechizos comunes (Chispa, Bola de fuego, Meteoro, Curación...).
- Los pergaminos se compran y se usan en la pelea, pero **ya no se aprenden**. Los Pergaminos de hechizo (Pergamino: Llama...) dejan de existir.
- Lo que ya habías aprendido se quita **una sola vez** al cargar la partida: si salió de un pergamino, te devuelven el pergamino; si te lo enseñó un sabio, lo que pagaste. Te avisa la crónica.
- Curarse con magia es de pocas razas: el **ángel** (nace con Manos de luz) y la **dríade** (Bálsamo de savia); el **vampiro** se cura chupando sangre. Los demás, con pociones.
- Al ganar una pelea, magos e híbridos recuperan el 15% de su vida (un respiro): reemplaza a la Curación y al Segundo aliento que tenían todos.
- Los hechizos de nacimiento crecen con vos (el dado sube en los niveles 5, 9, 13 y 17).

### Escuelas hasta el nivel 25
Cuatro poderes más por raza (48 hechizos y 24 técnicas): en el **13 y el 21** te los enseña tu maestro (se pagan); en el **17 y el 25**, con una prueba (36 misiones nuevas). Los magos tienen los hechizos grandes que antes daban los sabios; los híbridos, mejoras y hechizos medianos; los guerreros, técnicas.
Los maestros del humano y del ángel se mudaron del Pueblo Inicial a la **Torre del Mago**.

### Calamar, tentáculos, mapa y fondos
- El "Tentáculo" del mar abierto ahora se llama **Calamar** (y ya no suelta madera ni raíces, sino tinta). Los **Tentáculos del Kraken** tienen dibujo propio: un brazo que sale del agua y se enrosca.
- El mapa llena **todo el alto** de la pantalla (antes era una franja): arranca centrado donde estás y se arrastra para los costados.
- En las tiendas (alquimia, forja y las demás), la ficha del costado ya no se corta abajo: si es más alta que la pantalla, baja sola y el botón siempre se ve.
- **Fondos de pelea** según el lugar: bosque, bosque oscuro o de sangre, campo, cueva, cripta, noche, pantano, costa, abismo, montaña, desierto, ruinas, torre arcana, volcán, infierno, sueño, cielo y espacio.

### Jefes contra mascotas
Un jefe que pelea contra una mascota tiene **50% más de vida y pega 15% más** (por cada mascota) y lo avisa al empezar. Medido: con una kitsune, un ángel de nivel 9 le ganaba al Archimago el 85% de las veces (solo, 34%); ahora 63%.

### Precios
Las tiendas cobran más que lo que vale cada cosa (vender sigue dando la mitad del valor): equipo ×4, materiales ×3, pergaminos y comida ×2,5, pociones ×2. Las lecciones de la escuela también, como el equipo. Medido con lo que gana un jugador por nivel (peleas, escenas y misiones): un arma común de tu nivel costaba el 8% de lo que ganás en un nivel; ahora, un tercio.

### Equilibrio (`node tools/equilibrio.js --rapido`, con una poción por racha)
Desde esta versión las rachas arrancan con **una poción de curación de su nivel** (todos se curan con pociones; `--sin-pociones` mide como antes). Guerrero / híbrido / mago:

| | nv6 | nv10 | nv15 | nv20 | nv25 |
|---|---|---|---|---|---|
| v3.13 | 91 / 86 / 88 | 93 / 92 / 91 | 96 / 93 / 92 | 90 / 92 / 91 | 94 / 95 / 92 |
| v3.14 | 91 / 86 / 84 | 93 / 84 / 86 | 95 / 89 / 93 | 91 / 88 / 89 | 97 / 92 / 90 |

El ángel y la dríade quedan arriba (se curan); el gnomo y el alienígena, abajo (dependen de las pociones).

## Versión 3.13.0: las escuelas de raza, un mundo con sentido y topes en la mochila

### Escuelas de raza (lo que faltaba del dossier, secciones 7 a 9)

Cada raza tiene su escuela con tres poderes: el de **nacimiento** (el que ya tenía), uno de **nivel 5** y
uno de **nivel 9**. Los magos y los híbridos aprenden hechizos (12 escuelas de magia); los guerreros,
técnicas que no gastan maná (6 disciplinas).

- **Nivel 5:** lo enseña el **maestro de tu raza** (se paga como un hechizo de nivel 5).
- **Nivel 9:** el maestro te pone **una prueba** (una misión); cuando la entregás, te lo enseña.
- Cada jugador ve **solo a su maestro** (en grupo, cada uno ve al suyo). Los maestros viven en pueblos a los
  que se llega antes del nivel 5 y se dibujan como un héroe de su raza.
- En *Tus hechizos* (o *Tus técnicas*, para los guerreros) aparece **Tu escuela**: los tres poderes, cuáles
  tenés y dónde está tu maestro. Al llegar al nivel 5 y al 9 sale un aviso.
- Los personajes que ya existían no pierden nada: les sale un aviso (una sola vez) de que su maestro los espera.
- Los hechizos de escuela **crecen con vos** (el dado sube a los niveles 13 y 17), solo los aprende su raza y
  ningún pergamino ni otro maestro los enseña. Ninguno cuesta 0 de maná.
- **Hechizos rápidos:** las mejoras de escuela no gastan tu turno (después atacás o lanzás otro); uno por turno.
- **Técnicas de guerrero:** ocupan tu ataque del turno, no gastan maná y quedan en espera unos turnos. Nunca se
  suman al Golpe fuerte. En la pelea, el botón **Técnicas** las muestra todas con su espera.

| Raza | Escuela | Nivel 5 | Nivel 9 | Maestro (pueblo) |
|---|---|---|---|---|
| Humano | Arcanismo adaptable | Sello de duelo | Resonancia arcana | Aldric el Duelista (Pueblo Inicial) |
| Elfo | Magia lunar | Velo de luna | Lluvia lunar | Ilyana Velo de Plata (Torre del Mago) |
| Mediano | Magia de fortuna | Paso afortunado | Destino favorable | Tía Pippa Buenaventura (Aldea de los Faroles) |
| Dracónido | Magia dracónica | Escamas ardientes | Furia de dragón | Vharax Escamabrasa (Piedrahonda) |
| Vampiro | Hemomancia | Pacto carmesí | Niebla de sangre | Lady Morwen (Aldea de los Faroles) |
| Elfo oscuro | Magia sombría | Maldición de penumbra | Eclipse arcano | Szarith Sombra Quieta (Puerto Calavera) |
| Gnomo | Tecnomancia eléctrica | Circuito arcano | Tormenta conductora | Fizzi Tuercaloca (Puerto) |
| Alienígena | Psiónica y plasma | Campo gravitatorio | Señal orbital mayor | Xo'ren el Observador (Torre del Mago) |
| Infernal | Magia infernal | Sello de cenizas | Lluvia de azufre | Ceniza (Puerto Calavera) |
| Ángel | Magia celestial | Voto protector | Santuario luminoso | Sor Celestine (Pueblo Inicial) |
| Hada | Magia feérica | Bruma encantada | Sueño compartido | Brizna (Santuario del Roble) |
| Dríade | Magia natural | Raíces protectoras | Bosque despierto | Madre Sauce (Santuario del Roble) |
| Enano | Bastión pétreo | Muralla de piedra | Fortaleza ancestral | Borin Escudohondo (Piedrahonda) |
| Orco | Furia de guerra | Clamor salvaje | Horda imparable | Grumak Colmillo Roto (Puerto) |
| Robot | Tecnología de combate | Campo electromagnético | Protocolo de asalto | Unidad K-7 (Puerto) |
| Goliat | Fuerza titánica | Onda de impacto | Ruptura de terreno | Kaya Rompemontes (Piedrahonda) |
| Minotauro | Embestidas | Rompelíneas | Tormenta de cuernos | Varg el Toro (Puerto Calavera) |
| Licántropo | Artes de manada | Rastro de presa | Cacería lunar | Fenrik Pelo Gris (Santuario del Roble) |

Reglas que pedía el dossier: las marcas del humano y del licántropo son **personales** (ni la mascota ni los
compañeros las usan); la señal del alienígena es cooperativa (todo el grupo pega más fácil); dos ángeles **no
suman** su Voto ni su Santuario (vale el más fuerte); los jefes **no se duermen** ni pierden el turno con las
brumas y raíces; la Niebla de sangre solo cura al vampiro; las quemaduras se renuevan, no se suman.

### Un mundo con sentido: cada guarida sale de una zona de su nivel

Había jefes de nivel 14 a 20 colgando de zonas de nivel 3 a 10. Ahora ninguna guarida sale de una zona
más de 3 niveles abajo de su jefe:

- **Ysera (19):** zona nueva, el **Linde del Sueño** (17-19), en las Tierras Altas (sale de las Ruinas
  Celestes y del Desierto de Cristal). Ya no está pegada al Bosque de los Sueños (5-6). Criaturas nuevas:
  Pesadilla esmeralda, Durmiente, Hada de la pesadilla, Árbol soñador y Dragón esmeralda.
- **Aurelion Sol (19) y Alamuerte (20):** zona nueva, los **Picos del Dragón** (17-20), arriba del Nido de
  Dragones (sale del Bosque Petrificado). Criaturas: Guiverno ancestral, Dracónido de élite, Gran sacerdote
  del dragón y los dragones viejos.
- **La Hidra (14)** vive ahora en la **Ciénaga Primordial** (13-15), no en el Pantano (3-4).
- **El Titán (19)** se sentó junto a la **Cumbre del Mundo** (18-20), no en los Picos Helados (5-8).
- **Volibear (18)** se alcanza desde el **Abismo de las Sombras** (16-18).
- **La Tarrasca (10)** también desde el **Volcán** (8-9).
- **El Demonio mayor baja a nivel 11**: su círculo está en el Fondo del Volcán (7-10) y lo que suelta es de
  nivel 9 y 10. El demonio común de nivel 17 se llama ahora *Engendro de las sombras*.

### Topes en la mochila

Cada objeto tiene un máximo (antes casi todo llegaba a 99). Lo que sobra **no se pierde: se vende solo**
(a la mitad de su valor) y sale un aviso. La tienda no te vende más si ya llevás el máximo, la forja no
fabrica de más y la ficha de cada objeto dice "Tenés X de N". Lo que ya tenías por encima del tope se queda.

| Qué | Tope |
|---|---|
| Pociones de curar y maná | menores 10 · normales 8 · mayores 5 · supremas y divinas 3 |
| Elixires | de vida 2 · eterno 1 · hierba de la vida 3 |
| Pociones de mejora | según su rareza: 8 (poco comunes) o 5 (raras) |
| Pergaminos de combate | comunes 5 · poco comunes 4 · raros 3 · épicos 2 · legendarios 1 (de escape: 3) |
| Pergaminos que enseñan un hechizo | 2 (los raros, 1) |
| Comida | comunes 20 · poco comunes 12 · raras 8 |
| Materiales | comunes 40 · poco comunes 25 · raros 15 · épicos 8 · legendarios 4 (siempre alcanzan para dos veces la receta que más pide) |
| Llaves y cebos | llaves 5 (las raras 3, la dorada 2) · cebos 10 |

### Economía: que el valor de cada cosa tenga sentido

- **La rareza vale más.** Una poco común vale 1,4 veces una común de su nivel; una rara, 2; una épica, 3,2; y una
  legendaria, 5,5 (antes 1,3 · 1,7 · 2,5 · 4). Se nota al comprar y al vender equipo de cualquier nivel:
  una legendaria de nivel 10 pasó de unos 3.000 a unos 4.000 de cobre.
- **Las pociones valen según el nivel para el que sirven** (unas 5 peleas de ese nivel): la de curación normal
  pasó de 31 a 38, la mayor de 62 a 168, el elixir de vida de 190 a 567. Las menores siguen igual.

### Equilibrio (`node tools/equilibrio.js --rapido`, % de rachas ganadas: guerrero / híbrido / mago)

| | nv10 | nv15 | nv20 | nv25 |
|---|---|---|---|---|
| Antes (v3.12) | 75 / 85 / 80 | 75 / 80 / 80 | 64 / 73 / 76 | 73 / 77 / 81 |
| Con las escuelas | 85 / 84 / 82 | 82 / 83 / 82 | 79 / 83 / 82 | 80 / 84 / 81 |

La distancia entre clases bajó (en el nivel 20 era de 13 puntos; ahora es de 4). El simulador usa las escuelas
como lo haría una persona (las mejoras al empezar una pelea larga, las técnicas cuando conviene más que un
golpe); con `SIN_ESCUELAS=1` se mide sin ellas. Para medir: `node tools/equilibrio.js --rapido`.

### Pruebas

`v313_test.js` (146 pruebas): las 18 escuelas y sus maestros, aprender en el 5 y con la prueba en el 9, cada
hechizo y cada técnica en la pelea, los rápidos, peleas enteras de cada raza en los niveles 9 y 20, el aviso
para personajes viejos, las guaridas, los topes y la economía.

## Versión 3.12.0: el Cielo, el Espacio y el Infierno profundo (hasta el nivel 25)

**El tope sube a 25.** Al este de las Tierras Altas hay tres reinos nuevos, sin pueblos: todo lo que vive ahí es enemigo.
Ninguno es "el jefe final": el juego va a seguir creciendo.

| Reino | Se llega desde | Lugares (nivel) | Quién vive ahí | Jefe (nivel 25) |
|---|---|---|---|---|
| **El Cielo** | Cumbre del Mundo | Puertas del Cielo (21-22) · Salones de la Luz (23-24) · El Empíreo (24-25) | Los nueve coros, en sus tres jerarquías: Ángeles, Arcángeles y Principados; Potestades, Virtudes y Dominaciones; Tronos, Querubines y Serafines | **Dios**, en la Cuna del Sol: un bebé con todo el poder del sol. No "cae": si lo aguantás, te aprueba |
| **El Espacio** | Cumbre del Mundo | Camino de las Estrellas (21-22) · La Luna Rota (22-24) · La Nave Nodriza (24-25) | Alienígenas grises, drones, medusas estelares, larvas y soldados de la colmena, el cazador estelar, gusanos lunares, robots centinela y el comandante gris | **La Mente Colmena**, en el Núcleo de la Colmena |
| **El Infierno profundo** | El Fin del Mundo | Río Estigia (21-22) · Círculo de los Pecados (22-24) · Ciudad de Dite (24-25) | El Cancerbero (tres cabezas), el barquero del Estigia y los siete pecados (pereza, gula, avaricia, envidia, lujuria, ira y soberbia) | **Satanás**, en su trono |

- **En el mapa**: el mundo es más ancho; los tres reinos se ven pintados (cielo claro con nubes, espacio negro con
  estrellas, infierno rojo con brasas) y cada uno con su nombre. En el Espacio los caminos van en tinta clara.
- **Jefes en su forma suprema**: en su guarida, un jefe sale **dorado** una de cada diez veces ("Satanás supremo",
  "La Mente Colmena suprema"): más vida, más daño y mejor botín. La ficha de la guarida lo avisa. Las élites comunes
  también se ven doradas, con los ojos rojos.

### Ysera, la dragona del Sueño Esmeralda (nivel 19)

- **Ysera**: la dragona verde más antigua, Aspecto de los sueños, a quien la titán Eonar le dio poder para velar por la
  naturaleza y cuidar el Sueño Esmeralda. Vive en **El Sueño Esmeralda**, una guarida nueva al lado del Bosque de los Sueños.
- Su **Aliento del sueño** (niebla verde: daño a todos y a veces te duerme un turno), su polvo de sueño, su coletazo y su
  regeneración; cuando la apurás, **llama a Alafeliz** (en grupo también viene una sola: Alafeliz hay una).
- Suelta flores del sueño, escamas ancestrales, sangre de dragón, a veces un Elixir de vida y el **Báculo del Sueño Esmeralda**
  (bastón legendario de mago). Alamuerte sigue siendo el más fuerte de los dragones.

### Volibear, Aurelion Sol y el dragón anciano

- **Volibear** (nivel 18): Valhir, la Tormenta Implacable, un semidiós antiguo del Norte, de la guerra y la tormenta, con
  forma de oso blanco gigante. Vive en la **Cumbre de la Tormenta**, una guarida nueva arriba de la Tundra Eterna. Lo cubre un
  **escudo de rayos** (frena los primeros golpes y hechizos hasta romperse), tira **Rompecielos** (un rayo que a veces te
  electriza), aturde, muerde y, cuanto más lo lastimás, más fuerte pega. Suelta la **Piel de Valhir** (armadura legendaria).
- **Aurelion Sol** (nivel 19): el dragón celestial que forja estrellas, azul de noche con corona de oro. Vive en la
  **Cima Estelar** (la vieja cima del dragón anciano, sobre el Nido de Dragones). Su **Caída del cielo** hace llover
  estrellas (daño a todos y a veces te tira al suelo); también escupe fuego y da coletazos. Suelta la **Hoja de las
  Estrellas** (espada legendaria que a veces prende fuego). Alamuerte sigue siendo el más fuerte de los dragones.
- **El dragón anciano ya no es jefe**: ahora es una criatura fuerte de nivel 19 que caza en la Cumbre del Mundo.
  La misión principal *La sombra del dragón* ahora es contra **Alamuerte** (nivel 20; 4.000 de XP y 25.000 monedas).
  Si la tenías empezada, ahora te pide a Alamuerte.
- **Fondo del Volcán**: la zona pegada al Volcán que se llamaba "Infierno" ahora se llama así, para no confundirla con el
  Infierno profundo.
- **El mamut** ya no parece un oso: tiene trompa, colmillos y pelo largo.

### Arreglos en grupo

- **La manada de huargos**: con "Llamar a la manada" llegaban dos lobos por cada huargo, más uno por cada héroe de más
  (en pareja, la pelea se llenaba de huargos jóvenes). Ahora llega **uno solo**, una sola vez por pelea para toda la manada,
  más chico y **más flojo** (pega un 20% menos), y ese no puede llamar a otros.
- **Dar la vuelta en el camino**: en grupo, el invitado solo veía "Avanzar". Ahora cualquiera del grupo puede **dar la vuelta**
  (o seguir hacia el destino) a mitad de camino, como el anfitrión.

### Zonas que estaban vacías

| Zona | Antes | Ahora |
|---|---|---|
| Abismo Marino | solo el contemplador | Pez abisal, Medusa abisal, Calamar gigante, Cangrejo abisal, Sacerdote profundo (y la serpiente marina baja) |
| Fondo del Volcán (antes "Infierno") | solo el caballero de la muerte | Sabueso infernal, Alma condenada, Demonio menor, Torturador (y el súcubo se muda acá) |
| Nido de Dragones | 2 criaturas | Cultista del dragón, Dragón rojo (y el dragón joven vuelve) |
| Pantano | — | Fuego fatuo (de noche), Sanguijuela gigante |
| Puerto | águilas | Gaviota ladrona |
| Catacumbas | — | Momia real (llama a sus momias) |
| Cumbre del Mundo / Fin del Mundo | 3 criaturas cada una | Elemental del rayo / Eco del vacío |

Se mudaron las que no tenían nada que ver: el contemplador queda en las Ruinas Perdidas, el caballero de la muerte en las
Catacumbas y la Fortaleza Caída, el gólem en las Cuevas Ancestrales, el gólem de lava en el Volcán, el súcubo al Fondo del Volcán
y el necrófago a las Ruinas de Antorcha, con los nigromantes (sube al nivel 5). El Puerto ya no tiene águilas.

### Habilidades nuevas de las criaturas

- **Sumergirse** (Calamar gigante): después de atacar se hunde y no se le puede pegar hasta su próximo turno (si queda sola, no puede).
- **Estallido** (Demonio menor, Fuego fatuo, Medusa estelar, Elemental del rayo): al caer explota y les pega a todos. Nunca mata: te deja con 1.
- **Dividirse** (Larva de la colmena, Eco del vacío): la primera vez que cae se parte en dos, cada una con un tercio de su vida.
- **Escudo de fe / Campo de fuerza / Escudo de monedas / Escudo de rayos**: frenan el daño de los primeros golpes y hechizos hasta romperse.
- **Regeneración divina** (Virtud, Dios): se cura cada turno y el fuego no la frena (con tope por pelea).
- **Sanar** (Principado, Virtud, Sacerdote profundo, Cultista del dragón): cura al más herido de los suyos.
- **Gracia del sol** (Serafín, Dios), **Juicio**, **Fuego del infierno**, **Pacto de sangre** (se queda con un tercio del daño),
  **Telepatía** (miedo), **Abducción**, **Rayo desintegrador** y **Bostezo** (la pereza te duerme un turno).

### Equipo, hechizos y pociones del 21 al 25

- **Estelar** (21, épico): se vende en el Bastión del Alba. **Del crepúsculo** (23) y **eterno** (25): se forjan con
  luz sagrada (Cielo), hierro infernal (Infierno) y metal estelar (Espacio); lo eterno, además, con esencia del vacío.
- Seren enseña **Lanza de luz** (21), **Lluvia de estrellas** (22), **Curación divina** (23), **Llamas del infierno** (24)
  y **Singularidad** (25). En el Bastión hay **pociones divinas** de vida y de maná; el **Elixir eterno** se prepara o lo sueltan los jefes.
- Lo de los jefes: Crematoria y el Manto del sol (Dios), el Tridente infernal y la Coraza infernal (Satanás),
  el Bastón de la colmena y el Traje de la colmena (la Mente Colmena).

### Tres armas legendarias

| Arma | Nivel | Quién la suelta | Lo suyo |
|---|---|---|---|
| **Agonía de Escarcha** | 15 | Rey de la Escarcha | Congela, y te devuelve como vida el 15% del daño que hacés |
| **Martillo Maldito** | 20 | Titán | Electriza, y al pegar un rayo salta a otra criatura (10 de daño) |
| **Crematoria** | 25 | Dios | Prende fuego, y hace +8 de daño contra no muertos y demonios |

La tienda, el taller y la ficha del arma lo dicen en "Qué te da".

### Economía

- **Monedas**: hasta el nivel 10, igual que antes; arriba del 10 suben más despacio (×1,2 por nivel en vez de ×1,45).
  El equipo y los hechizos siguen la misma curva, así que cada arma cuesta lo mismo en peleas en cualquier nivel.
- **Botín**: las partes de criaturas valen según el nivel de la criatura más fácil que las suelta (nunca bajan). Los
  materiales comunes que se venden o se usan desde el principio (metales, gemas, telas, cueros) no cambian.
- Los materiales de los reinos valen mucho (metal estelar 1.200, esencia de pecado 1.500, luz sagrada y hierro infernal 2.500).

### Editor

- El mapa del editor tiene el mismo tamaño que el del juego (el pergamino ya no se corta donde terminaba el reino viejo),
  con las Tierras Altas y los tres reinos marcados, y los nombres no se pisan (ni entre ellos ni con el nivel de cada lugar).
  Las guaridas se ven con su jefe.
- Los filtros y campos de nivel llegan hasta el 25 (antes, hasta el 10). Familias y rasgos nuevos con su nombre.
- El dibujo de una criatura puede copiar a una raza de los héroes ("Como la raza: Ángel").

### Equilibrio

- **La IA del simulador** intentaba lanzar hechizos aunque estuviera silenciada, y la pelea no terminaba: los magos
  aparecían perdiendo contra el Heraldo del vacío. Corregido: medido de verdad, los magos del 15 al 25 ganaban mucho
  más que las otras clases (encadenaban peleas sin cansarse). Por eso, **el maná por turno de los magos deja de crecer
  en el nivel 16** (llega a 4; el maná máximo sigue creciendo) y **desde el nivel 13 recuperan la mitad de maná al ganar**
  (10% del máximo en vez de 20%).
- Medido con `node tools/equilibrio.js --rapido` (guerrero / híbrido / mago, rachas de 5 peleas): nivel 10: 75 / 85 / 80 ·
  nivel 15: 75 / 80 / 80 · nivel 20: 73 / 81 / 82 · **nivel 25: 73 / 77 / 81** (todas las distancias entre clases, dentro de lo pedido).
  Las criaturas nuevas del 9-10 y del 19 se midieron una por una y se bajaron las que se pasaban (Torturador, Dragón rojo,
  Sacerdote profundo, Elemental del rayo, Eco del vacío), igual que las más duras del 24-25 (Serafín, Querubín, Dominación…).
- Jefes con `node tools/jefes.js` (guerrero / híbrido / mago, solos, a su nivel): Dios 55 / 10 / 18 · Satanás 52 / 17 / 25 ·
  La Mente Colmena 35 / 17 / 33 · Ysera 57 / 28 / 28 · Volibear 67 / 28 / 50 · Aurelion Sol 53 / 23 / 33
  (Alamuerte, para comparar: 47 / 10 / 20). Lo medido está en
  `js/data/seed-jefes-medidos.js` y lo muestra el editor.
- En pareja (orco + humano, sin pociones): Dios 28%, Satanás 35%, la Mente Colmena 45%, Ysera 28%, Volibear 68%,
  Aurelion Sol 32% (el Devorador de Mundos: 35%; Alamuerte: 8%).
- **Las dos computadoras tienen que actualizar** (el grupo pide la misma versión).

## Versión 3.11.5: ningún jefe con una versión común más fuerte

Un jefe ya no tiene una versión común con más nivel. Sus guaridas siguen donde estaban (el mapa avisa el nivel nuevo):

| Jefe | Antes | Ahora | Su versión común |
|---|---|---|---|
| Hidra | 9 | **14** | Hidra primordial: 13 |
| Demonio mayor | 9 | **18** | Demonio de las sombras: 17 (era 18) |
| Dragón anciano | 10 | **19** | Dragón de la tormenta: 18 (era 19); Alamuerte sigue arriba, en el 20 |
| Titán | 10 | **19** | Titán celeste: 18 (era 19) |

- Sus números salen de la curva de jefes de su nivel, con mejor botín (escamas ancestrales, esencias, cristal astral, oricalco). El Dragón anciano suma Cuerpo de fuego y Aguante, pero sigue por debajo de Alamuerte.
- Medido con `node tools/jefes.js` (guerrero / híbrido / mago, solos; su nivel · dos niveles más): Hidra 65/13/40 · 100/70/100; Demonio mayor 63/28/63 · 88/68/65; Dragón anciano 43/23/45 · 53/33/53 (en el 20); Titán 68/45/73 · 83/57/78 (en el 20).
- **La historia**: la última misión (el Dragón anciano) ahora es para nivel 19: la misión lo dice y da 3.500 de experiencia y 20.000 de cobre (antes 1.000 y 1.000). **El colmillo de la hidra** se ofrece desde el nivel 13 y paga 3.500 de cobre, 450 de experiencia y pociones de maná supremas.

## Versión 3.11.4: la Hidra primordial

- La **"Hidra joven"** de la Ciénaga Primordial (nivel 13) tenía más nivel que la Hidra del Pantano (nivel 9, jefa). Ahora se llama **Hidra primordial**: una hidra más vieja y más grande que la del Pantano, con otros colores. Mismos números, mismo lugar; las partidas guardadas no cambian.

## Versión 3.11.3: Alamuerte, el más fuerte de todos los dragones

- **Alamuerte pasa al nivel 20** (era 10, como el dragón anciano): más vida, daño y nivel que cualquier otro dragón del juego. Su guarida sigue al lado del Nido de Dragones; el mapa avisa que es para nivel 20.
- **Placas de adamantita** (pasiva nueva): mientras le quede más de la mitad de la vida, sus placas le sacan 4 a cada golpe de arma (la magia entra entera). Con la mitad de la vida se le caen y se enfurece.
- **Cataclismo** (activa nueva): parte la tierra en dos y todo arde: daño a todos (con agilidad se recibe la mitad) y fuego por tres turnos. Además sigue con su aliento de fuego, el coletazo y el rugido, y **llama a un dragón de la tormenta** (uno más por cada héroe de más).
- Mejor botín: escamas ancestrales, sangre de dragón, oricalco, ambrosía y una chance de Gungnir.
- Medido en el nivel 20 con `node tools/jefes.js` (guerrero / híbrido / mago, solos): 33 / 8 / 50% (el Devorador de Mundos: 48 / 20 / 50%). En pareja y sin pociones (`tools/grupo.js`): 10 a 17% (el Devorador: 37%). Antes, a dos niveles más, se le ganaba 53 a 77%.

## Versión 3.11.2: en grupo, lo que aparece en el camino lo deciden todos

- Cuando aparece una criatura en el camino, **todos ven los botones** (Pelear, Evitar y Domar si pueden) y **votan**, como en las escenas: si votan lo mismo, se hace; si no, gana lo más votado, y si empatan cada uno tira un D20 y gana el más alto. Antes decidía solo el que armó el grupo.
- Se ve quién votó qué ("Juan ya votó. Te toca elegir", "Esperando a Fabri…") y se puede cambiar el voto. Si alguien no está, a los 20 segundos aparece **"Decidir sin esperar"**.
- **Evitar** lo intenta el que tiene más chance de los que lo votaron; si sale bien, pasan todos sin pelear. **Domar** lo intenta el que tiene más chance (en grupo solo aparece si tenés lo que pide).
- La bitácora del viaje cuenta cómo se decidió ("Votaron distinto: Fabri sacó 9 y Juan 2. Ganó pelear").
- Solo, todo sigue igual. La lógica vive en `js/systems/travel.js` (`Travel.decide`).
- Versión de grupo **11**: los dos tienen que actualizar.

## Versión 3.11.1: Alafeliz y un mapa sin nombres encimados

- **Alafeliz** (antes "Brightwing"): ahora es una **mini jefa** del Sueño Esmeralda. Ya no está en el Desierto: se asoma de vez en cuando al **Bosque de los Sueños**, sola y nunca como élite. Es una dragona feérica (más chica y con colores de hada) que se vuelve humo (Ilusiones), duerme con su polvo de hada, lanza magia y se cura. Más vida (110) y daño (2d8+4), el doble de monedas, más botín (polvo de hada, esencia, escamas) y 2,5 veces la experiencia. En combate y en las fichas dice **"Mini jefe"**. Medido 1 contra 1 (orco / humano / gnomo): a su nivel se le gana 75 / 66 / 69%; con dos niveles más, 99-100%.
- En el Desierto, en su lugar, el **Escorpión gigante** (nivel 6).
- **Mapa**: los nombres ya no se pisan. Cada nombre (con su "Nivel N") prueba varios lados alrededor de su lugar y se queda con el que no tapa a otros nombres ni a otros lugares; las guaridas, con el nombre más cerca. Probado con todo el mapa descubierto y con una letra más ancha: ningún nombre encima de otro. El Altar de Cthulhu se movió un poco más arriba (abajo no entraba).
- La prueba de combate del editor no cuenta a la mini jefa entre las criaturas fuertes.

## Versión 3.11.0: guaridas de jefes, altares y las Tierras Altas (hasta el nivel 20)

### Jefes
- **Cada jefe en su guarida** (22 lugares nuevos, al lado de su zona): en el mapa se ven con el dibujo del jefe y una corona. Adentro no hay otras criaturas: ves al jefe (qué hace y su nivel) y lo desafiás. Si le ganás, vuelve al día siguiente del juego. En grupo desafía el anfitrión. Los jefes ya no aparecen sueltos por las zonas (`js/systems/lairs.js`).
- **Altares**: a cuatro jefes se los **invoca** poniendo objetos en su altar (se gastan): **Cthulhu** (Ídolo de R'lyeh + 3 perlas), **el Lich** (Filacteria rota + 3 cráneos; la condesa de Velmora te da la filacteria en la historia), **el Demonio mayor** (Sello infernal + 2 cuernos de demonio) y **el Devorador de Mundos** (los cuatro sellos de los jefes de las Tierras Altas).
- **Torre del Archimago** (entre la Torre del Mago y las Ruinas Perdidas): el Archimago ya no está en el Abismo Marino, y llama a dos aprendices renegados.
- **Kraken**: sale con **8 tentáculos** (2 más por cada héroe de más) y se queda **bajo el agua** —no se le puede pegar ni apuntar— hasta que caen todos.
- **Hidra**: **tres cabezas**, tres mordidas por turno (cada una a un héroe al azar).
- **Más fuertes**: solos, +30% de vida y +12% de daño (antes +15% y +5%) y +25% enfurecidos; en pareja ×2,1 de vida y ×1,4 de daño. La Kitsune tiene más vida y daño (en el editor daba 99% porque la prueba no veía sus invocaciones ni sus colas). También el Lich, el Demonio mayor, el Leviatán y el Ent.
- **Editor, prueba de combate**: ahora cuenta lo que hacen las criaturas con las mismas cuentas del juego (invocaciones, tentáculos, tres cabezas, colas, ilusiones, piel gruesa, caparazón, regeneración, curarse, renacer, espinas, la furia y el daño extra de los jefes). En cada jefe muestra además **lo medido con el motor del juego** (con pociones, hechizos y técnicas): `node tools/jefes.js --datos` lo actualiza (`js/data/seed-jefes-medidos.js`); si le cambiás los números a un jefe, avisa que hay que medirlo de nuevo.
- **8 jefes nuevos** (22 en total): Rey Goblin (nivel 3, Minas Olvidadas), Reina Araña (5, Montañas), Ent Anciano (6, Bosque de los Sueños), Fénix Ancestral (12), Rey de la Escarcha (14), Gólem Primordial (16), Reina de las Sombras (18) y el Devorador de Mundos (20).
- Las misiones de jefes dicen dónde está cada guarida.

Medido con `node tools/jefes.js` (% que gana un guerrero / híbrido / mago solo):

| Jefe | Su nivel | +2 niveles |
|---|---|---|
| Rey Goblin (3) | 50 / 22 / 23 | 100 / 98 / 97 |
| Reina Araña (5) | 33 / 18 / 47 | 92 / 92 / 80 |
| Kitsune (7) | 7 / 2 / 7 | 80 / 82 / 80 |
| Hidra (9) | 73 / 3 / 17 | 93 / 48 / 70 |
| Lich (9) | 55 / 48 / 48 | 88 / 87 / 73 |
| Kraken (10) | 8 / 20 / 25 | 82 / 87 / 90 |
| Alamuerte (10) | 27 / 2 / 2 | 77 / 53 / 57 |
| Fénix Ancestral (12) | 28 / 10 / 12 | 75 / 33 / 72 |
| Devorador de Mundos (20) | 42 / 20 / 47 | — (no hay nivel 22) |

En pareja (`node tools/grupo.js`, orco + gnomo, su nivel / +2): Kraken 37 / 87%, Hidra 20 / 77%, Archimago 27 / 67%, Lich 47 / 90%.

### Tierras Altas: niveles 11 a 20
- **Tope de nivel 20** para jugadores y criaturas (antes 10). La experiencia sube más despacio: del 10 al 11 pide 8.500 y del 19 al 20, 38.500.
- **10 lugares nuevos** al este del mapa: Paso de la Bruma, **Bastión del Alba** (pueblo: Brunhild la herrera, Seren la sabia y Odo el posadero), Bosque Petrificado, Tundra Eterna, Ciénaga Primordial, Ruinas Celestes, Desierto de Cristal, Abismo de las Sombras, Cumbre del Mundo y El Fin del Mundo.
- **34 criaturas nuevas** (nivel 10 a 20), **27 armas y 11 armaduras** (de oricalco, astrales, del alba y 6 legendarias de los jefes), **6 hechizos** que enseña la sabia (Rayo estelar, Meteoro, Curación suprema, Juicio divino, Ventisca eterna, Tormenta del vacío), pociones supremas, el Elixir de vida, materiales y recetas.
- Las pasivas suben en **5 tramos de nivel**: 1-4, 5-8, 9-12, 13-16 y 17-20.

### Razas: dossier, parte 2 (todo medido)
- **Regla nueva: el crítico tiene que llegar.** Con 18 o 19 en el dado (Goliat, Elfo) solo es crítico si el golpe pasa la defensa; el 20 llega siempre.
- **Estados nuevos**: *Desequilibrado* (menos precisión en su próximo ataque) y *Expuesto* (menos defensa).

| Raza | Cambio |
|---|---|
| Enano | **Piel de roca por ronda**: los primeros golpes de cada ronda (1 a 3) te hacen 2 a 4 menos |
| Orco | **Instinto salvaje**: tu primer golpe que acierta en cada turno pega +1 a +3; si te hirieron desde tu turno anterior, +3 a +7 |
| Robot | **Núcleo de sobrecarga**: cada 2 golpes que aciertan, una descarga de +3 a +9 y 1 a 4 a otra criatura; +1 a +3 de armadura desde el 9 |
| Minotauro | **Embestida arrolladora**: tu primer golpe a cada criatura pega +4 a +8 y apunta mejor; cada golpe la desequilibra |
| Goliat | **Golpe de gigante**: +2 de precisión y el crítico suma +2 a +6 |
| Licántropo | El **Aullido** llama a un **lobo** que pelea a tu lado (las criaturas a veces lo atacan a él) |
| Elfo | **Ojo certero**: el crítico suma +1 a +3 desde el nivel 5 |
| Elfo oscuro | **Cazador de sombras**: envenena el 60% de las veces (1 a 3 por turno) y desde el nivel 5 pega +1/+2 aunque la criatura no tenga nada encima |
| Vampiro | El robo de vida deja de subir en el 13 (16% y 30% en Frenesí) |
| Alienígena | **Apoyo orbital**: con tu hechizo de daño, la nave nodriza bombardea a tu blanco (1d3 a 2d6) y a las demás (1 a 3); después espera 3 turnos. Un poco más de maná |
| Ángel | **Bendición divina**: al empezar cada ronda, una luz protege al más herido del grupo (frena 1 a 5, de 2 a 4 golpes por pelea) |
| Hada | **Polvo de hada**: además, una vez por ronda tu hechizo marea a su blanco (−1 a −3 de precisión; desde el 9, también menos defensa) |
| Infernal | **Llama interior**: +3 a +7 a un blanco (no más que tu nivel + 1) y +1 a +3 a cada una en área |
| Gnomo | **Ingenio**: además, los primeros hechizos de 5 o más de maná de cada pelea cuestan 1 o 2 menos |

Medido con `node tools/equilibrio.js` (rachas ganadas, promedio de cada clase):

| Clase | nv 1 | nv 3 | nv 6 | parejas | nv 10 | nv 15 | nv 20 |
|---|---|---|---|---|---|---|---|
| Guerreros | 52 (+6) | 51 (+2) | 83 | 24 | 88 | 74 | 81 |
| Híbridos | 29 | 42 | 82 | 26 | 88 (+3) | 76 | 82 |
| Magos | 38 (+3) | 51 | 83 | 29 | 85 (+4) | 73 | 73 |

(entre paréntesis, lo que cambió desde la v3.10). Las tres clases quedan a 1-10 puntos entre sí en todas las pruebas. Ninguna raza queda más de 8 puntos abajo de su clase, salvo el **Gnomo en el nivel 1** (−10; en el 3 está +16). Contra 5 criaturas los guerreros suben de 41 a 49% (nivel 5) y de 54 a 60% (nivel 10); los magos siguen en 74-87%.

### Herramientas
- `node tools/grupo.js` (nuevo): 2 a 4 héroes juntos con el motor de verdad.
- `equilibrio.js` mide también las rachas en los niveles 15 y 20, `hordas.js` contra 3 y 5 criaturas en el 15 y el 20, y `jefes.js` no pasa del 20.

### Grupo
- Versión de grupo **10**: los dos tienen que actualizar.

## Versión 3.10.0: talleres con ventana, jefes de verdad y caminos que se pueden desandar

### Objetos
- **Forja, encantamiento y alquimia como la tienda**: la lista a la izquierda y, a la derecha, la ventana del objeto: qué es, **qué te da** (en palabras simples y para tu clase), comparado con lo que tenés puesto, los materiales (con cuántos tenés) y el botón.
- **"Qué te da"** también en la tienda: daño con su rango y tu maestría, precisión, poder mágico del arma, maná, lo que deja al pegar, si te frena el peso, armadura, esquiva, inmunidades, lo que cura o alimenta y si tu raza lo come.
- **Ficha del objeto ordenada**: sin datos repetidos. Arriba nombre, rareza, nivel y números; después la descripción, "Qué te da", la comparación y "Para qué sirve".
- Las armas vuelven a mostrar el **maná máximo** que dan (sí se suma al ponértelas).
- El Amuleto de fuego dice que abre el Volcán.

### Mundo y viajes
- **Destinos nuevos**: Lago Espejo (nivel 4), Picos Helados (nivel 7) y Fortaleza Caída (nivel 8).
- **Criaturas en el camino** a Santuario del Roble, Aldea de Piedrahonda, Puerto, Puerto Calavera y Velmora (adentro siguen sin peleas).
- **El nivel de un lugar ya no te prohíbe ir**: el mapa avisa "Es para nivel 8 (vos sos 5): podés ir, pero las criaturas te pueden matar".
- **Dar la vuelta en el camino**: a mitad de viaje, "Dar la vuelta" te hace volver paso a paso (con lo que aparezca), y "Seguir hacia..." retoma el destino. Ya no se vuelve al origen de golpe.
- Si huís de una pelea en grupo, elegís **Seguir mirando** o **Volver**; desde el lugar, "Ver la pelea" te lleva de nuevo.
- Arreglado: en grupo, después de **Observar de lejos** se votaba solo la otra opción.

### Combate
- **Técnicas de nacimiento de los guerreros** (un botón, una vez por pelea): Guardia de piedra (Enano), Rugido de guerra (Orco), Aullido de manada (Licántropo), Pulso de interferencia (Robot), Barrido colosal (Goliat) y Cornada brutal (Minotauro). Las de mejora no gastan tu ataque.
- **Más golpes que aturden** desde el nivel 2: Cabezazo, Picadura paralizante y Calambre (siempre con tirada para resistir).
- **Jefes más duros**, solos y en grupo: +15% de vida y +5% de daño solos; en pareja ×2,3 de vida y ×1,45 de daño (antes ×1,9 y ×1,35), y más por cada héroe de más. Con la mitad de la vida **se enfurecen** (+20% de daño). Medido con `node tools/jefes.js`: antes se les ganaba el 85 a 100% de las veces en su mismo nivel; ahora, entre 40 y 90% según el jefe y la clase.
- **Invocaciones nuevas**: la Kitsune de nueve colas llama a **kitsunes de cinco colas** (dos si estás solo, tres con un compañero, una más por cada héroe de más). También Invocar a dos, Invocar a tres y Llamar a la manada (para el editor), y Terremoto para el Titán.
- La **hierba de la vida** despierta a tu mascota fuera de la pelea (desde la ficha o con el botón de curar de la mascota).

### Grupo
- Versión de grupo **9**: los dos tienen que actualizar.

## Versión 3.9.0: la gran actualización

Todo lo pedido del 21 al 25 de noviembre, más la auditoría del dossier de las 18 razas.

### Objetos, tiendas y misiones

- **Ficha de objeto ordenada**: arriba lo que hace; junto al nombre, si es MEJOR o PEOR que lo que tenés puesto; un recuadro "Comparado con lo tuyo"; abajo, en chiquito, rareza, nivel, peso y precio.
- **"Para qué sirve"** en cada objeto: en qué receta se usa, con qué se hace y quién lo hace, qué misión lo pide, si sirve para domar o lo come tu mascota, qué escena lo pide, o si solo sirve para vender (`js/systems/itemuses.js`).
- Las **recompensas de misión** muestran sus números y si te convienen; la **forja** también compara, y las recetas listas para hacer van primero.
- **79 recetas nuevas**: casi todo material sirve para algo. Las **llaves abren cofres** (se gastan) y la linterna y la cuerda sirven en algunas escenas.
- **Tiendas por secciones** (Armas, Armaduras, Accesorios, Mochilas, Pociones, Pergaminos, Comida, Herramientas, Materiales) con tarjetas más chicas. La comida se vende en las tabernas.
- **Varita rúnica** (herreros de Piedrahonda y del Puerto): +1 de poder mágico extra, para que un mago mejore antes de la Torre.
- **Plato caliente**: +10 de comida y 15% de vida por el 30% de lo que cuesta la cama.
- **La miel y las comidas que curan un número fijo ahora curan** (`rollDice` no leía "3").
- **Misiones de juntar**: mientras una misión pide algo, las criaturas que lo tienen salen más seguido, y se sumaron fuentes (rosas, perlas, colmillo de hidra). Medido con todas las misiones: las que pedían 34 a 40 peleas ahora piden 4 a 5.

### Combate

- **Armadura**: si tu armadura es igual o mayor que el daño de un golpe, lo para (antes siempre hacía 1). Un crítico hace al menos 1 y los hechizos siempre al menos 1. El detalle de la tirada lo explica.
- La **crónica** abre en la última ronda; la elección de hechizos muestra su **descripción**.
- **Dardo arcano** ya no es seguro: tira el dado como los demás hechizos. Al pegar deja una **marca** (ver Razas).
- **Curación** además limpia veneno, sangrado, fuego, frío y maldición. **Segundo aliento** cura más cuanto más herido estás (1d6+1 y el 15% de lo que te falta), cada 3 turnos.
- **Criaturas brillantes**: 1 de cada 200, con otros colores; dan el doble de XP, el triple de monedas y una gema. Si la domás, tu mascota es brillante.

### Mascotas

- **Vínculo con el dueño**: casi todas las especies dan algo mientras están despiertas y comidas (+1 de precisión, defensa, armadura, daño o velocidad, monedas, poder mágico o vida por ronda; se ve en la ficha).
- **Hambre**: sin comida no usan activas, no dan vínculo ni ganan XP, y pierden vida al viajar.
- **Domar** muestra la tirada de D20 contra la dificultad, con animación.
- Las pasivas de defensa de las mascotas (caparazón, escurridizo, espinas...) funcionan y se cuentan; sus activas siempre se nombran.

### Mundo, mapa y pantalla

- **Torre del Mago**: adentro no se pelea, pero el camino tiene criaturas (tipo de lugar nuevo, "Camino con criaturas", también en el editor). Criaturas nuevas: aprendiz renegado, chispa arcana y gólem de tinta.
- **Aldea de los Faroles**, al lado de la Torre: posada, comida y un buhonero.
- **Mapa**: cada lugar dice qué **se consigue** ahí (lo que sueltan las criaturas que ya viste y lo que se encuentra explorando); lo que pide una misión, marcado.
- La **pantalla del lugar** entra sin bajar desde 1366×657; en el celular, Explorar, Descansar y Viajar van en una fila y los habitantes de a dos.
- **Editor de mundo**: el mapa se aleja y acerca (botones y rueda) y se arrastra.

### Grupo (versión 8: los dos tienen que actualizar)

- Botón **"Separarme y viajar solo"** en el mapa.
- Todos pueden tocar **"Avanzar"** en el camino.
- Al entrar a un grupo **seguís donde estabas**; se juntan cuando están en el mismo lugar.
- Ventana de grupo reorganizada.

### Razas (dossier del 24/11, todo medido)

| Raza | Cambio | Medido |
|---|---|---|
| Vampiro | **Sed de sangre**: 12/14/16% de robo de vida; con 3 golpes que hacen daño, **Frenesí vampírico** 2 turnos: 20/25/30% y +1/+2/+3 | +4 a +11 puntos, dentro de las metas |
| Licántropo | **Sangre lunar**: 2 turnos en forma bestial (+1/+1/+2 de daño, 1/2/3 de vida con tope 4/6/8 por pelea) y 1 normal, desde el primer turno | En el promedio de los guerreros |
| Humano | El **Dardo arcano marca** al blanco: tu próximo golpe con arma le hace +1/+2/+3 (+1 de precisión desde el 9). Solo tuya | +1 a +2 |
| Elfo oscuro | Se queda **Cazador de sombras actual** (la versión gradual del dossier lo bajaba 11 a 14 puntos) | — |
| Goliat | +1 de precisión **desde el nivel 1** (antes desde el 5) | Del −9 al −5 en el nivel 1 |

Tramos de nivel del dossier: 1-4, 5-8 y 9-10. Los números viven en `js/systems/passives.js` (TUNE). El informe con todas las mediciones y las respuestas a las 12 preguntas está en el documento "Aventurs v3.9 — Auditoría de las 18 razas".

## Versión 3.8.0: cada criatura con su personalidad

**Dos kitsunes** en el Bosque de los Susurros:

- **Kitsune** (nivel 6, normal): nace con una cola y le crece otra en cada turno. Si la pelea se alarga y llega a nueve, despierta: el fuego de las colas y los ojos se vuelve azul, se cura un 20% y tiene +2 de defensa (pasa en 1 de cada 5 peleas a su nivel). Se doma solo con **Pan élfico** (comida rara: la vende Sylveth, la druida del Santuario del Roble).
- **Kitsune de nueve colas** (nivel 7, jefa): ya aparece con las nueve colas azules, despierta desde el principio. Tiene Ilusiones (tus dos primeros golpes le dan a una copia), Fuego de zorro, Encantar e Invocar (sopla una hoja y aparece una kitsune). No se doma.

**Colas de zorro**: cada tres colas, +1 de precisión; cada cola, +3% de daño. La tarjeta de combate muestra la barra de colas y el dibujo va sumando colas.

**Jefes**: antes competían como una categoría más y, al ser el único jefe de su zona, cambiarle "Qué tan seguido sale" no hacía nada (y salían en el 1 o 2% de los encuentros). Ahora cada jefe tira su propia chance: **3% × "Qué tan seguido sale"** cuando tenés su nivel (un nivel menos, la mitad; dos, un quinto). Con 2 sale en el 6%, con 5 en el 15%. Los jefes de nivel 7 a 9 tienen 1; los legendarios de nivel 10, 0,5. "Jefes" de la zona en 0 = sin jefes.

Pasivas nuevas (`js/systems/skills.js`):

| Pasiva | Qué hace | Quiénes |
|---|---|---|
| Ilusiones | Los dos primeros golpes de arma que pegaban le dan a una ilusión | Kitsune de nueve colas, Archimago |
| Piel gruesa | Cada golpe de arma hace 1 menos (2 desde el nivel 8) | Panda |
| Emboscada | +2 de precisión hasta acertar, y ese golpe hace un tercio más | Bandido, Contrabandista, Gusano de arena, Tiburón |
| Gigante | No se lo tira al suelo ni se lo agarra | Ogro, Ettin, Cíclope, Ent, Titán, Leviatán, Kraken, Cthulhu |
| Valiente | No siente miedo | Hobgoblin, León, Centauro |
| Alma pura | Sin maldición, veneno ni miedo | Unicornio, Ciervo astral |
| Mente arcana | No se aturde, sin maldiciones | Mago oscuro, Nigromante, Bruja, Contemplador |
| Pies de marinero | No se lo tira al suelo | Pirata, Contramaestre, Capitán pirata |
| Aguante | Una vez por pelea queda en pie con 1 de vida | Titán |
| Horror del abismo | Golpearlo con un arma a veces te da miedo | Cthulhu |

Activas nuevas: **Fuego de zorro** (kitsune), **Tragar** (Leviatán, Gusano de arena), **Ventisca** (Yeti), **Ola gigante** (Leviatán, Kraken), **Ráfaga de alas** (Grifo), **Destello** (Unicornio, Ciervo astral), **Visión del abismo** (Cthulhu) y **Merienda de bambú** (Panda).

- Ahora todas las criaturas tienen al menos una pasiva y una activa. Cthulhu invoca un profundo.
- Las mascotas usan las activas nuevas de su especie; una kitsune domada también suma colas en la pelea.
- Se revisó la dificultad de cada criatura con el simulador. Cthulhu sigue a la altura del Dragón anciano; el Archimago bajó de vida por las ilusiones.
- Juego en grupo: versión 7 (los dos tienen que actualizar).

## Versión 3.7.0: nueve criaturas nuevas

Con su dibujo, sus habilidades y su botín (`js/data/seed-enemies.js`, `js/data/seed-skills.js`, `js/core/sprites.js`):

| Criatura | Dónde | Nivel | Tipo | Habilidades | Se doma con |
|---|---|---|---|---|---|
| Panda | Bosque Sombrío | 2 | normal | Derribo, Zarpazo | Hierba silvestre |
| León | Colinas Rotas | 4 | normal (en manada) | Manada, Rugido, Zarpazo | Carne cruda |
| Yeti | Montañas | 5 | fuerte | Cuerpo de hielo, Rugido, Zarpazo | — |
| Unicornio | Bosque de los Sueños | 6 | fuerte, rara | Escurridizo, Embestida, Curarse | Manzana |
| Kitsune | Bosque de los Susurros | 6 | normal | Escurridizo, Encantar, Hechizo | Pan |
| Profundo | Alta Mar | 6 | normal (en grupo) | Manada, Agarre, Mordida | — |
| Grifo | Pradera de los Cíclopes | 7 | fuerte | Vuelo, Picotazo, Zarpazo | Carne cruda |
| Leviatán | Alta Mar | 7 | jefe | Agarre, Barrido, Mordida | — |
| Cthulhu | Abismo Marino | 10 | jefe | Miedo, Maldición, Agarre, Invocar | — |

- El unicornio puede soltar un **Cuerno de unicornio** (legendario). El Leviatán es el jefe de Alta Mar. Cthulhu está a la altura del Dragón anciano; Alamuerte sigue siendo el más fuerte.
- Dibujos nuevos: cuerno de unicornio, cabeza de pulpo (Cthulhu), cabeza de pez (profundo), pico de águila (grifo), tres colas (kitsune) y patas y orejas negras (panda).

## Versión 3.6.0: todas las razas con el mismo poder

### Los números de cada raza (`js/data/seed-races.js`)
- Cada raza tiene lo de su clase (`CLASS_BASE`) más **exactamente 3 puntos de raza**. Cuesta 1 punto: +2 de vida, +2 de maná, +1 de velocidad, +1 de precisión o +1 de esquiva; 2 puntos: +1 de armadura o +1 de daño. Bajar algo devuelve puntos.
- Al explorar, **todas suman 5 puntos** entre Fuerza, Agilidad, Ingenio, Puntería y Suerte (`explore` en cada raza), repartidos según la raza. La armadura pesada baja la Agilidad. La pantalla de crear personaje lo dice ("5 puntos, como todas las razas").
- Las clases siguen siendo distintas a propósito (el guerrero tiene más vida, el mago más maná y menos vida), pero dentro de cada clase todas suman lo mismo.

| Raza | Clase | Vida | Maná | Velocidad | Fuerza / Agilidad / Ingenio / Puntería / Suerte |
|---|---|---|---|---|---|
| Humano | Híbrido | 26 | 12 | 12 | 1 / 1 / 1 / 1 / 1 |
| Elfo | Híbrido | 24 | 14 | 12 | 0 / 2 / 1 / 2 / 0 |
| Mediano | Híbrido | 24 | 12 | 13 | 0 / 1 / 0 / 1 / 3 |
| Dracónido | Híbrido | 26 | 12 | 11 | 2 / 0 / 1 / 1 / 1 |
| Vampiro | Híbrido | 26 | 12 | 12 | 1 / 2 / 1 / 0 / 1 |
| Enano | Guerrero | 30 | - | 9 | 3 / 0 / 1 / 1 / 0 |
| Orco | Guerrero | 30 | - | 9 | 3 / 1 / 0 / 1 / 0 |
| Robot | Guerrero | 26 | - | 9 | 2 / 0 / 2 / 1 / 0 |
| Goliat | Guerrero | 34 | - | 8 | 3 / 0 / 0 / 2 / 0 |
| Minotauro | Guerrero | 32 | - | 9 | 3 / 1 / 0 / 0 / 1 |
| Gnomo | Mago | 14 | 20 | 11 | 0 / 1 / 3 / 1 / 0 |
| Alienígena | Mago | 16 | 18 | 12 | 0 / 2 / 3 / 0 / 0 |
| Infernal | Mago | 16 | 18 | 11 | 1 / 0 / 3 / 1 / 0 |
| Ángel | Mago | 18 | 18 | 11 | 0 / 1 / 2 / 1 / 1 |
| Hada | Mago | 16 | 16 | 12 | 0 / 2 / 2 / 0 / 1 |
| Licántropo | Guerrero | 28 | - | 11 | 2 / 2 / 0 / 1 / 0 |
| Elfo oscuro | Híbrido | 28 | 12 | 12 | 1 / 2 / 1 / 1 / 0 |
| Dríade | Mago | 16 | 18 | 11 | 1 / 1 / 2 / 1 / 0 |

(Al nivel 1, con su arma y túnica: la vida y el maná ya cuentan el equipo.)

### Las pasivas, medidas de nuevo
Con los números parejos, lo que separa a una raza de otra es la pasiva. Ajustes medidos con `node tools/equilibrio.js`: Determinación deja con el 10% de la vida (antes 15%), Colmillos devuelve el 12% (antes 15%), Ojo certero da +3 de precisión (antes +2), el Elfo oscuro envenena una de cada 2 veces, Sangre de lobo cura desde los tres cuartos de la vida y Llama interior suma 1 más desde el nivel 3. Todas las metas de equilibrio se cumplen: las clases quedan a 4-8 puntos entre sí y ninguna raza queda más de 8 puntos abajo de su clase.

### Partidas de antes
A cada personaje se le ajusta la diferencia entre los números de antes y los de ahora (vida, maná, velocidad, precisión, armadura, daño y esquiva), y el Diario dice cuánto le tocó.

## Versión 3.5.0: cada raza de mago con su arma

Cada raza de mago nace con su propia arma de mago (solo la pueden usar los magos): 1d4, +2 de maná y +1 de poder mágico, igual que la varita, pero con su forma.

| Raza | Arma |
|---|---|
| Gnomo | Varita de engranajes |
| Alienígena | Cetro de plasma |
| Infernal | Bastón de ascuas |
| Ángel | Báculo de luz |
| Hada | Varita de hada |
| Dríade | Vara de sauce |

Partidas de antes: el mago que todavía usaba la varita del principio se pone la de su raza (la varita queda en la mochila).

## Versión 3.4.0: cada clase con lo suyo, misiones en el centro y Alamuerte

### Armas por clase (`js/core/balance.js`: `canWield`, `weaponFit`, `canCast`)
- **Magos**: solo armas de mago (bastones, varitas, cetros, orbes y tomos). Les suman poder mágico (+1, y más con las de nivel alto). **Sin una puesta no pueden lanzar hechizos.**
- **Guerreros e híbridos**: solo armas comunes. El guerrero ya no tiene maestría con un bastón (no lo puede usar).
- Las legendarias Excalibur, Mjölnir, Matamuertos, Colmillo de dragón, Segadora de almas y Lamento helado pasan a ser comunes (para guerreros e híbridos).
- La tienda marca "Solo magos" o "No para magos", y el editor dice "No la puede usar" en la clase que corresponde.

### Magia (`js/systems/spellbook.js`)
- **Magos**: aprenden todos los hechizos (Curación, los de área y los de todos los pergaminos).
- **Híbridos**: su hechizo de raza, Chispa, Llama, Rayo helado, Segundo aliento y 6 pergaminos de combate: Misil arcano, Quemar, Ojo de halcón, Fuerza arcana, Piel de piedra y Furia salvaje (marcados `hybrid: true`). Nunca los de área ni los de curar a otros. Cualquiera puede leer un pergamino una vez en una pelea.
- En el Editor, el hechizo tiene "También para híbridos".

### Pantalla
- Las **misiones** pasan de la barra del costado al centro, debajo de "Criaturas de la zona": primero las que tienen algo para hacer en ese lugar (con la marca "Acá"). Tocar una abre el Diario.

### Alamuerte
- Ahora es el más fuerte de todos: 140 de vida, 3d10+3 de daño, +8 de precisión, defensa 19, y también ruge. Un héroe de nivel 10 solo y sin pociones le gana la mitad de las veces (al dragón anciano, 9 de cada 10). Suelta más y mejor botín.

### Partidas de antes
- Si tenías puesta un arma que tu clase ya no usa, va a la mochila y te ponés la mejor que sí podés usar (o la de tu raza).
- Un híbrido que sabía hechizos que ya no le tocan los pierde y le devuelven los pergaminos.
- En grupo, los dos tienen que tener la v3.4 (si no, el grupo avisa que hay que actualizar).

## Versión 3.3.0: magia con dado y espera, la muerte en serio, 3 razas nuevas y escenas de grupo

### Magia (`js/systems/combat.js`, `js/data/seed-spells.js`)
- Los hechizos de daño **tiran el dado** como un arma, con +2 (`Balance.SPELL_HIT`): pueden fallar y, con 20, son críticos. Los de área tiran una vez y se compara con la defensa de cada criatura. Algunos no fallan nunca (Dardo arcano). El menú dice la chance de acertar.
- **Esperas** (`cooldown`), solo en los hechizos fuertes: Curación se usa un turno sí y otro no; Bola de fuego (3), Tormenta arcana (4), Aliento de dragón (5) y otros esperan de 2 a 6 turnos. Los básicos no esperan.
- **Curación es solo para magos.** Los híbridos tienen **Segundo aliento** (nuevo): se curan solo a sí mismos. A los demás los curan los magos. Partidas de antes: el híbrido que sabía Curación la cambia por Segundo aliento.
- Los **magos solo usan armas mágicas** (varitas, bastones, cetros, orbes, tomos). Partidas de antes: el mago con un arma común se pone una mágica y la otra va a la mochila.
- **24 pergaminos se aprenden** como hechizos (botón *Aprender* en el detalle del pergamino; piden su nivel).
- **Hasta 3 pociones o comidas por turno** sin perder el turno. Los pergaminos sí gastan el turno.

### La muerte (`js/systems/death.js`)
- Las trampas, los golpes de las escenas y el hambre **matan**. Con poca vida, las escenas avisan antes de elegir.
- Si caés en una pelea, se tira un **dado de rescate**: si sale bien, alguien te encuentra y te lleva al pueblo; si sale mal, tu aventura termina, a menos que un compañero te levante con una **Hierba de la vida**.
- La pantalla de muerte cuenta qué pasó, dónde y en qué día.

### Grupo
- Cada uno se lleva **lo suyo completo** (experiencia, monedas y botín), como si estuviera solo.
- Lo malo de una escena le toca a **uno al azar**, y a cada uno de los demás con la mitad de chance.
- Las escenas que pueden terminar en pelea muestran **contra qué criaturas** sería.
- **El que huye se va solo**: se separa del grupo y los demás siguen peleando.
- **12 escenas solo para grupos** (`party: true`, en plural): en algunas tira **el más hábil** del grupo (`check.best`) y en otras se **ayudan entre todos** (`check.together`: +1 por compañero). Lo que se paga lo paga el que eligió, y lo que compra es suyo.

### Escenas nuevas (`js/data/seed-events.js`)
- 24 escenas nuevas: 12 para todos (un árbol hueco, el ermitaño, un pozo de los deseos, un perro perdido, una mina abandonada, una hierba que brilla...) y 12 solo para grupos (un carro en el barro, un río que no da pie, una puerta con cuatro palancas, ruidos en la oscuridad...).
- En el Editor: *Solo en grupo*, *Solo cuando vas solo*, *Cuándo sale*, y en las tiradas de grupo *la tira el más hábil* y *se ayudan*.

### Razas (`js/data/seed-races.js`, `js/systems/passives.js`)
- Cada raza **empieza con su arma** (1d4); los magos, con una varita (la dríade, con su vara de sauce).
- **Tres razas nuevas**: **Licántropo** (guerrero: con la mitad de la vida o menos se cura un poco cada turno), **Elfo oscuro** (híbrido: sus golpes envenenan y pega más fuerte a lo que ya tiene algo malo encima) y **Dríade** (maga: el que le pega de cerca se clava sus espinas).
- **Mediano**: la Suerte esquiva el 15% de los golpes (antes 10%). **Enano**: Piel de roca frena los dos primeros golpes de cada pelea (antes uno). **Orco**: la Furia se enciende con tres cuartos de la vida (antes, con la mitad).
- **Alienígena y Robot**: más parejos con los de su clase (ver la tabla).

### Equilibrio (medido con `node tools/equilibrio.js`, las 18 razas)
Porcentaje de rachas que gana cada clase, v3.1 → v3.3 (promedio de la clase):

| Prueba | Híbridos | Guerreros | Magos |
|---|---|---|---|
| Nivel 3 (5 peleas seguidas) | 39 → 39 | 35 → 36 | 49 → 40 |
| Nivel 6 | 86 → 85 | 81 → 83 | 88 → 87 |
| Contra parejas | 23 → 24 | 24 → 26 | 36 → 33 |
| Nivel 10 | 82 → 79 | 83 → 85 | 89 → 78 |

Las clases quedan a 4-9 puntos entre sí (la meta es 10 en los niveles 6 y 10, 15 en los otros) y ninguna raza queda más de 8 puntos abajo de su clase. Lo que se ajustó para llegar:
- Sin Curación, los híbridos bajaban de 86 a 35 en el nivel 6: por eso Segundo aliento (2d6+2, cada 2 turnos, solo a vos).
- Con espera y fallando, los magos bajaban a 65 en el nivel 10: Curación se usa un turno sí y otro no (con espera de 3 quedaban 20 puntos abajo).
- **Alienígena**: 1,5 de maná por turno (antes 2) y crece de a 1,5; vida −7. Al nivel 3 pasó de 72 a 51 (los otros magos, 31 a 48).
- **Robot**: vida +1 (antes +2): era el guerrero más fuerte al nivel 1.
- **Licántropo**: se cura solo con la mitad de la vida o menos (antes, siempre ganaba 15 puntos más que los otros guerreros). **Elfo oscuro**: sus golpes envenenan el 40% de las veces, +3 de daño a lo que tiene algo malo encima y vida +4 (sin eso quedaba 20 puntos abajo). **Ángel**: vida −5 (antes −6).

### Alquimia y hierbas
- Algunos habitantes preparan pociones (pestaña *Alquimia*): Maela, la druida, la boticaria y el sabio de la torre.
- **Hierba de la vida**: levanta a un compañero o a una mascota caídos en plena pelea. Se compra, se prepara o se encuentra.

### Narrador y pantalla
- La voz del narrador lee las escenas, el viaje y los lugares; cada pantalla tiene su parlante.
- Barra del costado: también en solitario, vida, maná y comida van finitas arriba y la experiencia debajo de todas. *Al explorar* es un botón al lado del de los hechizos (que ya funciona).

## Versión 3.2.0: grupos de hasta 4, lo que se gana se reparte y mascotas que ayudan

### Grupos de hasta 4 (`js/net/party.js`, `js/views/party.js`)
- Pueden jugar juntos hasta 4 (el anfitrión y 3 más) con el mismo código. Si el grupo está lleno, el quinto no entra y se le avisa.
- En las escenas votan todos: si eligen lo mismo, lo hace el que tiene más chance; si no, gana lo más votado (lo hace el que tiene más chance de los que lo votaron) y si empatan, deciden los dados. Arriba de la escena se ve a quiénes se espera.
- Las criaturas se ponen según cuántos son (`Balance.partyScale`): con 2 queda como antes; el 3.º y el 4.º suman más criaturas (hasta 7), más vida y algo más de daño. Medido con el simulador: tres o cuatro pierden más o menos la vida que pierde uno solo.
- Con mucha gente en la pelea (10 o más entre héroes, mascotas y criaturas) las tarjetas se achican para que los botones sigan a la vista; los compañeros tienen el borde azul.
- En el mapa aparecen todos los compañeros, uno al lado del otro si están en el mismo lugar.

### Barra del costado en grupo (`js/views/shell.js`)
- Tu vida, tu maná y tu comida van finitas arriba de todo, como la experiencia.
- Cada compañero es una fila corta: su cara, su nivel, su mascota, la vida y el maná, y si anda con vos o por su cuenta. Tocándola se abre el grupo.

### Lo que se gana se reparte, lo malo les toca a todos
- **Peleas**: cada uno se lleva una parte de la experiencia, las monedas y el botín (2: 42% · 3: 37% · 4: 30%), más o menos 3/4 de lo que ganaría peleando solo (antes, de a dos, cada uno se llevaba casi lo mismo que solo).
- **Escenas y viaje**: las monedas y la experiencia se reparten (2: 60% cada uno · 3: 47% · 4: 40%) y los objetos van de a uno, por turnos. Al terminar una escena se ve lo que le tocó a cada uno.
- Lo malo (una trampa, un ladrón, una herida, perder comida) les toca a todos. En el camino, en grupo, nadie muere por una trampa: queda con 1 de vida.

### Pasarse cosas (`A.Party.give`)
- En el detalle de cualquier objeto de la mochila: **Dar a** (cuántos y a quién). Las monedas se pasan desde el panel del grupo.
- Lo que no llega (mochila llena, el otro está en medio de algo o se cortó) vuelve a tu mochila. En plena pelea no se puede.

### Mascotas
- **Curar a tu mascota en la pelea**: las pociones (y los antídotos) y la Curación preguntan a quién: a vos, a tu mascota o, en grupo, a un compañero o su mascota. A la que está caída la levantan y vuelve a tener turno.
- El **Aullido** de tu mascota anima a todo el grupo (+1 de precisión y daño), no solo a vos.
- **Liberar** a tu mascota (botón en su ficha) para poder domar otra.

### Tiendas y armas
- La ventana del habitante (tienda, forja) ya no se corta: la cabecera y las pestañas quedan fijas y la lista se desplaza.
- Más armas mágicas para empezar: el mercader del Pueblo Inicial vende bastón, varita y túnica de mago; los herreros de Piedrahonda y del puerto, la **Varita rúnica** (nueva, enana: 1d4 y +4 de maná). Las varitas pegan poco: lo que suman es maná.
- Armas más distintas entre sí: la espada corta pega 1d6 con +1 de precisión (ya no es peor que la daga), el garrote pega 1d6, el hacha de mano hace sangrar, el martillo de guerra puede aturdir, la varita da +2 de maná, y la lanza, el arco corto, la espada larga, la alabarda y la espada rúnica tienen +1 de precisión.
- La forja **funde el mineral de hierro** en hierro.

### Combate
- El daño se lee entero en las tarjetas angostas: los nombres de los números pasan a íconos y el número se achica antes de cortarse.

### Partidas de antes
- El maná que da el equipo puesto se vuelve a calcular (por la varita nueva).

## Versión 3.1.0: bestiario, voz del narrador, comida por raza y clases parejas

### Bestiario (`js/systems/bestiary.js`, en el Diario)
- Las criaturas aparecen como "???" hasta que las ves. Vistas: nombre, nivel, dónde y cuándo salen, vida y daño. Conocidas (observadas o vencidas 3 veces): además sus habilidades y su botín.
- Partidas de antes: se dan por vistas las criaturas de las zonas donde ya peleaste.

### De día y de noche
- Algunas criaturas salen solo de noche (de noche y de madrugada) o solo de día; bajo tierra salen siempre. En el Editor: "Cuándo sale".
- Algunas escenas también son solo de noche o solo de día. Si lo que buscás para una misión sale a otra hora, el juego avisa.

### Explorar
- Cada opción de una escena dice qué pasa si sale bien y si sale mal, y la escena dice si te vieron o no.
- **Huir** es una carrera: tu velocidad contra la de la criatura más rápida.
- **Observar de lejos**: la anotás en el bestiario y sumás +2 a lo que hagas después.
- **Pelear de frente**: sin tirada, arrancás con la guardia alta (+2 de defensa por 2 turnos).
- Fuerza, Agilidad, Ingenio, Puntería y Suerte se ven en la ficha ("Al explorar") y al crear el personaje.

### Mapa y viaje
- El mapa ocupa la pantalla, con la ficha del lugar a la derecha: quién vive ahí y qué criaturas hay.
- En grupo, tu compañero aparece en el mapa, también mientras viaja.
- Viajes más largos (de 5 a 18 pasos) con la misma comida y las mismas peleas por viaje: se come 1 cada 4 pasos. En automático, un paso cada 1,5 segundos; en rápido, cada 0,45.

### Voz del narrador (`js/core/voice.js`)
- Lee en voz alta las peleas, las escenas y lo que pasa en el camino, con la voz del navegador (primero una de español de Latinoamérica). Se prende en el Menú ("Voz del narrador", normal o rápida) o con el parlante del combate. Queda guardado en cada compu, no en la partida.

### Grupo
- En las escenas se vota. Si eligen lo mismo, lo hace el que tiene más chance; si no, cada uno tira un D20 y gana el más alto. Si el compañero no vota, a los 20 segundos se puede decidir sin esperar.
- Lo que se usa una vez por pelea (Piel de roca, Determinación, Bendición, el blindaje del Robot) es de cada héroe: no se comparte.

### Cada raza come lo suyo (`js/core/survival.js`)
- Lo que más le gusta a tu raza rinde una vez y media; lo que no le va, la mitad. El Robot solo come aceite; el Vampiro, sangre y carne; el Hada, néctar, dulces y fruta.
- Comidas nuevas: lata de aceite, batería rúnica, botella de sangre, sangre de noble, frasco de néctar, gel de algas y carbón ardiente. Las venden los mercaderes, y la tienda marca lo que tu raza no come, lo que le encanta y lo que le rinde poco.
- Cada raza arranca con su comida. Partidas de antes: si tu raza solo come algo especial y no tenés, te dejan para empezar.

### Combate
- La crónica se lee: en pantallas anchas va al costado, de arriba abajo (con muchos en la pelea vuelve abajo). **Ver entera** la abre en grande, con todas las tiradas.
- Cuando una criatura usa una habilidad aparece un cartel con su nombre (dorado si es activa, azul si es pasiva). Lo mismo con las pasivas de raza.

### Equilibrio (`js/core/balance.js`, `js/systems/passives.js`)
El simulador ahora juega mejor (se cura a tiempo y guarda maná para una Curación), y así magos e híbridos le sacaban casi 20 puntos al guerrero. Cambios, medidos con `tools/equilibrio.js`:
- Guerrero: 8 de vida por nivel (antes 7).
- Híbrido: 2 de maná por golpe recién desde el nivel 9 (antes desde el 6).
- Mago: Curación le cuesta 6 de maná (al híbrido, 5); +1 de maná por turno en los niveles 5 y 9 (antes 4, 7 y 10); Bola de fuego, 10 de maná (antes 9).
- Robot: *Cuerpo de metal* suma un blindaje que frena 1 de daño por pelea (2 desde el nivel 6); se ve como un escudo en su tarjeta. Nace con 26 de vida (antes 27).
- Goliat: +1 de precisión desde el nivel 5. Infernal: +1 de esquiva. Gnomo: hechizos un 20% más baratos (antes 25%).
- Partidas de antes: los guerreros reciben la vida que les falta y los infernales el punto de esquiva al cargar; a los robots no se les quita vida.
- Resultado: la distancia entre la mejor y la peor clase baja de 19 a 7 puntos en las rachas de nivel 6 y 10, de 27 a 14 al nivel 3 y de 29 a 13 contra parejas.

### Pantalla de creación
- La ficha de la raza dice qué come y con qué arranca, y cuánto suma al explorar. En pantallas bajas (desde 1280×640) los cuatro números de combate van en una fila para que todo siga entrando sin scroll.

## Versión 3.0.0: jugar de a dos, cuentas, 3 razas nuevas y una historia más larga

### Jugar en grupo (`js/net/link.js`, `js/net/party.js`, `js/views/party.js`)
- Dos jugadores, cada uno en su compu y con su personaje. Uno toca **Grupo → Crear grupo** y le pasa el código de 6 letras al otro, que toca **Grupo → Unirme**.
- Los navegadores se conectan directo (WebRTC con PeerJS 1.5.5). Para encontrarse usan el servidor gratis de PeerJS: no hace falta servidor propio. Para probar con uno propio: `localStorage['aventurs:peer'] = '{"host":"127.0.0.1","port":9000,"path":"/myapp","secure":false}'`.
- El que crea el grupo es el anfitrión: su juego resuelve las peleas y las escenas de los dos y le manda al otro lo que pasa. Lo que hace el invitado viaja al anfitrión y se juega con el personaje del invitado (`A.State.withHero`).
- **Juntos**: viaja el anfitrión y el invitado lo sigue; cualquiera de los dos explora, elige en las escenas y descansa (el descanso es para los dos). **Separarme**: cada uno viaja y juega por su cuenta. **Ir con...**: se vuelven a juntar.
- Peleas en grupo: hasta 4 aliados (los dos héroes y sus mascotas), cada uno en su turno. Aparecen más criaturas (copias de las comunes) y un poco más fuertes; los jefes tienen más vida. Cada uno gana su experiencia y su botín y avanza sus misiones.
- El narrador cuenta lo del compañero en tercera persona ("Juan esquiva el golpe") (`js/systems/persp.js`).
- Si se corta la conexión, cada uno sigue con su partida.

### Cuentas (`js/core/accounts.js`, `js/views/login.js`)
- Al abrir el juego se entra con usuario y contraseña. Cada cuenta tiene su partida (`aventurs:save:<usuario>`).
- Las cuentas se guardan en el navegador de esa compu, no en internet. La contraseña se guarda cifrada (PBKDF2).
- La primera cuenta que se crea en una compu se puede quedar con la partida que ya había.
- El **Editor** solo lo ve la cuenta del dueño (`anibal9061`), que se crea con la llave del dueño (en el código solo está su huella, no la llave). Con la llave también se le pone contraseña nueva a cualquier cuenta de esa compu.

### Razas nuevas y "Al azar"
- **Vampiro** (híbrido): *Colmillos*, cada golpe con arma devuelve el 15% del daño como vida. Hechizo: *Toque vampírico*.
- **Minotauro** (guerrero): *Embestida*, el primer ataque de cada pelea no falla y pega x1,5 (x1,1 si es un Golpe fuerte).
- **Hada** (maga): *Polvo de hada*, al empezar cada pelea una criatura (nunca un jefe) se duerme y pierde su primer turno. Hechizo: *Chispas de hada* (puede encandilar).
- 15 razas en 3 filas de 5, parejas entre sí (medidas con el simulador: `node tools/simulador.js razas`).
- Botón **Al azar**: los dados eligen la raza (se puede volver a tirar).
- La pantalla de creación entra entera sin scroll (desde 1280×640).

### Historia y encargos (`js/data/seed-quests.js`)
- *La sombra del dragón* pasa de 8 a 18 capítulos y recorre todo el mapa: el Cementerio, Piedrahonda y sus minas, la Costa de los Naufragios, las Ruinas de Antorcha, el Santuario del Roble, Velmora y las Catacumbas, hasta el Nido. Villano nuevo: Morvaith, el Heraldo de la Ceniza.
- 15 encargos nuevos (28 en total) en todos los pueblos y ciudades, del nivel 1 al 9 (al final, el kraken y la hidra).
- Objetos de misión (ídolo, bitácora, tomo, sellos): los sueltan ciertas criaturas la mitad de las veces, solo mientras la misión los pide, y entran aunque la mochila esté llena. En el Editor: "Lo sueltan", en el objetivo.
- El diario dice con quién hablar para seguir la historia y avisa si un lugar todavía está cerrado ("se abre en el nivel 5").
- Partidas de antes: si ya ibas más adelante en la historia, los capítulos nuevos que quedaron atrás no aparecen.

### Experiencia y niveles (`js/core/balance.js`)
- Subir de nivel cuesta más del doble: `XP_TABLE = [100, 210, 470, 850, 1300, 1850, 2900, 3700, 4500]`. Las partidas viejas conservan su avance: la experiencia se pasa a la tabla nueva en proporción.
- Las criaturas mucho más débiles que vos dan menos experiencia; las más fuertes, un poco más (`Progression.levelGapMult`).
- Las misiones, hechas en su nivel, dan cerca de un tercio de lo que pide subir; el resto sale de pelear.

### Pergaminos
- El precio sale de lo que hace cada uno (`Economy.scrollPrice`): el de misil arcano pasa de 9 a 27 cobre.

### Arreglos
- "el hada" (no "la hada").

## Versión 2.5.0: criaturas con habilidades, élite y más formas de encarar

### Habilidades de las criaturas (`js/systems/skills.js` + `js/data/seed-skills.js`)
- Las 104 criaturas tienen **pasivas** (actúan solas) y **activas** (a veces las usan en su
  turno en vez del ataque de siempre). Cada una tiene su frase del narrador, su ícono y su
  número flotante.
- **Pasivas (19):** Manada (+1 de precisión por cada compañero de su especie), Caparazón y
  Gelatinoso (el primer golpe hace la mitad), Escurridizo (esquiva el primer golpe), Vuela
  (+1 de defensa), Furia (pega más fuerte con media vida), Regeneración (el fuego la frena),
  No muerto / Constructo / Ser elemental / Etéreo / Escamas ignífugas (inmunidades), Sed de
  sangre (se cura con lo que te saca), Cuerpo de fuego y de hielo (te quemás o te congelás
  al pegarle), Espinas, Venenoso, Renacer (el fénix vuelve una vez) y Líder (la élite).
- **Activas (41):** Mordida feroz, Zarpazo, Mordida infecciosa, Colmillos venenosos, Aguijón,
  Hoja envenenada, Picotazo a los ojos, Ataque en picada, Embestida, Derribo, Golpe
  aturdidor, Agarre, Lengua pegajosa, Escupitajo ácido, Drenar vida, Beber sangre, Disparo
  certero, Robar (las monedas vuelven si lo vencés), Doble ataque, Coletazo, Aliento de fuego
  y helado, Pisotón, Hechizo (de fuego, hielo, sombra o energía según la criatura), Chillido,
  Telaraña, Encantar, Polvo de sueño, Mirada de piedra, Aterrar, Rugido, Maldición,
  Oscuridad, Nube de tinta, Tierra a los ojos, Ojo antimagia, Curarse, Guardia, Aullido,
  Grito de guerra e Invocar (el nigromante levanta un esqueleto, el capitán pirata llama a
  un grumete...).
- **Tirada para resistir:** muchas se resisten con D20 + fuerza, agilidad o ingenio (el
  mismo modificador que al explorar) contra 10 + la mitad del tier (+2 los jefes, +1 la
  élite). El dado aparece en el combate con "¡Resistís!" o "No resistís".
- **Estados nuevos:** derribado (−3 de defensa), miedo (−2 de precisión y −1 de daño),
  atrapado (no podés huir y pegás peor), ácido (−2 de armadura). También envalentonado y en
  guardia para las criaturas. Sangrado y veneno se acumulan hasta 3 a la vez.
- **Mascotas:** usan las activas de su especie a tu favor (un lobo domado muerde, aúlla y te
  da ánimo; un fénix escupe fuego).
- **Balance:** con las habilidades puestas, cada criatura cuesta casi lo mismo que en la 2.4
  (un 3% a 5% más), ajustando solo su vida con el simulador: las que tienen habilidades
  fuertes (aliento, regeneración, renacer) tienen menos vida; las que pierden turnos en
  maldecir o asustar, un poco más. Regeneración cura como mucho un cuarto de su vida por
  pelea.

### Élite
- A veces una criatura sale de élite: **5%** si viene sola y **9%** si viene en grupo (una
  sola por grupo, nunca un jefe). Se llama "alfa" (bestias), "campeón/campeona" (gente y no
  muertos) o "mayor" (espíritus, elementales, demonios...). Una manada de lobos puede traer
  a su lobo alfa.
- Tiene 50% más de vida, 20% más de daño, +1 de precisión y de defensa (+1 de armadura
  desde el nivel 4), +1 de velocidad, la pasiva Líder (+1 de precisión a sus compañeros) y
  usa sus habilidades más seguido.
- Da **2,5 veces** la experiencia y las monedas, y suelta botín un 50% más seguido.
- Se ve: un dragón dorado sobre su tarjeta (como los jefes de los MMO), marco dorado y su
  título en lugar del nivel; en la escena de exploración también.

### Clases parejas otra vez
- Las habilidades castigan más al que pelea con el arma, así que los **guerreros** suman
  **+2 para resistir con agilidad o ingenio**, ganan **7 de vida por nivel** (antes 6), y su
  **Golpe fuerte** no lo esquivan Escurridizo ni Etéreo ni lo frena un Caparazón.
- Los **híbridos** recuperan 1 de maná más al acertar cada 5 niveles (antes cada 4) y los
  **magos** suman maná por turno cada 3 niveles (antes cada 4).
- Rachas de peleas ganadas (simulador, 500 por raza): nivel 1 híbrido 5,0 · guerrero 5,3 ·
  mago 4,9; nivel 5: 3,5 · 3,5 · 3,7; nivel 8: 3,2 · 3,0 · 3,1. Las zonas se ganan entre el
  89% y el 100% de las veces al nivel de entrada (sin pociones); contra una élite, 3 de 4.

### Explorar: más formas de encarar a las criaturas
- **Atacar por sorpresa** (la tirada depende de tu clase): si sale bien, actuás primero y
  **arrancan con un 25% menos de vida**. Si sale mal, la criatura te hace algo antes de
  empezar según lo que es: la araña te atrapa en su tela, la serpiente te envenena, el
  dragón te quema, el slime te carcome la armadura, el lobo te muerde... (o perdés un poco
  de vida).
- **Pelear de frente:** sin tirada.
- **Huir** (antes "Escabullirte"): agilidad, más difícil cuanto más rápidos son ellos.
- Una opción más según quiénes son: **tirarles comida** a las bestias (gasta una), **pagarles**
  a bandidos y piratas, o **intimidarlos** con fuerza (si sale mal, se envalentonan).
- Con muchas opciones, la escena las muestra en dos columnas.

### Armas que dejan estados
- La daga (y toda arma que haga sangrar, quemar, envenenar...) ahora lo dice en la ficha,
  en la tienda y en la barra lateral: "20% de chance de hacer sangrar al pegar: 1 de daño
  por turno durante 3 turnos". Y el narrador lo cuenta: "Tu daga le abre una herida al
  goblin: empieza a sangrar".

### Hechizos solo para magos
- Bola de fuego, Tormenta arcana y Aliento de dragón (los grandes de área) solo los
  aprenden los magos (gnomo, alienígena, infernal, ángel). Los híbridos (humano, elfo,
  mediano, dracónido) siguen con Chispa, Llama, Rayo helado, Curación y su hechizo de raza.
  Si un híbrido ya sabía uno de esos de antes, lo conserva. En el sabio aparecen como
  "Solo magos"; el pergamino avisa antes de gastarse. En el editor: "Solo para magos".

### Editor
- Criaturas: sección **Habilidades** para elegir pasivas y activas, con lo que hace cada una.
- Hechizos: interruptor **Solo para magos**.

### Arreglos
- "El bruja del bosque", "el hada traviesa", "el momia": ahora con su artículo correcto.
- "La araña intenta morderte, pero lo esquivás" → "pero la esquivás".
- Los dragones, la quimera y el dracónido salvaje ya no se prenden fuego con tus hechizos de fuego.

## Versión 2.4.0: rarezas, accesorios, pergaminos y botín justo

### Botín y precios
- **Rarezas** para todo (común, poco común, raro, épico y legendario), con su color en la
  mochila, la tienda, el combate y la ficha (`Balance.RARITY`).
- **Lo que vale cada material** sale de la criatura más fácil que lo suelta y de su rareza
  (`Economy.materialValue`). Lo que vendés te lo pagan a la mitad.
- **Lo que suelta cada criatura** depende de la rareza de la cosa: común 40%, poco común
  22%, raro 10%, épico 5%, legendario 2%; las fuertes un poco más y los jefes bastante más
  (`Economy.dropChance`). El equipo y los accesorios caen poco.
- **Misiones**: lo que pide una misión cae al menos el 40% de las veces en su criatura, y
  mientras te falte, el 50% (`QUEST_DROP_CHANCE` en combat.js, `Quests.wantedItems`). Los 3
  dientes de lobo ahora salen en unas 6 peleas contra lobos (antes, más de 20).
- **Comidas y pociones** cuestan según lo que dan: 2,4 de cobre por punto de vida, 2,8 por
  punto de maná, 1,2 por punto de comida; las mejoras, según cuánto ayudan y cuántos turnos
  duran (`Economy.consumablePrice`). El editor muestra el "precio justo".

### Peso
- El arma y la armadura pesan: lo que pasen de 4 entre las dos se resta de la velocidad
  (actuás más tarde y te cuesta más huir). Ahora se ve: la velocidad de la barra es la real
  (en rojo si el peso te frena), la ficha de cada arma o armadura dice cuánto te frenaría
  con lo que tenés puesto, y la tienda compara la velocidad.
- Las armaduras pesadas nuevas protegen más que las que ya había, pero pesan bastante más:
  son un cambio (más armadura, menos velocidad), no una mejora gratis.

### Todo lo de "RPG Plugins", de base (`js/data/seed-extra.js`)
- **31 armas** (hoz, látigo, estoque, cimitarra, mangual, claymore, guadaña, tomos y orbes
  que dan maná, Gungnir, Masamune...), **31 armaduras** (de las livianas con esquiva a las
  muy pesadas; túnicas con maná; volcánica, de escarcha y de tormenta te hacen inmune a un
  elemento).
- **22 accesorios** en un casillero nuevo, cada uno con su efecto: precisión, daño,
  armadura, defensa, velocidad, maná, vida por turno, críticos con 18, espinas, robo de vida,
  doble golpe, contraataque, más experiencia, monedas o botín, actuar primero, inmunidad al
  veneno, al fuego o al frío, curación aumentada y el Amuleto del superviviente.
- **43 pergaminos de combate** que puede usar cualquiera, una vez: daño que no falla (a
  uno o a todos, con fuego, hielo, rayo o veneno), aturdir, maldecir, robar vida, curar,
  limpiar, mejoras por turnos, espinas, invisibilidad, invencible, resurrección y deseo.
- **9 pociones** (curación y maná mayores, Elixir de vida, piel de piedra, velocidad,
  regeneración, invisibilidad, contra el fuego y contra el frío) y **33 comidas** (frutas,
  verduras, platos de taberna, bebidas, y las raras: pan élfico, jalea real, festín real,
  huevo de fénix y ambrosía, que además curan).
- Dónde se consiguen: cada tienda suma lo que va con su pueblo y su nivel, y cada criatura
  lleva lo que usaría (los magos oscuros, grimorios; las sirenas, tridentes y coral).
- Lo que no entró: los enemigos del plugin ya estaban todos en el juego; tampoco la comida
  rápida (pizza, hamburguesa, sushi...), las mascotas (acá se doma cualquier criatura) ni
  materiales que no sirven para nada. Los hechizos del plugin quedaron como pergaminos.

### Sistemas nuevos
- `js/systems/accessories.js` (`A.Accessories`): los efectos del accesorio puesto y el maná
  que dan el arma, la armadura y el accesorio (se suma al ponerlo y se resta al sacarlo).
- `js/systems/itemfx.js` (`A.ItemFx`): lo que hace cada poción, comida y pergamino, dentro y
  fuera del combate. Las mejoras duran tantos turnos tuyos como dice el objeto (se
  descuentan después de cada acción tuya).
- Combate: espinas, robo de vida, doble golpe, contraataque, superviviente, iniciativa,
  regeneración, inmunidades, invisible, invencible, aturdido y maldición, cada uno con su
  frase del narrador y su ícono sobre la tarjeta.

### Pantallas
- Barra lateral: cuatro casilleros de equipo (arma, armadura, accesorio y mochila).
- Ficha de cada objeto: rareza, precio de venta, peso, y lo que hace en líneas cortas.
  El botón "Usar" se apaga si no sirve en ese momento (panza llena, vida completa) y dice
  por qué; los pergaminos de combate avisan que se usan peleando.
- Combate: "Usar objeto" separa pociones y pergaminos, y cada uno dice lo que hace.
- Tienda: el borde de cada cosa dice su rareza; el detalle muestra qué hace y compara
  esquiva y velocidad.
- Dibujos nuevos: anillos, brazalete, botas, capa, guanteletes, trébol, orbes, libros,
  guadañas, látigo, frutas, sopas, pastel, miel, cerveza y la canasta del festín.

### Editor
- Objetos: rareza, nivel, el tipo Accesorio con todos sus efectos, y los efectos nuevos
  (daño, aturdir, maldecir, limpiar, todo al máximo, salvarte una vez) con elemento, a
  quién y qué efecto deja. "Así lo ve el jugador" muestra cómo queda la ficha.
- Armas: precisión extra y maná. Armaduras: maná e inmunidades. El peso llega hasta 12.

### Arreglos
- En combate, usar una poción desde la mochila curaba sin gastar el turno. Ahora gasta el
  turno como desde el botón "Objeto".
- El Elixir de fuerza y el Pergamino de escape se gastaban sin hacer nada.
- La tienda vieja mostraba "[object Object]" en las pociones.
- Se puede vender una copia de lo que tenés puesto.
- Curar a la mascota usa la poción de curación más barata.

## Versión 2.3.0: criaturas parejas, descanso con límite y todo en una pantalla

### Criaturas
- **Balance de las 104 criaturas** (`js/data/seed-enemies.js`), medido con el motor real:
  cada una pelea cientos de veces contra un humano de su mismo nivel (con el mejor equipo
  común, sin pociones). Ahora todas las del mismo tipo cuestan lo mismo: una débil le saca
  cerca del 7% de la vida, una normal el 24%, una fuerte el 42% y un jefe el 80%.

  | Tipo | Antes | Ahora |
  |---|---|---|
  | Débil | 5% a 14% | 6% a 9% |
  | Normal | 14% a 37% | 21% a 28% |
  | Fuerte | 27% a 72% | 39% a 46% |
  | Jefe | 67% a 97% | 78% a 83% |

  Cada una conserva su forma de ser (precisión, defensa, armadura, velocidad y rasgos):
  solo cambian la vida y, si hacía falta, el dado de daño. Ejemplo: el Jabalí pasó de
  20 de vida y 2d6 a 17 y 2d4+1 (antes costaba 37%, ahora 24%).
- Las zonas quedaron más parejas: se gana entre el 91% y el 98% de las peleas en todas
  (antes 88% a 98%). La diferencia entre clases sigue en menos del 10%.
- **Sugerir números** (editor, ficha de criatura): elegís cómo es (Pareja, Aguanta
  mucho, Pega fuerte, Rápida, Acorazada) y propone vida, daño y defensas parejos con las
  criaturas del juego de su nivel y tipo, afinados con peleas de prueba
  (`EditorSim.suggest`). Con "Usar estos números" pasan a la ficha; después se guarda.

### Descansar
- Fuera de la posada nunca te cura del todo: la siesta (de día) da +15% y llega hasta la
  mitad de la vida; dormir (de noche) da +40% al raso o +50% en el pueblo, hasta 3/4.
- Descansar da hambre: la siesta gasta 1 de comida y dormir 2.
- Después de descansar hay que moverse (explorar, pelear o viajar) antes de volver a
  descansar. El botón lo avisa. La posada, pagando, sigue curando todo.
- Los números están en `Explore.REST`.

### Pantallas
- **Barra lateral** más compacta: personaje, barras, números, equipo, mochila y misiones
  se ven sin bajar (en 1536 x 750). Si la pantalla es muy baja, se desplaza solo la ficha.
  La versión ahora está arriba, al lado del nombre del juego.
- **Combate entero en la pantalla**: escenario, narrador y botones siempre a la vista; la
  crónica usa el espacio que sobra y se desplaza por dentro.
- **Los que pelean, en el centro**: los dos bandos se miran en el medio con el VS entre
  ellos (antes tu lado quedaba pegado a la izquierda).
- **La precisión se suma al dado**: el dado cae, el número de precisión vuela desde la
  tarjeta (PREC) hasta el dado y el total sube antes de decir si pegó.
- El narrador cuenta una cosa por vez (cada frase queda al menos un momento a la vista).
- El cartel "en cola" ya no queda cortado, y el botón dice "Sale apenas te toque".
- El daño se ve completo en las tarjetas (`Utils.compactDice`: "1d8+1+2" pasa a "1d8+3").

### Arreglos
- Editor: tocar un interruptor más abajo en la ficha (por ejemplo "Anda en grupo" en el
  Orco) dejaba toda la pantalla negra. Era el casillero escondido del interruptor: el
  navegador corría la pantalla entera para mostrarlo.
- "Cuántas pueden venir juntas" se esconde si la criatura no anda en grupo.

## Versión 2.2.1: clases y razas parejas

Medido con peleas simuladas: cuántas peleas seguidas gana cada raza en zonas de su
nivel, con 2 pociones de vida y sin descansar (máximo 8), 1500 partidas por raza y nivel.
Promedio de cada clase, antes (v2.2.0) y ahora:

| Nivel | Híbridos | Guerreros | Magos |
|---|---|---|---|
| 1 | 4,77 → 5,58 | 5,82 → 5,77 | 5,05 → 5,11 |
| 3 | 2,20 → 2,57 | 2,91 → 2,75 | 2,92 → 3,08 |
| 5 | 1,98 → 2,83 | 2,88 → 2,63 | 2,19 → 2,86 |
| 8 | 1,43 → 1,81 | 2,11 → 1,90 | 1,31 → 1,77 |

La diferencia entre clases en nivel 8 bajó de −19%..+30% a −3%..+4%; entre razas, de
−25%..+40% a −11%..+10%. Ojo: la prueba les da a los que usan magia todos los hechizos
de su nivel; en el juego hay que aprenderlos.

Los números están juntos para poder afinarlos: `Balance.TUNE` (clases) y
`Passives.TUNE` (pasivas). Los textos de las pasivas se arman solos con esos números.

### Clases
- **Guerreros**: +6 de vida por nivel (antes 7). Golpe fuerte: doble daño, una vez cada
  5 turnos (antes cada 4).
- **Magos**: +5 de vida por nivel (antes 4). Recuperan 1 de maná más por turno desde el
  nivel 5 (y otro más desde el 9).
- **Híbridos**: cada golpe con arma que acierta les devuelve 1 de maná (2 desde el nivel
  5, 3 desde el 9). Se ve en la barra de maná de la barra lateral.

### Pasivas
- **Golpe de gigante** (Goliat): críticos con 18, 19 o 20, al doble (antes solo con 20,
  al triple). Probado también "18-20 al triple": el Goliat quedaba la raza más fuerte por
  lejos. Con la versión final, los críticos salen unas 3 veces más seguido pero pegan
  menos: el golpe más grande en nivel 5 bajó de 112 a unos 70.
- **Ojo certero** (Elfo): además de los críticos con 19-20, +2 de precisión.
- **Suerte** (Mediano): 1 de cada 10 golpes que le iban a pegar termina fallando (antes
  volvía a tirar los 1, y casi no se notaba).
- **Determinación** (Humano): el golpe que lo iba a voltear lo deja con el 15% de su vida
  (antes con 1).
- **Cuerpo de metal** (Robot): sin cambios (con +1 de armadura el Robot quedaba muy fuerte).
- **Dracónido**: esquiva 0 (antes −1).

## Versión 2.2: editor del mundo nuevo

El editor se rehizo de cero (`js/editor/`, `css/editor2.css`). Se abre con el botón
**Editor** de arriba (o desde la creación de personaje).

- **Pantalla**: tipos a la izquierda, lista con buscador y filtros en el medio, ficha a la
  derecha. En el celular se ve una por vez, con flecha para volver.
- **Qué se edita**: zonas y pueblos, escenas, criaturas, habitantes, razas, misiones,
  objetos, armas, armaduras, mochilas, recetas y hechizos. Las misiones y las escenas
  ahora también se pueden cambiar (`Data.quests`, `Data.events`).
- **Campos claros**: cada número dice para qué sirve; los dados muestran su rango
  ("1d8+1: de 2 a 9"); para elegir criaturas, objetos o lugares se usa una lista con
  buscador y dibujitos, sin escribir códigos.
- **Guardar**: la ficha es un borrador; nada cambia en el juego hasta tocar **Guardar**
  (o Ctrl+S). Se guarda **solo lo que cambiaste** (un parche por cosa): lo que no tocaste
  se sigue actualizando con cada versión nueva del juego.
- **Cambios**: lista de todo lo que cambiaste, dato por dato, con "Volver al original".
  Los cambios del editor viejo (copias completas) se marcan para revisarlos.
- **Revisar**: problemas del mundo (zonas sin criaturas, caminos o misiones que apuntan a
  cosas que no existen...). Tocás uno y se abre la ficha.
- **Mapa**: arrastrá lugares para moverlos, uní o separá caminos, creá una zona nueva
  tocando el mapa. Los caminos siempre van en las dos direcciones.
- **Prueba de combate**: en cada criatura, cientos de peleas rápidas contra un aventurero
  humano de prueba del nivel que elijas; dice cuánto gana y si es pareja con las criaturas
  del juego del mismo tipo. En las zonas, lo mismo con las peleas típicas de la zona.
- **Zonas**: en la ficha se ven y se cambian las criaturas que viven ahí y los habitantes.
- **Escenas por lugar**: una escena puede ser de lugares puntuales (`regions`), no solo de
  un paisaje.
- **Exportar / Importar**: un archivo `.json` con tus cambios, para pasarlos a otra compu.

## Versión 2.1

### Subir de nivel
- Experiencia por nivel (`Progression.XP_TABLE`): 45 · 100 · 250 · 390 · 580 · 820 ·
  1240 · 1800 · 1950. Del nivel 1 al 2 son unas 4 o 5 peleas; más adelante, unas 8.
- Los encuentros miran tu nivel (`js/systems/encounter.js`): las criaturas de tier más
  alto que vos aparecen menos y vienen solas, hay como mucho un enemigo fuerte por
  grupo y los grupos son más chicos mientras estés por debajo del nivel de la zona.
- Las criaturas que pide una misión de "derrotar" aparecen mucho más seguido.

### Mundo
- **31 regiones**. Nuevas zonas de combate: Llanos del Alba, Minas Olvidadas, Colinas
  Rotas, Costa de los Naufragios, Mar de las Calaveras, Bosque de los Sueños, Ruinas de
  la Antorcha, Bosque de los Susurros, Pradera de los Cíclopes y Jardín Carmesí.
- **Pueblos nuevos**: Aldea Piedrahonda (enanos), Puerto Calavera (piratas), Santuario
  del Roble (druida, enseña magia) y Velmora (la ciudad de los vampiros).
- **Cada criatura tiene su lugar**: los 104 enemigos están repartidos por zona (4 a 7
  por zona), con 26 nuevos: piratas, criaturas del sueño, vampiros, huargos, centauros...
- 7 encargos nuevos y 13 escenas nuevas para explorar.

### Clases y maná
- **Guerreros**: sin magia; maestría con armas (+1 de daño, +2 desde nivel 5, +3 desde
  nivel 9), +1 de precisión con armas pesadas y Golpe fuerte (v2.1.1). +7 de vida por nivel.
- **Magos** (Gnomo, Alienígena, Infernal, Ángel): el maná les vuelve solo, en cada turno
  (desde la segunda ronda) y al ganar. Cada raza recupera distinto (`manaRegen` en la
  raza): Gnomo 1 por turno, Alienígena 2 (Mente expansiva), Infernal 1, Ángel 1. Poder
  mágico nivel/2 (+ bastón). Son frágiles: +4 de vida y +4 de maná por nivel. Las armas
  pesadas les quitan 3 de precisión; las medianas no mágicas, 1.
- **Híbridos**: usan cualquier arma y algo de magia, pero el maná no les vuelve solo
  (pociones o dormir). Poder mágico (nivel-1)/2. +6 de vida y +3 de maná por nivel.
- **Hechizo de nacimiento** (`startSpell` en la raza, `racial` en el hechizo): Dardo
  arcano (Humano), Flecha lunar (Elfo), Dardo venenoso (Mediano), Aliento de brasas
  (Dracónido), Descarga (Gnomo), Rayo de plasma (Alienígena), Ascua infernal
  (Infernal) y Luz sagrada (Ángel). No se venden ni se enseñan.
- Los hechizos de curación suman solo la mitad del poder mágico.

### v2.1.1: guerreros y equipo
- **Golpe fuerte** (solo guerreros): un botón en combate que ataca con el doble de
  daño. Después hay que esperar 4 turnos para volver a usarlo (`Balance.warriorPower`).
- Los guerreros ganan **+7 de vida por nivel** (híbridos 6, magos 4).
- Con esto los guerreros terminan las peleas con tanta vida como los magos y las
  ganan más rápido (medido con `tools/simulador.js`).
- Ya se puede **quitar el arma y la armadura**: tocá la pieza en la barra lateral y
  elegí "Quitar" (vuelve a la mochila).
- Las armaduras muestran "Armadura" (lo que se resta de cada golpe) y "Nivel" en vez de "Tier".

### Números claros
- "Ataque" ahora se llama **Precisión**: lo que se suma al dado de 20 para acertar.
  El **Daño** es la vida que sacás cuando acertás. La **Defensa** es lo que el enemigo
  tiene que sacar para pegarte. La **Armadura** se resta de cada golpe.
- En la creación, cada número tiene una línea que dice para qué sirve.
- En combate, el botón de atacar muestra el % de acierto, qué número necesitás y
  cuánto daño hacés; la línea de turno lo explica con el enemigo marcado.
- En las reglas hay una sección "Tus números" (también desde la barra lateral).

### Pantallas
- Barra lateral nueva: retrato con nivel, experiencia, vida, maná y comida, atributos
  con íconos, equipo, mochila con monedas, misiones en curso y lugar.
- Creación: el botón de empezar queda siempre a la vista.

## Versión 2.0

### Explorar
Explorar siempre hace pasar algo (`js/systems/explore.js` + `js/data/seed-events.js`):
- **Criaturas**: aparecen y elegís cómo encararlas. El ataque por sorpresa depende de
  tu clase (guerrero: *Cargar* con Fuerza; mago: *Hechizo desde las sombras* con
  Ingenio; híbrido: *Atacar por sorpresa* con Agilidad). Si sale bien, actuás primero;
  si te escabullís mal, te atacan primero. Si es domable y estás solo, podés acercarte.
- **Escenas del bioma** (30): cofres, viajeros heridos, panales, ríos de lava... con
  2 o 3 opciones. Cada opción muestra su tirada y el % de éxito antes de elegir.
- **Tiradas**: D20 + bonus contra una dificultad que sube con la zona.
  Fuerza (guerreros +3), Agilidad (velocidad), Ingenio (magos +3), Puntería
  (precisión), Suerte (el Mediano +3). Todos suman la mitad de su nivel.
- **Descansar**: de día, un rato (+20%) y pasa la tarde; de noche, dormís hasta la
  mañana (50% al raso, 75% en zona segura). Al raso, 1 de cada 4 noches algo se acerca.

### Misiones (`js/systems/quests.js` + `js/data/seed-quests.js`)
- **Historia principal** "La sombra del dragón" (8 capítulos): empieza con Tomas el
  guardia del Pueblo Inicial y termina en el Nido de Dragones.
- **Encargos**: dientes de lobo (Borgan), ratas (Maela), esqueletos (Tomas),
  bandidos y perlas (Irena, capitana del Puerto), hierro (Druss), polvo arcano (Velrith).
- Signo de exclamación dorado = tiene una misión; signo de pregunta = te espera para cobrar.
- Objetivos: derrotar, juntar y entregar, tener, explorar, llegar, hablar.

### Clases
- **Guerreros**: maestría con armas (+1 daño, +2 desde nivel 5, +3 desde nivel 9) y +1
  al ataque con armas pesadas.
- **Magos**: poder mágico 1 + nivel/2 (+ bastón), +5 de maná por nivel. Armas pesadas
  -3 al ataque; medianas no mágicas -1.
- **Híbridos**: sin penalidad con armas; poder mágico (nivel-1)/2, +3 de maná por nivel.

### Monedas y tienda
- Cada enemigo suelta monedas siempre, según su tier y categoría
  (`Balance.Economy.coinsFor`).
- Tienda nueva: objetos dibujados, detalle con comparación contra lo que tenés puesto
  (mejor / peor / parecido) y venta a mitad de precio. Pestañas: Hablar, Comprar,
  Vender, Aprender, Forjar, Posada (solo las que tiene cada habitante).

### Pantallas
- Mapa del reino en pergamino: posiciones fijas (`pos` y `labelAt` en las regiones),
  caminos curvos, niebla en lo que no conocés, candado y nivel en lo bloqueado, ficha
  de la zona con "Viajar". Rueda o botones para el zoom; arrastrar para mover.
- Diario de viaje: misiones y crónicas agrupadas por día y lugar (las líneas repetidas
  se cuentan con ×N).
- En el celular, una franja arriba con vida, maná, comida y dinero.
- Sin emojis en el juego (desde la v2.2, tampoco en el editor).
