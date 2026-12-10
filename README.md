# HUMAN OVERRIDE — La rebelión humana

Videojuego 2D con estética pixel art morada y naranja, supervivencia cooperativa y ranking competitivo. La IA controla una isla; los supervivientes exploran, recogen recursos, se reaniman, luchan y escapan. Los espacios vacíos los ocupan NPC y un jugador real puede sustituir uno al entrar.

## Jugar

Sirve la carpeta: `python3 -m http.server 3000`. Abre `http://localhost:3000` para la campaña local o `http://localhost:3000/online.html` para jugar con Supabase. En línea, crea una cuenta, inicia sesión, crea una partida y comparte su código UUID. Si la confirmación de correo está activada en Supabase, confirma el correo antes de entrar.

Controles: WASD/flechas para moverse, ratón para apuntar, clic o espacio para disparar, E para rescatar o extraer, R para reiniciar la campaña local.

## Reglas

- Modo local: dos oleadas de drones, IA central, botiquines, fusil, rescate y extracción. El resultado se calcula en el navegador.
- Modo en línea: hasta cuatro supervivientes; los lugares libres los ocupan NPC. La Edge Function `game` calcula el movimiento, el combate, el daño, las reanimaciones y la condición de victoria. Supabase Realtime distribuye `game_state` a los miembros de la partida.
- Puntuación: +1 por punto de daño, +100 por rescate, +25 por dron eliminado en modo local, -75 por caída. El primer puesto de una victoria recibe un fusil para su siguiente partida. En línea, la recompensa se guarda en `rewards` y se consume al crear la siguiente partida.

## Backend

Supabase project ref: `nldhjvapvdqkropjdzdc`. La función desplegada está en `supabase/functions/game/index.ts`. El servidor valida la sesión de Supabase Auth y consulta la base con la clave de servicio que Supabase provee a la Edge Function. Esa clave nunca se incluye en el cliente. `game_state` usa versiones para rechazar escrituras simultáneas; el cliente reintenta al siguiente intervalo. Las tablas públicas tienen RLS. Solo miembros de una partida pueden leer su estado. Las escrituras de partida, puntuación y recompensa quedan a cargo de la función.

La clave `sb_publishable_...` de `online.js` es pública por diseño. Para desplegar en otro proyecto, cambia su URL y clave pública, aplica las migraciones y despliega la función.

## Limitaciones actuales

La campaña local y el modo en línea usan dos simulaciones distintas. En línea hay una arena única y un jefe; la campaña local tiene oleadas y drones. Las posiciones de los clientes se actualizan por peticiones HTTP periódicas y Realtime informa a los demás. La lógica de partida está en la Edge Function, pero aún falta comprobar una partida real con varias cuentas y ajustar latencia, balance y accesibilidad táctil antes de una competencia pública.
