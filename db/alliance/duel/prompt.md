# Prompt Alliance Duel

1. generar archivo `alliance-duel-points.json` basado en valores presentes en grupo de imágenes, el origen es listado de jugadores clasificados por sus alcanzados en el duelo de alianza de la semana

2. las imágenes muestran 3 columnas importantes:

    - columna `Clasificación`, NO ES IMPORTANTE, posición alcanzada
    - columna `Jugador`, son 3 datos agrupados, PRIORITARIO CAPTURAR NOMBRE CORRECTAMENTE en primera linea de texto (es el nombre del jugador o player), en la segunda linea precedido entre `[]` son las siglas de la alianza NO RELEVANTE, y a continuación el nombre completo de la alianza NO RELEVANTE
    - columna `Punto` es el puntaje obtenido por el jugador durante la semana, se debe adquirir SIN comas como numero entero

3. Para generar el archivo json, PRIORITARIO USAR Diccionario de nombres (name y player_id) desde archivo json adjunto

    - OBLIGATORIO PREFERIR USAR los nombres `name` para construir correctamente el archivo final, y por lo tanto definir `player_id` a cada jugador
    - si no se encuentra en el diccionario incluir con la mejor claridad de texto posible su nombre, player_id:NULL

4. estructura json y valores base:

    - list:duel , valor estático predefinido
    - week_code:2652 , ingresa un numero entero basado en el año (dos digitos) y numero de semana según la fecha de hoy zona horaria UTC-2 (ISO 8601)
    - update:1797925424 , dato en formato timestamps de la fecha de hoy zona horaria UTC-2 (ISO 8601)

```json
{
  "list":"duel", //<-- dato fijo por el tipo de contenido
  "week_code":2652, //<-- numero entero basado en el año (dos digitos) y numero de semana UTC-2, numero entero
  "update":"", //<-- ingresar fecha actual, formato timestamps
  "data":[ //<-- listado de jugadores
    {
      "player_id":1111111111, //<-- ID basado en archivo diccionario
      "name":"jugador", //<-- nombre del jugador con referencia a diccionario
      "points":2222 //<-- puntos de contribucion numero entero
    },
    {
      // otros registros
    }
  ]
}
```

...

## WORKFLOW

1. generar archivo Workflow `load-data-duel-points.yml` GitHub, para importar datos o actualizar datos existentes a base de datos Supabase

2. el origen de datos es: `db/alliance/duel/data/alliance-duel-points.json`

3. la tabla destino es `public.alliance_duel`, las columnas destino :

    - player [text] : desde json `name`
    - points [numeric] : desde json `points`
    - player_id [numeric] : desde json `player_id`
    - week_code [numeric] : desde json `week_code`

4. datos de conexión presente en variables de entorno de Github env:

    - SUPABASE_URL: ${{ vars.SUPABASE_URL }}
    - SUPABASE_KEY: ${{ secrets.SUPABASE_SERVICE_KEY }}

5. los datos indice para actualizar son : `week_code` y `player_id`, si el origen incluye un `player_id:NULL` NO se agrega

6. trigger: cambios en archivo o carpeta `db/alliance/duel/data/records.json` de rama `develop`

7. archivos ejemplos en : `.github/workflows` y `.legacy/workflows`

8. agregar en el proceso, la purga de registros antiguos, mantener los 14 registros mas nuevos

...

## SQL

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
