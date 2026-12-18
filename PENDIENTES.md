# Pendientes: prompt para seguir

Copiá todo lo que está debajo de la línea y pegalo en una IA nueva (Claude, ChatGPT u otra) para que siga desde acá.

---

Trabajás en **Aventurs**, un juego de rol en el navegador (JavaScript sin frameworks), repo `fabricio9061-glitch/aventurs`, publicado por GitHub Pages desde `main`. Antes de tocar nada leé `AGENTS.md` entero: tiene las reglas de Anibal, cómo está hecho el juego y cómo se agregan mundos, jefes y criaturas.

## Reglas para cada cambio
1. **Traé lo último de `main`** antes de empezar y antes de subir. Anibal y otras IA suben cosas a la vez. Nunca pises ni reviertas lo que hizo otro, sobre todo el arte.
2. **Versión siguiente libre**: mirá la última en `CHANGELOG.md` de `main` y usá la que sigue. Cambiala en los tres lugares: `js/app.js` (console.log), `js/views/shell.js` (version-pill) e `index.html` (todos los `?v=`).
3. **Entrada nueva arriba en `CHANGELOG.md`**, que empiece con "Pedido de Anibal: ...", en español simple.
4. Si cambia contenido o reglas que afectan al juego en grupo, subí `VERSION` en `js/net/party.js`.
5. Tope de nivel 50. No inventes nombres de otros juegos. No cambies nombres existentes sin permiso. Sin scroll.
6. Jefes nuevos: escena en `js/views/jefes-escena.js`, fondo en `js/views/pelea-fondo.js`, botín propio (trofeo + objeto único) y medilos con `node tools/jefes.js --jefes=<id> --razas=humano,elfo,mediano,draconido,vampiro,enano,orco,robot,goliat,minotauro,gnomo,alienigena,infernal,angel,hada,licantropo,elfo_oscuro,driade --peleas=20`. Meta: 50-75% de victorias con 2 niveles más.
7. El mapa **no muestra** lugares ni criaturas que el jugador todavía no exploró. No fuerces "conocido" en `js/views/map.js`.
8. Hablale a Anibal en español con voseo, corto y paso a paso. Al subir, decile que haga Ctrl+F5 y que su hermano también.

## Qué falta, en orden

### 1. El Espacio (el más grande)
Diseño en `docs/espacio/README.md`. Hay 28 lugares dibujados con candado en `assets/mapa/espacio.svg` que no se pueden jugar.
- Hay un borrador casi completo en la rama **`claude/espacio-sectores-1797627556`**, archivo `js/data/seed-espacio.js`: los 28 lugares con sus caminos, 12 criaturas nuevas, 4 jefes nuevos (Reina del Enjambre 23, Cazador Primordial 24, Emperador marciano 24, El que mira desde afuera 25; la Mente Colmena ya existía) con trofeo y objeto único. Las figuras ya están en `assets/figuras-b/` y en `js/core/figuras-b.js`.
- Le falta: cargarlo en `index.html` (antes de `seed-jefes-ajuste.js` y `seed-trofeos.js`); en `js/views/mapa-tierras.js` sumar los 28 ids a `TERR.space` y sus coordenadas a `spacePins` (son los centros de los marcadores del SVG, por ejemplo Estación abandonada 470,929); sacar del SVG los marcadores con candado, sus nombres, los caminos punteados y la leyenda "Próximamente" (dejar la tierra, los títulos de sector y "EL ESPACIO") y subir el `?v=` del SVG; dibujo en `js/core/atlas.js` y fondo de pelea para cada lugar (se puede copiar un `.webp` parecido de `assets/escenarios/` con el id nuevo); escena y fondo de los 4 jefes; medirlos; probar que el mapa no muestre lo no explorado.

### 2. Poderes del 41, 45 y 49
Usan el ícono genérico de libro. Falta dibujarles su ícono (ver `PowerArt` / `js/core/poder-arte.js`).

### 3. El ángel pierde contra todos los jefes altos
Con `tools/jefes.js` el ángel saca 0% contra los jefes de nivel alto (también Bramor y los nórdicos). Hay que mejorar la raza respetando su estilo (cura y protege), sin bajar a los jefes.

### 4. Ventanas lentas
Menú, Grupo y Magia siguen lentas por la figura animada del personaje que se ve detrás. En la v3.209.0 se arregló para otras ventanas (lo de atrás queda quieto mientras hay una ventana abierta); falta aplicarlo a estas tres.

### 5. Opcional
Rehacer la figura de la Dominación (Cielo) con más alas y un cetro con rayos.
