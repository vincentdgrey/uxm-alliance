# Prompt

1. generar archivo `.sql` que permita insertar o actualizar registros en tabla `public.alliance_duel` de base de datos supabase

2. el origen son imagenes con listado de jugadores `players` que lograron puntos en el Evento Duelo de Alianzas

3. las imágenes muestran 3 columnas importantes:

- columna `Clasificación`, NO CAPTURAR DATOS, es la posición alcanzada basada por los puntos acumulados de la semana
- columna `Jugador` cuenta con 3 datos agrupados, PRIORITARIO CAPTURAR NOMBRE CORRECTAMENTE en primera linea de texto es el nombre del jugador (player), NO RELEVANTE en la segunda linea precedido entre `[]` son las siglas de la alianza, a continuación el nombre completo de la alianza NO RELEVANTE
- columna `Punto` es el puntaje obtenido por el jugador en el evento, se debe adquirir SIN las comas como numero entero
- descartar los datos de jugadores con las siglas de la alianza [GER]

4. PRIORITARIO USAR Diccionario de nombres (name y player_id) desde archivo json, OBLIGATORIO PREFERIR USAR los nombres `name` desde json para construir en SQL, y por lo tanto definir `player_id`, si no se encuentra en el diccionario incluir con la mejor claridad de texto posible

5. los datos se cargaran en la tabla:

```sql
CREATE TABLE public.alliance_duel (
  uuid uuid NOT NULL DEFAULT gen_random_uuid(),
  created_at timestamp without time zone NOT NULL DEFAULT now(),
  player text, // <-- dato origen json `name`
  points numeric DEFAULT '0'::numeric, // <-- dato origen imagen `punto`
  update timestamp without time zone DEFAULT now(),
  player_id numeric, // <-- dato origen json `player_id`
  week_code numeric DEFAULT '0'::numeric,
  CONSTRAINT alliance_duel_pkey PRIMARY KEY (uuid),
  CONSTRAINT alliance_points_aduel_player_id_fkey FOREIGN KEY (player_id) REFERENCES public.alliance_members(player_id)
);
```

6. el dato a ingresar en `week_code` para todos los registros es el entero: 2651

7. el dato timestamp `update` debe ingresarse la fecha '2026-12-19 00:00:00'

8. si el `player` y `week_code` existe actualizar registro `points`
