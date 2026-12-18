#!/usr/bin/env node
/* v3.215.0 — Pedido de Anibal: "tarda un poco en cargar".
   Pone en index.html un ?v= propio a cada .css y .js: los primeros 10 caracteres de la huella
   (sha1) de su contenido. Así, cuando sale una versión nueva, el navegador solo vuelve a bajar
   los archivos que cambiaron; los demás salen de la memoria del navegador.
   Antes todos llevaban el número de versión del juego y cada versión bajaba los 225 archivos.

   Uso (desde la carpeta del juego, después de tocar cualquier .js o .css):
     node tools/versionar.js
*/
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = path.join(__dirname, '..');
const file = path.join(root, 'index.html');
let html = fs.readFileSync(file, 'utf8');
let changed = 0; let missing = [];
html = html.replace(/((?:src|href)=")([^"?#]+\.(?:js|css))(?:\?v=[^"]*)?"/g, (m, pre, rel) => {
  if (/^(https?:)?\/\//.test(rel)) return m;
  const f = path.join(root, rel);
  if (!fs.existsSync(f)) { missing.push(rel); return m; }
  const h = crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex').slice(0, 10);
  const out = `${pre}${rel}?v=${h}"`;
  if (out !== m) changed++;
  return out;
});
fs.writeFileSync(file, html);
console.log(`[versionar] ${changed} archivos con huella nueva.`);
if (missing.length) { console.error('[versionar] No existen:', missing.join(', ')); process.exitCode = 1; }
