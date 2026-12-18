# El Cielo de Aventurs

**Nota para Claude.** Aníbal aprobó este diseño y te dejó la programación para una próxima entrega. Este cambio solo guarda la referencia visual y el trazado. El juego sigue igual.

![Mapa del Cielo con un único camino a la Cuna del Sol](Cielo-Regiones.svg)

## Acceso a la Cuna del Sol

Conservá la única conexión que ya existe en ambas direcciones entre El Empíreo (`empireo`) y la Cuna del Sol (`cuna_sol`). Es una guarida de grado 1. No agregues un camino desde Dominaciones ni desde los Salones de la Luz. Verificá que tanto el mapa como el planificador de viajes respeten esta condición.

## Diseño aprobado

Una sola isla de costa irregular con nueve regiones. Usá los trazos, colores suaves y caminos punteados del mapa SVG actual. La Cuna del Sol queda cerca del centro, rodeada por rayos dorados. Las fronteras internas son sutiles. Conservá las fichas interactivas, el zoom y la niebla de exploración.

## Caminos del boceto

Cada fila enumera solo los tramos que todavía no aparecieron en las filas anteriores. Todos son de ida y vuelta.

| Región de partida | Destinos |
| --- | --- |
| Ángeles · Puertas del Cielo | Arcángeles y Querubines |
| Arcángeles | Principados y Serafines |
| Principados | Potestades |
| Potestades | Virtudes y Serafines |
| Virtudes | Dominaciones |
| Dominaciones · Salones de la Luz | Tronos |
| Tronos | Querubines |
| Querubines | Serafines |
| Serafines · El Empíreo | Cuna del Sol |

## Al programarlo

El dibujo representa diez puntos y doce caminos internos. Hoy hay cuatro destinos jugables. Conservá sus identificadores, la llegada desde la Cumbre del Mundo y el progreso de las partidas guardadas. Los otros seis puntos son propuestas de diseño. Antes de cambiar las rutas directas actuales de Puertas del Cielo o Salones de la Luz, revisá cómo afectaría a los viajes y las misiones. La propuesta no incorpora jefes, bloqueos, cambios de combate ni el Purgatorio.
