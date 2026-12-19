# Precisión y defensa acotadas (v3.253.0)

Aprobado por Anibal. Código: `A.Balance.Acotada` en `js/core/balance.js` (héroe y mascotas) y `js/data/seed-precision.js` (criaturas y jefes).

## Cómo está hoy (medido con el motor, promedio de las 18 razas)

| Nivel | Defensa héroe (común / buen equipo) | Precisión héroe | Precisión jefe | Defensa jefe |
|---|---|---|---|---|
| 1 | 14 / 15 | +3 | +6 | 11 |
| 10 | 18 / 23 | +12 | +9 | 19 |
| 20 | 24 / 30 | +22 | +16 | 29 |
| 30 | 33 / 41 | +37 | +24 | 43 |
| 40 | 40 / 48 | +52 | +31 | 58 |

- Los números crecen sin freno y con ritmos distintos: la precisión del héroe sube ~1,3 por nivel, su defensa ~0,7, y la precisión de las criaturas ~0,6.
- Resultado: vos pegás 75-95%, ellos 15-60% según tu equipo. El buen equipo suma hasta +8 de defensa, que en un D20 es 40% menos de golpes.

## La idea: todos suben igual, el equipo suma poco y con tope

Un solo "bono de nivel" para todos = **la mitad del nivel** (nv10: +5, nv40: +20).

**Héroe**
- Precisión = bono de nivel + raza (−1 a +3) + equipo (arma y accesorio, **tope +4**)
- Defensa = 10 + bono de nivel + raza (−1 a +3) + equipo (armadura y accesorio, **tope +4**)
- Pociones y pergaminos de mejora: hasta +2 más, mientras duran.

**Criaturas** (por categoría, cada especie ±1 según su estilo: la tortuga más defensa, el halcón más precisión)

| | Precisión | Defensa |
|---|---|---|
| Débil | bono + 2 | 10 + bono |
| Normal | bono + 3 | 11 + bono |
| Fuerte | bono + 4 | 12 + bono |
| Jefe | bono + 5 | 13 + bono |

## Cómo queda (mismo nivel, cualquier nivel del 1 al 40)

| | Sin nada | Equipo típico (+3) | Todo al tope (+6) |
|---|---|---|---|
| Vos le pegás a una criatura normal | 50% | 65% | 80% |
| Vos le pegás a un jefe | 40% | 55% | 70% |
| Una criatura normal te pega | 70% | 55% | 40% |
| Un jefe te pega | 80% | 65% | 50% |

- Cada nivel de diferencia mueve 2,5%. La diferencia de nivel se sigue notando por la vida y el daño, que siguen creciendo como hoy.
- El equipo sigue sirviendo, pero ningún objeto te hace intocable.

## Qué se tocó

1. `balance.js`: precisión y defensa del héroe con la fórmula y los topes (las armaduras, accesorios, forja, pasivas y mascota siguen sumando, pero hasta el tope).
2. Un seed al final que pone precisión y defensa de todas las criaturas con la tabla (reemplaza el `seed-precision.js` de la v3.251.0).
3. Como vos vas a pegar menos y ellos más, hay que reajustar vida y daño de jefes y criaturas. Se mide con el simulador nuevo **con pociones, accesorio, forja y mascota**, apuntando a ganarle a un jefe de tu nivel con todo 50-75%.
4. Revisar los textos que dicen "+N de precisión" (objetos, pasivas, ficha).

## Cómo quedó (medido)

- Jefes contra un héroe de su nivel con todo (`node tools/jefes-todo.js`, 6 razas, 3 pociones, accesorio, forja al tope, grifo): **62% de victorias**, 70 de 72 entre 50% y 75% (antes 80%). Con 2 niveles más: 87% (antes 96%). Quedan afuera Ent Anciano (34%) y Cthulhu (79%).
- Criaturas (2 de tu nivel a la vez, 1 poción): 68-97% de victorias, parecido a la v3.251.0. Su daño y su vida se corrigieron a medias para que peguen más seguido sin volverse imposibles.
- Los jefes se afinan en `FIX` de `seed-precision.js` (dmg baja el daño a los que quedaban muy difíciles, hp sube la vida a los fáciles). A ningún jefe se le baja la vida.
