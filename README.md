# RÍO VIVO · Brigadas en acción

Videojuego 2D de cooperación sobre una respuesta ficticia a inundaciones en Ecuador. Las brigadas navegan en lancha, evacúan familias aisladas y reparten agua potable, alimentos y botiquines según las necesidades de seis comunidades. El juego recompensa la ayuda prestada y la cobertura de la misión.

El contexto se documenta en [docs/contexto.md](docs/contexto.md), con fuentes de la Secretaría Nacional de Gestión de Riesgos consultadas el 10 de diciembre de 2026. La alerta preventiva por El Niño citada allí **no equivale a una declaración oficial del evento**. El mapa y las personas del juego son ficticios. El juego no sustituye alertas ni instrucciones oficiales.

## Jugar

Instala las dependencias con `npm ci` y genera el cliente en línea con `npm run build` si cambias `online.js`. El archivo `online.bundle.js` ya está incluido para jugar sin descargar paquetes desde un CDN.

Desde esta carpeta, inicia `python3 -m http.server 3000` y abre `http://localhost:3000/`. Para la versión compartida, abre `/online.html`.

- WASD o flechas: mover la lancha. En celular hay botones táctiles.
- E o **AYUDAR**: recoger suministros, asistir a una comunidad o desembarcar personas en el refugio.
- R: reiniciar la misión local.

El centro logístico está abajo a la izquierda; el refugio, abajo a la derecha. La lancha admite dos personas y tres suministros. La corriente central reduce la integridad de la lancha. La misión dura tres minutos. La partida se puede jugar en solitario: los otros tres lugares esperan a jugadores reales. Ningún NPC completa rescates ni entregas automáticamente. Una persona real puede ocupar un lugar libre al unirse en línea.

## Supabase

El proyecto activo es `nldhjvapvdqkropjdzdc`. Las tablas `relief_missions`, `relief_players`, `relief_state` y `relief_rewards` persisten misiones, progreso, puntuaciones y recompensas. RLS protege las tablas expuestas; solo un participante puede leer el estado de su misión. Realtime publica el estado compartido. La Edge Function [`relief`](supabase/functions/relief/index.ts) valida la sesión, actualiza el juego en el servidor y decide puntuaciones y recompensa. Su simulación utiliza las mismas reglas de [`sim.js`](sim.js) que el modo local.

Para jugar en línea se requiere una cuenta Supabase Auth. Si está activada la confirmación por correo, debe confirmarse antes de entrar. La clave pública del cliente está en `online.js`; nunca se incluye una clave de servicio en el navegador. Para instalar en otro proyecto, aplica [`supabase/schema.sql`](supabase/schema.sql), despliega la función `relief` junto con `sim.js` y cambia la URL y la clave pública del cliente.

## Estado de la implementación

Se comprobó la carga y entrega de suministros, la evacuación al refugio y el inicio del juego en navegador móvil. La Edge Function está desplegada y el esquema de Supabase tiene Realtime y RLS. Aún hace falta una prueba completa con varias cuentas reales y revisar el contenido educativo con especialistas locales antes de presentar el juego como recurso de preparación ante emergencias.
