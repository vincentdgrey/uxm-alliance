# Runbook: API pública de la Alianza en Supabase

Guía paso a paso para dejar operativa la fuente de datos de la subpágina **Alianza**
(`pages/alliance.html`), que pasó de los archivos JSON locales a Supabase.

- Script SQL: `db/supabase/alliance-public-api.sql`
- Código que consume la API: `js/alliance.js`
- Proyecto: `https://tcieolcwgisuftkyzuji.supabase.co`
- Función: `public.get_uxm_alliance_page()`

---

## 1. Requisitos

- Acceso al panel de Supabase del proyecto `tcieolcwgisuftkyzuji`.
- El script `db/supabase/alliance-public-api.sql` aplicado en el **SQL Editor**.

> **Nunca** pegues una Secret Key (`sb_secret_...`) ni una `service_role` en el chat,
> en un archivo del repositorio o en el código del navegador.

---

## 2. Aplicar el SQL

1. Supabase → **SQL Editor** → **New query**.
2. Pega el contenido de `db/supabase/alliance-public-api.sql` completo.
3. Ejecuta con **Run**. El script es idempotente: se puede repetir sin efectos.
4. Comprueba que no hay errores y que la función existe:

```sql
select p.proname, n.nspname as esquema, p.prosecdef, p.proconfig
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where p.proname = 'get_uxm_alliance_page'
order by n.nspname;
```

Debe devolver una fila con `esquema = public`, `prosecdef = true` y `proconfig`
con `search_path=""` y `statement_timeout="5s"`.

### El propietario de la función

La función es `SECURITY DEFINER`: se ejecuta con los privilegios de su propietario.
El script la crea **directamente bajo el rol `uxm_rpc_owner`**, que no puede iniciar
sesión ni ignorar RLS.

No se usa `ALTER FUNCTION ... OWNER TO`: PostgreSQL exige poder hacer `SET ROLE` al
nuevo propietario y, desde la versión 16, el rol creado por `postgres` se le devuelve
con `SET FALSE`, por lo que esa sentencia falla con
`42501: must be able to SET ROLE "uxm_rpc_owner"`.

En su lugar, el despliegue:

1. concede temporalmente `uxm_rpc_owner` a `postgres` con `set true, inherit true`,
2. revoca los permisos por defecto de las funciones de ese rol,
3. concede `create on schema public` al rol,
4. hace `set role uxm_rpc_owner` y crea o reemplaza la función,
5. aplica los permisos de ejecución como propietario,
6. hace `reset role` y retira los dos permisos temporales.

El paso 1 necesita `inherit true`: `ALTER DEFAULT PRIVILEGES FOR ROLE x` exige que
la sesión tenga los privilegios de `x`, y una membresia con `inherit false` falla con
`42501: permission denied to change default privileges`. El rol sigue sin `login` ni
`bypassrls`, y la membresia se retira al terminar.

El flujo es idempotente: al reaplicar el script, los permisos temporales se conceden
de nuevo antes del `SET ROLE`.

Para comprobar el resultado:

```sql
select p.proname, r.rolname, r.rolbypassrls, r.rolcanlogin
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
join pg_roles r on r.oid = p.proowner
where p.proname = 'get_uxm_alliance_page';
```

Debe devolver `rolname = uxm_rpc_owner`, `rolbypassrls = false` y `rolcanlogin = false`.

Y que la sesión haya vuelto al rol inicial y el rol no pueda crear objetos:

```sql
select current_user;
select has_schema_privilege('uxm_rpc_owner', 'public', 'CREATE');
```

Debe devolver `postgres` y `false`.

> Si una ejecución anterior quedara con el rol asumido, `reset role;` devuelve la
> sesión a `postgres`.

### Sin cambios en el panel

La función se crea en el esquema **`public`**, que ya está expuesto en Data API.
**No hace falta modificar *Settings → API → Exposed schemas*.**

El script también crea una variante en el esquema `api` (sección 7 del script),
pero es **opcional**: para usarla habría que añadir `api` a los esquemas
expuestos y enviar la cabecera `Content-Profile: api`. La página no la usa.

---

## 3. Obtener la Publishable Key

Supabase → **Settings → API Keys**.

1. Copia la clave **Publishable** (`sb_publishable_...`).
   - Si el proyecto solo tiene la antigua `anon` (JWT `eyJ...`), sirve también, pero lo
     recomendable es migrar a la nueva Publishable Key.
2. Abre `js/alliance.js` y reemplaza el marcador:

```js
var SUPABASE_PUBLISHABLE_KEY = "sb_publishable_REEMPLAZAR";
```

por el valor real:

```js
var SUPABASE_PUBLISHABLE_KEY = "sb_publishable_TU_CLAVE_AQUI";
```

3. Guarda el archivo. **La clave pública está pensada para viajar en el código**: es
   pública por diseño y solo alcanza lo que los permisos de la base de datos permiten.

> Si la clave se filtra, no hay nada que rotar: no concede acceso privilegiado.
> Lo que hay que revisar es la configuración de permisos, no la clave.

---

## 4. Verificar la API

### 4.1 La RPC responde (200)

```bash
curl -s "$SUPABASE_URL/rest/v1/rpc/get_uxm_alliance_page" \
  -X POST \
  -H "apikey: $PUBLISHABLE_KEY" \
  -H "Content-Type: application/json" \
  -d '{}' | head -c 800
```

Debe devolver un objeto con `activityWeekCode`, `duelWeekCode` y `members[]`.

### 4.2 El acceso directo a las tablas está cerrado (401/403)

```bash
for tabla in alliance_members alliance_duel options_code visitors; do
  code=$(curl -s -o /dev/null -w '%{http_code}' \
    "$SUPABASE_URL/rest/v1/$tabla?select=*" \
    -H "apikey: $PUBLISHABLE_KEY")
  echo "$tabla -> $code"
done
```

Todos deben responder `401` o `403` con el mensaje `42501 permission denied`.
Un `200` significa que la superficie pública está abierta: revisa el
`revoke all on table ... from anon, authenticated` del script.

### 4.3 La escritura directa está cerrada (401/403)

```bash
curl -s -o /dev/null -w '%{http_code}\n' -X POST \
  "$SUPABASE_URL/rest/v1/visitors" \
  -H "apikey: $PUBLISHABLE_KEY" \
  -H "Content-Type: application/json" \
  -d '{"page_url":"prueba"}'
```

Debe responder `401` o `403` **siempre**, incluso con el registro de visitas activo:
las visitas del sitio se insertan a través de la RPC `public.register_uxm_visit(...)`
(sección 13), nunca con un `POST` directo a la tabla.

> `GET /rest/v1/` (la raíz OpenAPI) solo acepta Secret Keys. Para comprobar que la
> Publishable Key funciona, usa una ruta de tabla o la RPC.

---

## 5. Diagnóstico de errores frecuentes

| Error | Causa | Solución |
|---|---|---|
| `42501: permission denied to change default privileges` | `ALTER DEFAULT PRIVILEGES FOR ROLE uxm_rpc_owner` exige que la sesión tenga los **privilegios de** ese rol, y una membresia con `inherit false` no cumple la comprobación. | El script concede la membresia con `set true, **inherit true**` **antes** de la sentencia, y la revoca al terminar. |
| `42501: must be able to SET ROLE "uxm_rpc_owner"` | El script intentaba cambiar el propietario con `ALTER FUNCTION ... OWNER TO`. PostgreSQL 16+ devuelve al creador el rol con `SET FALSE`, así que `postgres` no puede asumirlo. | La versión vigente **crea la función directamente bajo el rol** con `SET ROLE uxm_rpc_owner`, y retira los permisos temporales al terminar. No hace falta ninguna transferencia de propietario. |
| `42501: permission denied for schema public` | El rol no tenía `CREATE` en el esquema donde vive la función. | El script concede `create on schema public` a `uxm_rpc_owner` antes del `SET ROLE` y lo revoca después. |
| `PGRST106` · *Invalid schema: api* | Se envía `Content-Profile: api` pero `api` no está entre los esquemas expuestos. | Elimina la cabecera `Content-Profile` del código (usa el esquema `public`) **o** añade `api` a *Settings → API → Exposed schemas*. |
| `PGRST202` · *Could not find the function* | La función no existe en el esquema consultado. | Ejecuta `db/supabase/alliance-public-api.sql` en el SQL Editor. |
| `401` · *Invalid API key* | La Publishable Key no está configurada o es incorrecta. | Sustituye el marcador en `js/alliance.js` y comprueba que empieza por `sb_publishable_`. |
| `403` · *permission denied* en una tabla | El `revoke` no se aplicó a esa tabla. | Reaplica el script SQL completo. |
| `42501` en la RPC | Falta el `grant execute` para `anon`. | Reaplica el script SQL (sección 6). |
| `42501` o filas vacías en la RPC | El rol `uxm_rpc_owner` no tiene los privilegios o las políticas RLS. | Reaplica el script SQL (sección 7). |
| La columna **Clase** muestra `R104`…`R105` | La función devuelve `rank_code` sin decodificar. | Reaplica el script SQL: la versión vigente decodifica `rank_code - 100` (101 → R1 … 105 → R5). |
| La columna **Clase** aparece **vacía** | La función desplegada no devuelve `rankLabel`. | Reaplica el script SQL: la versión vigente incluye `'rankLabel', m.rank_label` en la respuesta. |
| La fila del líder no se marca en rojo | La función devuelve `rank` sin decodificar, así que el sitio no puede deducir el R5. | Reaplica el script SQL. El sitio reconoce al líder por `leader = 'leader'` o por `rank_label = 'R5'`, nunca por `rank_code`. |
| La columna **Rol** aparece vacía | `options_code.code` y `alliance_members.leader` no comparten tipo y la unión falla o no encuentra la fila. | La versión vigente une sobre el texto (`o.code::text = m.leader::text`). Reaplica el script SQL. |
| La tabla sale vacía | `alliance_duel` no tiene registros de la semana consultada, o `alliance_active` no tiene los de la actual. | Revisa las secciones 8 y 9. |
| `Failed to fetch` en la consola | Problema de red o CORS. | Comprueba la conexión y que la URL del proyecto sea correcta. |

---

## 6. La clase de la columna Clase

La columna **Clase** muestra `alliance_members.rank_label`, que ya viene formateado
(`R1`…`R5`). El sitio lo presenta tal cual: **no antepone ninguna letra**.

`rank_code` sigue existiendo, pero es un dato **interno**: viene codificado como
**100 + R** (101 = R1 … 105 = R5) y la función RPC lo decodifica a 1–5 para que el
sitio pueda ordenar por esa columna.

| Dato | Uso |
|---|---|
| `rankLabel` (`rank_label`) | Lo que se muestra en la columna Clase. |
| `rank` (`rank_code` − 100) | Solo ordenación. |

Si la columna muestra `R104`, la función desplegada es una versión anterior del
script: reaplica `db/supabase/alliance-public-api.sql`.

Si la columna aparece **vacía**, la función desplegada no devuelve `rankLabel`: también
hay que reaplicar el script.

Los miembros sin rango válido llegan con `rankLabel` nulo y su celda queda **vacía**,
nunca como `R0`.

---

## 6 bis. El líder de la Alianza

El sitio reconoce al líder por **dos vías**, en este orden:

1. `alliance_members.leader` vale `leader`.
2. `alliance_members.rank_label` es `R5`.

No depende de `rank_code`, y la descripción de `options_code` no interviene: esa solo
sirve para mostrar el texto de la columna **Rol**.

El líder recibe la clase `alliance-member-leader` (fila en `#a31313` con texto blanco) y
queda excluido de Grandes Guerreros.

Para comprobarlo:

```sql
select player_id, name, leader, rank_label
from public.alliance_members
where retired = false and (leader = 'leader' or rank_label = 'R5');
```

---

## 7. Comprobar las semanas consultadas

La función calcula en UTC:

| Dato | Semana |
|---|---|
| `activityWeekCode` | Semana ISO **actual**. Define los Centinelas Activos (`week_active > 0`). |
| `duelWeekCode` | Semana ISO **anterior**. De ahí salen los puntos del Duelo. |

```sql
select
  (extract(isoyear from date_trunc('week', timezone('UTC', now())::date))::int % 100) * 100
    + extract(week from date_trunc('week', timezone('UTC', now())::date))::int as semana_actual,
  (extract(isoyear from date_trunc('week', timezone('UTC', now())::date) - 7)::int % 100) * 100
    + extract(week from date_trunc('week', timezone('UTC', now())::date) - 7)::int as semana_anterior;
```

Los valores deben coincidir con `activityWeekCode` y `duelWeekCode` de la respuesta.

**Punto de control:** la semana consultada para el Duelo es la anterior. Si un jugador
no tiene registro de esa semana, sus puntos son `0` aunque tenga semanas anteriores
registradas. No hay respaldo a semanas previas.

---

## 8. El Duelo necesita su propio workflow

`alliance_duel` **no** se rellena sola: el workflow activo de miembros solo sincroniza
`alliance_members`, `alliance_tech`, `alliance_honor` y `alliance_active`.

Los puntos del Duelo los extrae
`.github/workflows/sync-points-alliance-duel.yml`, que:

- lee las capturas de `db/img/duel/` y extrae nombre y puntos,
- escribe en `public.alliance_duel` con `player_id`, `week_code` (YYSS), `points` y `update`,
- actualiza el registro del jugador si ya existe para esa semana, e inserta si no,
- conserva las **10 semanas más recientes** por jugador.

Para activarlo hace falta:

1. Que las capturas estén en `db/img/duel/`.
2. Las credenciales ya presentes en el repositorio:
   - `vars.SUPABASE_URL`
   - `secrets.SUPABASE_SERVICE_KEY`
   - `secrets.GEMINI_API_KEY`
3. Lanzarlo desde *Actions → Sync Points Alliance Duel → Run workflow*.

Mientras la tabla no tenga filas de la semana consultada, la columna **Duelo Alianza**
muestra `0.00M` en todos los miembros y la fecha de actualización del Duelo permanece
oculta. Es el comportamiento esperado: no se muestran datos de semanas anteriores.

> El workflow histórico `.legacy/workflow/sync-points-alliance-duel.yml` escribía en
> `alliance_points_aduel`, una tabla que ya no usa el sitio.

---

## 9. Calidad de los datos

Antes de publicar, comprueba que no hay duplicados en la semana del Duelo:

```sql
select week_code, player_id, count(*)
from public.alliance_duel
group by week_code, player_id
having count(*) > 1;
```

Si aparecen filas, la función toma el registro más reciente de cada jugador
(`update desc, created_at desc, uuid desc`). Conviene resolver el origen del duplicado
y, si los datos quedan limpios, fijar la restricción:

```sql
create unique index if not exists alliance_duel_player_week_uniq
  on public.alliance_duel (player_id, week_code);
```

Comprueba también que `alliance_members.leader` y `options_code.code` comparten tipo:

```sql
select
  (select count(*) from public.alliance_members m
     left join public.options_code o on o.code = m.leader
    where m.leader is not null and o.code is null) as leaders_sin_match,
  (select count(*) from public.options_code where options = 'leaders') as roles_disponibles;
```

`leaders_sin_match` debe ser `0`: cada rol declarado tiene su descripción.

### Nombres de jugadores

La base de datos es la fuente de verdad y los nombres cambian: un jugador puede
renombrarse y la tabla conservará el nuevo. Los nombres reservados por el usuario
(`WARRIORS_EXCLUDED_NAMES` de `js/alliance.js`) que ya no existan en la base son
inocuos: el filtro simplemente nunca coincide.

La Diosa de la Alianza es reconocible por su rol **Mini Boss**, que es el dato estable;
el nombre de la cuenta puede cambiar. El código mantiene el nombre actual y el anterior.

### Miembros retirados

El workflow `.github/workflows/sync-alliance-members.yml` marca como retirados a los
miembros que ya no aparecen en la captura de LATracker. En ese PATCH:

| Campo | Valor | Motivo |
|---|---|---|
| `retired` | `true` | Marca la retirada. |
| `updated_at` | ahora | Momento de la retirada. |
| `leader` | `NULL` | El rol especial se pierde mientras el jugador no esté. |
| `rank_label` | `NULL` | El rango se recalcula al reingresar. |
| `rank_code` | `NULL` | El rango se recalcula al reingresar. |
| `joined` | **sin tocar** | La fecha de entrada original se conserva. |

Al reingresar, `rank_label` y `rank_code` se restauran solos desde la API. **`leader`
no**: ningún workflow lo escribe, así que el rol especial queda vacío y hay que
reasignarlo a mano en Supabase (columna `leader` de `alliance_members`).

```sql
-- Roles a reasignar: miembros activos sin rol.
select player_id, name, rank_label
from public.alliance_members
where retired = false and leader is null and name is not null;
```

Los miembros retirados quedan fuera de las dos tablas de la web: la RPC filtra por
`retired = false`.

---

## 10. Verificar en el sitio

1. Sirve el repositorio en local o publicalo.
2. Abre `pages/alliance.html`.
3. En la consola del navegador no debe aparecer:
   `Falta configurar SUPABASE_PUBLISHABLE_KEY en js/alliance.js`.
4. En **Network**, la petición `get_uxm_alliance_page` debe responder `200`.
5. Las dos tablas (Grandes Guerreros y Miembros) se rellenan y el pie de totales
   muestra los tres recuentos.

Si la API falla, la página muestra el mensaje de error i18n y **no** muestra datos
antiguos: no hay copia local de respaldo.

---

## 11. Rotación y mantenimiento

| Qué | Cuándo | Cómo |
|---|---|---|
| Secret Key del workflow | Solo si se filtra | Supabase → API Keys → revocar y crear otra; actualizar el secret de GitHub. |
| Publishable Key | Nunca es necesario | Es pública. Si se expone, revisa permisos, no la clave. |
| Permisos de la RPC | Cambios de esquema | Reaplica `db/supabase/alliance-public-api.sql`. |
| Permisos de la RPC de visitas | Cambios en `visitors` o función | Reaplica `db/supabase/visitors-api.sql`. |
| `service_role` en la API | Nunca | Los workflows usan la Secret Key desde GitHub Secrets. |

Revisa periódicamente **Supabase → Advisors → Security** y comprueba que no aparecen
hallazgos nuevos tras cada cambio de esquema.

---

## 12. Deshacer el cambio

Para volver al origen anterior (archivos JSON locales), el historial de Git permite
revertir `js/alliance.js`, `pages/alliance.html` y los tests. La base de datos no
necesita deshacerse: revocar el permiso de ejecución deja la API inaccesible sin
afectar a los workflows:

```sql
revoke execute on function public.get_uxm_alliance_page() from anon;
```

---

## 13. Registro de visitas diarias en `visitors`

- Script SQL: `db/supabase/visitors-api.sql` (idempotente).
- Código del navegador: `js/visit-tracker.js` (cargado con `defer` en `index.html` y las 8 subpáginas de `PAGES`).
- Función RPC: `public.register_uxm_visit(text, text, text, text, text, text, text)` (`returns void`).
- Tabla destino: `public.visitors` (ya creada; `uuid` y `created_at` usan sus defaults).

### 13.1 Modelo de seguridad

La tabla **no se abre al navegador**:

- RLS activo y `revoke all on table public.visitors from anon, authenticated`.
- Ni `anon`, ni `authenticated` ni `uxm_rpc_owner` tienen `SELECT` sobre `visitors`: **las visitas solo se pueden consultar desde el SQL Editor** (rol `postgres`) o con `service_role` en entornos server-side. No se guarda la dirección IP.
- `uxm_rpc_owner` tiene únicamente `INSERT` sobre `(page_url, referrer, language, country, browser, device, os, path)` y la política `uxm_rpc_insert_visitors` (`with check (true)`).
- La RPC es `SECURITY DEFINER` con `set search_path = ''` y `statement_timeout = '5s'`, creada bajo `SET ROLE uxm_rpc_owner` siguiendo el mismo despliegue idempotente de la sección 2. `EXECUTE` queda concedido solo a `anon`.
- La RPC sanea longitudes y vacíos en servidor, exige un `path` que empiece por `/` y obtiene `country` de la cabecera **`cf-ipcountry`** (Cloudflare) mediante `current_setting('request.headers', true)`. El cliente solo envía `p_page_url`, `p_referrer`, `p_language`, `p_path`, `p_browser`, `p_device` y `p_os`.
- Es compatible con reaplicar `alliance-public-api.sql` en cualquier orden: ninguno revoca la RPC del otro ni borra la política `uxm_rpc_insert_visitors`.

### 13.2 Aplicar el SQL

1. Asegúrate de haber aplicado antes `db/supabase/alliance-public-api.sql` (crea el rol `uxm_rpc_owner`, aunque `visitors-api.sql` también lo crea si faltara).
2. Supabase → **SQL Editor** → **New query**.
3. Pega completo el contenido de `db/supabase/visitors-api.sql` y pulsa **Run**.
   - El script termina con `notify pgrst, 'reload schema';` para que PostgREST reconozca la función al instante y no devuelva `PGRST202`.
4. Comprueba permisos y propietario en el SQL Editor:

```sql
select
  has_table_privilege('anon', 'public.visitors', 'SELECT') as anon_select,
  has_table_privilege('anon', 'public.visitors', 'INSERT') as anon_insert,
  has_function_privilege(
    'anon',
    'public.register_uxm_visit(text,text,text,text,text,text,text)',
    'EXECUTE'
  ) as anon_rpc_execute,
  (
    select r.rolname
    from pg_proc p
    join pg_roles r on r.oid = p.proowner
    where p.oid = to_regprocedure('public.register_uxm_visit(text,text,text,text,text,text,text)')
  ) as owner;
```

Debe devolver `anon_select = false`, `anon_insert = false`, `anon_rpc_execute = true` y `owner = uxm_rpc_owner`.

### 13.3 Verificar por HTTP (sin Secret Key)

Con `SUPABASE_URL` y `PUBLISHABLE_KEY` definidos como en la sección 4:

**a) La RPC responde con éxito (`200` o `204`, sin filas devueltas):**

```bash
curl -s -o /dev/null -w '%{http_code}\n' -X POST \
  "$SUPABASE_URL/rest/v1/rpc/register_uxm_visit" \
  -H "apikey: $PUBLISHABLE_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "p_page_url": "https://vincentdgrey.github.io/uxm-alliance/",
    "p_referrer": "",
    "p_language": "es-ES",
    "p_path": "/uxm-alliance/",
    "p_browser": "Chrome 131",
    "p_device": "desktop",
    "p_os": "Windows"
  }'
```

> Nota: `curl` desde tu equipo no pasa por el navegador, pero **sí pasa por Cloudflare**,
> por lo que `country` debería registrarse con el país de tu IP en este `POST`.

**b) La tabla directa sigue cerrada (ambas deben dar `401` o `403`):**

```bash
curl -s -o /dev/null -w '%{http_code}\n' \
  "$SUPABASE_URL/rest/v1/visitors?select=*" \
  -H "apikey: $PUBLISHABLE_KEY"

curl -s -o /dev/null -w '%{http_code}\n' -X POST \
  "$SUPABASE_URL/rest/v1/visitors" \
  -H "apikey: $PUBLISHABLE_KEY" \
  -H "Content-Type: application/json" \
  -d '{"page_url":"prueba"}'
```

**c) Las filas se han insertado (en SQL Editor):**

```sql
select created_at, path, language, country, browser, device, os
from public.visitors
order by created_at desc
limit 10;
```

`country` es el código de dos letras en mayúsculas de `cf-ipcountry` (`ES`, `MX`, `AR`, …;
`XX` si Cloudflare lo marca como desconocido). Si todas las filas reales llegan con
`country = NULL`, el gateway del proyecto no está reenviando `cf-ipcountry` a
PostgREST: avísalo para decidir un respaldo.

### 13.4 Verificar en el navegador

1. Abre el sitio en una pestaña normal y luego en otra página interna el mismo día.
2. En **Network → Fetch/XHR** verás **una sola** petición `register_uxm_visit` **después** del evento `load` (filtra por `register_uxm_visit`; puede ir precedida de un preflight `OPTIONS` de CORS).
3. Recargar o navegar entre páginas el mismo día ya **no** genera más peticiones de registro (marca `uxmVisitTrackedDay` en `localStorage`). El contador del pie `#visitCounter` sigue contando en local por sesión de 30 min, de forma independiente.
4. Si abres DevTools → Application → Local Storage y borras `uxmVisitTrackedDay` (o cambias de día), la siguiente recarga vuelve a registrar una visita.

### 13.5 Desactivar temporalmente o mitigar abuso

Para dejar de aceptar registros sin borrar datos ni tocar permisos de la tabla:

```sql
revoke execute on function public.register_uxm_visit(text,text,text,text,text,text,text) from anon;
notify pgrst, 'reload schema';
```

Para reactivarlo, reaplica `db/supabase/visitors-api.sql`.

> **Límite del dedup en cliente:** la marca en `localStorage` limita a los navegadores
> reales a 1 fila/día, pero cualquier bot que conozca la Publishable Key puede llamar
> a la RPC directamente e insertar filas (solo escritura acotada, nunca lectura ni
> borrado). Si observas spam, se puede añadir una tabla privada de rate-limit por hash
> de `cf-connecting-ip` en la RPC o mover la escritura a una Edge Function con límite.
