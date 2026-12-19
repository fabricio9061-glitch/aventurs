# Pendientes: prompt para seguir

Copiá todo lo que está debajo de la línea y pegalo en una IA nueva (Claude, ChatGPT u otra) para que siga desde acá.

---

Trabajás en **Aventurs**, un juego de rol en el navegador (JavaScript sin frameworks), repo `fabricio9061-glitch/aventurs`, publicado por GitHub Pages desde `main`. Antes de tocar nada leé `AGENTS.md` entero: tiene las reglas de Anibal, cómo está hecho el juego y cómo se agregan mundos, jefes y criaturas.

## Reglas para cada cambio
1. **Traé lo último de `main`** antes de empezar y antes de subir. Anibal y otras IA suben cosas a la vez. Nunca pises ni reviertas lo que hizo otro, sobre todo el arte.
2. **Versión siguiente libre**: mirá la última en `CHANGELOG.md` de `main` y usá la que sigue. Cambiala en los tres lugares: `js/app.js` (console.log), `js/views/shell.js` (version-pill) e `index.html` (todos los `?v=`).
3. **Entrada nueva arriba en `CHANGELOG.md`**, que empiece con "Pedido de Anibal: ...", en español simple.
4. Si cambia contenido o reglas que afectan al juego en grupo, subí `VERSION` en `js/net/party.js`.
5. Tope de nivel 40 (v3.232.0; los seeds se escriben en la escala vieja 1-50 y `seed-tope40.js` los pasa). No inventes nombres de otros juegos. No cambies nombres existentes sin permiso. Sin scroll.
6. Jefes nuevos: escena en `js/views/jefes-escena.js`, fondo en `js/views/pelea-fondo.js`, botín propio (trofeo + objeto único) y medilos con `node tools/jefes.js --jefes=<id> --razas=humano,elfo,mediano,draconido,vampiro,enano,orco,robot,goliat,minotauro,gnomo,alienigena,infernal,angel,hada,licantropo,elfo_oscuro,driade --peleas=20`. Meta: 50-75% de victorias con 2 niveles más.
7. El mapa **no muestra** lugares ni criaturas que el jugador todavía no exploró. No fuerces "conocido" en `js/views/map.js`.
8. Hablale a Anibal en español con voseo, corto y paso a paso. Al subir, decile que haga Ctrl+F5 y que su hermano también.

## Qué falta, en orden

### 1. El Espacio: hecho en v3.213.0
Los 28 lugares, 12 criaturas y 4 jefes ya están (`js/data/seed-espacio.js`). Si algo se ve raro, empezá por ahí.

### 2. Poderes del 41, 45 y 49
Usan el ícono genérico de libro. Falta dibujarles su ícono (ver `PowerArt` / `js/core/poder-arte.js`).

### 3. El ángel contra los jefes altos: hecho en v3.223.0
Luz que juzga (lo que frena su luz le pega al que golpeó) y el simulador ahora lo juega como soporte. Con 2 niveles más gana 57-76% contra los jefes del 16 al 50 (viejo; 16 al 40 nuevo). Anibal: es un soporte, la idea es que se cure y aguante; no subirle el daño directo.

### 4. Ventanas lentas: hecho en v3.221.0
Lo lento era lo que se mueve adentro de la ventana (figura o ruedita) encima del fondo borroso. Se arregló en `css/rapido.css`.

### 5. Opcional
Rehacer la figura de la Dominación (Cielo) con más alas y un cetro con rayos.
