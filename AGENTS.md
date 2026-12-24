# AGENTS.md - UXM Alliance

Configuración para agentes de IA. Este archivo garantiza continuidad del proyecto entre sesiones.

---

## Descripción del Proyecto

1. Pagina web pura, alojamiento final cloud en Github Pages, carpeta root del website `./`.
2. archivos en `src/` obsoletos.
3. sin dependencias de red (sin fetch/CORS), en lo posible.
4. Determinando el lenguaje del navegador (navigator.language + ?lang=es) cambiar el texto según el idioma disponible: español, ingles, portugués, italiano, francés, ruso, chino, japones, turco, polaco. default:ingles.
5. Include Bootstrap’s CSS and JavaScript files via CDN. CDNs (Content Delivery Networks) are services that provides copies of libraries for your website.
6. usar como base de conocimiento para implementar elementos html https://getbootstrap.com/docs/6.0/components/accordion/

---

## Estructura de Carpetas

```
uxm-alliance/
├── css            # archivos de estilos del sitio web
|   ├── style.css
|   ├── activities-daily.css  # Estilos de la subpágina Actividades Diarias
|   └── reino.css  # Estilos de la subpágina Reino
├── js             # archivos javascript del sitio web
|   ├── i18n.js    # Núcleo común de textos por idioma
|   ├── i18n/      # Textos i18n específicos de cada página
|   ├── app.js     # Lógica sitio web
|   ├── alliance-bonuses.js  # Datos de los bonos de la Alianza
|   ├── activities-daily.js  # Cronogramas y datos de Actividades Diarias
|   ├── reino.js   # Datos del Reino y renderizado de la clasificación de Guerra de Reinos (objeto KINGDOM)
|   ├── reino-castle.js  # Plano 3D de la Ciudad Real (módulo ES con Three.js)
|   ├── hero-upgrade.js  # Ruta Investigación de HERO UPGRADE: menú de niveles y tabla de tecnologías a actualizar
|   ├── alliance.js  # Subpágina Alianza: tabla de miembros ordenable y puntos del Duelo de Alianza
|   └── strategy-library.js  # Buscador y árbol de la Biblioteca Estratégica
├── media          # archivos multimedia
|   └── video-particles-cyan.mp4  # video cover pagina de inicio
├── pages/         # Subpáginas del sitio web
|   ├── actividades-diarias.html  # Actividades Diarias
|   ├── reino.html                # Reino
|   ├── alliance.html             # Alianza
|   ├── hero-upgrade.html         # HERO UPGRADE (Mejora de Héroe)
|   ├── normas-uxm.html           # Normas UXM
|   ├── video-tutoriales.html     # Video Tutoriales
|   ├── estrategia.html           # Estrategia
|   └── contacto.html             # Contacto
├── index.html     # Archivo principal sitio web (única página en la raíz)
|
├── src/               # carpeta Bloques-script (un archivo = un bloque)
├── AGENTS.md          # Este archivo - configuración para agentes
├── README.md          # Descripción breve del proyecto
├── db/                # Datos históricos en JSON (OBSOLETOS, no los carga el sitio)
|   ├── library/       # ACTIVO: biblioteca estratégica (temas en JSON + índice manual)
|   ├── kvk/           # ACTIVO: clasificación personal de Guerra de Reinos (eventos en JSON + índice manual)
|   ├── research/      # ACTIVO: tecnologías de investigación por grupo (JSON + índice manual)
|   ├── buildings/     # ACTIVO: niveles de edificios (JSON + índice manual)
|   ├── alliance/      # HISTÓRICO: datos de la Alianza en JSON (el sitio ahora usa Supabase)
|   ├── supabase/      # ACTIVO: script SQL de la API pública de la Alianza
|   └── player/        # ACTIVO: niveles del jugador base (research.json, curio.json)
├── prompt/            # Instrucciones de sesión
└── docs/              # Documentación del proyecto
    ├── architecture/  # Decisiones de diseño y patrones
    ├── core/          # Reglas del proyecto y alcance
    └── tracking/      # Changelog y milestones
```

---

## Sitio Web (root)

> Detalle completo en `docs/core/project-rules.md`.
> El diseño responsive y los tokens de espaciado están en `docs/core/responsive-design.md`.

### Fuente de verdad y cambios manuales

- Para el sitio web, el código manual vigente en `index.html`, `pages/*.html`, `css/style.css`, `js/app.js`, `js/i18n.js` y `js/i18n/<página>/i18n.js` es la fuente de verdad.
- Cuando el usuario informe que realizó cambios manuales en HTML, CSS, JavaScript o traducciones, revisar el diff, respetarlos sin revertirlos ni sobrescribirlos y actualizar `docs/core/project-rules.md` con el comportamiento resultante.
- Si una regla anterior contradice al código manual, prevalece el código manual y la regla obsoleta debe corregirse.
- `db/*.json` está obsoleto: se conserva como histórico y no lo carga el sitio. Excepciones activas: `db/library/` alimenta la Biblioteca Estratégica, `db/kvk/` alimenta la clasificación de Guerra de Reinos, `db/research/` y `db/buildings/` alimentan la subpágina HERO UPGRADE y `db/player/research.json` aporta los niveles del jugador base. La subpágina Alianza se alimenta de Supabase (ver `docs/core/project-rules.md`).
- La fuente de verdad de los datos de actividades son las variables de `js/activities-daily.js`.
- La fuente de verdad del plano 3D de la Ciudad Real son las constantes `TOWERS` y `SANCTUARIES` de `js/reino-castle.js`.
- La fuente de verdad de los datos de los bonos de la Alianza es `window.ALLIANCE_BONUSES` en `js/alliance-bonuses.js`; sus textos traducibles siguen en `js/i18n/index/i18n.js`.
- La fuente de verdad de los textos i18n es el conjunto `js/i18n.js` (núcleo común) más `js/i18n/<página>/i18n.js`. Las ediciones manuales de `texts.es` se conservan y son la base para propagar cambios a los demás idiomas.
- La fuente de verdad de los temas de la Biblioteca Estratégica son los archivos `db/library/<tema>.json`; el índice manual `db/library/index.json` los enumera.
- La fuente de verdad de los eventos de Guerra de Reinos son los archivos `db/kvk/kvk-<reino>-<yymmdd>.json`; el índice manual `db/kvk/index.json` los enumera. Cada archivo declara `opponents`, `event_date` y `ranking`, y cada registro usa `Clasificación`, `Player`, `Puntos`, `Alianza` y `Reino`. El nombre del jugador llega limpio, sin el prefijo `[ALIANZA]` ni el sufijo `#REINO`.
- La fuente de verdad de las tecnologías de investigación son los archivos `db/research/<grupo>.json`; el índice manual `db/research/index.json` los enumera. Cada archivo declara `category`, `group`, `summary` y `technologies`, y cada tecnología declara `Id`, `Name`, `After`, `MaxLevel` y `Levels`, con cada nivel declarando `Lv`, `Cost`, `Time`, `TimeSeconds`, `Requires` y `Power`.
- La fuente de verdad de los niveles de edificios son los archivos `db/buildings/<edificio>.json`; el índice manual `db/buildings/index.json` los enumera. Cada archivo declara `category`, `name`, `summary` y `levels`.
- La fuente de verdad de los niveles del jugador base es `db/player/research.json`, con la forma `{ "levels": { "<Id de tecnología>": <nivel actual> } }`. Un archivo vacío significa jugador sin niveles registrados: todas las tecnologías parten de Lv.0.
- La fuente de verdad de los datos de la Alianza es la base de datos **Supabase** (`https://tcieolcwgisuftkyzuji.supabase.co`), a través de la función pública de solo lectura `public.get_uxm_alliance_page()`. El script que la crea y asegura las tablas base vive en `db/supabase/alliance-public-api.sql`.
- Tablas de origen: `alliance_members` (listado, `retired` marca los retirados), `alliance_duel` (puntos del Duelo por `week_code`), `alliance_tech` (`daily_tech` donado y acumulado), `alliance_active` (`week_active` de la semana) y `options_code` (`options = 'leaders'`, `description` es el rol).
- `alliance_members.rank_label` es la etiqueta de clase que se muestra (`R1`…`R5`); el sitio la presenta tal cual, sin anteponer la letra. `alliance_members.rank_code` viene codificado como **100 + R** (101 = R1 … 105 = R5): la función RPC lo decodifica a 1–5 y solo se usa para **ordenar** por Clase.
- El líder de la Alianza se reconoce por `alliance_members.leader` = `leader` o, como segunda vía, por `alliance_members.rank_label` = `R5`. **No depende de `rank_code`**. La descripción de `options_code` solo se usa para mostrar el texto de la columna Rol.
- `alliance_members.leader` se une con `options_code.code` por código: el rol llega como descripción legible y la vinculación ya no depende del nombre. La unión se hace sobre el texto porque `code` y `leader` no siempre comparten tipo.
- Al retirar a un miembro, el workflow pone `retired = true` y deja a NULL `leader`, `rank_label` y `rank_code`. Si vuelve, los rangos se restauran solos desde la API pero **el rol especial no**: hay que reasignarlo a mano.
- `alliance_duel` **no** se rellena sola: la puebla `.github/workflows/sync-points-alliance-duel.yml`, que escribe `player_id`, `week_code`, `points` y `update`, y conserva 10 semanas por jugador.
- El sitio **no** accede a ninguna tabla: solo invoca la RPC. Las tablas base tienen RLS activo y no conceden privilegios a `anon`.
- La RPC se crea **bajo el rol `uxm_rpc_owner`** (`nologin noinherit nobypassrls`), que solo recibe `SELECT` sobre las columnas públicas: si el propietario fuera `postgres`, una modificación insegura tendría acceso a todo el proyecto. La función nace con ese propietario mediante `SET ROLE` antes del `create or replace function` (antes del `SET ROLE` solo hay un bloque `do $$` previo que corrige el propietario si una función ya existente pertenecía a otro rol, para evitar `42501: must be owner of function`; después de crearla no hay ningún `ALTER FUNCTION ... OWNER TO`). La membresía temporal del rol es `with set true, inherit true`, porque `ALTER DEFAULT PRIVILEGES FOR ROLE` exige que la sesión tenga sus privilegios; se revoca al terminar el despliegue.
- El navegador usa la **Publishable Key** (`sb_publishable_...`), que es pública por diseño. Se envía en la cabecera `apikey`, nunca como `Authorization: Bearer`. La Secret Key (`sb_secret_...`) no aparece en el repositorio: solo vive en GitHub Secrets para los workflows server-side.
- La petición no sigue redirecciones (`redirect: "error"`), no envía credenciales y la consulta en el servidor tiene `statement_timeout = '5s'`.
- Las celdas de Duelo, Bajas y Actividad con valor cero o negativo se atenúan en `#ddd` con la clase `alliance-value-zero`. Donación usa su propia escala de tres colores en Miembros y Grandes Guerreros: Donado `> 0` y Acumulado `> 0` → `var(--steel-blue-500)` (`alliance-donation-positive`); Donado `<= 0` y Acumulado `> 0` → `var(--gray-text-c)` (`alliance-donation-accumulate`); Donado `<= 0` y Acumulado `<= 0` → `var(--gray-text-f)` (`alliance-donation-zero`, blanco intencional que se funde con el fondo). Un valor nulo no recibe clase de color. La fila del líder R5 conserva su texto blanco sobre rojo.
- Las exclusiones manuales de Grandes Guerreros (`WARRIORS_EXCLUDED_NAMES`) y la Diosa (`GODDESS_NAMES`) se identifican por **`player_id`** (`member.id`), nunca por nombre. La tabla Miembros se ordena inicialmente por Donación descendente (`donation`, `sortAscending: false`).
- Los archivos de `db/alliance/` quedan como histórico: el sitio ya no los carga.
- El pie de totales (`allianceMembersFoot`) tiene tres filas en este orden: **Fuerza Total** (miembros no retirados), **Guerreros de Duelo** (miembros con `points > 0` en la semana consultada) y **Centinelas Activos** (miembros con `week_active > 0` en la semana ISO actual, calculada en UTC).

---

## Zona Horaria Base

**UTC-2** es la zona horaria origen donde se registran todos los datos de actividades.

- Los horarios de las variables de `js/activities-daily.js` están en UTC-2.
- Cada script del sitio web convierte los horarios a la zona local del visitante automáticamente.
- Fórmula: `UTC = hora_origen + 2h` → luego se convierte a la zona del navegador.

---

## Paleta de Colores Estándar

Todos los bloques-script deben usar esta paleta para acciones o elementos de importancia:

| Token     | Hex       | Uso                                    |
|-----------|-----------|----------------------------------------|
| `success` | #009922 | Acciones completadas, estado en curso  |
| `primary` | #2266bb | Elementos principales, headers, títulos|
| `warning` | #e95612 | Alertas preventivas, próximos eventos  |
| `alert`   | #df1b1b | Errores, eventos críticos              |

Colores neutros complementarios (no requieren token):

```css
/* texto base */
.texto-base {font-weight: 300; text-align: center; color: #213247; font-size: 13pt; line-height: 1.6;}
.texto-secundario {color: #aaa;}
.bordes-tabla-standard {border: 1px solid #eee;}
.texto-pasado-atenuado {color: #b3b3b3;}
.texto-success-2 {background-color: #00ff39; color: #00821d;}
.texto-tracking-1 {background-color: #727374; color: #ebebeb;}
.texto-tracking-2 {background-color: #008cff; color: #003882;}
.texto-special-1 {background-color: #ffee00; color: #b65200;}

```
---

## Nomenclatura de Identificadores (Inglés)

> Todos los identificadores técnicos del sitio se escriben en **inglés**. Esta regla es obligatoria y está verificada por `tests/naming-convention.test.cjs`.

**JavaScript**

| Elemento | Formato | Ejemplo |
|---|---|---|
| Variables y funciones | `camelCase` | `dynamicWelcome`, `buildStrategyBookmarks` |
| Constantes globales | `UPPER_SNAKE_CASE` | `LIBRARY_BASE`, `DEFAULT_LANG` |
| Constructores y clases | `PascalCase` | `Card` |
| Propiedades de objetos | `camelCase` | `objective`, `server_time` es excepción heredada estable |

**CSS**

| Elemento | Formato | Ejemplo |
|---|---|---|
| Clases | `kebab-case` minúsculas | `block-content-featured`, `search-engine-topic` |
| Custom properties | `kebab-case` minúsculas | `--button-radius`, `--nav-uxm-shadow` |

**HTML y i18n**

- Los `id` y las claves de `window.I18N` usan `camelCase`: `strategyBookmarks`, `searchEngineInput`, `searchEngineTitle`.
- Las clases CSS usan siempre `kebab-case`.

**Excepciones permitidas**

- Textos visibles, traducciones y comentarios pueden estar en español.
- Rutas publicadas, nombres de archivo y URLs no se renombran por idioma.
- Códigos del juego (`BUILD`, `HEROE`, `KVK`, `P00`…), claves de almacenamiento y abreviaturas heredadas estables (`bs-`, `ad-`) se conservan.
- `db/*.json` obsoletos no se modifican.

**Al añadir un identificador nuevo**, debe cumplir esta regla desde el primer commit. No se admiten identificadores en español ni clases fuera de `kebab-case`.

---

## Flujo de Trabajo

1. **Plan**: Usar modo Plan para decisiones de arquitectura antes de construir.
2. **Explore**: Antes de modificar código existente, usar `@explore` para entender la estructura.
3. **Build**: Al escribir `GO`, ejecutar tareas secuencialmente.
4. **Review**: Usar `@review` tras completar una feature.
5. **Debug**: Usar `@debug` para investigar problemas.

---

## Reglas de Commits Atómicos

usuario creara manualmente cada commit

---

## Bloques-Script Google Site Existentes

desabilitados

---

## Datos Fuente (js/activities-daily.js)

La fuente de verdad de los datos de actividades son las variables declaradas en `js/activities-daily.js`:

| Variable | Descripción |
|---|---|
| `ACTIVITIES` | Actividades y objetivos de Battle Survival (6 registros) |
| `CALENDAR` | Calendario semanal de Battle Survival (42 slots, 6 por día) |
| `ACTIVITY_CODE` | Datos estructurales de las actividades codificadas del Duelo de Alianzas (group, icon, point, codebs) |
| `EVENT_CODE` | Definición de eventos (es/en) |
| `PHASES` | Fases del Duelo de Alianzas (P00-P06) |
| `DAILY` | Programación diaria del Duelo de Alianzas agrupada por día (7 días: noday, phase, tasks) |

> Los horarios `server_time` y las duraciones `server_duration` se expresan en UTC-2 y en formato `hh:mm:ss`.

> `DAILY` agrupa la programación por día. Cada día declara `noday`, `phase` y `tasks`; cada tarea declara solo `event`, `code_task`, horarios y flags, sin repetir el día ni la fase. Para mover o corregir una actividad existente basta editar el bloque de su día. Para añadir una actividad nueva hay que registrar además su ficha en `ACTIVITY_CODE` y sus textos en `js/i18n/actividades-diarias/i18n.js`.

> `ACTIVITY_CODE.icon` admite extensión `.png` o `.webp`. Si no la declara, se resuelve con `.png`.

### Archivos obsoletos en db/

Los archivos `db/*.json` se conservan como histórico y **no los carga el sitio**. No deben usarse como referencia ni editarse:

| Archivo | Estado |
|---|---|
| `db/calendar-battle-survival.json` | Obsoleto: equivalente a `CALENDAR` |
| `db/activity-battle-survival.json` | Obsoleto: equivalente a `ACTIVITIES` |
| `db/activity-daily-alliance.json` | Obsoleto: equivalente a `DAILY` |
| `db/activity-code.json` | Obsoleto: equivalente a `ACTIVITY_CODE` |
| `db/event-code.json` | Obsoleto: equivalente a `EVENT_CODE` |
| `db/alliance-duel-phase.json` | Obsoleto: equivalente a `PHASES` |

> Al modificar los datos, editar las variables de `js/activities-daily.js`. El sitio es estático y no usa `fetch`, por lo que los datos no se cargan desde JSON en tiempo de ejecución.

### Excepción activa: db/library/

`db/library/` **sí** lo carga el sitio y es la fuente de verdad de la Biblioteca Estratégica:

| Archivo | Estado |
|---|---|
| `db/library/index.json` | Índice manual: enumera los archivos de tema que se cargan |
| `db/library/hero.json` | Tema «Héroes» |
| `db/library/rookie.json` | Tema «Novatos» |
| `db/library/kingdom-war.json` | Tema «Guerra de Reinos» |
| `db/library/alliance-duel.json` | Tema «Duelo de Alianzas» |

- Para añadir un tema: crear el JSON en `db/library/` y registrar su nombre en `db/library/index.json`.
- Cada tema declara `id`, `order`, `title`, `summary`, `keywords` y `sections`, con los textos por idioma.
- La carga la realiza `js/strategy-library.js` con `fetch` de archivos locales del mismo sitio (sin API externa ni CORS de terceros).

### Excepción activa: db/research/, db/buildings/ y db/player/

Estas carpetas **sí** las carga el sitio y alimentan la subpágina HERO UPGRADE (`pages/hero-upgrade.html`):

| Archivo | Estado |
|---|---|
| `db/research/index.json` | Índice manual: enumera los 18 grupos de investigación que se cargan |
| `db/research/<grupo>.json` | Tecnologías de investigación del grupo: `technologies[]` con `Levels[]` |
| `db/buildings/index.json` | Índice manual: enumera los 42 edificios que se cargan |
| `db/buildings/<edificio>.json` | Niveles del edificio: `levels[]` |
| `db/player/research.json` | Niveles del jugador base: `{ "levels": { "<Id>": <nivel> } }` |

- Los índices enumeran **todos** los archivos de su carpeta salvo el propio índice, en orden alfabético. `tests/hero-upgrade.test.cjs` verifica esa correspondencia exacta.
- Para añadir un grupo de investigación o un edificio: crear el JSON en su carpeta y registrar su nombre en el índice correspondiente.
- Los archivos de `db/` se guardan **con BOM**. `response.json()` los rechaza, por eso `js/hero-upgrade.js` los lee como texto y elimina el BOM antes de `JSON.parse`.
- `db/player/research.json` puede estar vacío: en ese caso no hay niveles registrados y todas las tecnologías parten de Lv.0. No se inventa progreso del jugador.
- Los niveles modificados por el visitante se guardan en `localStorage` con la clave `uxm.heroUpgrade.researchLevels` y tienen prioridad sobre el archivo base. El sitio nunca escribe en los JSON.
- `db/player/bulding.json` y `db/player/curio.json` no los carga ninguna página todavía.

### Excepción activa: db/kvk/
