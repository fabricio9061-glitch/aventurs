# Combate estilo D&D (v3.280.0)

Pedido de Anibal: "hay que equilibrar tanto héroes como criaturas y daños, defensa, todo como en D&D".
Propuesta completa: `combate-dnd/propuesta.md` en los archivos del proyecto.

## Qué quedó

- **Precisión y defensa**: ya eran como D&D desde la v3.255.0 (mitad del nivel + equipo con tope). 20 natural siempre pega y es crítico, 1 natural siempre falla.
- **Velocidad**: queda como está (Anibal: "aventurs no es un juego de moverse"). El orden sigue por velocidad.
- **Armadura**: queda como está, restando daño (Anibal: "armadura dejalo como está"). Se probó pasarla a defensa y se descartó.
- **Jefes**: la mitad de la vida y 1,5 veces el daño (`DND_BOSS` en `js/data/seed-precision.js`), y el `FIX` de cada jefe se volvió a medir encima.

## Medido (héroe del mismo nivel)

| Nivel | Jefe con todo: rondas antes → ahora | Gana antes → ahora |
|---|---|---|
| 3 | 18 → 12,5 | 20% → 33% |
| 10 | 28 → 16,5 | 40% → 53% |
| 20 | 23 → 13,6 | 67% → 60% |
| 30 | 15 → 9,5 | 57% → 60% |
| 40 | 35 → 17 | 90% → 53% |

`node tools/jefes-todo.js` (24 peleas por raza, 6 razas): promedio 66%, 64 de 72 jefes entre 50% y 75% (antes 65%, 53 de 72). Los otros 8 quedan entre 47% y 79%.
Las criaturas comunes no cambian.
