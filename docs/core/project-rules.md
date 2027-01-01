# Reglas del Proyecto

## System Design (Arquitectura)

### Alcance

UXM Alliance es un sitio web estático publicado en GitHub Pages. La portada vive en la raíz del repositorio y las subpáginas en `./pages/`. Los archivos de `src/` son obsoletos y están deshabilitados.

### Fuentes de verdad

| Ámbito | Fuente de verdad | Regla de sincronización |
|---|---|---|
| Datos del juego | Variables de `js/daily-activities.js` (`ACTIVITIES`, `CALENDAR`, `ACTIVITY_CODE`, `EVENT_CODE`, `PHASES`, `DAILY`) | Editar las variables del script. Los archivos `db/*.json` son obsoletos y no los carga el sitio. |
| Datos de los bonos de la Alianza | `window.ALLIANCE_BONUSES` de `js/alliance-bonuses.js` | Editar el array de datos. Los textos traducibles permanecen en `js/i18n/index/i18n.js`. |
| Sitio web | Código manual actual en `index.html`, `pages/*.html`, `css/style.css`, `css/daily-activities.css`, `js/app.js`, `js/i18n.js`, `js/i18n/<slug>/i18n.js` y `js/daily-activities.js` | Cada cambio manual del usuario se conserva y se incorpora a estas reglas. |

**Regla de cambios manuales:** cuando el usuario informa que realizó cambios manuales en HTML, CSS, JavaScript o traducciones, el agente debe revisar el diff, respetarlos sin revertirlos ni sobrescribirlos y actualizar este documento para que describa el código vigente. Si una regla anterior contradice al código manual, prevalece el código manual y la regla obsoleta debe corregirse.

### Estructura del sitio

| Archivo | Descripción |
|---|---|
| `index.html` | Página principal (Home), en la raíz del repositorio |
| `pages/daily-activities.html` | Actividades Diarias |
| `pages/kingdom.html` | Reino |
| `pages/alliance.html` | Alianza |
| `pages/hero-upgrade.html` | HERO UPGRADE (Mejora de Héroe) |
| `pages/rules.html` | Normas UXM |
| `pages/tutorials.html` | Video Tutoriales |
| `pages/strategy.html` | Estrategia |
| `pages/contact.html` | Contacto |
| `pages/chronometer.html` | Chronometer (temporizadores y alarmas; última entrada de `PAGES` en el menú lateral) |
| `css/style.css` | Estilos del sitio (se carga después de Bootstrap) e incluye los estilos globales de los banners de Chronometer |
| `css/daily-activities.css` | Estilos propios de los cronogramas (solo en actividades diarias) |
| `css/kingdom.css` | Estilos propios de la subpágina Reino (solo en Reino) |
| `css/alliance.css` | Estilos propios de la subpágina Alianza (solo en Alianza) |
| `css/hero-upgrade.css` | Estilos propios de la subpágina HERO UPGRADE (solo en HERO UPGRADE) |
| `css/chronometer.css` | Estilos propios de la interfaz de la subpágina Chronometer (solo en `pages/chronometer.html`; los banners están en `style.css`) |
| `css/strategy.css` | Estilos de la Biblioteca Estratégica (en `pages/strategy.html` y en la lista de grupos de `index.html`) |
| `js/i18n.js` | Núcleo común de textos por idioma (12 idiomas) |
| `js/i18n/index/i18n.js` | Textos i18n propios de la portada |
| `js/i18n/daily-activities/i18n.js` | Textos i18n propios de Actividades Diarias |
| `js/i18n/kingdom/i18n.js` | Textos i18n propios de Reino |
| `js/i18n/alliance/i18n.js` | Textos i18n propios de Alianza |
| `js/i18n/hero-upgrade/i18n.js` | Textos i18n propios de HERO UPGRADE |
| `js/i18n/rules/i18n.js` | Textos i18n propios de Normas UXM |
| `js/i18n/tutorials/i18n.js` | Textos i18n propios de Video Tutoriales |
| `js/i18n/strategy/i18n.js` | Textos i18n propios de Estrategia |
| `js/i18n/contact/i18n.js` | Textos i18n propios de Contacto |
| `js/i18n/chronometer/i18n.js` | Textos i18n propios de Chronometer (12 idiomas) |
| `js/app.js` | Lógica del sitio: navegación, idiomas, contenido y video |
| `js/alliance-bonuses.js` | Datos de los bonos de la Alianza (`window.ALLIANCE_BONUSES`) |
| `js/daily-activities.js` | Script único de la subpágina de actividades diarias: datos, cronogramas y utilidades |
| `js/kingdom.js` | Datos del Reino y renderizado de la clasificación de Guerra de Reinos (objeto `KINGDOM`) |
| `js/kingdom-castle.js` | Plano 3D de la Ciudad Real de la subpágina Reino (módulo ES con Three.js) |
| `js/alliance.js` | Subpágina Alianza: tabla de miembros ordenable, vinculación con los puntos del Duelo de Alianza y fechas de actualización |
| `js/hero-upgrade.js` | Ruta Investigación de HERO UPGRADE: menú de niveles, tabla de tecnologías a actualizar y persistencia local |
| `js/chronometer.js` | Lógica de Chronometer: funciones puras (`window.UxmChronometer`), tarjetas y displays (solo en su página), barra de avisos y permiso de notificaciones (solo en su página), banners globales en las 10 páginas completas, síntesis 8 bits Web Audio, toast nativo de 5 min y persistencia local |
| `sw.js` | Service Worker mínimo en la raíz del sitio para notificaciones nativas de Chronometer (scope raíz que cubre `index.html` y `pages/`, sin `fetch` ni caché, clic `notificationclick` validado same-origin) |
| `js/strategy.js` | Buscador, árbol de temas y renderizado de la Biblioteca Estratégica |
| `js/tutorials.js` | Tarjetas de video de YouTube (solo en video tutoriales) |
| `js/visit-tracker.js` | Registro diario de visitas en Supabase vía RPC (diferido, independiente y silencioso ante fallos) |
| `media/subpages/*.svg` | Fondos temáticos de las portadas de subpágina |
| `db/library/*.json` | Temas de la Biblioteca Estratégica e índice manual |
| `db/kvk/*.json` | Eventos de Guerra de Reinos e índice manual |
| `db/alliance/*.json` | Listado de miembros de la Alianza y clasificación del Duelo de Alianza (subpágina Alianza) |
| `db/research/*.json` | Grupos de tecnologías de investigación e índice manual (HERO UPGRADE) |
| `db/buildings/*.json` | Niveles de edificios e índice manual (HERO UPGRADE) |
| `db/player/research.json` | Niveles del jugador base para la Ruta Investigación (HERO UPGRADE) |
| `tests/ui-contract.test.cjs` | Contrato funcional y visual del sitio |
| `tests/page-slugs.test.cjs` | Slugs canónicos, existencia de assets locales, `PAGES` válido y contrato del stub único de redirección |
| `tests/chronometer.test.cjs` | Contrato puro de acarreo/límites/hora de activación/formato/`canDismissSlot`/persistencia y contratos estáticos de páginas (10 con banners globales y stub exento), CSS e i18n de Chronometer |
| `tests/visit-tracker.test.cjs` | Contrato del tracker de visitas en Supabase, deduplicación diaria, resiliencia y seguridad de su RPC |

**Todas las subpáginas viven en `./pages/`.** Solo `index.html` permanece en la raíz.

### Rutas relativas

- Desde la raíz (`index.html`): los recursos son `css/...` y `js/...`; los enlaces a subpáginas son `pages/<archivo>.html`.
- Desde `./pages/`: los recursos son `../css/...` y `../js/...`; los enlaces entre subpáginas son `<archivo>.html` y el Home es `../index.html`.
- `js/app.js` resuelve la profundidad en tiempo de ejecución con `inPagesDir()`, `basePath()` y `pageUrl()`. No usar rutas absolutas (`/pages/...`), porque romperían en los sitios de proyecto de GitHub Pages.
- El cambio de idioma conserva la página actual añadiendo `?lang=<código>`.

### Redirección de la URL antigua de Actividades Diarias

- Es la **única** URL antigua que conserva redirección: `pages/actividades-diarias.html` redirige a `daily-activities.html` (ruta relativa en el mismo directorio `pages/`).
- Las otras cinco URLs antiguas renombradas (`contacto.html`, `estrategia.html`, `normas-uxm.html`, `reino.html` y `video-tutoriales.html`) **no tienen stub**: su archivo ya no existe y GitHub Pages responde 404. Todos los enlaces internos apuntan directamente a las URLs nuevas.
- El stub usa `window.location.replace("daily-activities.html" + window.location.search + window.location.hash)` para reenviar `?lang=`, cualquier query y el `#hash` sin dejar la URL antigua en el historial del botón Atrás.
- Como respaldo sin JavaScript incluye `<meta http-equiv="refresh" content="0; url=daily-activities.html">` y un `<a href="daily-activities.html">` visible (sin JS, el `meta refresh` no puede reenviar query ni hash). Además declara `<link rel="canonical">` con la URL absoluta nueva y `<meta name="robots" content="noindex,follow">`.
- El stub es deliberadamente mínimo: **no** carga `app.js`, `i18n.js`, hojas de estilo ni scripts de página, no ejecuta la interfaz ni incrementa el contador de visitas, y no hace peticiones externas.
- Los stubs de redirección **no** se incluyen en las listas de páginas completas de las suites (`visit-counter`, `naming-convention`, `responsive-layout`, `i18n-structure`, etc.); su contrato y la inexistencia de los archivos retirados se verifican en `tests/page-slugs.test.cjs`.
- GitHub Pages es hosting estático: esta redirección se ejecuta en el navegador (no es un HTTP 301 de servidor).

### Bootstrap 6 (CDN obligatorio)

El sitio usa **Bootstrap 6** cargado exclusivamente por CDN (jsDelivr), sin paso de build ni `npm`:

```html
<link href="https://cdn.jsdelivr.net/npm/bootstrap@6.0.0-alpha.1/dist/css/bootstrap.min.css" rel="stylesheet"
      integrity="sha384-B/GM4XqrwHnWXNOWMbloTmrYXZg10cakYGmpfsR/bbzQ6JAJI4ihuyADKLnBgrCe" crossorigin="anonymous">
<script type="module" src="https://cdn.jsdelivr.net/npm/bootstrap@6.0.0-alpha.1/dist/js/bootstrap.bundle.min.js"
        integrity="sha384-1a/pXj49ZQ1aHEmrJ+gMw1otqoVsYwlEnlD8mIfY2TV03r20Y0CN7uqx1tQogjPL" crossorigin="anonymous"></script>
```

Reglas:

1. La versión está fijada en `6.0.0-alpha.1`. No usar rangos como `@6` para evitar cambios no controlados.
2. Los atributos `integrity` (SRI) son obligatorios: si se actualiza la versión, deben recalcularse.
3. `css/style.css` se carga después del CSS de Bootstrap para que la personalización prevalezca.
4. El sitio es HTML/CSS/JS estático: funciona en GitHub Pages sin configuración adicional y requiere conexión a internet para cargar el CDN.

### Internacionalización

- `js/i18n.js` define el núcleo común de 12 idiomas: `es`, `en`, `pt`, `it`, `de`, `fr`, `ja`, `ru`, `zh`, `tr`, `pl` y `uk`.
- Cada página carga el núcleo y después su archivo `js/i18n/<slug>/i18n.js`, que amplía `window.I18N` con sus textos propios. El orden es siempre núcleo i18n → i18n de página → `js/app.js` → script(s) propio(s) de página (en las 10 páginas completas `js/chronometer.js` va inmediatamente después de `js/app.js`).
- Los textos que necesitan los **banners globales y el toast nativo** de Chronometer en cualquier página viven en el núcleo `js/i18n.js` (no en el i18n de página), para no tener que cargar `i18n/chronometer/i18n.js` fuera de Chronometer: `chronometerTimerReasons`, `chronometerAlarmReasons`, `chronometerCompleted` («COMPLETADO»), `chronometerExtraFinished` («FINALIZADO» en `es` desde la incorporación de los avisos 8 bits; el resto de idiomas conserva su palabra traducida) y `chronometerAlarmAlertTitle` (título del toast nativo de los 5 min previos), además de `navChronometer` para el menú lateral. Las claves propias de las tarjetas/controles (`pageChronometerTitle`, `pageChronometerLead`, `chronometerActivationTimeLabel`, `chronometerStart`, `chronometerCancel` y las 6 claves de la barra de avisos `chronometerSoundOn`, `chronometerSoundOff`, `chronometerEnableNotifyBtn`, `chronometerNotifyStatusActive`, `chronometerNotifyStatusPending`, `chronometerNotifyStatusBlocked`, etc.) están solo en `js/i18n/chronometer/i18n.js` sin duplicar las del núcleo.
- **Formato manual de `js/i18n.js`**: el usuario normalizó manualmente la indentación de todos los bloques de idioma y usa `clave: "valor"` con un espacio tras los dos puntos (no revertir ese formato). Los tests que inspeccionan el texto fuente de `js/i18n.js` (`ui-contract`, `hero-upgrade`, `visit-counter`) admiten espacio opcional con `:\s*`; las comparaciones semánticas se hacen sobre los valores cargados en `vm`.
- Las ediciones manuales de `texts.es` se conservan literalmente y constituyen la base para propagar los cambios a los demás idiomas. Una regeneración automática no debe sobrescribir esos textos.
- El idioma se resuelve con `?lang=<código>`; si no existe, se usa `navigator.language` y, como último recurso, inglés (`DEFAULT_LANG = "en"`).
- **El polaco (`pl`) se integra con la lógica de detección existente**: no requiere una lista cerrada de idiomas en el código. `resolveLang()` reduce el idioma del navegador a su código de dos letras (`pl-PL` → `pl`) y valida contra `window.I18N`; si existe el bloque, se usa. El parámetro `?lang=pl` tiene prioridad. El selector de idiomas enumera `Object.keys(window.I18N)`, por lo que **Polski** aparece automáticamente. Añadir un idioma no obliga a modificar `resolveLang()`.
- El bloque `pl` del núcleo declara `name: "Polski"` y el polaco usa el nombre de su propio idioma en el selector, igual que el resto.
- El polaco no usa caracteres CJK ni cirílicos. La letra `ł` (l con crossed) no se descompone con Unicode NFD, por lo que `normalize()` de `js/strategy.js` la sustituye de forma explícita por `l` antes de eliminar los diacríticos combinantes. Así, una búsqueda por `lodz` encuentra `Łódź`.
- **El ucraniano (`uk`) se integra con la misma lógica de detección existente**: no requiere cambios en `resolveLang()` ni en `js/app.js`. `resolveLang()` reduce `uk` o `uk-UA` del navegador a `uk` y valida contra `window.I18N`; `?lang=uk` tiene prioridad y el selector de idiomas muestra **Українська** automáticamente al enumerar `Object.keys(window.I18N)`. El bloque `uk` del núcleo declara `name: "Українська"`.
- El alemán (`de`) ya está implementado en el núcleo y en las páginas del sitio; el resumen de idiomas incluye tanto `de` como `uk`, por lo que el sitio dispone de **doce idiomas** (`es`, `en`, `pt`, `it`, `de`, `fr`, `ja`, `ru`, `zh`, `tr`, `pl`, `uk`).
- El ucraniano traduce todas las claves del núcleo, de los nueve archivos `js/i18n/<slug>/i18n.js` cubiertos por `tests/i18n-ukrainian.test.cjs` (el bloque `uk` de `chronometer/i18n.js` y sus claves compartidas del núcleo se verifican en `tests/chronometer.test.cjs`, además de las reglas de núcleo `uk`/`pl` de los tests de i18n) y de la biblioteca (`db/library/`) con el español como fuente, sin depender del relleno desde `es` de `alliance/i18n.js`. En `uk` los marcadores (`{n}`, `{count}`, `{time}`, `{train-time}` —siempre al inicio de `DYSOLDIER.objective`—, `{countdown-end}`, `{players}`, `{points}`, `{date}` y `{technologies}`), las URLs, las etiquetas `<a>` y los valores del juego se conservan igual que en el resto de idiomas.
- El ucraniano usa cirílico (incluidas `і`, `ї`, `є` y `ґ`) en sus textos lingüísticos y no contiene caracteres CJK. La clase `Montaraz` se nombra «Рейнджер» de forma consistente en `DEMONW` y `DEMONR`. Estas reglas y las de `uk` en la biblioteca se verifican en `tests/i18n-ukrainian.test.cjs`.
- Al añadir o modificar un idioma, deben actualizarse las listas de `languages` de las pruebas (`i18n-structure`, `i18n-unicode`, `strategy`, `visit-counter`, `ui-contract`, `alliance-members`) y los conteos de traducciones por idioma (`ui-contract`, `hero-upgrade`, `strategy`, `visit-counter`, `responsive-layout`). El ucraniano cuenta además con el contrato propio de `tests/i18n-ukrainian.test.cjs`.
- Cada traducción visible del sitio se controla mediante una clave de `window.I18N` y se aplica en `js/app.js` con `setText()` o una función equivalente.
- Los identificadores HTML y las claves de traducción mantienen el mismo nombre cuando el contenido pertenece a una sección concreta: `warCryTitle`, `warCryMessage`, `tutoTitle`, `tutorialsMessage`, `strategyTitle`, `strategyMessage`, `allianceTitle`, `allianceMessage`, `bonusAlliance`, `bonusFastBuild`, `bonusResearchSpeedup`, `bonusCraftingSpeedup`, `bonusFastTraining`, `bonusRallyStats`, `bonusShardExchange` y `bonusInProgress`.
- Las tres secciones nuevas de la portada se localizan con atributos, sin necesidad de `setText()`: `tutorialsMessage` y `strategyMessage` declaran `data-i18n-text`, y `strategyTitle` declara `data-i18n` para que reciba la inicial escarlata de `applySectionTitles()`. Sus textos españoles son los manuales vigentes de `index.html`.
- La arenga española es el texto manual vigente de `index.html`; no se recupera de los bloques obsoletos de `src/`.
- `allianceMessage` de la portada usa el texto manual vigente de `index.html` como fuente y se traduce a los 12 idiomas. La subpágina de Actividades Diarias define una clave `allianceMessage` propia en su archivo i18n.
- Las etiquetas de la tabla de bonos tienen su propia clave por fila, de modo que los porcentajes y las estrellas quedan fuera del ámbito de la traducción.
- La clave `visitTitle` replica el encabezado de la sección de alianza y debe existir en los 12 idiomas, aunque hoy solo la consume la navegación.
- Las introducciones de cada subpágina (`#pageLead`) se resuelven a partir de `titleKey.replace("Title", "Lead")` en `js/app.js`, de modo que cada página usa su clave `page*Lead`: `pageDailyLead`, `pageRulesLead`, `pageTutorialsLead`, `pageStrategyLead`, `pageHeroUpgradeLead`, `pageKingdomLead`, `pageContactLead` y `pageChronometerLead`, presentes en los 12 idiomas.
- Las introducciones describen el contenido real de la página: ninguna vuelve a usar el marcador «Próximamente».
- La introducción de la subpágina Alianza es el texto manual vigente: «Por la sangre de nuestros Heroes, por el Coraje de nuestros Soldados, Morir con Honor! o Vivir en la Gloria!!!.». Se conserva literalmente en español y se propaga a los doce idiomas como `pageAllianceLead`.
- Solo los bloques `ja` y `zh` contienen caracteres CJK. Los otros diez idiomas no deben incluir caracteres chinos ni japoneses: el contrato de pruebas lo verifica.
- Las traducciones japonesas se corrigen sin alterar los valores del juego (`277`, `25%`, `60%`, `30M`, `150K`, `1.5M`, `225M`, `990M`, `Lv.6`, `MVP 1`, `SSR`, `UR`, `R1`, `R2`, `35`, `8H`, `24H`). Los nombres de eventos de `bsEvents` y los objetivos de `adActivities` se traducen con terminología japonesa propia, sin汉字 simplificados ni mezclas con otros idiomas.
- Todos los archivos i18n se guardan en UTF-8 válido. No se permiten el carácter de reemplazo `�`, secuencias de mojibake, controles invisibles ni mezclas accidentales de alfabetos. Las excepciones en latín son valores técnicos justificados, como `UXM`, `YouTube`, `SSR`, `UR`, `T8`, `Lv.6` o `Rally HP/ATK/DEF`.
- El chino debe usar caracteres Han y no puede mezclar kana japonés ni cirílico. El ruso debe usar cirílico en sus textos lingüísticos y no puede mezclar CJK. Estas reglas se verifican en `tests/i18n-unicode.test.cjs`.

### Nomenclatura de identificadores (inglés)

Todos los identificadores técnicos del sitio se escriben en inglés. Esta regla es obligatoria y está verificada por `tests/naming-convention.test.cjs`, que falla si reaparece un identificador heredado.

**JavaScript**

| Elemento | Formato | Ejemplo |
|---|---|---|
| Variables y funciones | `camelCase` | `dynamicWelcome`, `buildStrategyBookmarks` |
| Constantes globales | `UPPER_SNAKE_CASE` | `LIBRARY_BASE`, `DEFAULT_LANG` |
| Constructores y clases | `PascalCase` | `Card` |
| Propiedades de objetos | `camelCase` | `objective`, `resource` |

**CSS**

| Elemento | Formato | Ejemplo |
|---|---|---|
| Clases | `kebab-case` minúsculas | `block-content-featured`, `search-engine-topic` |
| Custom properties | `kebab-case` minúsculas | `--button-radius`, `--nav-uxm-shadow` |

**HTML y i18n**

- Los `id` DOM y las claves de `window.I18N` usan `camelCase`: `strategyBookmarks`, `searchEngineInput`, `searchEngineTitle`.
- Las clases CSS usan siempre `kebab-case` en minúsculas.

**Excepciones permitidas**

- Los textos visibles, las traducciones y los comentarios pueden estar en español.
- Los slugs publicados (`pages/*.html`), las carpetas `js/i18n/<slug>/` y los CSS/JS propios de cada página usan inglés `kebab-case` y corresponden al slug de la página: `contact`, `daily-activities`, `strategy`, `rules`, `kingdom` y `tutorials` (junto a los previos `index`, `alliance` y `hero-upgrade`).
- Excepciones de recursos conservados: los archivos compartidos (`css/style.css`, `js/app.js`, `js/i18n.js`) no se renombran; `js/kingdom-castle.js` conserva un nombre propio de módulo complementario para no chocar con `js/kingdom.js`; los fondos `media/subpages/*.svg` conservan sus nombres de archivo actuales (incluido `reino.svg`, compartido con `.subpage-hero-upgrade`); las clases `.subpage-*` y las claves i18n `nav*`/`page*` ya están en inglés y no cambian al cambiar el slug.
- Los códigos del juego (`BUILD`, `HEROE`, `KVK`, `P00`…), las claves de almacenamiento y las abreviaturas heredadas estables (`bs-`, `ad-`) se conservan.
- Los `db/*.json` obsoletos no se modifican.
- Excepción manual en `pages/chronometer.html`: las clases `toolsTime-display` y `toolsTime-section` se conservan en camelCase por edición manual del usuario y llevan además los IDs `toolsTimeDisplay` y `toolsTimeSection`. `css/chronometer.css` y `js/chronometer.js` no declaran clases camelCase: todas sus clases nuevas son `kebab-case` y estilizan también esos contenedores mediante sus IDs o clases internas.

**Identificadores heredados corregidos**

| Antes | Ahora |
|---|---|
| `objetive` | `objective` |
| `arengaTitle` / `arengaMessage` | `warCryTitle` / `warCryMessage` |
| `block-content-destacated` | `block-content-featured` |
| `dinamic-welcome` | `dynamic-welcome` |
| `message-arenga` | `message-war-cry` |
| `block-booksmarks` | `block-bookmarks` |
| `text-video-learnig` | `text-video-learning` |
| `banner-divisor` | `banner-divider` |
| `line-divisor-*` | `line-divider-*` |
| `ad-obj` | `ad-objective` |
| `searchEngine-*` (clases CSS) | `search-engine-*` |
| `oeste`, `norte`, `este`, `sur` | `west`, `north`, `east`, `south` |
| `santuario-azul`, `santuario-blanco` | `sanctuary-blue`, `sanctuary-white` |

### Estilos compartidos de las tablas

Todas las tablas del sitio comparten los mismos estilos base, declarados en `css/style.css`:
| Token | Valor | Uso |
|---|---|---|
| `--table-font` | `system-ui, -apple-system, "Segoe UI", sans-serif` | Fuente legible de `table`, `th` y `td` |
| `--table-header-bg` | `var(--steel-blue-500)` (`#4d7799`) | Fondo de los encabezados |
| `--table-header-text` | `#fff` | Texto de los encabezados |
| `--table-cell-text` | `#666` | Texto base de las celdas |
| `--table-line-height` | `1` | Alto de línea de las celdas |

Reglas:

- `table`, `th` y `td` usan **la misma fuente**. **Cinzel queda reservada** para títulos, subtítulos, banners y demás elementos decorativos; nunca se usa en los encabezados ni en las celdas de una tabla.
- Todos los `thead` comparten el fondo `#4d7799` con texto blanco. El verde de `.ad-item.ad-today` se conserva como excepción de estado.
- Todos los `td` declaran `line-height: 1`.
- **No hay bandas grises de cebra**: las filas alternas no llevan fondo y los encabezados ya no usan `#d3d3d3`.
- Los colores con significado funcional (actividad actual, próximos eventos, alertas, la fila del líder R5 y los destacados escarlata) se conservan y se aplican sobre estos valores base.

### Paleta base del sitio
| Token | Hex | Uso |
|---|---|---|
| `--bg` | `#e9ecef` | Fondo gris suave del sitio |
| `--panel` | `#ffffff` | Superficie de referencia para paneles |
| `--line` | `#ced4da` | Bordes y separadores |
| `--text` | `#212529` | Texto principal sobre fondo claro |
| `--muted` | `#495057` | Texto secundario |
| `--hot` | `#df1b1b` | Acento de marca e interacciones principales |
| `--cyan` | `#0d6efd` | Estados de foco e interacción |
| `--scarlet` | `#ff2400` | Acento escarlata del menú y del título principal |
| `--gray-light` | `#e9ecef` | Fondo de la portada |
| `--concrete` | `#5a5a5a` | Texto principal del título sobre el video |
| `--primary-btn` | `#2266bb` | Botones de Normas UXM |
| `--button-radius` | `4px` | Radio de botones y enlaces con aspecto de botón |

El fondo del sitio es gris suave (`#e9ecef`). Por ese fondo claro, el texto usa la paleta oscura de Bootstrap y el título del hero aplica sombra clara y oscura para conservar el contraste.

### Diseño responsive y espaciado

> Detalle completo en `docs/core/responsive-design.md`.

El espaciado del sitio se declara con tokens en `:root` de `css/style.css`:

| Token | Valor | Uso |
|---|---|---|
| `--content-gutter` | `clamp(10px, 2.5vw, 24px)` | Único margen lateral del contenido |
| `--section-space` | `clamp(24px, 4vw, 40px)` | Separación vertical entre secciones |
| `--touch-target` | `44px` | Área táctil mínima de los controles en móvil |

Reglas:

- **El margen lateral vive solo en `.block-content-info` y `.block-content-featured`**, que aplican `padding: 0 var(--content-gutter)`. `.subtitle-info` no declara padding lateral: antes añadía otro 3% y desalineaba los subtítulos respecto al texto.
- Los puntos de corte son **tablet a `768px`** y **móvil a `640px`**. Cada comportamiento responsive entra en el bloque correspondiente de `css/style.css`, no en una media query aislada.
- Las tablas anchas conservan su `min-width` y se desplazan dentro de su contenedor, que declara `overflow-x: auto`. `js/app.js` inserta un aviso `.table-scroll-hint` que solo se muestra si la tabla desborda de verdad.
- `width: 100vw` está prohibido: desborda la página cuando aparece la barra de desplazamiento vertical.
- En móvil, `.alliance-data-meta` usa 11px como mínimo legible y `.hero-upgrade-menu-level` usa 16px para evitar el zoom automático de iOS al enfocar.
- `.kingdom-render canvas` declara `touch-action: pan-y` para que el scroll vertical de la página funcione sobre el plano 3D.

### Reglas generales de interacción

- Todo elemento seleccionable que no tenga un acento explícito usa fondo `#26b` con texto `#fff` en `hover`, `focus-visible` y estado activo.
- El anillo de foco amarillo `#ffbf47` se mantiene visible sobre fondos azules.
- Todos los botones y enlaces con apariencia de botón usan `border-radius: var(--button-radius)` (`4px`), con excepción de los enlaces del menú lateral, que usan un radio manual de `1px`.
- El sitio usa `color-scheme: light` y fondos claros explícitos. Los fondos oscuros permitidos están definidos de forma expresa: menú lateral `rgba(0, 0, 0, .72)`, estado oscuro de la barra superior `rgba(8, 47, 58, .9)`, hero, overlay y backdrop.
- **Regla global de `<option>` en `css/style.css`**: al final de la hoja común existe una regla global para todos los `<select>` nativos del sitio (sin tocar `:root` ni reglas previas): `select option { background-color: #fff; color: var(--text); }` y `select option:hover { background-color: var(--scarlet); color: #fff; }` usando el token escarlata global `--scarlet` (`#ff2400`). Afecta tanto a los 6 `<select>` de Chronometer (`#chronometerPlayerName` y los 5 de Motivo) como a los 2 de Reino (`#kingdomWarEvent` y `#kingdomWarKingdomFilter`). Nota técnica: en Chrome/Edge sobre Windows o macOS el desplegable abierto lo dibuja el sistema operativo y puede imponer su propio color de resaltado al pasar el puntero aunque la regla CSS exista; en Firefox y en entornos donde el navegador estiliza el popup con CSS se aplica `var(--scarlet)`.

#### Portada de subpágina

- Todas las subpáginas usan el mismo estándar de portada:
  - `<section class="subpage-content <tema>" id="content">` como contenedor de fondo a ancho completo.
  - `<div class="subpage">` como bloque centrado del contenido.
  - `<h1 id="heroTitle" class="subpage-title">` con el título agrupado en `.subpage-title-word`.
- La primera letra del título vive en `<span class="subpage-title-initial subpage-title-accent">` y se pinta en rojo escarlata `var(--scarlet)` con relieve propio. El resto de la palabra va en un `<span>` contiguo.
- `js/app.js` reconstruye el `<h1>` con `setSubpageTitle()` al aplicar el idioma, de modo que la inicial escarlata se conserva en los 12 idiomas.
- En las subpáginas la inicial escarlata forma parte del flujo normal del texto: `.subpage-title-word` usa `display: inline`. El título puede ajustar sus líneas con `white-space: normal` y `overflow-wrap: anywhere` sin separar visualmente la inicial del resto del contenido. El hero de portada mantiene su alineación superior con `.hero-title-word { align-items: flex-start; }`.
- El texto del título de subpágina usa el gris claro `#adadad`, tanto en `.subpage-title` como en la regla contextual `#content.subpage-content .subpage-title`.
- La portada se extiende a todo el ancho de la ventana: `#content.subpage-content` usa `max-width: none`, `width: 100%` y `background-size: cover`.
- Una capa de contraste (`#content.subpage-content::before`) garantiza la legibilidad del título, el tag y el texto introductorio sobre la ilustración.
- Cada subpágina declara su clase temática para asociar el fondo SVG correspondiente de `media/subpages/`:

| Clase | Subpágina | Fondo |
|---|---|---|
| `.subpage-rules` | Normas UXM | `media/subpages/normas-uxm.svg` |
| `.subpage-daily` | Actividades Diarias | `media/subpages/actividades-diarias.svg` |
| `.subpage-kingdom` | Reino | `media/subpages/reino.svg` |
| `.subpage-alliance` | Alianza | `media/subpages/allianza.svg` |
| `.subpage-hero-upgrade` | HERO UPGRADE | `media/subpages/reino.svg` |
| `.subpage-tutorials` | Video Tutoriales | `media/subpages/video-tutoriales.svg` |
| `.subpage-strategy` | Estrategia | `media/subpages/estrategia.svg` |
| `.subpage-contact` | Contacto | `media/subpages/contacto.svg` |

- Los fondos son ilustraciones SVG originales, locales y sin dependencias externas, con ambiente oscuro postapocalíptico y acentos escarlata/cian.
- El título y el tag de la subpágina usan texto claro (`#f1f3f5`) con sombra de relieve; el texto introductorio (`.welcome`) usa `#e9ecef`.
- El contenido posterior de cada subpágina (secciones informativas, anclas y banners) se conserva sin cambios, salvo las actualizaciones de contenido acordadas de forma explícita con el usuario, como las tarjetas de video de tutoriales.

## Navbar & Menu

### Navbar superior

- El elemento `<nav class="navbar topbar">` parte con fondo transparente (`background-color: transparent !important`), sin `navbar-translucent` ni `data-bs-theme="dark"`: sobre el cover la barra es invisible y solo se ven la marca y el botón.
- La barra permanece fija (`position: fixed; top: 0`) en todo momento y no ocupa el flujo del documento.
- **Cambio a barra fija oscura (`.topbar.topbar-dark`):** `initTopbarState()` de `js/app.js` localiza `.topbar` y el cover (`#content.home-content, #content.subpage-content`) y conmuta la clase `topbar-dark` según la función pura `shouldDarkTopbar(topbarBottom, coverBottom)`.
  - Se activa cuando el borde inferior del cover toca el borde inferior de la barra (`coverBottom <= topbarBottom`) o cuando el cover deja de visualizarse (`coverBottom <= 0`).
  - Al volver a subir (`coverBottom > topbarBottom`) se retira `topbar-dark` y la barra vuelve a ser transparente. La evaluación inicial también se ejecuta al cargar (anclas o scroll restaurado) y se recalcula en `scroll` (pasivo, agrupado con `requestAnimationFrame`) y `resize`.
  - El fondo oscuro es `rgba(8, 47, 58, .9)` (el tono petróleo de los covers), aplicado desde la propia regla `.topbar.topbar-dark` de `css/style.css` sin hojas ni estilos de componente nuevos, con transición de `background-color` desactivada bajo `prefers-reduced-motion: reduce`.
  - En este estado oscuro la marca `UXM` usa `#ccc` en subpáginas (`#fff` en `hover`/`focus-visible`) y conserva `var(--hot)` en la portada (`.home-topbar`). Las barras de la hamburguesa mantienen sus colores habituales.
- `pointer-events: none` se aplica al navbar y a `.container-fluid` en ambos estados; solo el botón, la marca, el panel y el backdrop son interactivos.
- El botón hamburguesa tiene borde transparente de `1px` por defecto (`border: 1px solid transparent`). Sus tres líneas tienen `3px` de alto y `20px` de ancho, separadas `7px` (`gap`), con `box-shadow` para mantener contraste sobre el video. En las subpáginas usan `#ccc`; en la portada usan `var(--hot)` (`#df1b1b`).
- En la portada, la marca **UXM** y las líneas de la hamburguesa usan `var(--hot)` (`#df1b1b`).
- Al abrir el menú se alarga la **primera** línea (`.nav-open .nav-toggle-bars i:nth-child(1)`) con `width: var(--nav-toggle-line-end)` (`calc(var(--nav-panel-width) - var(--nav-toggle-line-origin) - 10px)`) desde el origen hasta quedar a `10px` del borde derecho del panel. En el CSS manual vigente la declaración de color `background: var(--scarlet)` de `.nav-open .nav-toggle-bars i` está comentada, por lo que las barras conservan su color base al abrir.
- Al pasar el mouse **solo con el menú cerrado** (`body:not(.nav-open) .nav-toggle:hover`) se aplica `border: 1px solid var(--scarlet)`. Con el menú desplegado, `.nav-open .nav-toggle` (y `:hover`/`:focus-visible`) fuerza `background-color: transparent`, de modo que el botón vuelve a su fondo transparente aunque el puntero siga encima.
- El aviso periódico de navegación se ha eliminado: ya no hay ningún punto ni animación que recorra el contorno del botón.
- El color y la sombra son **compartidos** entre el texto `UXM` y las tres barras del botón. Se centralizan en la variable `--nav-uxm-shadow`, con un valor contextual: `0 1px 3px rgba(8, 47, 58, .65)` por defecto y `0 1px 3px rgba(8, 47, 58, .9)` en la portada, declarada en `.home-topbar`. El texto `UXM` la aplica como `text-shadow` y las barras como `box-shadow`.
- El efecto se aplica **en todo el sitio**: la regla vive en la hoja compartida `css/style.css`, de modo que la portada y las subpáginas muestran el mismo comportamiento. No debe duplicarse en hojas por página.
- La marca usa en `hover` y `focus-visible` texto blanco y fondo `var(--hot)`, con anillo de foco `#ffbf47`.
- No se muestra ningún icono «X»: el menú se cierra con backdrop, `Escape` o al pulsar un enlace.

### Menú lateral

- El panel propio `<div id="navPanel" class="nav-panel">` está anclado a la izquierda: `position: fixed`, `left: 0`, `top: 0`, `height: 100dvh`, `width: 100%` y `max-width: 400px`.
- El fondo es negro translúcido `rgba(0, 0, 0, .72)` con borde derecho blanco sutil `rgba(255, 255, 255, .16)` y texto blanco.
- La entrada usa `transform: translateX(-100%)` → `translateX(0)` al añadir `.is-open`.
- El backdrop propio (`#navBackdrop`) usa `rgba(33, 37, 41, .35)` y cierra el menú con `Escape`, con el backdrop o al pulsar un enlace.
- Solo existe un panel por página. El contenido lo genera `js/app.js` en `#navList`.
- El panel es un contenedor flex vertical con `overflow-y: auto`. Los enlaces mantienen prioridad visual en la parte superior y `#sideLangs` queda al final mediante `margin-top: auto`.
- El primer enlace es la portada y usa la clave `navHome`; la ruta relativa se calcula con `basePath()` y conserva `?lang=`. En `index.html` se marca como página activa.
- Los `.nav-item` y sus enlaces ocupan todo el ancho disponible, sin borde ni aspecto de botón. En `hover` y `focus-visible` se rellenan progresivamente de rojo escarlata desde la izquierda, con texto blanco.
- La página activa se marca con `.active`, `aria-current="page"` y un punto azul. Los enlaces del menú lateral usan `border-radius: 1px` (ajuste manual del usuario) y no redefinen el radio en el estado activo.
- Los enlaces se generan con `?lang=` para conservar el idioma. El primero es `index.html` y después se generan en el orden exacto de `PAGES` en `js/app.js`: `rules.html`, `daily-activities.html`, `alliance.html`, `strategy.html`, `hero-upgrade.html`, `tutorials.html`, `kingdom.html`, `contact.html` y, al final, `chronometer.html`. `PAGES` se corresponde con `currentFile()`, por lo que el slug es el que activa `.active` y carga título e introducción localizados.
- La entrada de Chronometer se registra como `{ file: "chronometer.html", key: "navChronometer", titleKey: "pageChronometerTitle" }`: `navChronometer` está en `js/i18n.js` («Chronometer» en español) y `pageChronometerTitle`/`pageChronometerLead` en `js/i18n/chronometer/i18n.js`, de modo que `app.js` aplica la inicial escarlata de `#heroTitle`, `#pageLead` y `document.title`.
- La entrada de la Biblioteca Estratégica se muestra con el rótulo «Biblioteca Estratégica» en lugar de «Estrategia»: la clave `navStrategy` de `js/i18n.js` contiene ese texto en los doce idiomas. La entrada apunta a `strategy.html` y conserva `pageStrategyTitle` para el título de la página.
- La entrada HERO UPGRADE se muestra con el rótulo traducido de la clave `navHeroUpgrade` («Mejora de Héroe» en español) y apunta a `hero-upgrade.html`.

## Secciones generales

### Secciones de estilo propio

#### Hero principal

- El hero de `index.html` ocupa el ancho completo y `min-height: 90dvh` con fallback `90vh`; al final queda visible el 10 % siguiente del viewport para señalar que la página continúa.
- Usa el video `media/video-particles-cyan.mp4` con `autoplay`, `muted`, `loop` y `playsinline`, cubriendo el hero con `object-fit: cover` y una capa de gradiente para legibilidad. `media/video-particles-cyan-poster.jpg` queda como poster y fondo estático de respaldo.
- `js/app.js` fuerza el silenciado antes de llamar a `video.play()` y captura el rechazo del navegador sin ocultar el poster.
- El título general `.hero-title` usa la fuente local **Cinzel**, color `#000` y no tiene subrayado. En el hero de portada usa `var(--concrete)` (`#5a5a5a`) y una sombra multicapa con relieve de piedra.
- El título flota verticalmente `10px` en un bucle suave de 6 s. Las palabras se agrupan con `inline-flex` y `align-items: flex-start`; cada inicial mide `1.12em` y queda alineada por su borde superior.
- La inicial `U` de «Under» usa `var(--scarlet)` (`#ff2400`) con sombra propia; el resto del título usa `var(--concrete)`.
- El `<p class="tag">` aplica el mismo lenguaje de relieve, con una luz superior sin color de texto, extrusión y sombra proyectada.
- En la parte inferior del cover se incluye `.hero-scroll-cue`: un mouse dibujado con CSS y rueda animada mediante `uxm-scroll-wheel`. Enlaza a `#infoTitle`, cambia a rojo escarlata en `hover` y `focus-visible` y mantiene un anillo de foco visible.
- Con `prefers-reduced-motion: reduce`, el título queda estático, el video se pausa y se oculta, permanece visible el poster y el indicador de scroll deja de animarse.

#### Rayo eléctrico del cover

- La portada y todas las subpáginas comparten la misma animación de rayo. La lógica combina los dos ejemplos de `docs/examples/`: el crecimiento progresivo y las estelas de `docs/examples/lightning/`, con el halo, el destello inicial y la punta afilada de `docs/examples/ray.html`. Los ejemplos son solo referencia y no se cargan como páginas del sitio.
- La lógica vive en `initCoverLightning()` de `js/app.js`, que se ejecuta en todas las páginas al cargar. El cover se localiza con `#content.home-content, #content.subpage-content`.
- El `<canvas class="cover-lightning" aria-hidden="true">` lo crea JavaScript y lo inserta como primer hijo del cover, de modo que no hay cambios en el HTML de las páginas.
- El canvas se posiciona de forma absoluta (`position: absolute; inset: 0`) recortado al cover, con `pointer-events: none` y sin `position: fixed`: nunca tapa la barra superior, el menú lateral ni el backdrop. Al ser absoluto, **no altera el alto ni el contenido del cover**.
- Las capas del cover usan `isolation: isolate` para que el rayo no se escape de su contexto. El rayo queda sobre el fondo, el video y su capa de contraste, pero por debajo del título, el tag y el indicador de scroll: en la portada usa `z-index: 2` y en las subpáginas `z-index: 1`.
- El rayo **nace siempre en el borde superior** del cover y su longitud es aleatoria: entre el `50 %` y el `115 %` de su alto en la portada, y un `62 %` en las subpáginas. Puede terminar a media altura o sobrepasar el borde inferior.
- El recorrido avanza por segmentos de longitud variable y **siempre hacia abajo**: ningún segmento retrocede, de modo que el trazado no se cruza consigo mismo. Cada pocos segmentos se aplica un quiebre lateral más marcado.
- Cada rayo crece dentro de un **triángulo isósceles de propagación** propio, definido en coordenadas locales y luego inclinado de forma aleatoria alrededor de su vértice:
  - **Vértice:** punto donde nace el rayo.
  - **Altura:** longitud total de propagación, aleatoria.
  - **Apertura:** ángulo de la base (`LIGHTNING_CONE_MIN_ANGLE` `6°` → `LIGHTNING_CONE_MAX_ANGLE` `26°`).
  - **Inclinación:** rotación aleatoria del eje respecto a la vertical (`LIGHTNING_TILT_MAX_DEGREES` `28°`).
- El semiancho disponible en cada profundidad es `profundidad × tan(apertura)`, de modo que el rayo arranca contenido y **se abre horizontalmente mientras cae**.
- El desplazamiento lateral se mantiene **dentro de la sección del triángulo** y **no hay alternancia obligatoria de lado**: el rayo conserva la dirección durante corridas de uno a cuatro segmentos (`LIGHTNING_RUN_MIN`/`LIGHTNING_RUN_MAX`), lo que evita el patrón regular de latido cardiaco.
- Los **saltos laterales largos** son ocasionales (`LIGHTNING_LONG_JUMP_CHANCE` `0.22`) y pueden recorrer hasta el `50 %` del ancho del cover (`LIGHTNING_LONG_JUMP_RATIO`), siempre dentro de la sección válida del triángulo.
- Si el punto calculado se sale del cover o produce un retroceso vertical, se descarta y se busca otro dentro de la sección. El **recorrido nunca retrocede verticalmente**.
- El número de segmentos se deriva del alto recorrido (`LIGHTNING_SEGMENT_LENGTH` `16`), de modo que los covers bajos generan más segmentos y más pequeños. El recorrido no se interrumpe al alcanzar la altura objetivo: la punta la fija el límite de segmentos, de modo que siempre se dibuja un zigzag completo.
- El rayo se dibuja **segmento a segmento** para poder afilar la punta: el grosor del halo cian (`#4fc3f7`) y del núcleo blanco disminuye progresivamente hasta un mínimo en el extremo final. Las ramificaciones son más cortas, más delgadas y también se afilan.
- Cada descarga genera **entre una y tres ramificaciones**, elegidas al azar. Los puntos de bifurcación se reparten en zonas a lo largo del recorrido, con una separación mínima de `LIGHTNING_BRANCH_MIN_GAP` (`3`) segmentos, y cada rama se genera al alcanzar su quiebre. Si el rayo principal termina antes de alcanzar un quiebre previsto, la ramificación se genera igualmente: la descarga conserva el número de ramas planificado.
- Cada ramificación es **un relámpago completo con parámetros independientes**: su propio triángulo de propagación (vértice, altura, apertura e inclinación), su propio ritmo de crecimiento, su energía y su afinado de punta. Nace en un quiebre del rayo principal y puede terminar más abajo que él.
- **El cono de la rama se separa del cono del principal**: la dirección se calcula como `apertura del principal + apertura de la rama + margen angular` (`LIGHTNING_BRANCH_ANGLE_MARGIN`, `4°`), de modo que ambos conos solo compartan el vértice. La apertura de la rama nunca supera la del principal (`LIGHTNING_BRANCH_CONE_MIN_ANGLE` `4°` → `LIGHTNING_BRANCH_CONE_MAX_ANGLE` `12°`) y se estrecha hasta `LIGHTNING_BRANCH_CONE_FLOOR` (`2°`) cuando el espacio angular es escaso. Las ramas pueden inclinarse más que el trazo principal (`LIGHTNING_BRANCH_MAX_TILT` `82°`), aunque nunca de forma tan horizontal que dejen de descender (`LIGHTNING_BRANCH_MAX_VERTICAL_TILT` `62°`).
- Cada rama busca un **sector angular libre** frente a las ramas ya creadas (`isBranchSectorFree()`), de modo que no se reiteran direcciones.
- **Los extremos de las ramas se mantienen separados**: la longitud de cada rama se elige probando varios recorridos hasta que su extremo dista al menos `LIGHTNING_BRANCH_END_GAP` (`70px`) de los extremos anteriores. Si no es posible, se conserva el más alejado.
- Los quiebres con más energía se destacan **redibujando sus propios segmentos** con mayor opacidad y `shadowBlur`. No se emplean figuras geométricas (`createRadialGradient` o similar): el brillo sigue siempre la forma irregular del trazado.
- Al iniciarse cada descarga se emite un **destello azul** `rgba(80, 180, 255, ...)` con opacidad aleatoria entre `0.22` y `0.50`, que decae de forma exponencial (`× 0.85`). Es una única emisión por descarga, sin efecto estroboscópico.
- Las estelas se desvanecen con `destination-out`; el canvas **no se limpia en cada frame**, por lo que el rastro persiste hasta desaparecer.
- El canvas se dimensiona según el cover con una densidad de píxeles limitada a `2` y se reajusta con `ResizeObserver` (o con `resize` si no está disponible). Al redimensionar se descartan los recorridos calculados con las medidas anteriores.
- Las descargas aparecen en intervalos aleatorios entre `1400` y `3800` ms, con energía variable. La primera aparece tras `300` ms.
- El planificador permite **hasta tres relámpagos principales visibles a la vez** (`LIGHTNING_MAX_ACTIVE_BOLTS`). Cada uno nace escalonado, con una separación mínima aleatoria de `300` a `700` ms: **nunca se inician en el mismo instante**. El ritmo alterna grupos de relámpagos cercanos (`LIGHTNING_CLUSTER_CHANCE` `0.35`) con pausas más largas. Las ramificaciones no cuentan como descargas independientes.
- Cada rayo y cada ramificación tienen su propio **ritmo de crecimiento** (`LIGHTNING_MIN_STEP_MS` `22` → `LIGHTNING_MAX_STEP_MS` `68`, y `16` → `46` para las ramas) y su propia escala de velocidad, de modo que las líneas nunca avanzan al unísono.
- **El relámpago principal permanece visible mientras sus ramificaciones completan su recorrido.** Al terminar el principal se marca `group.mainComplete` y sus ramas aceleran (`LIGHTNING_BRANCH_FINISH_BOOST` `0.5`); el grupo solo empieza a desvanecerse cuando todas han completado su propagación. Así ninguna rama sobrevive a la desaparición del principal y ninguna queda a medio crecer.
- Cuando el grupo se apaga, sus miembros se retiran del registro: de lo contrario bloquearían las siguientes descargas. La estela se desvanece sola con `destination-out`.
- El dibujo se detiene cuando el cover sale de la pantalla (`IntersectionObserver`) o cuando la pestaña queda oculta (`visibilitychange`), para no competir con otras animaciones de la página.
- Con `prefers-reduced-motion: reduce` no se crea el canvas y la regla CSS `.cover-lightning { display: none; }` lo mantiene oculto.
- El efecto **no incluye sonido**: no hay `AudioContext`, ni archivos de audio, ni controles de reproducción.

#### Bloque de video tutorial

- La sección destacada de tutoriales usa `.extra-top-space` para añadir `padding-top: 30px`.
- `.video-tutorial` limita el contenido a `760px`, usa `display: inline-flex`, `gap: 24px`, `margin: 0 auto 40px auto` y permite el salto de línea.
- `.component-video` muestra un video vertical de `298px` de ancho, con `aspect-ratio: 298 / 530`, fondo negro, bordes redondeados de `8px` y el iframe posicionado de forma absoluta dentro del contenedor.
- `.component-buttons` apila los enlaces en columna, usa `gap: 12px`, `flex: 0 1 300px`, `min-width: 200px` y `max-width: 40%`.
- A `640px` o menos, `.video-tutorial` cambia a columna y `.component-buttons` ocupa el `100%` con margen superior de `24px`.
- El video de YouTube usa el ID `kU9m5eJxbCQ` con reproducción automática silenciada (`autoplay=1&mute=1&playsinline=1`).

#### Tarjetas de video tutorial

- La subpágina `pages/tutorials.html` muestra sus videos en tarjetas `<div class="card-video">`, agrupadas en `<div class="tutorials-content">`.
- Cada tarjeta declara el video en `data-youtube-id="<ID de YouTube>"` y contiene:
  - `<div class="card-video-media">` con la miniatura `<img class="card-video-thumb">` y los controles.
  - `<button class="card-video-play">` para reproducir y `<button class="card-video-sound">` para activar el audio.
  - La descripción `<p class="text-video-learning" id="desc-video-...">`, debajo del video.
- No usar `<video>` con URL de página de YouTube (`youtube.com/watch?v=...`): ese elemento no reproduce ese tipo de contenido. El reproductor se crea con la API de YouTube.
- `.tutorials-content` usa `display: grid` con `grid-template-columns: repeat(2, minmax(0, 1fr))`, de modo que se muestran **dos tarjetas por ancho de página**; a `640px` o menos pasa a una sola columna.
- `.card-video` se muestra como tarjeta: fondo `var(--panel)`, borde `var(--line)`, `border-radius: var(--button-radius)`, sombra suave y elevación en `hover` y `focus-within`.
- `.card-video-media` usa `aspect-ratio: 16 / 9` y oculta el contenido con `overflow: hidden`; el iframe del reproductor se posiciona de forma absoluta sobre él.
- `.text-video-learning` es el texto descriptivo de la tarjeta, con `padding: 12px 14px 14px` y alineación izquierda.
- El contenido se carga bajo demanda: la miniatura se muestra siempre con `loading="lazy"` y el iframe del reproductor se crea únicamente cuando el visitante interactúa con la tarjeta. Así no se cargan los 10 reproductores a la vez.
- La lógica vive en `js/tutorials.js`, que se carga después de `js/app.js`. El script carga la API de YouTube (`https://www.youtube.com/iframe_api`) de forma diferida y solo una vez.
- Comportamiento de reproducción:
  - Al pasar el mouse se crea el reproductor y se reproduce **silenciado** (`autoplay=1`, `mute=1`).
  - Al hacer clic en el control de sonido se habilita el audio (`unMute` y `setVolume(100)`) y se reproduce.
  - Al salir de la tarjeta se pausa (`pauseVideo`) y al volver se reanuda conservando la preferencia de audio ya autorizada.
  - El hover solo se activa en punteros finos (`(hover: hover) and (pointer: fine)`); con `prefers-reduced-motion: reduce` no hay reproducción automática.
- **Limitación del navegador:** los navegadores bloquean el audio sin una interacción explícita del usuario, por lo que el sonido exige un clic. El hover solo puede reproducir en silencio.
- Los estados visuales se controlan con las clases `.is-playing` (tarjeta activa) y `.is-muted` (reproductor sin sonido).
- Con `prefers-reduced-motion: reduce` las transiciones de la tarjeta se desactivan.

### Contenido común de las secciones

- Los bloques comunes son `<section class="block-content-info">` y `<section class="block-content-featured">`. Ambos usan `margin: var(--section-space) auto`, `padding: 0 var(--content-gutter)` y `text-align: left` por defecto.
- `.center-content` centra visualmente el contenido y el subtítulo. Sin esa clase, `.subtitle-info` permanece alineado a la izquierda.
- `.block-content-featured` usa fondo `#d3d3d3` y texto `#ccc` como contraste frente al bloque informativo.
- Los subtítulos son `<h2 class="subtitle-info">` y usan Cinzel, texto `var(--concrete)`, sombra gris y primera letra escarlata mediante `.info-initial`. En la subpágina de tutoriales son `<h3 class="subtitle-info banner-divider">` por decisión manual del usuario.
- `.dynamic-welcome` enumera la palabra «Bienvenido» de todos los idiomas definidos salvo el activo, separados por ` · `. No utiliza temporizadores ni rotación.
- `.message-welcome` y `.message-war-cry` limitan el texto a `760px`, lo centran y aplican `margin: 0 auto 24px`.
- `.message-welcome p` y `.message-war-cry p` eliminan el margen superior e inferior y usan `line-height: 1.7`. La arenga usa `white-space: pre-line` para conservar sus saltos de línea.
- `.block-buttons` distribuye sus tres enlaces con `gap: 10%`:
  - YouTube: borde y texto `var(--scarlet)`, icono SVG y relleno animado; abre en pestaña nueva con `rel="noopener noreferrer"`.
  - Normas UXM: borde y texto `var(--primary-btn)`, relleno animado del mismo color y ruta relativa `pages/rules.html` con `?lang=`. Nunca usar `127.0.0.1`.
  - Actividades Diarias: borde y texto `var(--primary-btn)`, relleno animado del mismo color y ruta relativa `pages/daily-activities.html` con `?lang=`. Su etiqueta usa la clave i18n `navDaily`, traducida en los doce idiomas.
- `.component-buttons` genera tres enlaces `btn-outline btn-info-rules` hacia `#learningPriority`, `#tips` y `#events` de `pages/tutorials.html`, conservando `?lang=`.
- `.ha-author` se muestra en cursiva (`font-style: italic`), color `#888`, alineado a la derecha (`text-align: right`), con `position: relative`, `width: fit-content`, `margin: 15px 0 0 auto` y `padding: 0 0 2px 5%`. Su pseudoelemento `.ha-author::after` se posiciona en absoluto (`right: 0`, `top: 30%`, `left: 0`) y muestra el texto decorativo `..........` en lugar de un `border-bottom`.
- `.line-divider-scarlet` dibuja una línea `3px` de rojo escarlata, `width: 100%`, centrada y con `margin: 24px auto 0`.
- `.banner-divider` convierte los subtítulos de la subpágina de tutoriales en banners con fondo `#ccc` y texto `#3d3d3d`, manteniendo la inicial escarlata.
- `.banner-subpage` comparte el mismo estilo que `.banner-divider` (fondo `#ccc`, texto `#3d3d3d`, `padding: 12px 16px`, centrado, sin sombra e inicial escarlata) y se usa en los encabezados de sección de la subpágina de actividades diarias.
- Los encabezados con `.banner-subpage` viven en un contenedor dedicado `<section class="subpage-banner">`, hermano de `.block-content-info` dentro de `<main>`. Ese contenedor usa `width: 100%` y el fondo del `h2` ocupa de ese modo todo el ancho de la página.
- El contenedor `.subpage-banner` usa `margin: 40px 0 12px` y `.subpage-banner + .block-content-info` anula el `margin-top` del bloque informativo para no duplicar la separación vertical.
- No usar márgenes negativos ni `100vw` para alcanzar el ancho completo: `100vw` incluye el ancho de la barra de desplazamiento y genera overflow horizontal.
- La portada contiene las secciones de bienvenida (`infoTitle`), arenga (`warCryTitle` y `warCryMessage`), video tutorial (`tutoTitle`, `tutorialsMessage`) y alliance (`allianceTitle`, `allianceMessage` y la tabla de bonos), además de la sección de estrategia (`strategyTitle` y `strategyMessage`).

### Marcadores de la Biblioteca Estratégica en la portada

- La sección de estrategia de `index.html` reserva `<div class="block-bookmarks" id="strategyBookmarks"></div>`. El nombre de la clase `block-bookmarks` sigue la convención `kebab-case` en inglés; la errata anterior (`block-booksmarks`) quedó corregida.
- `js/app.js` genera su contenido con `buildStrategyBookmarks()`, que solo actúa si existe `#strategyBookmarks`.
- El bloque contiene dos partes:
  1. Un botón general con las clases `btn-outline btn-info-rules`, idénticas en estilo y animación a los botones de `#infoButtons`. Enlaza a `pages/strategy.html` conservando `?lang=` y usa la traducción `navStrategy`.
  2. Una lista minimalista `.search-engine-topics-list` con un enlace `.search-engine-topic` por **grupo** de la biblioteca, con el mismo tratamiento visual que los temas de acceso rápido de `pages/strategy.html`.
- La portada carga `css/strategy.css` para reutilizar las reglas de `.search-engine-topics-list` y `.search-engine-topic` sin duplicarlas. `css/style.css` añade solo la disposición de `.block-bookmarks`: columna, centrado y separación de `18px`.
- La lista de grupos se obtiene en tiempo de ejecución:
  - Se carga `db/library/index.json` y luego **solo los manifiestos de grupo**, nunca los temas individuales. La subpágina de estrategia es la que descarga los temas.
  - Se ordenan por `order` y, a igualdad, por título localizado.
  - El texto de cada grupo es su `title` en el idioma activo, con `en` y `es` como respaldo, igual que en la biblioteca.
  - No hay grupos, títulos ni cantidades escritos en el código: para añadir un grupo basta crear su JSON y registrarlo en `db/library/index.json`.
- Cada enlace de grupo apunta a `pages/strategy.html?group=<id>&lang=<idioma>`. El identificador viaja codificado con `encodeURIComponent`.
- Si la biblioteca no carga, el botón general permanece disponible y la lista queda vacía. Si un solo grupo falla, los demás se muestran con normalidad.
- La subpágina `pages/strategy.html` admite el parámetro `?group=`: tras renderizar el árbol, `expandGroupFromUrl()` despliega únicamente el grupo indicado, sin seleccionar un tema ni ejecutar una búsqueda. Un identificador desconocido se ignora y el árbol mantiene su estado inicial contraído.
- El parámetro `?group=` es complementario de `?lang=`: ambos conviven en la misma URL.

### Script único de Actividades Diarias

- La subpágina `pages/daily-activities.html` carga el núcleo `js/i18n.js`, el archivo `js/i18n/daily-activities/i18n.js`, `js/app.js` y un **único script propio**: `js/daily-activities.js`, al final de `<body>`.
- Este script sustituye a los anteriores `js/battle-survival-schedule.js` y `js/alliance-duel-schedule.js`, que fueron eliminados.
- Su estructura interna es:
  1. **Datos fuente de verdad**: `ACTIVITIES`, `CALENDAR`, `ACTIVITY_CODE`, `EVENT_CODE`, `PHASES` y `DAILY`, declaradas una sola vez cada una y con los horarios en UTC-2.
  2. **Utilidades compartidas**: resolución del idioma, `pad`, `appendCell`, `tzLabel`, `tzName`, `renderTzInfo` y las constantes de desplazamiento horario, días de la semana y `ALERT_WINDOW_SEC` (ventana de aviso de la próxima actividad, `3600 s`).
  3. **Inicializadores independientes**: `initBattleSurvival()` y `initAllianceDuel()`. Cada uno comprueba sus elementos antes de actuar y devuelve su función de actualización o `null`.
- Los dos cronogramas comparten **un único `setInterval`** de `1 s` que invoca las actualizaciones disponibles.
- Los estilos de ambos cronogramas viven en `css/daily-activities.css`, que se carga después de `css/style.css`. El script ya no crea ni inyecta elementos `<style>`.
- El script no usa `fetch` ni carga archivos JSON: los datos son literales dentro del propio archivo.
- El script no modifica `document.title` ni `document.documentElement.lang`: la página anfitriona conserva su título y su idioma.
- El idioma se toma de `<html data-lang>`, que fija `js/app.js`, con inglés como respaldo.

### Datos de actividades (fuente de verdad)

- La fuente de verdad de los datos son las variables de `js/daily-activities.js`:

| Variable | Registros | Contenido |
|---|---|---|
| `ACTIVITIES` | 6 | Actividades y objetivos de Battle Survival |
| `CALENDAR` | 42 | Calendario semanal de Battle Survival, 6 slots por día |
| `ACTIVITY_CODE` | 68 | Datos estructurales de las actividades codificadas (group, icon, point, codebs) |
| `EVENT_CODE` | 9 | Definición de eventos (es/en) |
| `PHASES` | 7 | Fases del Duelo de Alianzas (P00-P06) |
| `DAILY` | 7 | Programación diaria del Duelo de Alianzas agrupada por día (`noday`, `day`, `phase`, `events`) |

- Los archivos `db/*.json` son **obsoletos**: se conservan como histórico, no los carga el sitio y no deben editarse ni usarse como referencia.
- Excepciones activas: `db/library/` sí lo carga `js/strategy.js` y es la fuente de verdad de los temas de la Biblioteca Estratégica; `db/kvk/` sí lo carga `js/kingdom.js` y es la fuente de verdad de la clasificación de Guerra de Reinos; `db/research/`, `db/buildings/` y `db/player/research.json` sí los carga `js/hero-upgrade.js` y son la fuente de verdad de la Ruta Investigación de HERO UPGRADE.
- La estructura `src/` también es obsoleta y no se enlaza.
- Al modificar datos deben respetarse las referencias: todo `CALENDAR.codebs` existe en `ACTIVITIES`, todo `ACTIVITY_CODE.codebs` vacío o existente en `ACTIVITIES`, todo `DAILY.code_task` en `ACTIVITY_CODE`, todo `DAILY.event` en `EVENT_CODE` y toda fase usada en `PHASES`.

#### Estructura de `DAILY` (programación agrupada por día)

- `DAILY` es un array de **siete días** ordenado desde el domingo (`noday: 0`) hasta el sábado (`noday: 6`). Cada día declara `noday` (0-6), `day` (abreviatura en mayúsculas: `SUN`, `MON`, `TUE`, `WED`, `TUR`, `FRI`, `SAT`), `phase` (por ejemplo `PH03`) y `events`, la lista de bloques de evento de ese día.
- Cada bloque de `events` declara `event` (código de `EVENT_CODE`) y `tasks`, y cada tarea declara solo lo que la distingue: `code_task`, `server_time`, `server_duration` y los indicadores opcionales `flag` y `ani`. **Las tareas no repiten `noday`, `day`, `phase` ni `event`**: esos valores se heredan del bloque de día o de evento.
- El nombre abreviado de `day` en las filas aplanadas se deriva siempre de `noday` mediante `DAY_ABBR` (`Sun`, `Mon`, …); la propiedad `day` del bloque de día (`SUN`, `MON`, …, incluido `TUR` en jueves) es informativa y `flattenDaily()` no la lee. La función `flattenDaily()` convierte la estructura agrupada en las filas planas que consume el renderizado, y su resultado se guarda en `DAILY_ROWS`.
- `DAILY_ROWS` es la lista de filas que usa el renderizador: cada fila lleva `noday`, `day`, `phase`, `event` y los campos de la tarea.
- **Consecuencia práctica**: para mover, corregir o reordenar una actividad existente basta editar el bloque de su día. El día, la fase y el nombre abreviado se ajustan solos.
- Para **añadir una actividad nueva** hay que registrar además su ficha en `ACTIVITY_CODE` (icono y puntos) y sus textos en `js/i18n/daily-activities/i18n.js`. Esa separación es intencionada: el catálogo evita repetir icono y puntos cada vez que la actividad aparece en la semana.
- `ACTIVITIES` y `CALENDAR` pertenecen al cronograma de Battle Survival y **no se tocan** al programar una actividad del Duelo de Alianzas. `EVENT_CODE` solo aporta el orden de los grupos de eventos y tampoco se modifica.

#### Iconos de las actividades

- El valor `ACTIVITY_CODE.icon` puede declarar su propia extensión (`.png` o `.webp`) u omitirla, en cuyo caso se resuelve con la extensión por defecto `.png`.
- La resolución vive en `iconPath()` de `js/daily-activities.js`, con `ICON_EXTENSIONS = [".png", ".webp"]` e `ICON_DEFAULT_EXT = ".png"`.
- Los iconos que solo existen en WebP declaran la extensión de forma explícita, por ejemplo `shard-weapon.webp` y `shard-awakening.webp`. Así se evita una petición fallida antes de mostrar la imagen correcta.
- La columna de imagen mantiene la clase `ad-task-icon`, el atributo `data-code` y el ocultado de la imagen cuando el archivo no existe.
- Al añadir o modificar una entrada de `ACTIVITY_CODE`, `PHASES` o `EVENT_CODE` deben añadirse también sus traducciones en los 12 idiomas: una entrada sin traducir cae al inglés y, en el último caso, al texto canónico en español. Cada `code` de `ACTIVITY_CODE` debe estar en `adActivities` con `objective` y `resource`, cada fase normalizada en `adPhases` y cada `event` en `adEvents`.
- La fuente de verdad de los textos de actividades es `texts.es.adActivities` de `js/i18n/daily-activities/i18n.js`. `ACTIVITY_CODE` conserva únicamente los datos estructurales (`group`, `icon`, `point` y `codebs`) y no duplica `objective` ni `resource`. Cuando el usuario modifique `texts.es`, sus valores prevalecen y se traducen a los otros once idiomas sin sobrescribir el español.
- Los horarios `DAILY.server_time` y las duraciones `DAILY.server_duration` se expresan en UTC-2 y en formato `hh:mm:ss`. Toda fila con `server_time` debe declarar también `server_duration`. Las duraciones se validan con el mismo reloj (`hh:mm:ss`, hasta `23:59:59`), por lo que una duración de 24 h se expresa con `server_time` y un final de día distinto.

### Cronograma de Batalla de Supervivencia

- La subpágina de actividades diarias incluye el calendario de Batalla de Supervivencia dentro de `<div class="battle-content">`, en la sección `#textBS`.
- La lógica vive en `initBattleSurvival()` de `js/daily-activities.js`.
- Las traducciones del calendario viven exclusivamente en `js/i18n/daily-activities/i18n.js`: `bsHeaders` (cinco encabezados), `bsPast`, `bsCurrent` y `bsNext`, presentes en los 12 idiomas. El calendario no mantiene una tabla de traducciones propia.
- Los nombres de los eventos de la columna Evento se traducen con la clave `bsEvents`, indexada por `codebs` (`BUILD`, `HEROE`, `RAVEN`, `SOLDIER`, `TECH`, `STANDBY`) y presente en los 12 idiomas. El valor inglés de `ACTIVITIES.event` queda como respaldo.
- Los resaltados de la tabla no dependen del texto traducido: `bs-hl-track` se aplica a `RAVEN` y `HEROE`. `bs-hl-special` se aplica al código `SOLDIER` en las filas futuras y, además, al contador de la próxima actividad, para que el aviso de proximidad sea aplicable con independencia del evento.
- La tabla conserva el comportamiento responsivo original: `.bs-schedule` usa `min-width: 640px` y `max-width: 900px`, y `.bs-wrap` aplica `overflow-x: auto` para el desplazamiento horizontal en pantallas pequeñas. La tabla no se estira al ancho de la página.
- Las dos tablas de los cronogramas (`.bs-schedule` y `.ad-schedule`) usan la fuente **JetBrainsMono Thin** (`font-style: thin`, `font-weight: 100`), declarada mediante `@font-face` en `css/daily-activities.css` con el archivo local `media/fonts/JetBrainsMono-Thin.woff2`. Las tablas usan cifras tabulares (`font-variant-numeric: tabular-nums`) y no dependen de la red. La declaración local de Inter se conserva disponible, pero las tablas ya no la utilizan. Las negritas existentes de encabezados, eventos y filas destacadas se conservan con sus pesos `700` y `normal` originales.
- El calendario actualiza los contadores con un ciclo de `1 s`.
- El subtítulo propio `bs-subtitle` se eliminó: el encabezado de la sección es el que identifica el cronograma.

### Cronograma de Duelo de Alianzas

- La subpágina de actividades diarias incluye el calendario de Duelo de Alianzas dentro de `<div class="duel-alliance-content">`, en la sección `#textAD`.
- La lógica vive en `initAllianceDuel()` de `js/daily-activities.js`.
- Las traducciones del calendario viven exclusivamente en `js/i18n/daily-activities/i18n.js`: `scheduleAllianceDuel` (encabezado de sección) y `adHeaders` (cinco encabezados de tabla), presentes en los 12 idiomas. El calendario no mantiene una tabla de traducciones propia.
- Los textos de las actividades, las fases y los eventos también se localizan en `js/i18n/daily-activities/i18n.js`, mediante tres mapas por idioma:
  - `adActivities`: indexado por el `code` de `ACTIVITY_CODE` (68 registros activos), con los campos `objective` y `resource`. El mapa i18n declara **69 entradas**: las 68 activas más `CHEESE7`, traducción preparada y pendiente de integrar en los datos.
  - `adPhases`: indexado por la fase normalizada (`P00`-`P06`).
  - `adEvents`: indexado por el `event` de `EVENT_CODE` (`DY`, `AD`, `KVK`, `ROY`, `BS`, `EQ`, `BEX`, `CUM`, `US`), más `CHE` («Trampa del Queso»), pendiente de integrar en los datos.
- **El orden canónico de `adActivities` y `adEvents` lo define el bloque español** (`texts.es`), no `ACTIVITY_CODE`. Los doce idiomas deben declarar las mismas claves en el mismo orden que el español; las pruebas comparan contra el canon español y verifican que todos los `code` de `ACTIVITY_CODE` esten cubiertos.
- La resolucion de cada texto sigue el orden **idioma activo → inglés → texto canónico en español**. `js/daily-activities.js` lo aplica con `activityText(code, field)`, `phaseText(phase)` y `eventLabel(r)`. El inglés se toma de `window.I18N.en` mediante la constante `T_EN` y el español canónico de `window.I18N.es` mediante `T_ES`.
- Los códigos, `codebs`, `icon` y `point` **no se traducen**: son identificadores estables del juego. Los `resource` vacíos en el texto canónico en español permanecen vacíos en los 12 idiomas.
- Las definiciones vigentes de las operaciones UR en `texts.es.adActivities` son: `CRVNUR` → `Envía 4 Caravanas [UR], 1 a la vez con el escuadrón mas fuerte` con recurso `Caravanas`; `OPENUR` → `Ejecuta 7 Operaciones Encubiertas [UR], mínimo 6 [UR], la séptima más difícil opcional [SSR]` con recurso `Operaciones Encubiertas`. Las traducciones de `adActivities` en los 12 idiomas se ajustan a esas definiciones, con el español como fuente. Las cifras `4`, `7`, `6` y las marcas `[UR]` y `[SSR]` se conservan en todas las traducciones.
- Las últimas ediciones manuales de `texts.es.adActivities` también son la fuente de verdad para las siguientes actividades: `ANTX` → `Consume Antitoxinas x660, priorizar primer escuadrón UR`; `HERBS` → `Recolecta Hierbas x60 en Jardín de Hierbas [8H 1.1M], Prioridad Baja Lv.10` con recurso `Jardín de Hierbas`; `DYHERBS` → `Oportunidad, Inicia la Recolección de Hierbas Lv.10 [8H 1.1M]` con recurso `Jardín de Hierbas`; `GRAIN` → `Recolecta Grano x100 en Granja [6.5H 2.2M], Prioridad Alta Lv.10` con recurso `Granja`; `DYGRAIN` → `Oportunidad, Inicia la Recolección de Grano Lv.10 [6.5H 2.2M]` con recurso `Granja`; `WOOD` → `Recolecta Madera x100 en Aserradero [6.5H 2.2M], Prioridad Alta Lv.10` con recurso `Aserradero`; `DYWOOD` → `Oportunidad, Inicia la Recolección de Madera Lv.10 [6.5H 2.2M]` con recurso `Aserradero`; `SCRAMBLE` → objetivo `100K Puntos de Honor, Captura/Defiende una Granja en el lodo` y recurso `Granjas de la Ciudad Real`; `KWAR` → objetivo `1.5M Puntos de Honor, Derrota/Pierde/Cura Soldados` y recurso `Guerra de Reinos (KvK)`; `CUMULUS` → objetivo `150K Cristales Purificados en Evento, 30min duración` y recurso `Cúmulos de Cristal`. Las cifras, el identificador `KvK` y los recursos vacíos deben conservarse en las traducciones.
- Las redacciones manuales de los fragmentos de héroe en `texts.es.adActivities` son la fuente de verdad y están presentes en los 12 idiomas: `SHRDSR` → objetivo `Consume Fragmento de Héroe [SR], prioriza en tu héroe a Promover, ejemplo Robin` y recurso `Fragmento de Héroe SR`; `SHRDSS` → objetivo `Consume Fragmento de Héroe [SSR], prioriza en tu héroe a Promover, ejemplo Claire o Bella` y recurso `Fragmento de Héroe SSR`; `SHRDUR` → objetivo `Consume Fragmento de Héroe [UR], prioriza DPS > Soporte > Tanque` y recurso `Fragmento de Héroe UR`. La rareza se marca **entre corchetes en el objetivo** (`[SR]`, `[SSR]`, `[UR]`), mientras el recurso conserva el orden habitual de cada idioma. El recurso ya **no** es la tienda del santuario, sino el fragmento concreto; los nombres `Robin`, `Claire` y `Bella` se transliteran en cada idioma y la prioridad `DPS > Soporte > Tanque` se mantiene en ese orden.
- Las ediciones manuales de los tickets en `texts.es.adActivities` son la fuente de verdad y ya se propagan a los doce idiomas: `TCKSUR` → objetivo `Reclutar Supervivientes, Usar TODOS los Tickets de Superviviente` y recurso `Ticket de Superviviente`; `FREETS` → objetivo `Usa SOLO 1 Ticket GRATIS de Superviviente` y recurso `Ticket de Superviviente`; `TCKHER` → objetivo `Reclutar Héroes, Usar TODOS los Tickets de Héroe, cada 50 obtienes Héroe UR` y recurso `Ticket de Héroe`; `FREETH` → objetivo `Usa SOLO 1 Ticket GRATIS de Héroe` y recurso `Ticket de Héroe`. El recurso se mantiene en singular en los 11 idiomas, la cifra `1` se conserva y `TODOS` se traduce como uso exhaustivo de tickets.
- En `TCKHER` la expresión **`cada 50` sustituye a la antigua `+50`** (se traduce como «every 50», «a cada 50», «ogni 50», «alle 50», «tous les 50», «50枚ごとに», «каждые 50», «每50张», «her 50», «co 50», nunca `+50`). La redacción anterior de `TCKSUR` y `TCKHER` («Recluta Supervivientes, usando…» / «Recluta Héroes, usando…, +50…») queda obsoleta y no debe reintroducirse. Las traducciones de `TCKSUR` en `ja`, `zh` y `tr` ya expresaban «usar todos los tickets» y se conservan.
- Las once traducciones de `adActivities` recogen también las redacciones que habían quedado sin propagar en francés (`fr`) y japonés (`ja`): `ELIXIR` incluye `200K` puntos personales y `30K` medallas y elimina la variante obsoleta `(+10%)` / `(minute 10)` / `(10分目)` en los 11 idiomas; `SCRAMBLE` incluye `10K` medallas; `KWAR` incluye la referencia a la guerra y `20K` medallas; y `BSBUILD`, `BSHERO`, `BSRAVEN`, `BSSOLDIER` y `BSTECH` incluyen `800` junto a `★` en los 11 idiomas.
- La actividad `DYWALL` → objetivo `Retira tus soldados del Muro; Día de Guerra` y recurso `Muro Santuario` fue añadida manualmente en `texts.es.adActivities` y está presente en los 12 idiomas, registrada en `ACTIVITY_CODE` y en `DAILY` (día 6, fase `PH06`).
- Las actividades añadidas manualmente en los días de semana también son la fuente de verdad y están presentes en los 12 idiomas: `WEAPON` → objetivo `Consume Fragmento de Arma Exclusiva: Crimson Greatsword, Forest Blade, Thorn Shackles, Crimson Edge, Puppet Frame, Wolven Claw` con recurso `Arma Exclusiva`, programada el **martes** (día 2, fase `PH02`); `WAKEUP` → objetivo `Consume Fragmento Despertar Héroe u Omnifragmento de Despertar` con recurso `Despertar Héroe`, programada el **jueves** (día 4, fase `PH04`); `DYFARMS` → objetivo `Oportunidad, Inicia la Recolección de Madera/Grano Lv.10 [6.5H 2.2M]` con recurso `Aserradero/Granja`, programada el **domingo** (día 0, fase `PH00`). Sus iconos son `shard-weapon.webp` y `shard-awakening.webp`, por lo que declaran la extensión de forma explícita.
- Las redacciones manuales de las actividades de oportunidad siguiente en `texts.es.adActivities` son la fuente de verdad y están presentes en los 12 idiomas:
  - `OFFBUILD` → objetivo `Próxima Batalla Supervivencia, Terminar Construcciones [subir 30.000 poder] ó Acelerar [50H] Construcción`, recurso `Edificios`.
  - `OFFHERO` → objetivo `Próxima Batalla Supervivencia, Usar [23.4M] Antitoxinas ó [30] Tickets de Héroe`, recurso `Heroes`.
  - `OFFRAVEN` → objetivo `Próxima Batalla Supervivencia, Usar Stamina/Energía en [15] Rallys ó Fruta de Cuervo`, recurso `Cuervo`.
  - `OFFSOLDIER` → objetivo `Próxima Batalla Supervivencia, Entrenar [2.800] Soldados ó Acelerar [17H] Entrenamiento`, recurso `Soldados`.
  - `OFFTECH` → objetivo `Próxima Batalla Supervivencia, Terminar Investigación [subir 30.000 poder] ó Acelerar [50H] Investigación`, recurso `Investigación`.
  - La referencia a la Batalla Supervivencia se conserva como nombre propio del evento (`Battle Survival`) en los idiomas que no lo traducen literalmente; en español y portugués se emplea `Batalla Supervivencia` y `Battle Survival` respectivamente.
  - `BSSOLDIER` → objetivo `Insignias de Habilidad ★, Oportunidad de entrenar [2.800] Soldados ó Acelerar [17H] Entrenamiento`, recurso `Soldados`. La redacción coloca `[17H]` antes de `Entrenamiento`.
  - Las cifras `30.000`, `23.4M`, `30`, `15`, `2.800` y `17H` deben conservarse en las traducciones.
- La tabla de cada día tiene **cinco columnas** en este orden:
  1. `Contador`.
  2. Columna de imagen de la tarea, cargada desde `media/glyph/<icon>.png` según el valor `icon` de `ACTIVITY_CODE`.
  3. `Tarea`, con la traducción de `objective` y, en su esquina inferior izquierda, el valor referencial de `ACTIVITY_CODE.point`.
  4. `Recurso`, con la traducción de `resource`.
  5. `Evento`, con la traducción del evento.
- **El dato de Puntos ya no ocupa una columna propia**: se integra al final del texto de la columna `Tarea` mediante un elemento `<span class="ad-task-point">`, posicionado en la esquina inferior de la celda.
  - El valor se obtiene del dato estructural `ACTIVITY_CODE.point` mediante `formatPoint()` de `js/daily-activities.js`.
  - Si la actividad no declara `point`, o el valor está vacío o no es numérico, **no se añade ningún elemento**.
  - Si el valor es numérico se muestra con un signo `+` literal, un decimal y el separador de miles `'`: `2.5` → `+2.5`, `145` → `+145.0`, `30000` → `+30'000.0`, `2812.5` → `+2'812.5`.
  - **El dato fuente almacena `point` sin separador de miles y sin signo**: el `'` y el `+` los agrega el render, no los datos. El separador se aplica solo a la parte entera, después de fijar el decimal.
  - La celda de Tarea recibe la clase `ad-has-point`, que reserva el espacio inferior necesario (`padding-bottom: 16px`), y `.ad-objective` es `position: relative` para que el punto se ubique respecto de la celda.
  - El estilo vigente del punto es `position: absolute; right: 5px; bottom: 1px; color: #999; font-weight: 100; font-size: 0.6rem; white-space: nowrap;`.
- Bajo las tablas del Duelo de Alianzas se muestra una nota única con la clase `.ad-points-note` y el atributo `data-i18n-text="adPointsNote"`, que aclara que los Puntos mostrados son la referencia de un jugador con VIP 9 e Investigación del Duelo de Alianza y que aumentarán según el nivel de investigación del jugador. La nota se declara en los 12 idiomas y usa un estilo minimalista de `0.8rem`.
- **El grupo Battle Survival de la tabla del día actual muestra la actividad en curso y todas las que quedan del día** (el panel con las clases `ad-item ad-today ad-open`): la actividad `BS...` de la franja en curso y las actividades `OFF...` pendientes del día, en orden cronológico. **No existen filas ocultas**: la lógica no crea actividades `BS...` con estado distinto de `[PROGRESS]` para luego esconderlas.
  - El listado **se reduce en una actividad cada cuatro horas**, porque las franjas del día consumidas desaparecen al comenzar la siguiente: a las 00:00 quedan cinco `OFF`, a las 04:00 cuatro, a las 08:00 tres, a las 12:00 dos, a las 16:00 una y a las 20:00 ninguna. A las 20:00 el grupo muestra únicamente la actividad `BS...` en curso.
  - La selección la realiza `remainingDaySlots()`, que devuelve las franjas de `CALENDAR` posteriores a la franja en curso y del mismo día. No existe un número fijo de actividades visibles: `OFF_VISIBLE_COUNT` y `nextScheduleSlots()` fueron eliminados.
  - Los códigos `BSBUILD`, `BSHERO`, `BSRAVEN`, `BSSOLDIER` y `BSTECH` se declaran en `ACTIVITY_CODE` con `group: "BS"` y su `codebs` de vínculo. No están en `DAILY`: sus filas se generan en tiempo de render a partir de `ACTIVITY_CODE`.
  - Su contador es el del horario vinculado de Battle Survival (`linkedCounterState()`), igual que el de cualquier tarea con `codebs`.
  - El mapeo `bsByCodebs` relaciona cada código de horario de `CALENDAR` con su actividad `BS...`, y `offByCodebs` con su actividad `OFF...`.
  - `buildBattleTaskRows()` escribe ambas cosas en el **cuerpo propio del grupo**, `<tbody class="ad-event-body ad-battle-body" data-event="BS">`, creado en la tabla del día actual. Su posición entre los demás grupos la determina el valor `view` de `EVENT_CODE` para el evento `BS`.
  - La función calcula primero la actividad `BS` de la franja en curso y las `OFF` pendientes, y solo después **renueva por completo el contenedor**: retira sus filas anteriores y descarta sus contadores antes de escribir las nuevas. De este modo nunca quedan filas ni contadores obsoletos.
  - Cada fila del grupo recibe la clase `ad-bs-task`.
  - La **primera fila** corresponde a la franja en curso, obtenida con `slotIndexAt()`. Su contador queda siempre en estado `[PROGRESS]`.
  - Las **filas siguientes** corresponden a las franjas pendientes del día, obtenidas con `remainingDaySlots()` en orden cronológico según `CALENDAR` (UTC-2). Sus contadores tienen únicamente estado `[COUNTDOWN]`.
  - El cambio de franja se detecta en cada tick comparando `slotIndexAt()` con el índice vigente. Cuando cambia, `buildBattleTaskRows()` **sobrescribe las filas** con los datos vigentes, de modo que **el grupo avanza solo** cuando comienza una actividad `BS`. La franja actual se calcula sobre el calendario semanal completo, por lo que el cruce de medianoche y de semana se resuelve sin tratamiento especial.
  - Entre cambios de franja, cada tick del temporizador compartido de un segundo solo actualiza los contadores, sin reconstruir las filas.
  - El grupo `BS` **se separa de los demás eventos**: la última fila del grupo anterior recibe la clase `ad-event-separator`. Las filas del grupo no llevan separador entre sí, porque todas pertenecen al mismo evento `BS`.
  - La celda de Tarea de estas actividades **no muestra puntos**, porque sus entradas `BS` y `OFF` declaran `point` vacío.
  - **El símbolo `★` de la estrella de habilidad se pinta en rojo** (`#df1b1b`, el rojo `alert` de la paleta estándar). Para lograrlo, `appendStars()` reconstruye el texto de la celda separando cada `★` en un `<span class="ad-bs-star">`, sin modificar las traducciones. Solo las actividades `BS` reciben ese tratamiento. El estilo vigente es `color: #df1b1b; font-size: 16px;`.
  - **Bajo el contador de la fila `BS` en curso se muestra la hora de término de la franja**: por ejemplo, si el contador indica `+02:47:39`, debajo aparece `⚑︎ 07:00` para una franja que empezó a las 04:00 y termina a las 08:00 (UTC-2). La celda de contador de esta fila se compone de dos nodos, `<span class="ad-bs-elapsed">` con el tiempo transcurrido y `<span class="ad-countdown-end">` con la hora de término, que se actualizan en cada tick.
  - La hora de término se obtiene de `fmtEndTime(startDayMs, startSec + LINKED_DEFAULT_DURATION)`, que convierte el instante de origen (UTC-2) a la **zona horaria del navegador** y lo formatea como `HH:MM`.
  - El icono es la bandera monocroma `⚑︎` (`BS_FINISH_ICON`), con presentación de texto para que herede el color rojo oscuro del nodo. El emoji `🏁` no se usa porque no respeta la propiedad CSS `color`.
  - El estilo vigente de `ad-countdown-end` es `display: block; font-size: 10px; color: #8a0000; white-space: nowrap; text-align: right;`.
  - **El tiempo restante de la duración de cuatro horas vive en la columna Recurso, debajo del texto del recurso**, y **solo es visible durante la última hora** de la franja: con `01:00:00` o más de margen permanece oculto y aparece a partir de `00:59:59`. El valor se obtiene de `linkedCounterState()`, que expone `remainingSec` como `LINKED_DEFAULT_DURATION - elapsed`, y la regla de visibilidad la aplica `bsRemainingText()` con el umbral `BS_REMAINING_VISIBLE_SEC = 3600`.
  - El nodo es `<span class="ad-bs-remaining">` y se anade a la celda `ad-resource`, no a la celda de contador. El estilo vigente es `display: block; font-size: 10px; color: #8a0000; white-space: nowrap; text-align: right; animation: uxm-ad-bs-remaining 1.8s ease-in-out infinite;`, con la animación `uxm-ad-bs-remaining` que recorre el color del rojo oscuro `#8a0000` al rojo escarlata `#ff2400`. La animación se desactiva con `prefers-reduced-motion: reduce`.
  - **El tiempo restante lleva delante un aviso de alerta `⚠ `**, declarado con la regla `.ad-bs-remaining:not(:empty)::before { content: "⚠ "; }`. El símbolo es el carácter **U+26A0** (`⚠`), no la entidad `&#x1F78B;`, que corresponde a otro carácter. La pseudo-clase `:not(:empty)` es lo que evita que el aviso aparezca de forma permanente: el nodo queda vacío mientras no hay menos de una hora de margen, de modo que el aviso aparece exactamente en la misma ventana que el propio contador.
- **El grupo Battle Survival también aparece en la tabla del día siguiente** (el segundo panel, con las clases `ad-item ad-open`), dentro de su propio cuerpo `<tbody class="ad-event-body ad-battle-body" data-event="BS">`:
  - Muestra **las seis franjas del día siguiente**, todas como actividades `OFF...`, con las clases `ad-state-countdown ad-off-task ad-bs-task`.
  - La selección la realiza `daySlots()`, que devuelve todas las franjas de `CALENDAR` del día indicado con su inicio expresado en segundos desde la medianoche del día en curso.
  - Sus contadores tienen **únicamente estado `[COUNTDOWN]`** y muestran `T-HH:MM:SS` calculados desde el instante actual, **por lo que pueden superar las 24 horas** (por ejemplo, `T-44:00:00` a las 00:00). No muestran la fecha `MM/DD` que usan las demás tareas de los días futuros.
  - Las filas del día siguiente se reescriben junto con las del día actual en cada cambio de franja, mediante `buildBattleTaskRows()`.
  - **El día siguiente no muestra el consejo de entrenamiento**: es información del día en curso.
- **Las actividades de oportunidad siguiente (`OFF...`) son las franjas pendientes de Battle Survival**, en la tabla del día actual (`ad-item ad-today ad-open`) y en la del día siguiente (`ad-item ad-open`):
  - Los códigos `OFFBUILD`, `OFFHERO`, `OFFRAVEN`, `OFFSOLDIER` y `OFFTECH` se declaran en `ACTIVITY_CODE` con `group: "BS"` y su `codebs` de vínculo. No están en `DAILY`: sus filas se generan en tiempo de render a partir de `ACTIVITY_CODE` y de `CALENDAR`.
  - Su contador tiene **únicamente estado `[COUNTDOWN]`**: muestra `T-HH:MM:SS` hasta el inicio de su franja. No muestra tiempo transcurrido, ni los nodos `ad-bs-elapsed` / `ad-bs-remaining`, ni el tiempo restante de la duración de cuatro horas. La celda lleva la clase de fila `ad-state-countdown`.
  - La fila completa recibe la clase **`ad-off-task`**, que marca la actividad como próxima y todavía no activa. El indicador `ad-task-flag-x` se retiró por completo: ya no se aplica a la columna Tarea ni existe regla CSS para él.
  - El estilo de `ad-off-task` alcanza **solo las celdas Tarea (`.ad-objective`), Recurso (`.ad-resource`) y Evento (`.ad-event`)**, mediante `tr.ad-off-task > td`. La columna Contador y la columna de imagen conservan su apariencia habitual. El estilo vigente es `background-color: #aaa; color: #fff;`.
  - Las filas `OFF` pertenecen al mismo evento `BS`, por lo que no llevan separador entre sí.
  - Las filas `OFF` no reciben la estrella de habilidad: su texto no contiene el símbolo `★`.
  - **Las actividades `OFF...` no muestran ningún dato de tiempo de entrenamiento**: ese cálculo vive exclusivamente en la tarea de Consejo Diario `DYSOLDIER`.
- **El consejo de tiempo de entrenamiento óptimo se integra en la tarea de Consejo Diario `DYSOLDIER` del día actual**:
  - `DYSOLDIER` se declara en `ACTIVITY_CODE` con `group: "FOCUS"`, `icon: "soldier-t7"` y `codebs: "SOLDIER"`, y su fila vive en `DAILY` en el evento `DY` de domingo a viernes. **El sábado no existe la tarea**, por lo que ese día no muestra consejo.
  - **La fila del día actual recibe la clase `ad-training-advice`** y no lleva `ad-off-task` ni `ad-bs-task`: el consejo ya no pertenece al grupo de Batalla Supervivencia, sino al grupo de Consejo Diario. La actividad `BSTRAIN` permanece en `ACTIVITY_CODE` y en las traducciones como entrada de catálogo, pero **ya no se renderiza**: no existe fila `BSTRAIN` en ninguna tabla.
  - **La columna Tarea** muestra la redacción de `adActivities.DYSOLDIER.objective`, que declara dos marcadores: `{train-time}` y `{countdown-end}`. En español es `{train-time} Hrs es el Tiempo de Entrenamiento Optimo (Batalla Supervivencia {countdown-end}); Promover T6/T7 en Preparación de Guerra`.
  - El marcador `{train-time}` se sustituye por un `<span class="ad-training-advice-time">` con el tiempo restante del entrenamiento óptimo en formato `HH:MM:SS`, y el marcador `{countdown-end}` por un `<span class="ad-countdown-end">` con la hora de término en formato `⚑︎ HH:MM`. Ambos nodos se crean dentro de la celda de Tarea y **solo ellos se actualizan en cada tick**, de modo que la frase no se reconstruye.
  - `appendTrainingAdviceText()` recorre la plantilla con la expresión `split(/(\{train-time\}|\{countdown-end\})/)`, que conserva los marcadores como partes propias, y reparte el texto restante en nodos `<span class="ad-training-advice-text">`.
  - **La hora de término se muestra en línea dentro de la frase**: la regla `.ad-training-advice .ad-objective .ad-countdown-end { display: inline; font-size: inherit; text-align: left; }` anula la presentación de bloque que la misma clase usa en la columna Contador de las filas `BS` en curso, sin alterar el color rojo oscuro `#8a0000` ni la bandera `⚑︎`.
  - **La columna Contador conserva el contador propio de la tarea**: `DYSOLDIER` mantiene su vínculo con el horario `SOLDIER` y muestra `T-HH:MM:SS`, `+HH:MM:SS` o `--:--:--` según el estado. La hora de término del entrenamiento óptimo **no** se escribe en esta celda.
  - El cálculo es `inicio de la próxima SOLDIER + 3 horas - instante actual`. La duración de tres horas se declara en `TRAIN_OPTIMAL_DURATION` y es independiente de `LINKED_DEFAULT_DURATION`, que sigue siendo de cuatro horas para los contadores de las actividades `BS`.
  - La próxima actividad se obtiene con `nextTrainSlot()`, que busca la **primera franja `SOLDIER` posterior a la franja en curso**. Si la actividad en curso es `SOLDIER`, el consejo apunta a la siguiente y no a la propia. La búsqueda es **circular dentro del calendario semanal**, de modo que el cruce de semana nunca deja al consejo sin próxima actividad.
  - El valor se formatea con `fmtCounter()` como `HH:MM:SS` y admite valores superiores a 24 horas. Se recalcula en cada tick.
  - Cuando **cambia la franja de Battle Survival**, la reconstrucción del grupo BS no puede descartar el contador del consejo: el filtro de `buildBattleTaskRows()` conserva los contadores con `trainEndSec`. La función `updateTrainingAdviceEnd()` recalcula entonces el instante de fin del entrenamiento óptimo, porque la próxima franja `SOLDIER` depende de la franja en curso.
  - Ejemplos con el calendario vigente: el jueves a las 10:16:32, la próxima `SOLDIER` es la del mismo día a las 16:00, el entrenamiento óptimo acaba a las 19:00 UTC-2 y el consejo muestra `08:43:28` con `⚑︎ HH:MM` de la hora local del navegador.
  - **Los días futuros no muestran el consejo**: la tarea `DYSOLDIER` de los paneles siguientes usa la redacción estática `adActivities.DYSOLDIER.staticObjective`, que conserva el texto anterior sin marcadores. La selección la hace `buildRow()` mediante `activityText(code, "staticObjective")`, que cae al inglés y al español si la traducción falta.
  - El estilo vigente es `.ad-training-advice > td.ad-objective { font-weight: 100; }` y `.ad-training-advice-time { color: #df1b1b; font-weight: 700; font-variant-numeric: tabular-nums; white-space: nowrap; }`.
- **Los estilos de la tabla del día actual usan el verde `#1d6e12`** en el encabezado y en el separador de eventos:
  - El encabezado se pinta mediante `.ad-item.ad-today .ad-schedule thead th`, que declara `background: #1d6e12` y `border-bottom-color: #1d6e12`.
  - El separador de eventos se pinta mediante `.ad-item.ad-today .ad-schedule tr.ad-event-separator > td`, que declara `border-bottom-color: #1d6e12` y conserva el grosor de `2px`.
  - Las reglas generales `.ad-schedule th` y `.ad-schedule tbody tr.ad-event-separator td` conservan el color `#4d7799`, por lo que **las tablas de los demás días no cambian**.
- La regla `border-bottom` de la última fila se aplica con `.ad-schedule > tbody > tr:last-child:not(.ad-event-separator) td`, de modo que la última fila de un grupo con separador conserve su borde de `2px`. El cuerpo `ad-battle-body` declara además `.ad-schedule > tbody.ad-battle-body > tr:last-child td` con `border-bottom: 1px solid #eee`, para que la última fila del grupo conserve su borde.
- La columna de imagen del recurso se retiró por obsoleta: ya no se genera la celda `<td class="ad-icon ad-resource-icon" data-code=""></td>` ni su columna equivalente en `AD_COLUMNS`.
- La columna `Fase` se retiró de la tabla: la fase solo se muestra en el título del día.
- La columna `Contador` muestra cuatro estados posibles, solo en la tabla del día actual (`ad-today`):
  1. **OFF**: la tarea no define `server_time` ni vincula un `codebs`; la celda queda completamente vacía.
  2. `T-HH:MM:SS` antes del inicio, cuando la fila declara `DAILY.server_time` o tiene un horario vinculado.
  3. `+ HH:MM:SS` durante el evento, es decir desde `server_time` hasta `server_time + server_duration`.
  4. `--:--:--` al alcanzar el final de `server_duration` o de la duración predeterminada del vínculo.
- Si `server_time` fuera inválido, la celda queda vacía en lugar de mostrar un contador incorrecto.
- **Bajo la cuenta regresiva (`T-HH:MM:SS`) del día actual se muestra la hora de inicio** con el formato `⏱ HH:MM`, por ejemplo `T-03:00:00` sobre `⏱ 07:00`. Es una mejora **exclusiva de la tabla del día en curso** (`ad-item ad-today`): las tablas de los días siguientes no la muestran.
  - La celda de contador se compone de dos nodos: `<span class="ad-counter-value">` con el valor `T-HH:MM:SS` y `<span class="ad-countdown-start">` con la hora de inicio. Esta estructura permite actualizar el valor en cada tick sin reconstruir la celda.
  - La hora de inicio se obtiene de `fmtStartTime(startDayMs, startSec)`, que convierte el instante de origen (UTC-2) a la **zona horaria del navegador** y lo formatea como `HH:MM`.
  - La línea se muestra únicamente mientras la fila está en estado `[COUNTDOWN]`; al pasar a `[PROGRESS]` o `[FINISHED]` se vacía.
  - El estilo vigente es `display: block; font-size: 10px; color: #444; white-space: nowrap; text-align: right;`. La hora de **inicio** conserva esta clase `ad-countdown-start`; la hora de **término** usa la clase propia `ad-countdown-end`, en rojo oscuro `#8a0000`.
- Cuando la fila del día actual **no** declara `server_time`, el contador usa la vinculación `ACTIVITY_CODE.codebs → ACTIVITIES.codebs → CALENDAR.codebs`: `+ HH:MM:SS` mientras el horario está en curso, `T-HH:MM:SS` para el próximo horario y `--:--:--` cuando ya no queda ninguno. La duración predeterminada de una tarea vinculada es de **4 horas** (`LINKED_DEFAULT_DURATION`). Cada horario de Battle Survival permanece en curso hasta que empieza el siguiente horario del día, aunque este tenga otro código; si un código tiene dos horarios en el mismo día, el contador pasa al segundo cuando termina el primero.
- **La tarea que se repite varias veces dentro del mismo día se muestra como una sola fila.** La actividad `ELIXIR` (Batalla del Elixir) declara tres horarios el viernes: `09:00`, `18:00` y `22:00`, todos con `server_duration` de 30 minutos.
  - La consolidación la realiza `groupRowsByEvent()`: cuando encuentra la actividad con el código `MULTI_TIME_CODE` (`ELIXIR`), conserva la primera aparición con su horario propio en `server_time` y guarda la lista completa de horarios en `serverTimes`. Las apariciones siguientes se agregan a esa lista y no generan fila propia.
  - La fila consolidada es una **copia** del dato de `DAILY`: la fuente de verdad no se modifica y las tres entradas permanecen declaradas.
  - El contador lo calcula `multiTimeCounterState()`, que evalúa cada horario con `serverCounterState()` y elige el estado con estas reglas: **progreso** si alguna actividad está en curso, **cuenta regresiva** hacia la actividad pendiente más próxima si no hay ninguna en curso, y **finalizado** (`--:--:--`, clase `ad-state-normal`) cuando ya terminó la última.
  - Con los horarios vigentes del viernes: cuenta regresiva hasta las 09:00, progreso de 09:00 a 09:30, cuenta regresiva hasta las 18:00, progreso de 18:00 a 18:30, cuenta regresiva hasta las 22:00, progreso de 22:00 a 22:30 y estado normal desde las 22:30.
  - La hora de inicio `⏱ HH:MM` bajo el contador **sigue a la actividad objetivo**: muestra las 09:00, las 18:00 o las 22:00 según el momento, recalculada en cada tick a partir del `startSec` que devuelve `multiTimeCounterState()`.
  - En los días futuros la fila consolidada se muestra con la fecha `MM/DD` y en estado normal, igual que cualquier tarea con horario.
  - La consolidación **no se extiende a otras actividades**: `CUMULUS`, que declara cuatro horarios el domingo, conserva sus cuatro filas.
- Las tablas de días futuros muestran la fecha `MM/DD` de la tabla para toda tarea con horario, ya sea `server_time` o vínculo `codebs`. Las tareas sin horario ni vínculo (OFF) muestran la celda vacía. `server_time` y `server_duration` no se utilizan para calcular contadores en los días futuros. El valor `DAILY.time_init` ya no se utiliza para este renderizado.
- El Duelo de Alianzas no muestra un reloj de zona horaria: se eliminaron `#ad-tzinfo`, su regla CSS y sus referencias en JavaScript.
- Las celdas de imagen usan las clases `.ad-icon` y `.ad-task-icon`; la columna conserva `35 px` de ancho y la imagen admite hasta `64 px`. La segunda columna muestra el icono indicado por `ACTIVITY_CODE.icon`, resuelto por `iconPath()` con extensión `.png` o `.webp`; si el archivo no existe, la imagen se oculta y la celda queda vacía. El atributo `data-code` guarda el código de la tarea.
- Los iconos vinculados a las actividades recientes viven en `media/glyph/`: `farm` (`GRAIN`, `DYGRAIN`), `lumberyard` (`WOOD`, `DYWOOD`), `shield-warrior`, `shield-ranger` y `shield-warlock` (`DEMONW`, `DEMONR`, `DEMONZ`) y `undead-siege` (`UNDEAD`). `ELIXIR` es la única actividad con `icon` vacío: su celda de imagen queda vacía a propósito.
- El valor `resource` se toma de la traducción de `adActivities`; si la traducción, el respaldo inglés y el texto canónico en español están vacíos, la celda queda vacía.
- **Cada grupo de eventos ocupa un cuerpo de tabla propio** (`<tbody class="ad-event-body" data-event="<código>">`) y el orden de los grupos lo define exclusivamente el valor `view` de `EVENT_CODE`, con independencia del idioma:
  - `EVENT_CODE` se ordena mediante `orderedEvents`, que declara `EVENT_CODE.slice().sort(function (a, b) { return a.view - b.view; })`. Los valores `view` son numéricos, positivos y únicos.
  - El orden vigente es `DY` (1) → `ROY` (2) → `KVK` (3) → `AD` (4) → `EQ` (5) → `BEX` (6) → `CUM` (7) → `US` (8) → `BS` (10).
  - Las actividades se agrupan con `groupRowsByEvent()`, que conserva el orden original de las actividades dentro de cada grupo.
  - No existe ninguna otra lógica de orden: se retiraron `EVENT_ORDER` y `sortRowsByEvent()`, así como la comparación entre actividades consecutivas para delimitar grupos.
  - El grupo `BS` participa del mismo recorrido y crea cuerpo en la tabla del día actual y en la del día siguiente (`k <= 1`); su cuerpo declara `data-event="BS"` y la clase `ad-battle-body`.
  - El separador de eventos se asigna a la última fila de cada cuerpo que tiene otro grupo detrás, mediante la clase `ad-event-separator` y `border-bottom: 2px solid #4d7799`. El último grupo de la tabla no lleva separador.
- Todas las tablas comparten el mismo `<colgroup>` (`AD_COLUMNS`) para conservar ancho y alineación entre días: `.ad-schedule` usa `table-layout: fixed`, `width: 100%` y `min-width: 760px`, con `.ad-col-time` (84 px), `.ad-col-icon` (35 px), `.ad-col-task` (automático), `.ad-col-resource` (20 %) y `.ad-col-event` (170 px). En pantallas estrechas la tabla se desplaza horizontalmente dentro de `.ad-wrap`.
- Los estilos de `.ad-item-title` son ajustes manuales del usuario y no deben alterarse: color `#4d7799`, borde `2px solid #4d7799`, `border-radius: 3px`, fondo `#9b9b9b36`, `font-size: 1.2rem`, `padding: 2px 10px 2px 10px` y `box-shadow: 0 3px 5px rgba(8, 47, 58, .9)`. El día actual mantiene el verde `#009922`.
- El título de cada panel del Duelo de Alianzas se compone de la fase y el reset del día. La fase se alinea a la izquierda mediante `.ad-title-phase` y el reset a la derecha mediante `.ad-title-reset`, con `font-size: 0.75rem`, `margin-right: 14px` y sin salto de línea; la flecha del acordeón permanece al extremo derecho.
- El panel de la fase actual añade al texto de `.ad-title-phase` una cuenta atrás con el formato `T-HH:MM:SS`. Cada fase empieza a las `00:00:00` UTC-2 y termina a las `00:00:00` UTC-2 del día siguiente: al iniciar muestra `T-24:00:00` y en el último segundo `T-00:00:01`. Los seis paneles futuros no muestran contador. El valor se actualiza con el `setInterval` compartido de un segundo y, al cruzar el reset, el calendario se reconstruye con la fase nueva.
- La cuenta atrás de fase se monta en un nodo propio, `<span class="ad-countdown">`, dentro de `.ad-title-phase`. De ese modo el contador se actualiza cada segundo sin reconstruir el texto del título y puede tener un color propio: `.ad-countdown` usa blanco semitransparente `#ffffffad`, `font-size: 1rem` y JetBrainsMono.
- El reset del día se muestra en formato `YYYY.MM.DD HH:mm`. Cada día comienza a las `00:00:00` en UTC-2 y ese instante se convierte a la zona horaria detectada en el navegador, por lo que la fecha puede mostrar el día anterior. El título conserva el nombre de la fase y ya no incluye la abreviatura del día.
- Los indicadores de atención de `DAILY.flag` y `DAILY.ani` son independientes y se aplican a columnas distintas:
  - `flag` afecta **solo a la columna Tarea**: se renderiza como la clase `ad-task-flag-<indicador>` en la celda `.ad-objective`.
  - `ani` afecta **solo a la columna Contador**: se renderiza como la clase `ad-counter-ani-<indicador>` en la celda `.ad-time` y únicamente en la tabla del día actual.
  - El estado del contador (`ad-state-countdown`, `ad-state-progress` o `ad-state-normal`) se aplica a **todas** las filas, con independencia de si declaran `flag` o `ani`. `js/daily-activities.js` lo actualiza en el temporizador compartido mediante `applyCounterState()`.
  - Una tarea sin `flag` ni `ani` no recibe ninguna clase de indicador, pero sí su clase de estado.
- La fuente de verdad declara los indicadores por letra en minúsculas (`flag`: `A`, `I`, `W`, `S`; `ani`: `A`, `I`, `S`). El CSS usa la misma nomenclatura en `ad-task-flag-<indicador>` y `ad-counter-ani-<indicador>`. La numeración histórica `ad-flag-1` a `ad-flag-5` quedó obsoleta y fue eliminada junto con sus `@keyframes`. El indicador `X` se retiró: las actividades `OFF...` ya no lo usan y se distinguen por la clase de fila `ad-off-task`.
- Los estilos de los indicadores viven en `css/daily-activities.css`:
  - Columna Tarea (`flag`): `A` usa fondo `#8a000030` y texto `#7e0000`; `W` usa fondo `#ffee0030` y texto `#115a96`; `I` usa fondo `#80808030` y texto `#115a96`; `S` usa fondo `#006d0030` y texto `#015c01`. Todos llevan `border-radius: 4px`. Los fondos usan opacidad 30 (sufijo `30`) para que el texto de la tarea siga legible. El indicador `X` ya no existe.
  - Fila de actividad próxima (`ad-off-task`): fondo `#aaa` y texto `#fff` en las celdas Tarea, Recurso y Evento. No afecta al Contador ni al Icono.
  - Columna Contador (`ani`): `A` en cuenta atrás alterna `#ffee00` y `#ffee002f` con texto `#9b0000`; `A` en progreso usa fondo `#8a0000` → `#ff0000` con texto `#fffb00`; `I` usa base `#00578a` con texto `#fff` y, en progreso, alterna el fondo con `#00aeff`; `S` en progreso usa negrita y un texto verde `#00b100` ↔ `#333` intermitente.
  - Todas las animaciones usan `1.8s ease-in-out infinite` y se desactivan con `prefers-reduced-motion: reduce`.
  - La columna Contador conserva el `padding: 6px 4px` definido por el usuario.
- El calendario presenta los siete días desde el día actual en UTC-2, con el día actual destacado, los dos primeros paneles abiertos y conversión de horarios a la zona local del visitante.
- El párrafo `survivalMessage` de la página de Actividades Diarias declara `data-i18n-text="survivalMessage"` y su texto se traduce en los 12 idiomas mediante la clave i18n `survivalMessage`.
- El párrafo `allianceMessage` de la página de Actividades Diarias declara `data-i18n-text="allianceMessage"`. Su redacción española manual es la fuente y se traduce en los 12 idiomas. Esta clave es propia de la subpágina y no modifica el mensaje homónimo de la portada.
- El subtítulo propio `ad-subtitle` se eliminó: el encabezado de la sección es el que identifica el cronograma.

### Redacciones manuales de `DYBOTT`, `DYBOTWAR` y `DYSOLDIER`

- Las redacciones manuales del español en `texts.es.adActivities` son la fuente de verdad y prevalecen sobre cualquier traducción previa:
  - `DYBOTT` → objetivo «Guarda Botellas de Resistencia para la Próxima Fase del Cuervo, siguiente Reinicio del juego», recurso «Botella Resistencia».
  - `DYBOTWAR` → objetivo «Guarda Botellas de Resistencia para la Fase de Guerra», recurso «Botella Resistencia».
  - `STMN` → objetivo «Puntos por usar tu Resistencia, usa y compra, disponible 24 botellas en Tienda VIP», recurso «Botella Resistencia».
  - `DYSOLDIER` → objetivo «{train-time} Hrs es el Tiempo de Entrenamiento Optimo T6/T7 (Batalla Supervivencia {countdown-end}), Promover en Preparación de Guerra», redacción estática «Entrena Soldados T6 o T7; Promover el Día de Preparación de Guerra», recurso «Soldado T7».
- El término del recurso es **Resistencia** (Stamina), no «Energía/Stamina»: cada idioma emplea su denominación local de la resistencia (`Endurance`, `Resistência`, `Resistenza`, `Ausdauer`, `Endurance`, `スタミナ`, `Выносливость`, `体力`, `Dayanıklılık`, `Wytrzymałość`).
- Estos textos se propagan a los otros diez idiomas con el español como fuente, sin sobrescribir el texto español.
- **`DYSOLDIER` declara dos campos de objetivo**: `objective` es la plantilla del día actual, con los marcadores `{train-time}` y `{countdown-end}`, y `staticObjective` es la redacción fija de los días futuros. Los dos campos se traducen a los doce idiomas y **los marcadores deben conservarse literalmente** en todas las traducciones, porque `buildRow()` los sustituye por nodos en tiempo de render.
- La redacción vigente de `objective` **empieza por el marcador `{train-time}`** en los doce idiomas: el tiempo restante se muestra al principio de la frase. `staticObjective` y `resource` se conservan sin cambios.

### Redacciones manuales de `FALCON` y `DYFALCON`

- La clave `FAQS` se renombró a `FALCON` en `ACTIVITY_CODE` y en los once idiomas de `js/i18n/daily-activities/i18n.js`.
- Las redacciones manuales del español en `texts.es.adActivities` son la fuente de verdad y prevalecen sobre cualquier traducción previa:
  - `FALCON` → objetivo «Completa TODAS las Misiones del Halcón, 10 ó 11 cada 6 Horas», recurso «Torre del Halcón».
  - `DYFALCON` → objetivo «Inicia Misiones Halcón, mantiene en espera 35 ó 40, guardar para completar siguiente reinicio», recurso «Torre del Halcón».
- Estos dos textos se propagan a los diez idiomas con el español como fuente, sin sobrescribir el texto español. Las cifras `10`, `11`, `6`, `35` y `40` deben conservarse en las traducciones.
- La redacción anterior de `FALCON` («Completa Misiones del Halcón…») y de `DYFALCON` («…pero no las completes…») queda obsoleta: no debe reintroducirse.

### Redacción manual de `ELIXIR`

- La redacción manual del español en `texts.es.adActivities` es la fuente de verdad y prevalece sobre cualquier traducción previa:
  - `ELIXIR` → objetivo «200K Pts Personales, recibe 30K Medallas de Fama, Capturar Taller de Alquimia → Puesto de Observación → Castillo del Elixir + Reliquia de Guerra / Altar Maldito», recurso «Castillo del Elixir».
- Este texto se propaga a los diez idiomas con el español como fuente, sin sobrescribir el texto español. Los valores `200K`, `30K` y el orden de la secuencia de captura deben conservarse en las traducciones, así como la separación `+` entre el castillo y los edificios opcionales.
- La redacción anterior («Generar Puntos por Capturar Edificios») y la variante con `(+10%)` y «(minuto 10)» quedan obsoletas: no deben reintroducirse.

### Redacción manual de `SHIELD`

- La redacción manual del español en `texts.es.adActivities` es la fuente de verdad y prevalece sobre cualquier traducción previa:
  - `SHIELD` → objetivo «Activa Escudos!, 5 Escudos Gratis 8H, Tienda de la Alianza Compra 24H», recurso «Escudo».
- Este texto se propaga a los otros diez idiomas con el español como fuente, sin sobrescribir el texto español. Las cifras `5`, `8H` y `24H` deben conservarse en todas las traducciones, así como la referencia a la tienda de la Alianza.
- La redacción anterior («Activa Escudos 24H, Compra Escudo Gratis 8H en Tienda de la Alianza») queda obsoleta y no debe reintroducirse.

### Reordenamiento del bloque español de `adActivities` y traducciones pendientes

- El usuario reordenó por completo el bloque `texts.es.adActivities` y agrupó las actividades por tema (consumibles, raven, construcción, tickets, soldados, equipo y eventos). Ese orden es el **canónico**: los once idiomas declaran las mismas claves en el mismo orden.
- La misma edición manual actualizó 26 actividades ya existentes. Sus textos nuevos se propagaron a los otros nueve idiomas con el español como fuente, sin sobrescribir el texto español:
  - Consumibles y raven: `ANTX`, `STMN`, `DYBOTWAR`, `EPIUR`, `RAVESS`, `RAVFRT`, `RAVCH1`.
  - Construcción, investigación y operaciones: `CON1SP`, `CONMGH`, `TCH1SP`, `TCHMGH`, `OPENUR`, `TCKSUR`, `TCKHER`, `SKILLB`.
  - Soldados, curación y equipo: `SOLD1TRN`, `SOLDT10`, `DYSOLDIER`, `HEA1SP`, `DYHOSPITAL`, `DYELITE`, `EQGEAR`, `EQBPRN`.
  - Eventos: `SHIELD`, `ELIXIR`, `CUMULUS`.
- Muchas de estas actividades **fusionan en el objetivo lo que antes era el recurso** (por ejemplo `CON1SP` y `TCH1SP`) y el recurso pasa a nombrar el objeto concreto (`Acelerador Construcción`, `Acelerador Desarrollo`, `Acelerador Entrenamiento`, `Acelerador Curación`, `Insignia de Habilidad`, `Piedra de Equipo`, `Escudo`, `Cofres de Epígrafes`).
- `CHEESE7` y `adEvents.CHE` («Trampa del Queso») están traducidos en los doce idiomas, pero **aún no existen en `ACTIVITY_CODE`, `EVENT_CODE` ni `DAILY`**: no aparecen en los cronogramas hasta que se integren en los datos. La **única** clave i18n pendiente de integración es `CHEESE7`.
- `UNDEAD` → objetivo `Resistir 20 Oleadas de No Muertos, Colocar/Reforzar soldados en el Muro, Evento programado` y recurso `Murallas`, añadida manualmente en `texts.es.adActivities` y propagada a los doce idiomas. Está registrada en `ACTIVITY_CODE` (`group: "US"`, `icon: "undead-siege"`) y en `DAILY` (día 2, martes, fase `PH02`, tras la edición manual que la trasladó desde el lunes). La cifra `20` se conserva; el nombre propio del evento es `Asedio de No Muertos` en español y `Undead Siege` en inglés (`EVENT_CODE` declara el evento `US` con `view: 8`, y `BS` con `view: 10`).
- `DYELITE` → objetivo `Usar resistencia en Monstruos de Evento, Recompensas Especiales ladron de oro/condesa/enfermera` y recurso `Monstruos`, propagado a los doce idiomas.
- `SOLDT10` → objetivo `Prioridad PROMOVER a Nivel Máximo (menor tiempo aceleración), Entrena Soldados para Promover` y recurso `Soldado T10`, edición manual de `texts.es.adActivities` propagada a los doce idiomas. El texto anterior (`Prioridad Promover T7 a T8` con recurso `Soldiers T6 > T7 > T8`) queda obsoleto: las traducciones expresan la promoción al nivel máximo y el recurso identifica al soldado `T10`.
- Las actividades del Rey Demonio en `texts.es.adActivities` están presentes en los 12 idiomas con la composición `4 DPS + 1 Soporte` y el marcador `[x10 Golpes]` en el objetivo: `DEMONW` → `Rey Demonio Guerrero [x10 Golpes], Daño +50% Héroe Montaraz`; `DEMONR` → `Rey Demonio Montaraz [x10 Golpes], Daño +50% Héroe Brujo`; `DEMONZ` → `Rey Demonio Brujo [x10 Golpes], Daño +50% Héroe Guerrero`. Las tres comparten el recurso `Rey Demonio`. La marca `x10` se conserva en los doce idiomas con la convención local (`[x10 Hits]`, `[x10 Golpes]`, `[x10 Colpi]`, `[x10 Schläge]`, `[x10 Coups]`, `[x10 攻撃]`, `[x10 ударов]`, `[x10 次攻击]`, `[x10 Vuruş]`, `[x10 Ciosów]`, `[x10 ударів]`).
- **La clase Montaraz se nombra con la misma denominación en cada idioma que la usada por `DEMONR`**, para no presentar dos nombres distintos de la misma clase: `pt` e `it` y `de` y `fr` y `tr` y `pl` emplean «Montaraz», `ja` «モンタラーズ», `ru` «Монтараз» y `zh` «山地人». En inglés se conserva «Ranger», que es la denominación ya usada por `DEMONR` en ese idioma.
- El valor `30min` no se protege como token literal en las pruebas: cada idioma expresa la duración con su convención local (`30min`, `30分間`, `30мин`, `30分钟`, `30 dakika`) conservando siempre la cifra `30`.

## Subpágina Reino

### Estructura de la página

- La subpágina `pages/kingdom.html` sigue el formato de Actividades Diarias: misma cabecera, menú lateral, portada de subpágina con inicial escarlata `R`, footer, selector de idiomas y Bootstrap por CDN.
- Carga `../css/style.css` y después `../css/kingdom.css`. Los scripts se cargan en este orden: `../js/i18n.js`, `../js/i18n/kingdom/i18n.js`, `../js/app.js`, `../js/kingdom.js` y el módulo `../js/kingdom-castle.js`.
- Usa el tema `subpage-kingdom`, asociado al fondo `media/subpages/reino.svg` declarado en `css/style.css`.
- El menú la registra en `js/app.js` como `{ file: "kingdom.html", key: "navKingdom", titleKey: "pageKingdomTitle" }`, entre `tutorials.html` y `contact.html` dentro de `PAGES`. La clave `navKingdom` existe en los doce idiomas de `js/i18n.js`.
- El título y la introducción de la página viven en `js/i18n/kingdom/i18n.js` con las claves `pageKingdomTitle` y `pageKingdomLead`, presentes en los doce idiomas.

### Secciones

- La página declara tres secciones informativas, cada una con su encabezado traducido mediante `data-i18n`:
  1. **Información del Reino** (`kingdomInfoTitle`): tarjetas con Reino, Alianza y Coalición.
  2. **Guerra de Reinos** (`kingdomWarTitle`): clasificación personal del evento seleccionado, con selector de evento y checks de agrupación.
  3. **Planes de Batalla** (`kingdomPlansTitle`): tarjetas con título, resumen y pasos.
- Se retiraron las secciones anteriores **Territorios definidos**, **Ubicación de la Alianza UXM** y **Consejos**, junto con sus textos i18n, sus estilos y el código que las pintaba.

### Datos

- Los datos del Reino viven en el objeto `KINGDOM` de `js/kingdom.js`:
  - `plans`: lista de objetos con `title`, `summary` y `steps`.
- Los valores de Reino, Alianza y Coalición son literales en `pages/kingdom.html`, dentro de las tarjetas de **Información del Reino**: no se duplican en JavaScript.
- Mientras `KINGDOM.plans` esté vacía se muestra el párrafo `#kingdomPlansEmpty` con la clave i18n `kingdomPlansEmpty` («Todavía no hay planes de batalla cargados.») en lugar de datos inventados. No se publican planes que no hayan sido confirmados por el usuario.
- Al cargar contenido nuevo en `KINGDOM` no se modifica el HTML: basta con editar el objeto del script.

### Clasificación personal de Guerra de Reinos

- La sección **Guerra de Reinos** muestra la clasificación personal de cada evento de KvK y vive en `db/kvk/`, una excepción activa al carácter histórico del resto de `db/`.
- **Formato de los archivos**: `db/kvk/kvk-<reino>-<yymmdd>.json`. El `<reino>` es el reino contrincante (el nuestro es `277`) y `<yymmdd>` es la fecha del evento en forma corta. El ejemplo vigente es `kvk-283-261128.json`, que corresponde al evento del `2026-11-28` contra el reino `283`.
- **Estructura del JSON**: el archivo es una lista de eventos. Cada evento declara `opponents` (reino contrincante), `event_date` (fecha `aaaa-mm-dd`) y `ranking` (lista de registros). Cada registro usa las claves del juego: `Clasificación`, `Player`, `Puntos`, `Alianza` y `Reino`. **Estas claves no se renombran**: son la fuente de verdad y `js/kingdom.js` las traduce a propiedades inglesas al leerlas.
- **El nombre del jugador se guarda limpio**: la propiedad `Player` no incluye el prefijo `[ALIANZA]` ni el sufijo `#REINO`, porque ambos datos ya están en `Alianza` y `Reino`. Solo se aplica `trim()` para quitar los espacios de los extremos; los espacios internos de un nombre compuesto se conservan. No se admite la clave antigua `Doctor`: un archivo que la use se considera con el esquema anterior.
- **Índice**: `db/kvk/index.json` enumera los archivos disponibles con la misma forma que `db/library/index.json` (`{ "files": [...] }`). El sitio es estático y no puede enumerar una carpeta en tiempo de ejecución, así que **cada evento nuevo se registra en el índice**.
- **Archivos auxiliares fuera del índice**: `db/kvk/kvk-283-might-261128.json` conserva un registro histórico de pérdidas de poder por alianza (esquema `opponent` + `might` con `initials`/`losses`) que **no** es el esquema de clasificación personal. No está listado en `db/kvk/index.json` y la página no lo carga; solo deben figurar en `index.json` archivos con el esquema `opponents`/`event_date`/`ranking` que lee `js/kingdom.js`.
- **Carga**: `js/kingdom.js` descarga el índice, valida el nombre de cada archivo con el patrón `kvk-(\d+)-(\d{6}).json` y los ordena por fecha descendente. Solo se descarga el JSON del evento seleccionado.
- **Selector de evento**: la etiqueta de cada opción es la fecha corta y el reino rival, con el formato `261128 #283`. Se selecciona por defecto el evento más reciente.
- **Selector de reino** (`kingdomWarKingdomFilter`): filtra los registros del evento antes de cualquier agrupación, con tres opciones:
  - `Ambos` (`both`): los dos reinos del evento.
  - `Oponente` (`opponent`): solo el reino contrincante, deducido del evento seleccionado.
  - `277` (`own`): solo nuestro reino. El valor `277` es un identificador del juego y no se traduce.
- **Agrupación por Alianza** (`kingdomWarGroupAlliance`): un único check, activado o desactivado.
  - Desactivado: **clasificación personal**, una fila por jugador.
  - Activado: una fila por combinación **Reino + Alianza**, sin mezclar las alianzas de un reino con las de otro. La columna Jugador muestra la **cantidad de jugadores** del grupo y la columna Puntos la **suma** de sus puntos. Los datos de Reino y Alianza permanecen visibles.
- **Orden de las columnas**: Clasificación, Reino, Alianza, Jugador y Puntos. La alianza se muestra entre corchetes (`[DTF]`), aunque el JSON guarde solo `DTF`.
- **Clasificación**: en la vista personal se conserva la posición original del evento, incluso al filtrar por reino: el primer jugador del reino 277 sigue mostrando la posición 3. En la vista agrupada las posiciones se **recalculan desde 1** dentro del filtro activo, con los grupos ordenados por puntos descendentes.
- Los puntos se formatean con `Intl.NumberFormat` según el idioma activo, conservando el valor numérico original.
- El resumen (`kingdomWarSummary`) se calcula sobre los **jugadores filtrados**, no sobre las filas mostradas: el total de puntos no cambia al agrupar.
- Al cambiar de evento se restablece el filtro a `Ambos` y se desactiva la agrupación, de modo que se muestran todos los registros del nuevo evento.
- La tabla se pinta siempre con `textContent`: los datos del evento nunca se inyectan como HTML.
- Estados previstos: `kingdomWarLoading` durante la carga, `kingdomWarEmpty` cuando no hay clasificaciones y `kingdomWarError` cuando el evento no se puede leer.
- Los textos viven en `js/i18n/kingdom/i18n.js` en los doce idiomas: `kingdomWarTitle`, `kingdomWarMessage`, `kingdomWarEventLabel`, `kingdomWarGroupAlliance`, `kingdomWarKingdomFilterLabel`, `kingdomWarFilterBoth`, `kingdomWarFilterOpponent`, `kingdomWarRank`, `kingdomWarPlayer`, `kingdomWarPoints`, `kingdomWarAlliance`, `kingdomWarKingdom`, `kingdomWarSummary`, `kingdomWarLoading`, `kingdomWarEmpty` y `kingdomWarError`.
- La subpágina sí usa `fetch`, pero solo contra archivos locales del mismo sitio (el índice y el evento seleccionado), sin API externa ni CORS de terceros. El resto de la página sigue siendo estática.

### Plano 3D de la Ciudad Real

- La subpágina Reino incluye un visor 3D interactivo dentro de la sección **Planes de Batalla**, montado en el contenedor `<div class="kingdom-render" id="kingdomRender">`. El bloque de controles y la descripción viven en `.kingdom-render-bar`, fuera del lienzo.
- El visor lo construye `js/kingdom-castle.js`, un módulo ES independiente de `js/kingdom.js`. No usa `fetch` ni carga JSON: los datos son literales dentro del propio archivo.
- Dependencias externas por CDN, sin npm ni proceso de compilación:
  - `three` → `https://cdn.jsdelivr.net/npm/three@<versión>/build/three.module.js`.
  - `three/addons/` → `https://cdn.jsdelivr.net/npm/three@<versión>/examples/jsm/`.
  - La página declara un `<script type="importmap">` con esas dos entradas y la versión queda fijada, sin rangos.
- El módulo importa `OrbitControls` (rotación, zoom y desplazamiento) y `CSS2DRenderer` (etiquetas HTML ancladas a la escena).
- La Ciudad Real es un modelo **wireframe** construido con `EdgesGeometry` y `LineSegments`:
  - **Base**: plataforma cuadrada gris (`COLORS.base`) de `CASTLE_HALF * 2` de lado, con superficie rellena y contorno wireframe. **No hay muros**: el castillo no está cerrado por murallas.
  - **Cuerpo principal** con almenas, segundo cuerpo más estrecho y alto, torreón central con tejado cónico y cuatro torrecillas interiores con techo cónico, dos cuerpos laterales, portal de entrada y escalones. El conjunto sigue `media/draft/royal-city.png` sin usar texturas.
  - **Cuatro torretas exteriores cilíndricas**, inspiradas en la pieza de ajedrez: base cilíndrica ancha, fuste estrecho, corona más ancha y cuatro almenas. Siempre menores que la Ciudad Real y sin detalles adicionales.
  - Las torretas y la Ciudad Real permanecen separadas: las torretas ocupan las esquinas de la plataforma y el castillo se concentra en el centro, con una separación visible.
- El terreno tiene dos superficies:
  - **Lodo** (`COLORS.mud`, marrón) en el cuadrado central de `MUD_HALF * 2` de lado, a `y = 0.02`.
  - **Césped** (`COLORS.grass`, verde) en el territorio exterior, a `y = 0`. El césped añade `GRASS_CELLS = 20` celdas por cada lado del lodo: `GRASS_HALF = MUD_HALF + GRASS_CELLS * CELL_SIZE`.
  - La cuadrícula cubre todo el territorio con celdas de `CELL_SIZE = 1.5` y se eleva a `y = 0.05` para no superponerse al terreno.
- La distribución cenital usa el norte hacia `-Z` y el este hacia `+X`. Las cuatro torres se declaran en la constante `TOWERS`:
  - Oeste `(-6, -6)`, **Norte `(6, -6)`**, Este `(6, 6)`, Sur `(-6, 6)`.
  - La Torre Norte ocupa por tanto la esquina noreste del cuadrado.
- Los santuarios (ciudades adicionales) se declaran en la constante `SANCTUARIES` con `id`, `nameKey`, `variant` (`blue` o `white`), `level`, `x` y `z`. Para anadir, quitar o reubicar uno basta con editar esa lista: el renderizado es genérico. Las variantes se modelan como formas angulares escalonadas, inspiradas en los iconos `media/draft/sanc-blue.png` y `media/draft/sanc-white.png`, que son solo referencia visual y no se cargan en la página.
- Las referencias `media/draft/royal-city.png`, `media/draft/sanc-blue.png` y `media/draft/sanc-white.png` son material de diseño: el plano se genera con geometría de Three.js, no con imágenes planas.
- Etiquetas: `CSS2DObject` para la Ciudad Real, las cuatro torres y cada santuario, más los ejes cardinales N, S, E y O. Los textos vienen de `js/i18n/kingdom/i18n.js` en los doce idiomas: `kingdomCastleName`, `kingdomTowerWest`, `kingdomTowerNorth`, `kingdomTowerEast`, `kingdomTowerSouth`, `kingdomSanctuaryBlue` y `kingdomSanctuaryWhite`.
- Interacción: arrastrar para rotar, rueda o pinza para acercar y alejar, botón `kingdomRenderTop` para la vista superior y `kingdomRenderReset` para restablecer la perspectiva inicial. El renderizado es bajo demanda, se repinta con el evento `change` de los controles y no hay bucle de animación permanente.
- **Orientación norte:** tanto la vista superior como la vista inicial conservan el norte hacia arriba. Cada vista fija su vector `camera.up`:
  - Vista superior: `up = (0, 0, -1)` y cámara en `(0, 74, 0.001)`, con el norte arriba y el este a la derecha.
  - Vista inicial y restablecida: `up = (0, 1, 0)` y cámara en `(0, 26, 34)`, al sur mirando hacia el norte, de modo que el norte queda en la parte superior del lienzo.
  - `setView()` aplica `camera.up`, la posición, el objetivo y `controls.update()` antes de repintar.
- El visor se redimensiona con `ResizeObserver` (o `resize` como respaldo) y respeta `min-height` de `420px` en escritorio y `320px` en móvil (`640px`).
- Si no hay WebGL o el módulo no puede ejecutarse, el mensaje `#kingdomRenderFallback` permanece visible con el texto `kingdomRenderFallback` y el resto de la página sigue funcionando.

## Subpágina Alianza

### Estructura de la página

- La subpágina `pages/alliance.html` sigue el formato de la subpágina Reino: misma cabecera, menú lateral, portada de subpágina con inicial escarlata `A`, footer, selector de idiomas y Bootstrap por CDN.
- Carga `../css/style.css` y después `../css/alliance.css`. Los scripts se cargan en este orden: `../js/i18n.js`, `../js/i18n/alliance/i18n.js`, `../js/app.js` y `../js/alliance.js`.
- Usa el tema `subpage-alliance`, asociado al fondo `media/subpages/allianza.svg` declarado en `css/style.css`. Es un recurso vectorial original, local y sin dependencias externas, con ambiente oscuro postapocalíptico y acentos cian y escarlata.
- El menú la registra en `js/app.js` como `{ file: "alliance.html", key: "navAlliance", titleKey: "pageAllianceTitle" }`, detrás de Reino. La clave `navAlliance` existe en los doce idiomas de `js/i18n.js`.
- El título y la introducción de la página viven en `js/i18n/alliance/i18n.js` con las claves `pageAllianceTitle` y `pageAllianceLead`, presentes en los doce idiomas.
- La introducción es el texto manual del usuario y se conserva literalmente: «Por la sangre de nuestros Heroes, por el Coraje de nuestros Soldados, Morir con Honor! o Vivir en la Gloria!!!.». No se corrigen mayúsculas ni signos.

### Secciones

- La página declara tres secciones informativas, cada una con su encabezado traducido mediante `data-i18n`:
  1. **Grandes Guerreros** (`allianceWarriorsTitle`): mini tabla con los ocho mejores del Duelo de Alianza.
  2. **Miembros** (`allianceMembersTitle`): tabla de los miembros de la Alianza.
  3. **Investigación** (`allianceResearchTitle`): sección reservada.
- El orden de las secciones es fijo: **Grandes Guerreros** va antes que **Miembros**.
- La sección **Investigación** es informativa: muestra el estado «Información pendiente» (`allianceResearchEmpty`). No se calculan datos ni se inventan rutas hasta que el usuario defina su contenido.

### Grandes Guerreros

- La mini tabla se construye a partir de los mismos datos de la tabla de Miembros: no vuelve a pedir los datos ni duplica la vinculación.
- La tabla declara `class="alliance-table alliance-warriors-table"`. Sus celdas usan el prefijo `alliance-warriors-cell-*`, propio de esta tabla.
- La descripción de la sección (`allianceWarriorsMessage`) conserva literal la redacción manual española: «Los diez mejores jugadores del Duelo de Alianza de la semana pasada, se destacan los 6 mayores puntajes a quienes se les otorga el Corazón Escarlata UXM». Ese texto es la fuente y se propaga a los otros diez idiomas con la mención de los **6 mayores puntajes** destacados y del **Corazón Escarlata UXM** (`6` y `UXM` se conservan en todos).
- Las columnas **Puntos de Duelo**, **Donación**, **Actividad** y **Clase** se alinean a la derecha, tanto en los encabezados (`thead th:nth-child(n+4)`) como en las celdas correspondientes. `Posición` queda centrada y `Jugador` y `Rol` a la izquierda.
- La selección descarta, en este orden:
  1. Los miembros con `rank === 5` (constante `WARRIORS_EXCLUDED_RANK`).
  2. Los jugadores reservados de `WARRIORS_EXCLUDED_NAMES`, identificados por **`player_id`** (`282608910613`, `297022693653`, `346798514453` y `526576181525`) y no por su nombre: un cambio de nombre del jugador no lo saca de la lista de excluidos. El nombre historico de la constante se conserva.
  3. Los miembros sin puntos del Duelo de Alianza (`duelPoints > 0`).
- Los candidatos se ordenan por puntos descendentes y se toman los primeros diez (`WARRIORS_COUNT`). El desempate usa el orden original del listado.
- La columna **Posición** (`allianceWarriorsColumnRank`) de la mini tabla es la posición recalculada dentro de Grandes Guerreros (1–10), **no** la posición original del evento ni la clase del jugador.
- Las columnas en español son, en este orden, `Posición`, `Jugador`, `Rol`, `Puntos de Duelo`, `Donación`, `Actividad` y `Clase` (orden de `WARRIORS_COLUMNS`). La columna **Clase** (`allianceWarriorsColumnClass`) muestra el rango del jugador (`R1`–`R5`) y los puntos mantienen el formato de millones con dos decimales.
- Las etiquetas de las siete columnas se traducen en los **doce idiomas** mediante `allianceWarriorsColumnRank`, `allianceWarriorsColumnPlayer`, `allianceWarriorsColumnRole`, `allianceWarriorsColumnClass`, `allianceWarriorsColumnActivity`, `allianceWarriorsColumnPoints` y `allianceWarriorsColumnDonation`, sin valores heredados por defecto. `Posición` (`Rank`, `Posição`, `Posizione`, `Platzierung`, `Position`, `順位`, `Место`, `排名`, `Sıralama`, `Pozycja`, `Позиція`) se distingue siempre de `Clase` en cada idioma. En `zh`, `allianceWarriorsTitle` es «伟大战士» y `allianceWarriorsEmpty` es «尚未加载伟大战士的数据。», sin restos de «Great Warriors».
- **El orden de las columnas se define una sola vez**, en `WARRIORS_COLUMNS` de `js/alliance.js`. Esa lista declara, para cada columna, su clave, su encabezado y su clase de celda; los encabezados se colocan por posición y las celdas se generan recorriendo la misma lista. Así el encabezado y su dato **no pueden quedar desalineados**, aunque el HTML se actualice por separado.
- Ese orden se mantiene en el cuerpo y en el pie de líderes adicionales, de modo que las filas del pie queden alineadas con las columnas.
- La columna **Rol** muestra el papel del jugador en la Alianza, tomado de `options_code.description` a través de `alliance_members.leader`. Los valores se muestran tal como vienen, sin traducir.
- La mini tabla es estática: no ofrece controles de ordenación y conserva siempre el orden por puntos descendentes.
- El rol es **opcional**: si la base de datos no devuelve descripción, la tabla y el resto de la página siguen funcionando, con la columna Rol y el pie de líderes vacíos.
- Los diez jugadores de la mini tabla **no llevan bandera**. Los seis primeros (`WARRIORS_HIGHLIGHT_COUNT`) se destacan con el **corazón escarlata ♥** (`U+2665`, equivalente a `&#9829;`, `&#x2665;` y `&heartsuit;`) delante de su nombre.
- La celda de esos seis primeros recibe la clase `alliance-warrior-chosen`, y también la celda de **Puntos de Duelo** de esas mismas filas: el corazón, el nombre y los puntos usan `var(--hot)` (`#df1b1b`) y comparten una sombra `text-shadow` que les da relieve.
- La regla del destacado se limita a `.alliance-warriors-table tbody td.alliance-warrior-chosen` para no alcanzar a la tabla de Miembros.
- El selector debe mantener la especificidad frente al color base de la celda: `.alliance-table tbody td.alliance-warrior-chosen`. Una regla suelta `.alliance-warrior-chosen` perdería contra `.alliance-table tbody td` y el texto se vería negro.
- El icono del corazón tiene su propia clase `alliance-warrior-heart` y se muestra como la **imagen SVG local** `media/icon/heart-scarlet.svg`, aplicada como fondo del `span`. Por eso el icono lleva `filter: drop-shadow` en lugar de `text-shadow`: el SVG se dibuja como imagen y no admite sombra de texto.
- El corazón es decorativo (`aria-hidden="true"`) y no altera el nombre almacenado. Los puestos 8 a 10 conservan el texto normal, sin icono ni sombra.
- El resultado concreto depende de los datos de la semana consultada en Supabase y no se fija en la documentación: el orden es por puntos del Duelo de la semana ISO anterior.

### Roles destacados de la tabla de miembros

- **El líder**: se reconoce por dos vías, en este orden:
  1. `alliance_members.leader` vale `leader` (constante `LEADER_TOKEN`).
  2. `alliance_members.rank_label` es `R5` (constante `LEADER_RANK_LABEL`).
- La comparación normaliza espacios y mayúsculas: `"Leader"` y `"leader"` son el mismo valor.
- **No depende de `rank_code`**: ese dato se conserva únicamente como apoyo para ordenar por Clase.
- La descripción de `options_code` **no** interviene en el reconocimiento: solo sirve para mostrar el texto de la columna **Rol**.
- La fila del líder recibe la clase `alliance-member-leader` y se muestra en escarlata oscuro `#a31313` con texto blanco `#fff` en todas sus celdas.
- El líder queda **excluido de Grandes Guerreros** por su condición de líder.
- El estilo se aplica al `tr` y a sus `td` para que no queden huecos de color, y debe conservar la especificidad frente al color base de la celda.
- El líder **no** recibe bandera verde: los líderes están excluidos de Grandes Guerreros.
- **La Diosa**: recibe un corazón escarlata propio en la celda de jugadora, con la clase `alliance-goddess-heart` y el color `var(--hot)`. El icono lleva `role="img"` y una identificación accesible traducida (`allianceGoddessLabel`).
  - Se identifica por **`player_id`** en `GODDESS_NAMES` (`[281011036437]`, comparado contra `member.id`), **nunca por su nombre**. Su nombre actual (`ʍìʍì`) o anteriores (`-ɯıɯı-`) son irrelevantes: si cambia de nombre conserva el corazón, y otro jugador que use ese nombre no lo recibe.
- Las marcas se guardan en el propio miembro (`member.isLeader`, `member.isGoddess`), de modo que viajan con su jugador al reordenar la tabla. Bandera y corazón pueden coexistir.

### Fila de totales

- La tabla de Miembros cierra con un `<tfoot id="allianceMembersFoot">` generado al renderizar, con **tres filas** de siete celdas.

| Fila | Jugador | Clase | Poder | Bajas | Santuario | Actividad | Duelo Alianza |
|---|---|---|---|---|---|---|---|
| Fuerza Total | `Fuerza Total <n>` | Vacío | Poder de todos los no retirados | Bajas de todos | Vacío | Vacío | Vacío |
| Guerreros de Duelo | `<n> Guerreros de Duelo` | Vacío | Poder de los que participan en el duelo | Vacío | Vacío | Vacío | Suma de los puntos |
| Centinelas Activos | `<n> Centinelas Activos` | Vacío | Poder de los activos | Vacío | Vacío | Actividad de los activos | Vacío |

- Las etiquetas se traducen en los doce idiomas: `allianceMembersTotalPlayers`, `allianceMembersTotalActive` y `allianceMembersTotalWarriors`.
- El **orden de las filas** es: fuerza total de la Alianza, guerreros de Duelo y centinelas activos.
- Los recuentos son dinámicos: dependen de los datos de Supabase en el momento de la carga.
- Los **guerreros de duelo** son los miembros con puntos del Duelo estrictamente positivos en la semana consultada: el total se toma de todos los participantes, no de los diez destacados de Grandes Guerreros.
- Los **centinelas activos** son los miembros con `week_active > 0` en la semana ISO actual.
- Los puntos se suman en bruto y se presentan en millones con dos decimales; la actividad ignora los valores nulos.
- Los totales se calculan sobre el conjunto completo, por lo que **no cambian al reordenar** la tabla.

### Lideres fuera de la mini tabla

- Los líderes que **no** aparecen entre los diez grandes guerreros se muestran en un `<tfoot id="allianceWarriorsFoot">`, tras una fila separadora de siete celdas vacías. Sus valores de puntos también usan el espacio antes de `M` (por ejemplo `95.63 M`).
- Cada fila muestra el nombre del jugador, su rol, sus **Puntos de Duelo** y su clase; la donación y la actividad quedan vacías.
- Los **Puntos de Duelo** del pie salen de `alliance_duel.points` de la semana consultada, con el mismo formato de millones que el cuerpo de la mini tabla (espacio antes de `M`, por ejemplo `95.63 M`). Si el jugador no tiene registro de esa semana, muestra `0.00M`; no se busca una semana anterior. Los valores `<= 0` se atenúan.
- La celda del jugador lleva delante del nombre el **distintivo de Badge** (`<span class="alliance-warrior-badge" aria-hidden="true">`), una imagen SVG local (`media/icon/badge.svg`). Es decorativo y no altera el nombre.
- El nombre se toma del listado de miembros, de modo que el jugador aparece con el nombre que declara `alliance_members.name`.
- El orden sigue el del listado de miembros (poder descendente).
- Un líder que ya está en el cuerpo de la tabla **no se repite** en el pie: solo se muestra su rol en la columna correspondiente.

### Tabla de miembros

- La tabla se construye desde la lista `members` de la respuesta de Supabase: una fila por miembro **no retirado**. Los registros que solo existen en la clasificación del Duelo de Alianza **no** generan filas.
- La tabla declara `class="alliance-table alliance-members-table"`. Las clases de celda usan el prefijo `alliance-member-cell-*` y **no se comparten** con la mini tabla de Grandes Guerreros, que usa `alliance-warriors-cell-*`.
- Las **columnas** son: Jugador, **Clase**, Poder, Duelo Alianza, **Donación**, Bajas y Actividad. El campo `id` se conserva solo como identificador interno.
- Las **etiquetas** de las columnas se traducen en los doce idiomas: `allianceColumnRank` dice «Clase».
- Las **columnas numéricas** (Poder, Bajas, Actividad y Duelo Alianza) alinean **celdas y encabezados** a la derecha. Jugador y Clase permanecen a la izquierda.
- Los valores `rank` y `activity` nulos se muestran vacíos, nunca como `0`. La columna **Clase** presenta `rank_label` tal cual llega de la base de datos (`R1`…`R5`): el sitio no antepone ninguna letra ni la recalcula.
- Los **grandes guerreros** (los mismos diez de la mini tabla) llevan delante de su nombre la **bandera negra ⚑** (`U+2691`) en verde `#009922`, mediante la clase `alliance-warrior-flag`. El icono es decorativo (`aria-hidden="true"`).
- La marca se guarda en el propio miembro (`member.isWarrior`), de modo que la bandera sigue a su jugador cuando la tabla se ordena por cualquier columna. Los R5 y los jugadores reservados nunca reciben bandera.
- Cada encabezado es un `<button>` dentro del `<th>`, con `aria-sort` en el `th` (`none`, `ascending` o `descending`).
- **Orden inicial**: la tabla arranca ordenada por **Donación descendente** (`state.sortColumn = "donation"`, `state.sortAscending = false` y `aria-sort="descending"` inicial en `allianceThDonation`), de mayor a menor lo donado (`contribution`). La primera pulsación en Donación la pasa a ascendente; en cualquier otra columna la primera pulsación ordena de menor a mayor y la segunda invierte el sentido.
- El orden usa siempre el valor numérico original, nunca el texto formateado: los números se comparan en bruto y el jugador se ordena con `localeCompare` según el idioma activo.
- Los valores vacíos quedan **siempre al final**, tanto en ascendente como en descendente. El sentido del orden se aplica dentro del comparador (`compareRows`) y **no** invirtiendo la tabla completa: una inversión global subiría las filas sin datos a la cabecera.
- Los empates se resuelven con el orden original del listado.

### Puntos del Duelo de Alianza

- La columna **Duelo Alianza** muestra `alliance_duel.points` expresado en **millones con dos decimales** y el sufijo ` M` precedido de un espacio (por ejemplo `95.63 M`, formato manual vigente de `formatDuelPoints` y `formatPower`). No se usa separador de miles ni formato decimal regional en esta columna.
- La ordenación de esta columna usa los puntos brutos, no los millones redondeados: el redondeo a dos decimales puede igualar valores distintos.
- Los puntos provienen **solo** de la semana ISO anterior. Un jugador sin registro de esa semana muestra `0.00M`, nunca una celda vacía.
- El total de guerreros de Duelo del pie de totales cuenta los miembros con puntos estrictamente positivos.

### Donación

- La columna **Donación** muestra el formato `Donado / Acumulado`: lo donado en miles y lo acumulado en millones, con espacio antes de la unidad, por ejemplo `21.25 K / 0.03 M` (formato manual vigente de `formatDonation`).
- **Donado** es el `daily_tech` del registro más reciente del jugador en `alliance_tech`.
- **Acumulado** es la suma de los `daily_tech` de los **14 registros más recientes** del jugador. El workflow de sincronización conserva ese máximo de 14 filas por `player_id`.
- Un jugador sin registros de tecnología deja la celda **vacía**; nunca se rellena con `0.00 K / 0.00 M`.
- La ordenación por esta columna usa lo donado (`contribution`), no el acumulado, y es el **orden inicial** de la tabla de Miembros (descendente).

#### Colores del texto de Donación

- La celda de **Donación** ya **no** usa `alliance-value-zero`: tiene su propia escala de tres colores en **Miembros y Grandes Guerreros** mediante `donationColorClass(contribution, accumulate)`:

| Clase | Condición | Color |
|---|---|---|
| `alliance-donation-positive` | `contribution > 0` y `accumulate > 0` | `var(--steel-blue-500)` (`#4d7799`) |
| `alliance-donation-accumulate` | `contribution <= 0` y `accumulate > 0` | `var(--gray-text-c)` (`#ccc`) |
| `alliance-donation-zero` | `contribution <= 0` y `accumulate <= 0` | `var(--gray-text-f)` (`#fff`, blanco **intencional** que se funde con el fondo blanco de la tabla) |

- Si `contribution` o `accumulate` es **nulo** (`null`/`undefined`), la celda **no recibe clase de color** y conserva el color base.
- **Excepción del líder R5**: la fila `alliance-member-leader` de Miembros **no** recibe estas clases en JavaScript y además la regla CSS del líder (`.alliance-members-table tbody tr.alliance-member-leader > td`) tiene mayor especificidad que `.alliance-members-table tbody td.alliance-donation-*`. Por tanto su celda de Donación conserva el texto blanco `#fff` sobre fondo rojo `#a31313`, sin atenuado `#ddd`.
- Las reglas CSS se escriben por separado para `.alliance-members-table` y `.alliance-warriors-table` (sin selectores compartidos que mezclen el estilo propio de cada tabla). El pie de líderes adicionales tiene la celda de Donación vacía y no cambia.

### Valores cero o negativos

- Las celdas de Duelo, Bajas y Actividad cuyo valor es **cero o negativo** se atenúan en gris claro `#ddd` con la clase `alliance-value-zero`. Donación usa su propia escala de colores (ver arriba).
- Se atenúan estas columnas:

| Columna | Condición |
|---|---|
| Duelo Alianza (y Puntos de Duelo) | `duelPoints <= 0` |
| Bajas | `kills <= 0` |
| Actividad | `activity <= 0` |

- Un valor **nulo** no se atenúa: la celda queda vacía, que es una cosa distinta que un cero.
- La atenuación se aplica en **Miembros y Grandes Guerreros** (columnas Puntos de Duelo y Actividad). El pie de líderes contiene celdas vacías y no cambia; el pie de totales conserva su estilo.
- La ordenación sigue usando los valores brutos: la clase no altera el orden ni los vacíos al final.
- La regla CSS usa el contexto de la celda (`.alliance-table tbody td.alliance-value-zero`) para imponerse al color base, y una regla específica para la fila del líder R5, que tiene más especificidad: el atenuado también se aplica allí.

### Estado de carga de los datos

- Ambas tablas se alimentan de una única petición a Supabase (`loadData()`). Mientras esa petición está pendiente se muestra una **animación local de carga** con el texto traducible «Cargando datos...» (`allianceLoading`), sin depender de CDNs ni librerías externas adicionales:
  - En `pages/alliance.html`, cada sección (`Grandes Guerreros` y `Miembros`) declara un contenedor propio: `#allianceWarriorsLoading` y `#allianceMembersLoading`, con clase `.alliance-loading`, `role="status"` y `aria-live="polite"`. Cada uno contiene un `<span class="alliance-loading-icon" aria-hidden="true">` (dibujado como fondo `../media/ani/svg/working.svg` en CSS) y un `<span class="alliance-loading-text" data-i18n-text="allianceLoading">` separado, de modo que `app.js` traduzca el texto sin borrar el icono.
  - La clave `allianceLoading` está traducida en los **doce idiomas** en `js/i18n/alliance/i18n.js` (`es`: `Cargando datos...`, `en`: `Loading data...`, etc.).
  - Las dos `<table>` llevan el atributo `hidden` en el HTML inicial para que no se vean cabeceras vacías antes de cargar. Los bloques `.alliance-loading` arrancan visibles.
- `renderTable()` oculta `#allianceMembersLoading` y `renderWarriorsTable()` oculta `#allianceWarriorsLoading` en todas sus salidas (éxito, respuesta vacía y error), de modo que el indicador desaparece tanto al mostrar las filas como al mostrar un mensaje de vacío o de error, y no reaparece al ordenar columnas.
- `.alliance-loading` usa `display: flex` y declara explícitamente `.alliance-loading[hidden] { display: none; }` para que el atributo `hidden` pueda ocultarlo.
- La hoja `css/alliance.css` y el script `js/alliance.js` llevan `?v=20261224` para invalidar la caché del navegador.

### Fechas de actualización

- Bajo la tabla se muestran **dos líneas discretas**, una por origen, con la fecha de actualización de cada uno:
  - `#allianceMembersUpdated`: `membersUpdatedAt`, el `max(updated_at)` de los miembros no retirados.
  - `#allianceDuelUpdated`: `duelUpdatedAt`, el `max(update)` de los registros del Duelo de la semana consultada.
- Las líneas usan la clase `alliance-data-meta`: texto gris `var(--muted)`, tamaño de **8 px** y peso normal.
- La hora se convierte a la **zona horaria del navegador** con `Intl.DateTimeFormat`, sin fijar `timeZone`. La fecha se formatea según el idioma activo.
- Los `timestamp without time zone` de la base de datos están registrados en **UTC-2**, la zona base del proyecto. La función RPC los serializa con el desfase `-02:00` (`2026-12-21T01:30:00-02:00`) sin desplazarlos, de modo que el navegador los muestre en hora local sin mover la marca.
- Si una fecha falta o no es válida, se oculta únicamente la línea correspondiente.

### Datos

- **La fuente de verdad de la Alianza es Supabase**, no los archivos JSON de `db/alliance/`. La subpágina hace una única llamada a la función pública `public.get_uxm_alliance_page()`.
- La respuesta es un único JSON con:
  - `allianceId`, `activityWeekCode`, `duelWeekCode`, `membersUpdatedAt` y `duelUpdatedAt`.
  - `members`: array con `id`, `name`, `rank`, `power`, `kills`, `castle`, `activity`, `active`, `duelPoints`, `donated`, `accumulated`, `role` y `leaderCode`.
- Los archivos de `db/alliance/` quedan como **histórico**: el sitio ya no los carga. No se editan.
- La hoja `css/alliance.css` y el script `js/alliance.js` se cargan con un parámetro de versión (`?v=YYYYMMDD`): sin él el navegador puede servir una copia antigua del script y los encabezados reordenados no coincidirían con los datos.
- El script SQL que crea la API y asegura las tablas base vive en `db/supabase/alliance-public-api.sql`.

### Correspondencia de campos

| Presentación | Origen | Regla |
|---|---|---|
| Jugador | `alliance_members.name` | Se eliminan los caracteres invisibles. |
| Clase | `alliance_members.rank_label` | Etiqueta ya formateada (`R1`…`R5`). La función RPC la devuelve como `rankLabel` y el sitio la muestra tal cual, **sin anteponer la letra**. Si es nula, la celda queda vacía. |
| Rango (interno) | `alliance_members.rank_code` | Viene codificado como **100 + R** (101 = R1 … 105 = R5). La función RPC lo decodifica a 1–5 y lo entrega como `rank`. Solo se usa para **ordenar** por Clase: nunca para reconocer al líder ni para presentar la etiqueta. |
| Rol | `options_code.description` | Se une con `alliance_members.leader` por código. La unión se hace sobre el texto (`o.code::text = m.leader::text`) porque el código y el campo `leader` no siempre comparten tipo. Solo se usa para **mostrar** el rol. |
| Poder | `alliance_members.power` | Millones con dos decimales y espacio antes de `M` (por ejemplo `89.92 M`), precedidos del nivel de Santuario entre corchetes (`[27] 89.92 M`). |
| Bajas | `alliance_members.kills` | Separador de miles del idioma activo. |
| Santuario | `alliance_members.level` | Se muestra entre corchetes delante del poder. |
| Actividad | `alliance_active.week_active` | Solo de la semana ISO **actual** (calculada en UTC). Sin registro, la celda queda vacía. |
| Rol | `options_code.description` | Se une por `alliance_members.leader` = `options_code.code`, filtrando `options = 'leaders'`. |
| Duelo Alianza | `alliance_duel.points` | Solo de la semana ISO **anterior**. Sin registro, los puntos son **0**. |
| Donación | `alliance_tech.daily_tech` | El registro más reciente es lo donado; la suma de los 14 más recientes es el acumulado. |

- La vinculación de Duelo, tecnología y actividad se resuelve en la base de datos por `player_id`. **Ya no hay vinculación por nombre**: las equivalencias de nombres (`-ɯıɯı-` ↔ `-шшш-`, `Yersınıa` ↔ `Yersinia`, etc.) quedan obsoletas para esta subpágina.
- La **semana ISO** se calcula en el servidor, en UTC, y no depende del reloj ni de la zona horaria del visitante. El código de semana tiene el formato `YYSS` (año ISO de dos dígitos + número de semana).
- La semana consultada para el Duelo es la **anterior** a la actual. Si un jugador no tiene registro de esa semana, sus puntos son 0 aunque tenga registros de semanas anteriores: no hay respaldo a semanas previas.
- Los Grandes Guerreros exigen `duelPoints > 0`. Una semana sin clasificación no llena la mini tabla con jugadores a cero.
- Los miembros **retirados** (`retired = true`) quedan fuera de ambas tablas.

### Members activos y totales

- Un miembro es **Centinela Activo** cuando tiene `week_active > 0` en la semana ISO actual. Los demás no retirados son inactivos.
- La tabla de Miembros muestra **primero los activos y después los inactivos**, conservando dentro de cada grupo el orden que entrega la base de datos (poder descendente).
- El pie de totales (`allianceMembersFoot`) tiene tres filas, en este orden:
  1. **Fuerza Total**: todos los miembros no retirados, con su poder y sus bajas.
  2. **Guerreros de Duelo**: los miembros con puntos del Duelo estrictamente positivos, con su poder y la suma de sus puntos.
  3. **Centinelas Activos**: los miembros activos, con su poder y la suma de su actividad.
- Los totales se calculan sobre el conjunto completo, por lo que no cambian al reordenar la tabla.
- Los valores nulos de actividad se ignoran en la suma. La actividad nula se muestra como celda vacía, nunca como `0`.

### Roles de la Alianza

- El rol de cada jugador llega como `options_code.description` a través de `alliance_members.leader`. Los valores se muestran tal como vienen, sin traducir.
- Un jugador sin `leader` válido tiene la columna Rol vacía.
- Los jugadores con rol que **no** aparecen entre los diez grandes guerreros se muestran en el `<tfoot id="allianceWarriorsFoot">`, tras una fila separadora de siete celdas vacías.
- El pie sigue el orden del listado de miembros (poder descendente) y no repite a ningún líder que ya esté en el cuerpo de la mini tabla.
- La celda del jugador del pie lleva delante del nombre el **distintivo de Badge** (`<span class="alliance-warrior-badge" aria-hidden="true">`), una imagen SVG local (`media/icon/badge.svg`).

### API y seguridad

- El navegador llama a `POST https://tcieolcwgisuftkyzuji.supabase.co/rest/v1/rpc/get_uxm_alliance_page` con las cabeceras `apikey`, `Content-Type: application/json` y `Accept: application/json`, y el cuerpo `{}`.
- La función vive en el esquema `public`, que ya está expuesto en Data API: **no hace falta modificar *Settings → API → Exposed schemas*** ni enviar una cabecera `Content-Profile`. **No hay variante en otro esquema**: una sola superficie pública.
- La clave usada es la **Publishable Key** (`sb_publishable_...`). Es pública por diseño: viaja en el código del sitio y solo alcanza lo que los permisos de la base de datos permiten. Se envía en la cabecera `apikey`, **no** como `Authorization: Bearer`, porque no es un JWT.
- La **Secret Key** (`sb_secret_...`) nunca aparece en el repositorio: solo vive en GitHub Secrets para los workflows server-side que escriben en Supabase.
- La petición se hace con `credentials: "omit"`, `referrerPolicy: "no-referrer"`, `cache: "no-store"` y `redirect: "error"`. No se envían cookies ni credenciales, y **no se siguen redirecciones**: la cabecera `apikey` no puede viajar a otro origen.
- La petición se corta con `AbortController` a los 12 segundos (`ALLIANCE_API_TIMEOUT`). En el servidor, la función declara `statement_timeout = '5s'`: el timeout del navegador cancela la espera y este cancela el trabajo en PostgreSQL.
- La respuesta se valida antes de renderizar: `members` debe ser un array acotado y cada fila debe tener los tipos esperados. Un dato malformado invalida la respuesta **completa**: se muestra el error, nunca una tabla a medias.
- Una respuesta que no sea HTTP 200, o cuyo `content-type` no sea JSON, se trata como error: se muestra el mensaje i18n `allianceMembersError` y **no** se muestran datos obsoletos como si fueran actuales.
- En consola se registra solo el código HTTP del fallo. Nunca el cuerpo de la respuesta, la clave ni trazas internas.
- Los textos remotos (nombres, roles) se insertan con `textContent`, nunca con `innerHTML`: no hay superficie de XSS.
- No hay copia local de respaldo. Si la API falla, la página muestra el estado de error y no muestra datos antiguos.

### Aseguramiento de la base de datos

- El script `db/supabase/alliance-public-api.sql` aplica las siguientes medidas:
  - **RLS activo** en `alliance_meta`, `alliance_members`, `alliance_tech`, `alliance_duel`, `alliance_honor`, `alliance_active`, `options_code` y `visitors`.
  - **Sin privilegios directos** para `anon` y `authenticated` sobre esas tablas: en proyectos existentes, las tablas nuevas de `public` reciben todos los privilegios para `anon` (incluidos `insert`, `update` y `delete`), y sin este `revoke` la Data API permite escribir en el proyecto.
  - `service_role` conserva sus privilegios: los workflows de GitHub Actions necesitan escribir.
  - Sin políticas para `anon`: el acceso a las tablas base queda cerrado por completo.
  - Los permisos por defecto de `public` quedan revocados para que las tablas nuevas no se expongan solas.
  - `public.get_uxm_alliance_page()` es `SECURITY DEFINER` con `SET search_path = ''`, `statement_timeout = '5s'` y todas las relaciones cualificadas (`public.alliance_members`, etc.). Es intencionado: permite leer sin conceder `SELECT` sobre las tablas base a los visitantes.
  - **La función se crea bajo el rol `uxm_rpc_owner`**, creado como `nologin noinherit nobypassrls`: nadie puede iniciar sesión con él, no hereda privilegios y **no ignora RLS**. Si el propietario fuera `postgres`, una futura modificación insegura tendría acceso a todo el proyecto.
  - Ese rol solo recibe `SELECT` sobre las **columnas públicas** de las tablas que la función necesita (`player_id`, `name`, `rank_label`, `rank_code`, `power`, `kills`, `level`, `updated_at`, `leader`, …), y las políticas RLS `uxm_rpc_read_*` lo acotan a la Alianza 50358851 y a la familia de roles `leaders`.
  - **La función se crea directamente con `SET ROLE uxm_rpc_owner`** antes del `create or replace function`. Antes de ese `SET ROLE` hay un bloque `do $$` previo que ejecuta `alter function ... owner to uxm_rpc_owner` **solo si** la función ya existía con otro propietario (`v_owner <> 'uxm_rpc_owner'`), para que `create or replace` bajo `uxm_rpc_owner` no falle con `42501: must be owner of function`. Después del `create or replace function` **no** hay ningún `ALTER FUNCTION ... OWNER TO`.
  - La membresía temporal es `with set true, inherit true`: el `inherit true` es indispensable porque `ALTER DEFAULT PRIVILEGES FOR ROLE uxm_rpc_owner` exige que la sesión tenga los privilegios de ese rol, y con `inherit false` falla con `42501: permission denied to change default privileges`. El rol sigue sin `login` ni `bypassrls`, y la membresía se retira al terminar el despliegue.
  - El permiso de `EXECUTE` se revoca de `PUBLIC` y se concede **solo** a `anon`.
- La función devuelve únicamente datos públicos. No expone `uuid`, coordenadas `ll_x`/`ll_y`, avatar, `joined`, `rejoin_count`, la tabla `visitors` ni los historiales de `alliance_honor`.
- CORS está disponible en la Data API de Supabase, pero **no es un control de autorización**. La Publishable Key tampoco evita el scraping: si en el futuro hace falta limitar el abuso de lecturas, la opción es una Edge Function o un proxy con rate limiting, nunca un secreto incrustado en JavaScript.
- Queda pendiente una auditoría puntual del resto del esquema `public` (otras tablas y funciones heredadas) y del Security Advisor del panel: el script solo endurece las tablas que la Alianza usa.
- La escritura de visitas en `public.visitors` se rige por `db/supabase/visitors-api.sql`:
  - `public.visitors` mantiene **RLS activo** y `revoke all on table public.visitors from anon, authenticated`: nadie puede leer, insertar, actualizar ni borrar la tabla directamente por la Data API (`GET` o `POST` a `/rest/v1/visitors` deben seguir devolviendo `401` o `403`).
  - La única vía de inserción pública es la RPC `public.register_uxm_visit(text,text,text,text,text,text,text)` (`returns void`, `security definer`, `set search_path = ''`, `set statement_timeout = '5s'`), creada bajo `uxm_rpc_owner` y con `EXECUTE` concedido **solo** a `anon` (revocado de `public` y `authenticated`).
  - `uxm_rpc_owner` solo recibe `INSERT` sobre las columnas `(page_url, referrer, language, country, browser, device, os, path)` y la política `uxm_rpc_insert_visitors` (`for insert to uxm_rpc_owner with check (true)`). **No tiene `SELECT` sobre `visitors`**, por lo que la función no puede leer visitas existentes. `uuid` y `created_at` usan los defaults `gen_random_uuid()` y `now()` de la tabla.
  - La RPC sanea en servidor (`btrim`, `left` con límite por columna, `nullif(..., '')` para guardar `NULL` en lugar de `""`) y solo acepta `path` que empiece por `/`; si no, retorna sin insertar y sin lanzar error.
  - `country` se calcula **exclusivamente en servidor** desde la cabecera `cf-ipcountry` (inyectada por Cloudflare en el borde de Supabase y leída con `nullif(current_setting('request.headers', true), '')::jsonb`): debe cumplir `^[A-Za-z]{2}$` y se guarda en mayúsculas; si falta o no es válida queda `NULL`. El cliente nunca envía el país y la IP no se almacena en la tabla.
  - Ambos scripts (`alliance-public-api.sql` y `visitors-api.sql`) son ortogonales e idempotentes: reaplicar uno no revoca la RPC del otro.
  - Riesgo residual asumido: la Publishable Key es pública, por lo que un bot externo podría llamar a la RPC directamente e insertar filas (solo escritura de texto acotado; nunca lectura, borrado ni modificación). El límite de 1 fila/día en `localStorage` aplica a navegadores reales, no a clientes maliciosos.

### Aviso de la próxima actividad
- El calendario de Batalla de Supervivencia avisa cuando la **próxima actividad** está por comenzar, sin añadir texto al contador.
- La fila objetivo es siempre la tercera de la tabla, es decir la inmediatamente siguiente a la actual (`rel === 1`, clase `bs-row-third`). La actividad cambia cada 4 horas con independencia del evento que tenga asignado, por lo que el aviso **no** depende del código del evento ni de `bs-dayend`.
- La condición se cumple cuando el tiempo restante es **mayor que 0** y **menor o igual a `01:00:00`** (valores como `T-01:00:00`, `T-00:59:59` o `T-00:13:20`). La ventana se define con la constante `ALERT_WINDOW_SEC = 3600`.
- El contador de esa fila recibe siempre `bs-hl-special` (`var counterSpecial = rel === 1 || (rel > 0 && slot.hlSpecial)`), de modo que el selector del aviso sea aplicable con independencia del evento. Las demás filas futuras conservan su resaltado anterior, ligado al código `SOLDIER`.
- La marca se aplica sobre la **fila** mediante la clase `bs-imminent`, que `tick()` alterna en cada actualización con `classList.toggle()`. La clase desaparece en cuanto el contador sale de la ventana.
- El aviso alcanza las tres primeras celdas de esa fila: `td.bs-counter` (Contador), `td.bs-status` (Estado) y `td.bs-event` (Evento). Las celdas `td.bs-activities` y `td.bs-server` quedan fuera del aviso y conservan su apariencia habitual.
- El estilo vive en `css/daily-activities.css`: texto amarillo `#ffee00`, negrita y fondo que varía suavemente entre escarlata `var(--scarlet)` (`#ff2400`) y escarlata oscuro `#8f1200` mediante la animación `uxm-bs-counter-alert` de `1.8s`. Las tres celdas comparten una única regla, de modo que la animación va sincronizada. El selector usa la clase de la fila (`.bs-schedule tbody tr.bs-next.bs-row-third.bs-imminent > td.…`) y su especificidad supera a las de `.bs-row-third` y `.bs-hl-special`.
- El aviso no modifica el texto del contador: solo su apariencia. Con `prefers-reduced-motion: reduce` la animación se desactiva y se mantiene el fondo escarlata con el texto amarillo.

### Encabezados de sección traducidos

- Los subtítulos de sección que deben traducirse declaran el atributo `data-i18n="<clave>"`.
- `js/app.js` los reconstruye con `applySectionTitles()`, que invoca `setSectionTitle()` y aplica la inicial escarlata mediante `<span class="info-initial">`, igual que el resto de subtítulos.
- `applySectionTitles()` se ejecuta antes de `applyInfoContent()`, que detecta la inicial ya presente y no la duplica.
- La clave i18n `scheduleBattleSurvival` traduce el encabezado «Cronograma Batalla Supervivencia» en los 12 idiomas.
- La clave i18n `scheduleAllianceDuel` traduce el encabezado «Duelo de Alianzas» en los 12 idiomas.
- Los encabezados de la subpágina de tutoriales usan claves propias: `tutorialLearningPriorityTitle` («Aprendizaje Prioritario»), `tutorialTipsTitle` («Dato Práctico») y `tutorialEventsTitle` («Eventos»), presentes en los 12 idiomas.
- Las claves `learningPriority`, `tips` y `events` se reservan para los botones de la portada y no deben reutilizarse para los encabezados: sus textos difieren.

### Textos traducidos con data-i18n-text

- Los textos simples que deben traducirse, como las descripciones de las tarjetas de video, declaran el atributo `data-i18n-text="<clave>"`.
- `js/app.js` los aplica con `applyTexts()`, que sustituye el `textContent` del nodo. No se inserta ninguna inicial escarlata ni se modifica la estructura del párrafo.
- `data-i18n` queda reservado para encabezados con inicial escarlata y `data-i18n-text` para párrafos y textos simples.
- Las descripciones de las tarjetas de video usan `videoTutorialPriority1..3`, `videoTutorialTip1..3` y `videoTutorialEvent1..4`, presentes en los 12 idiomas. El texto español conserva la redacción manual del usuario, incluidos sus términos, cifras y mayúsculas.
- Las descripciones detallan los objetivos, metas y condiciones de cada tutorial y evento. Al traducirlas, deben conservarse los valores del juego: `24H`, `8H`, `25%` a `60%`, `SSR`, `UR`, `Lv.6`, `225M`, `990M`, `150K`, `1.5M`, `MVP 1` y el reino `277`.
- `videoTutorialPriority1` indica **no perder soldados y evitar dar puntos al enemigo**. Cualquier traducción debe conservar esa negación: es el sentido contrario al de una lectura literal de «perder soldados».

### Contenido traducido con data-i18n-html

- Los párrafos que contienen marcado en línea, como las reglas con enlaces, declaran el atributo `data-i18n-html="<clave>"`.
- `js/app.js` los aplica con `applyRichTexts()`, que sustituye el `innerHTML` del nodo.
- Las traducciones de este tipo son **textos locales y controlados**, escritos dentro de los archivos i18n de la página correspondiente; no provienen de ninguna fuente externa. Por eso el uso de `innerHTML` queda acotado a estas claves de contenido estático del sitio.
- El marcado de la traducción conserva la estructura del original: mismas URL de destino y misma clase `link-info` en los enlaces.
- `data-i18n-html` queda reservado a este contenido con enlaces. Para texto plano debe usarse `data-i18n-text`, que no admite marcado.

### Atributos traducidos con data-i18n-title

- Los elementos que necesitan un texto accesible en un atributo declaran `data-i18n-title="<clave>"`.
- `js/app.js` los aplica con `applyTitles()`, que escribe el atributo `title` del nodo.
- Se usa en el botón de limpiar búsqueda `#searchEngineClear` de `pages/strategy.html` con la clave `searchEngineClear`, presente en los 12 idiomas.

### Subpágina de Normas UXM

- La subpágina `pages/rules.html` contiene tres bloques localizables: `.kingdom-content`, `.alliance-content` y `.positions-content`.
- Los encabezados `#rulesKingdom`, `#rulesAlliance` y `#accendingAlliance` declaran `data-i18n` con las claves `rulesKingdomTitle`, `rulesAllianceTitle` y `rulesPositionsTitle`, presentes en los 12 idiomas.
- El contenido se localiza con claves propias:
  - Reino: `rulesKingdomK1` a `rulesKingdomK3`.
  - Alianza: `rulesAllianceA1` a `rulesAllianceA11`, más `rulesAllianceHelp` para el mensaje de ayuda final.
  - Posiciones: `rulesPositionR1` a `rulesPositionR5`, más los roles `rulesRoleDiplomat`, `rulesRoleGoddess`, `rulesRoleRecruiter` y `rulesRoleWarGod` con su texto asociado (`rulesRoleDiplomatText`, etc.).
- Las reglas de la alianza se numeran de **A1 a A11** sin repeticiones. La numeración corregida sustituye a la duplicada A9 anterior.
- Las reglas A4, A5, A6 y A9 contienen enlaces y se localizan con `data-i18n-html`.
- El enlace interno a los tutoriales dentro de A9 usa la ruta relativa `tutorials.html`, nunca una ruta absoluta con `/pages/`, para no romper en los sitios de proyecto de GitHub Pages.
- Las etiquetas `K1`, `A1`, `R1` y las de los rangos son identificadores del juego y no se traducen; los nombres de los roles especiales sí.

### Formulario de contacto

- La subpágina `pages/contact.html` **no incrusta `iframe`**: dentro de `<div class="form-content">` declara únicamente `<p class="form-fallback">` con el enlace `<a class="link-info" id="contactFormLink" data-i18n-text="contactFormOpen" href="https://forms.gle/hMnvZXTBjM81mPsL9" target="_blank" rel="noopener noreferrer">` (edición manual vigente).
- El encabezado `#contactForm` se localiza con `data-i18n="contactFormTitle"` («Formulario de contacto»).
- El enlace abre la URL corta del formulario en una pestaña nueva (`target="_blank"`, `rel="noopener noreferrer"`), con texto localizado mediante `contactFormOpen`.
- Los estilos viven en `css/style.css`: `.form-content` es flex en columna (`align-items: stretch`, `gap: 14px`) y `.form-fallback` queda centrado (`text-align: center`, `margin: 0`). Las reglas `.form-embed` (`max-width: 760px`) y `.form-frame` (`width: 100%`, `border: 0`) se conservan en la hoja aunque el HTML actual no las utiliza, y `contactFormFrameTitle` sigue existiendo en `js/i18n/contact/i18n.js` sin uso en el HTML.
- Al no haber `iframe`, la página **no realiza peticiones a Google Forms al cargar**: solo navega al formulario externo si el visitante pulsa el enlace, sin `fetch` ni peticiones desde JavaScript.

### Bloque de bonos de la alianza

- La tabla de bonos vive en `<div class="bonus-alliance left-content">` y usa `.left-content` (`text-align: left`) para alinear el contenido a la izquierda dentro de la sección centrada.
- El encabezado usa `#bonusAlliance`. La tabla `.info-data` conserva sus estrellas, porcentajes y clases, pero sus filas ya no se escriben en `index.html`: el HTML solo declara `<tbody id="allianceBonusBody"></tbody>`.
- La fuente de verdad de los datos es `window.ALLIANCE_BONUSES` en `js/alliance-bonuses.js`. Cada registro declara `key` (clave i18n), `value` (porcentaje), `level` (nivel numérico o `null`) e `inProgress`. `index.html` carga `js/alliance-bonuses.js` antes de `js/app.js`.
- `js/app.js` genera las filas con `buildAllianceBonuses()`: la estrella `★` en la primera celda (`<th scope="row" aria-hidden="true">`), el porcentaje en la segunda, el nivel en la tercera (con el prefijo `Lv.`, o cadena vacía cuando `level` es `null`) y la etiqueta traducida en la cuarta. El nivel ocupa su propia columna y no se concatena a la traducción, de modo que los datos numéricos no se duplican en los doce idiomas. Las claves repetidas se descartan para no generar identificadores duplicados.
- Las etiquetas de cada bono se localizan con `bonusFastBuild`, `bonusResearchSpeedup`, `bonusCraftingSpeedup`, `bonusFastTraining`, `bonusRallyStats` y `bonusShardExchange`; en `js/i18n/index/i18n.js` estas claves no incluyen el nivel numérico.
- La celda en curso (`#bonusCraftingSpeedup`) conserva la clase `.in-progress`, cuyo pseudoelemento `::after` muestra el estado localizado mediante `attr(data-progress)`. El valor se asigna en `js/app.js` con la clave `bonusInProgress`.
- Los porcentajes y las estrellas no se traducen: son valores numéricos del juego.
- Como las filas se generan con JavaScript, la tabla de bonos queda vacía si el navegador no ejecuta scripts; el resto del sitio aplica el mismo criterio.
- La clave `bonuses` se eliminó con el bloque legado; no debe reintroducirse.
- El contenedor legado `.home-body` y el bloque `.bonus-block` no forman parte del sitio; no deben reintroducirse sin una nueva decisión del usuario.

## Biblioteca Estratégica (subpágina de Estrategia)

### Estructura de la página

- La subpágina `pages/strategy.html` es la **Biblioteca Estratégica**: su título manual vigente es «Biblioteca Estratégica» y su inicial escarlata es la `B`. La clave i18n `pageStrategyTitle` refleja ese texto en los doce idiomas y `pageStrategyLead` conserva la introducción táctica vigente.
- El contenido vive en `<section class="block-content-info">` con tres bloques:
  - `.search-engine-elements`: buscador (izquierda) y árbol de temas (derecha), en una rejilla `row g-4` con dos columnas `col-6 col-lg-6 search-engine-panel`.
  - `.search-engine-topics`: enlaces textuales minimalistas de acceso rápido a cada tema; no usan la apariencia de botones Bootstrap.
  - `.search-engine-contents`: resultado de la búsqueda o contenido del tema seleccionado.
- Los separadores entre bloques son `.line-divider-scarlet`, igual que en el resto del sitio.
- La página carga `../css/style.css` y después `../css/strategy.css`; los estilos específicos de la biblioteca no se duplican en la hoja compartida. Los scripts se cargan en este orden: `../js/i18n.js`, `../js/i18n/strategy/i18n.js`, `../js/app.js` y `../js/strategy.js`. Bootstrap se sigue cargando por CDN.
- La subpágina admite el parámetro `?group=<id>` para abrir un grupo concreto desde la portada: tras renderizar el árbol, `expandGroupFromUrl()` despliega solo ese grupo. No selecciona ningún tema ni lanza una búsqueda, y un identificador desconocido se ignora. El parámetro convive con `?lang=`.

### Datos de la biblioteca

- La fuente de verdad usa una jerarquía de **grupos y temas independientes**:
  - `db/library/index.json` enumera en `files` los manifiestos de grupo.
  - `db/library/hero.json` → «Hero» → `db/library/hero/*.json`.
  - `db/library/rookie.json` → «Novatos» → `db/library/rookie/*.json`.
  - `db/library/kingdom-war.json` → «Guerra de Reinos» → `db/library/kingdom-war/*.json`.
  - `db/library/alliance-duel.json` → «Duelo de Alianza» → `db/library/alliance-duel/*.json`.
- Cada manifiesto de grupo declara:
  - `id`: identificador estable, sin traducir.
  - `order`: posición del grupo en el árbol y los resultados.
  - `updated`: fecha de la última actualización del grupo, en formato `YYYY-MM-DD`.
  - `title`: mapa por idioma (`es`, `en`, `pt`, `it`, `de`, `fr`, `ja`, `ru`, `zh`, `tr`, `pl`, `uk`).
  - `topics`: lista ordenada de rutas relativas a sus archivos de tema.
- Cada tema declara:
  - `id`: identificador estable y único en toda la biblioteca, sin traducir.
  - `order`: posición del tema dentro de su grupo.
  - `updated`: fecha de la última actualización del tema, en formato `YYYY-MM-DD`.
  - `title`, `summary` y `keywords`: mapas por idioma (`es`, `en`, `pt`, `it`, `de`, `fr`, `ja`, `ru`, `zh`, `tr`, `pl`, `uk`). El polaco se declara después de `tr` y el ucraniano siempre al final, después de `pl`, para no alterar el orden de los bloques existentes.
  - `sections`: lista de secciones. Cada sección admite `title`, `paragraphs`, `items` e `image` (`src`, `alt`, `caption`). En `uk` los mapas `title`, `paragraphs` e `items` de cada sección declaran el ucraniano y las listas tienen la misma longitud que en `es` (también `keywords.uk` tiene la longitud de `keywords.es`), conservando las URLs y las etiquetas `<a>`.
- Para publicar un grupo nuevo se crea su manifiesto y su carpeta de temas, y se registra el manifiesto en `index.json`. Para publicar un tema nuevo se crea su JSON en la carpeta del grupo y se añade su ruta a `topics`. No hay workflow ni build automático.
- Los grupos y temas se ordenan por `order` y, en caso de empate, por el título localizado en orden alfabético.
- Un tema sin secciones muestra el mensaje traducido `searchEngineTopicEmpty`.
- El grupo «Novatos» (`db/library/rookie.json`) contiene, en este orden: `onboarding` (5), `rules` (10), `caravan` (20), `incursion` (30), `donate` (40), `rallies` (50) y `treasure-hunter` (70).
- El tema «Equipamiento» (`db/library/hero/equipment.json`) pertenece al grupo «Hero» y no al grupo «Novatos». Su sección «Prioridades de Rareza» incluye la indicación de que para fabricar equipamiento UR se necesita el Taller de Equipamiento Lv.20 y, como requisito previo, el Santuario en Lv.20.
- El tema «Recolección y Reserva» (`db/library/alliance-duel/reserve.json`) conserva el título español «Recolección y Reserva» y lo propaga a los doce idiomas. Su carpeta `sections` sigue vacía, por lo que muestra el mensaje `searchEngineTopicEmpty`.

#### Fecha de actualización

- **Todo grupo y todo tema** declara su campo `updated` con una fecha `YYYY-MM-DD` válida.
- La fecha se actualiza cada vez que se modifica el contenido del archivo: un texto nuevo o corregido, en especial el español, un elemento de sección, un orden, un título o el alta de un tema nuevo.
- El español es la fuente canónica: cuando cambia un texto español, se actualiza la fecha y se propaga el cambio a los demás idiomas.
- La fecha de un grupo se actualiza cuando cambia su título, su conjunto de temas o su orden.
- La fecha se muestra junto al tema (en la ficha completa y en los resultados de búsqueda) y junto al grupo (en el botón del árbol).
- El render usa un elemento semántico `<time datetime="YYYY-MM-DD">` con la fecha formateada en el idioma activo y en UTC, para que la zona horaria del visitante no cambie el día mostrado.
- La etiqueta de la fecha usa la clave i18n `searchEngineUpdated`, presente en los doce idiomas.

### Carga, árbol y búsqueda

- `js/strategy.js` carga `db/library/index.json`, cada manifiesto de grupo y cada tema mediante `fetch` de recursos del **mismo sitio**. No se usan APIs externas ni peticiones CORS a terceros.
- La carga funciona sobre HTTP/HTTPS, incluido GitHub Pages; abrir el HTML directamente como `file://` impide el `fetch` local.
- Un archivo con error no impide la carga del resto: se informa con `searchEngineLoadError`.
- El árbol muestra los grupos como carpetas y los temas como archivos. Las carpetas se expanden o contraen con un botón nativo que actualiza `aria-expanded` y `aria-controls`; empiezan contraídas. El árbol limita su alto a `250px` y permite desplazamiento vertical. Los temas se seleccionan desde su archivo o desde los enlaces textuales de acceso rápido, que expanden automáticamente su grupo.
- El texto se resuelve por idioma activo → inglés → español, con la función `localize()`.
- La búsqueda compara en minúsculas y sin diacríticos latinos (`normalize("NFD")` y el rango `\u0300-\u036f`). Indexa título, resumen, palabras clave, subtítulos, párrafos, listas y textos alternativos de imagen.
- La normalización sustituye además la letra polaca `ł` por `l`, porque no se descompone con NFD. Así una búsqueda por `lodz` encuentra `Łódź`.
- En el ucraniano (`uk`) la búsqueda funciona en cirílico con la misma `normalize()` de minúsculas y NFD, sin sustituciones adicionales: la consulta y el índice reciben exactamente la misma transformación.
- Al escribir, los resultados muestran solo las secciones coincidentes; al elegir un tema (botón o árbol) se muestra el tema completo.
- Todo el contenido de los JSON se inserta con `textContent`: nunca se interpreta HTML procedente de los datos. La única excepción controlada es la etiqueta `<a>`, descrita más abajo.
- Las imágenes se referencian como `media/...` y se sirven con `../` desde la subpágina; se rechazan las rutas con `..` o con esquema externo.

#### Enlaces y medios embebidos en los temas

- El renderizado detecta las URL `http`/`https` dentro de los párrafos y de los elementos de lista de cada sección.
- Las URL válidas se convierten en enlaces `<a class="link-info search-engine-link">` con `target="_blank"` y `rel="noopener noreferrer"`; el resto del texto se mantiene como texto plano. El enlace se construye con nodos DOM, nunca con `innerHTML`.
- Se descartan las URL con protocolo distinto de `http`/`https` y los caracteres de puntuación que quedan pegados al final del enlace.

##### Etiquetas `<a>` dentro del texto

- El texto de los párrafos y de los elementos de lista admite etiquetas `<a>` escritas de dos formas equivalentes:
  - Forma estándar: `<a target='_blank' href='https://ejemplo.com'>Texto</a>`.
  - Forma simplificada: `<a https://ejemplo.com>Texto</a>`.
- Ambas formas se reconstruyen como enlaces funcionales con `href` validado, `target="_blank"`, `rel="noopener noreferrer"` y las clases `link-info search-engine-link`. El rótulo visible es el texto de la etiqueta, sin mostrar el marcado.
- La forma estándar admite comillas simples, dobles o sin comillas, y cualquier orden de atributos.
- Solo se admite la etiqueta `<a>`: cualquier otra etiqueta permanece como texto visible. El rótulo del enlace se interpreta como texto plano, sin HTML anidado.
- El `href` se valida con la misma regla que las URL sueltas, de modo que se descartan `javascript:`, `data:` y otros protocolos. Una etiqueta sin destino válido muestra su rótulo como texto plano, sin enlace.
- Los atributos del autor no se trasladan al enlace: `target` y `rel` se fijan siempre por seguridad y se ignoran atributos como `onclick`.

- Un enlace a YouTube se detecta en los formatos `youtube.com/watch?v=...`, `youtu.be/...`, `/embed/...`, `/shorts/...` y `/live/...`. Solo se acepta un ID de video válido y el reproductor se incrusta con `https://www.youtube-nocookie.com/embed/<ID>`, sin reproducción automática y con carga diferida.
- Un enlace a imagen se detecta por extensión (`.png`, `.jpg`, `.jpeg`, `.webp`, `.gif`, `.svg`). Las remotas solo se admiten por HTTPS y las locales siguen la ruta `media/...`; se rechazan las rutas con `..`.
- Cuando un párrafo o elemento de lista contiene un medio, ese bloque se reparte en dos columnas: `.search-engine-media-row` coloca el medio a la izquierda (`col-12 col-md-5`) y el texto informativo a la derecha (`col-12 col-md-7`). A `768px` o menos las columnas se apilan.
- Un elemento de lista con medio conserva la etiqueta `li` y recibe la clase `search-engine-item-media`, que elimina la viñeta y compensa el sangrado de la lista para que la rejilla quede alineada.
- El medio incrustado conserva el enlace original dentro del texto de la derecha, de modo que sigue siendo accesible sin depender del reproductor.
- El campo `image` de una sección mantiene su comportamiento previo: imagen a la izquierda y texto a la derecha.

### Textos de la interfaz

- Las claves i18n propias viven en `js/i18n/strategy/i18n.js` y existen en los doce idiomas: `searchEngineTitle`, `searchEngineTopicsLabel`, `searchEngineSearchLabel`, `searchEngineSearchPlaceholder`, `searchEngineClear`, `searchEngineTreeTitle`, `searchEngineInitial`, `searchEngineLoading`, `searchEngineLoadError`, `searchEngineNoResults`, `searchEngineResults`, `searchEngineTopicEmpty`, `searchEngineTopicAll` y `searchEngineUpdated`.
- `searchEngineResults` usa el marcador `{count}`, que la página sustituye por el número de coincidencias.

## Subpágina HERO UPGRADE (Mejora de Héroe)

### Estructura de la página

- La subpágina `pages/hero-upgrade.html` es una **copia del diseño de la subpágina Reino**: misma cabecera, menú lateral, portada de subpágina con inicial escarlata, footer, selector de idiomas y Bootstrap por CDN. No carga Three.js ni el plano de la Ciudad Real.
- Carga `../css/style.css` y después `../css/hero-upgrade.css`. Los scripts se cargan en este orden: `../js/i18n.js`, `../js/i18n/hero-upgrade/i18n.js`, `../js/app.js` y `../js/hero-upgrade.js`.
- Usa el tema `subpage-hero-upgrade`, asociado al fondo `media/subpages/reino.svg` declarado en `css/style.css`. Reutiliza la ilustración de Reino en lugar de crear un recurso nuevo.
- El menú la registra en `js/app.js` como `{ file: "hero-upgrade.html", key: "navHeroUpgrade", titleKey: "pageHeroUpgradeTitle" }`, detrás de Biblioteca Estratégica. La clave `navHeroUpgrade` existe en los doce idiomas de `js/i18n.js`.
- El título y la introducción viven en `js/i18n/hero-upgrade/i18n.js` con las claves `pageHeroUpgradeTitle` y `pageHeroUpgradeLead`, presentes en los doce idiomas.

### Secciones

- La página declara tres secciones, cada una con su encabezado traducido mediante `data-i18n`:
  1. **Construcción del Heroe** (`heroUpgradeBuildTitle`): informativa, con tres tarjetas de datos prácticos.
  2. **Ruta Investigación** (`heroUpgradeResearchTitle`): sección funcional con menú lateral de tecnologías y tabla de tecnologías a actualizar.
  3. **Ruta Construcción** (`heroUpgradeConstructionTitle`): informativa, con tres tarjetas sobre los edificios que sostienen la mejora de los héroes.
- Solo **Ruta Investigación** calcula datos. Las otras dos secciones son informativas: no inventan cálculos, tablas ni rutas que el usuario no haya definido.

### Datos de investigación

- Las tecnologías de investigación viven en `db/research/`, una excepción activa al carácter histórico del resto de `db/`.
- **Índice**: `db/research/index.json` enumera los **18** grupos de investigación con la forma `{ "files": [...] }`. El sitio es estático y no puede enumerar una carpeta en tiempo de ejecución, así que cada grupo nuevo se registra en el índice.
- **Índice de edificios**: `db/buildings/index.json` enumera los **42** edificios con la misma forma. Los índices enumeran todos los archivos de su carpeta salvo el propio índice, en orden alfabético.
- **Estructura de un grupo**: cada archivo declara `category`, `group`, `updated`, `summary` y `technologies`. Cada tecnología declara `Id`, `Name`, `Description`, `After`, `MaxLevel` y `Levels`; cada nivel declara `Lv`, `Bonus`, `BonusPercent`, `Cost`, `Time`, `TimeSeconds`, `Requires` y `Power`.
- **Identidad de una tecnología**: se identifica por su `Id`, nunca por su `Name`, porque existen nombres repetidos entre grupos (por ejemplo, `Training Grounds Expansion I` aparece en varios).
- **BOM**: los archivos de `db/` se guardan con BOM. `response.json()` los rechaza, por eso `js/hero-upgrade.js` los **lee como texto** y elimina el BOM antes de `JSON.parse`.
- La carga la realiza `js/hero-upgrade.js`: descarga el índice y luego los 18 archivos en paralelo. Un grupo que falle no impide el resto de la tabla.

### Niveles del jugador

- `db/player/research.json` es la fuente de verdad de los niveles del jugador base y admite esta forma:

  ```json
  {
    "levels": {
      "n10001": 3
    }
  }
  ```

- Cada clave es el `Id` de una tecnología y su valor es el nivel actual. Un archivo **vacío** significa jugador sin niveles registrados: todas las tecnologías parten de Lv.0. No se inventa progreso del jugador.
- Si el archivo no existe, no se puede leer o contiene JSON inválido, la página sigue funcionando con todos los niveles en Lv.0.

### Cálculo de «Tecnologías a Actualizar»

- La tabla muestra **una única fila por tecnología**: su siguiente nivel a aprender.
- El algoritmo es:
  1. Se toma el nivel actual de la tecnología, acotado entre `0` y su `MaxLevel`.
  2. Se calcula `nextLevel = currentLevel + 1`.
  3. Si la tecnología ya alcanzó su `MaxLevel`, **no genera fila**.
  4. Se busca ese nivel dentro de `Levels`; si el nivel no existe en los datos, la tecnología se omite.
  5. La fila muestra `group`, `Time`, `technologies`, `Lv` y `Requires`.
- **Las columnas son exactamente cinco**: `group`, `Time`, `technologies`, `Lv` y `Requires`. `TimeSeconds` es interno y **no tiene columna visible**.
- **`Requires` no filtra filas**: los requisitos de una tecnología se muestran en su columna, aunque no estén cumplidos. Se formatean como `Research Lab Lv.15` y se separan por comas; si no hay requisitos se muestra `—`.
- **Ordenación**: las filas se ordenan por el valor **numérico `TimeSeconds` ascendente**, de menor a mayor tiempo. Nunca se ordenan alfabéticamente por el texto de `Time`, porque `00:05:00` es anterior a `10:00:00` en tiempo real y mayor en orden de texto. Los empates se resuelven de forma determinista por `group`, `technologies` e `Id`.
- Ejemplo de referencia: `Caravan Expansion` (`n10001`) en Lv.3 genera **una sola fila**, la de Lv.4, con `Time` `2d 00:53:20` y `Requires` `Research Lab Lv.15`. No aparecen sus niveles 1, 2, 3 ni 5.

### Menú lateral de tecnologías

- El menú izquierdo muestra **únicamente** el nombre del grupo, el nombre de la tecnología y el campo de nivel actual. No muestra descripciones, bonos, requisitos ni identificadores.
- Cada grupo es un elemento `<details>` con su `<summary>`: el primer grupo aparece abierto y el resto plegados, para acomodar las 348 tecnologías.
- El campo de nivel es un `input type="number"` con `min="0"`, `max` igual al `MaxLevel` y `step="1"`.
- El nivel se modifica con las flechas nativas del control, con las teclas del teclado o con la **rueda del mouse**: la rueda hacia arriba suma un nivel y hacia abajo lo resta. La rueda llama a `preventDefault()` para no desplazar la página.
- El valor siempre queda acotado al rango de la tecnología: un valor escrito fuera de rango se corrige en el propio campo.

### Persistencia de los niveles

- Los niveles modificados por el visitante se guardan en `localStorage` con la clave `uxm.heroUpgrade.researchLevels`.
- La precedencia es: **1)** nivel guardado en este navegador, **2)** nivel del archivo `db/player/research.json`, **3)** Lv.0.
- El sitio **nunca escribe en los JSON**: es un sitio estático en GitHub Pages sin backend.
- Si `localStorage` no está disponible, la página sigue funcionando con los cambios solo en memoria.

### Textos de la interfaz

- Las claves i18n propias viven en `js/i18n/hero-upgrade/i18n.js` y existen en los doce idiomas: `pageHeroUpgradeTitle`, `pageHeroUpgradeLead`, `heroUpgradeBuildTitle`, `heroUpgradeBuildMessage`, `heroUpgradeBuildCard1Label`, `heroUpgradeBuildCard1Value`, `heroUpgradeBuildCard2Label`, `heroUpgradeBuildCard2Value`, `heroUpgradeBuildCard3Label`, `heroUpgradeBuildCard3Value`, `heroUpgradeResearchTitle`, `heroUpgradeResearchMessage`, `heroUpgradeCurrentLevelLabel`, `heroUpgradeColumnGroup`, `heroUpgradeColumnTime`, `heroUpgradeColumnTechnology`, `heroUpgradeColumnLevel`, `heroUpgradeColumnRequires`, `heroUpgradeSummary`, `heroUpgradeLoading`, `heroUpgradeEmpty`, `heroUpgradeError`, `heroUpgradeConstructionTitle`, `heroUpgradeConstructionMessage`, `heroUpgradeConstructionCard1Label`, `heroUpgradeConstructionCard1Value`, `heroUpgradeConstructionCard2Label`, `heroUpgradeConstructionCard2Value`, `heroUpgradeConstructionCard3Label` y `heroUpgradeConstructionCard3Value`.
- Los encabezados de tabla se traducen, pero conservan los nombres de campo canónicos del juego: `group`, `Time`, `technologies`, `Lv` y `Requires`.
- `heroUpgradeSummary` usa los marcadores `{count}` (tecnologías a actualizar) y `{technologies}` (tecnologías registradas).
- Los nombres de tecnología, de grupo y los requisitos provienen del juego y solo existen en inglés: se muestran sin traducir.

## Subpágina Chronometer

### Alcance, presencia en el menú y carga de recursos

- La página vive en `pages/chronometer.html` y **forma parte de `PAGES`** en `js/app.js` como última entrada: `{ file: "chronometer.html", key: "navChronometer", titleKey: "pageChronometerTitle" }`. Aparece al final del menú lateral con enlace `?lang=`, se marca `.active` y `aria-current="page"` cuando el usuario está en ella, y `app.js` rellena `#heroTitle` (con inicial escarlata), `#pageLead` (`pageChronometerLead`) y `document.title`.
- Carga `js/visit-tracker.js` con `defer` en `<head>` igual que el resto de páginas de `PAGES`, además del contador local `#visitCounter` de `app.js`.
- Recursos locales en `pages/chronometer.html`: `css/style.css` y `css/chronometer.css` en `<head>`; scripts al final de `<body>`: `js/i18n.js` → `js/i18n/chronometer/i18n.js` → `js/app.js` → `js/chronometer.js` (más Bootstrap 6 por CDN con SRI).
- **Banners en toda la plataforma**: `js/chronometer.js` también se carga inmediatamente después de `js/app.js` en `index.html` (`src="js/chronometer.js"`) y en las otras 8 subpáginas de `PAGES` (`src="../js/chronometer.js"`). Las **10 páginas completas** muestran los banners de Chronometer estén o no iniciados desde esa página. La única excepción es el stub `pages/actividades-diarias.html`, que por contrato no carga scripts ni hojas de estilo y redirige de inmediato.
- `js/chronometer.js` distingue el contexto mediante `hasChronometerPage` (presencia simultánea de `#toolsTimeSection`, `#toolsTimeDisplay`, `#chronometerAlarmDisplays`, `#chronometerTimerDisplays` y `#chronometerPlayerName`):
  - **En cualquier página completa** crea (si no existe) el contenedor `<div id="chronometerBanners" class="chronometer-banners">` como hijo directo de `document.body`, construye los 5 banners y actualiza su estado desde `localStorage` en vivo.
  - **Solo en `chronometer.html`** construye las tarjetas, los displays de columna, la barra de estado de avisos (`.chronometer-alerts-bar`), la etiqueta «Hora de Activación», el `<select>` de jugador y hace `loadPlayerDictionary()`, y es la única página donde se solicita permiso de `Notification`. En el resto de páginas **no hace `fetch` al diccionario** ni pide permisos, y muestra el nombre guardado en la instantánea (`startedPlayerName`).
- Portada de `chronometer.html`: `<section class="subpage-content subpage-chronometer" id="content">` sin SVG propio (usa el fondo base `#082f3a` de `#content.subpage-content`, su capa de contraste y el rayo de `app.js`). Título e introducción los gestiona `app.js` por pertenecer a `PAGES` (`chronometer.js` no escribe en `#pageLead`).
- **i18n separado entre núcleo y página**:
  - En `js/i18n.js` (núcleo en los 12 idiomas) están `chronometerTimerReasons`, `chronometerAlarmReasons`, `chronometerCompleted` («COMPLETADO»), `chronometerExtraFinished` (**«FINALIZADO» en español**, solo la palabra; el prefijo `+ ` es literal, por lo que el estado final se muestra como **`+ FINALIZADO`**; los demás idiomas conservan `FINISHED`, `TERMINADO` en `pt`, `TERMINÉ`, etc.), `chronometerAlarmAlertTitle` (título del toast nativo de los 5 min previos, al que el JS antepone el literal de marca `"UXM · "`) y `navChronometer`, porque los banners y el toast se muestran en páginas que no cargan el i18n de Chronometer. El prefijo `Player ` de los temporizadores es literal en todos los idiomas. El respaldo literal `"TERMINADO"` dentro de `formatAlarmExtraText` y de `renderAll` (`T.chronometerExtraFinished || "TERMINADO"`) se mantiene intacto como respaldo defensivo; el texto visible en español proviene de `chronometerExtraFinished = "FINALIZADO"`.
  - En `js/i18n/chronometer/i18n.js` están `pageChronometerTitle`, `pageChronometerLead`, `toolsTimeBuildTitle`, `toolsTimeBuildMessage` (español manual exacto del HTML, aplicado vía `data-i18n`/`data-i18n-text` por `app.js`), `chronometerAlarmsTitle` («Alarmas (2)»), `chronometerTimersTitle` («Temporizadores (3)»), `chronometerPlayerLabel`, `chronometerPlayerPlaceholder`, `chronometerHoursLabel`/`MinutesLabel`/`SecondsLabel`, `chronometerReasonLabel`, `chronometerActivationTimeLabel` («Hora de Activación»), `chronometerCountdownLabel` («Cuenta Regresiva»), `chronometerStart` («Iniciar»), `chronometerCancel` («Cancelar») y las 6 claves de la barra de avisos (`chronometerSoundOn`, `chronometerSoundOff`, `chronometerEnableNotifyBtn`, `chronometerNotifyStatusActive`, `chronometerNotifyStatusPending`, `chronometerNotifyStatusBlocked`). Ninguna clave se duplica entre núcleo y página. En `ru` y `uk` tanto las claves del payload de avisos como las de la barra van en **cirílico puro sin palabras latinas de 3+ letras** (regla verificada por tests) y `uk` sin letras exclusivas del ruso.
  - Los textos que crea `chronometer.js` se leen de `window.I18N[document.documentElement.lang]` al iniciar (ya resuelto por `app.js`); el cambio de idioma del sitio recarga la página con `?lang=` y vuelve a pintar los banners en ese idioma.

### Estructura, columnas y selector de jugador

- Se conservan los contenedores manuales `<div class="toolsTime-display" id="toolsTimeDisplay">` (nace con atributo `hidden` en el HTML) y `<div class="toolsTime-section" id="toolsTimeSection">`, ambos dentro del mismo `<section class="block-content-info">`.
- Dentro de `toolsTime-section` hay una rejilla `.chronometer-columns` de dos columnas:
  - **Izquierda, Alarmas**: `<section class="chronometer-column chronometer-column-alarms">` con `#chronometerAlarmsList` y **2 tarjetas apiladas**.
  - **Derecha, Temporizadores**: `<section class="chronometer-column chronometer-column-timers">` con **un `<select>` compartido** `<select id="chronometerPlayerName" class="chronometer-player-select">` (con `<label>` `chronometerPlayerLabel`) y `#chronometerTimersList` con **3 tarjetas apiladas**.
- **Poblado del `<select>` de jugador** (solo en `chronometer.html`) desde `../db/alliance/dictionary/dictionary-players.json` con la única llamada `window.fetch(PLAYERS_DICTIONARY_URL, { cache: "no-cache" })` de `chronometer.js` (JSON local en `db/`; sin URLs externas, `XMLHttpRequest`, secretos ni `innerHTML`):
  - Primera `<option value="">` con `chronometerPlayerPlaceholder`; después una opción por jugador en **el orden original del archivo**, `value = player_id` (string) y etiqueta `name` mediante `textContent`.
  - `normalizePlayerDictionary` transforma a `{ name, playerId }` y elimina entradas inválidas o duplicadas por `player_id`. `populatePlayerOptions()` aplica el `playerId` restaurado al `<select>`; si ya no existe o falló el `fetch`, queda `selectedIndex = 0` (placeholder) y `selectedPlayerId` se sincroniza con lo visible.

### Tarjetas e Hora / Minuto / Segundo (rueda y teclado)

Estructura unificada de cada tarjeta generada por `buildSlotCard` (`<article class="chronometer-card" id="chronometer-card-<slotId>">`), idéntica en composición para Alarma y Temporizador:

1. **Cabecera `<div class="chronometer-card-header">`** (`display: flex; align-items: center; justify-content: space-between`):
   - Primero `<p class="chronometer-group-label" id="chronometer-group-label-<slotId>">` con la etiqueta del grupo: **`chronometerActivationTimeLabel` («Hora de Activación»)** en Alarmas y **`chronometerCountdownLabel` («Cuenta Regresiva»)** en Temporizadores.
   - Después `<span class="chronometer-slot-badge" aria-hidden="true">` con prefijo de tipo: **`A1`, `A2`** en Alarmas y **`T1`, `T2`, `T3`** en Temporizadores.
2. **Grupo de tiempo** con tres `.chronometer-time-field` (`<label class="chronometer-time-label">` + `<input type="number" class="chronometer-time-input">` con `min="0"`, `step="1"`, `inputmode="numeric"` y valor inicial `0`):
   - **Alarma**: `<div class="chronometer-time-block"><div class="chronometer-time-group" role="group" aria-labelledby="chronometer-group-label-<slotId>">…</div></div>` (usa `aria-labelledby` hacia el `<p>` del header).
   - **Temporizador**: `<div class="chronometer-time-group">…</div>` directo en la tarjeta (sin `.chronometer-time-block` ni `role="group"`).
3. **Etiqueta de motivo** `<label class="chronometer-reason-label" for="chronometer-reason-<slotId>">Motivo</label>` **directa en la tarjeta** (`display: block`), justo encima de `.chronometer-card-actions` (ya no va dentro de `.chronometer-reason-field`).
4. **Fila de acciones `<div class="chronometer-card-actions">`** con exactamente dos hijos en orden:
   - `<div class="chronometer-reason-field"><select class="chronometer-reason-select" id="chronometer-reason-<slotId>">…</select></div>` (contiene únicamente el `<select>`).
   - `<button type="button" class="chronometer-start-btn" id="chronometer-start-<slotId>">` (**Iniciar** / **Cancelar**) como **hijo directo** de `.chronometer-card-actions` en ambos tipos de tarjeta, sin `<div>` envolvente.

- **Temporizadores (duración, sin cambios respecto al comportamiento aprobado)**:
  - `max` `100` / `59` / `59` y ajuste con `stepTimeParts(parts, unit, delta)` (`maxHour` por defecto `100`) y `normalizeTimeParts` (acarreo de segundos/minutos y saturación en `100:59:59`).
- **Alarmas (Hora de Activación local del dispositivo)**:
  - El input de hora tiene `max="23"` (`ALARM_MAX_HOURS = 23`) y los de minuto/segundo `max="59"`. Rueda y flechas usan `stepTimeParts(..., 23)` (`00:00:00` mínimo, `23:59:59` máximo sin retroceso al incrementar en el tope) y la escritura manual se normaliza en `change`/`Enter`/Iniciar con `normalizeAlarmTimeParts` (acarreo y saturación en `00:00:00`–`23:59:59`).
  - La H/M/S ingresada es una **hora del día** en la **hora local del reloj del dispositivo**, no una duración.
- **Rueda del mouse en ambos tipos**: listener con `{ passive: false }` que solo actúa con el input enfocado (`document.activeElement === input`), hace `evt.preventDefault()` y ajusta `deltaY < 0` sumando y `deltaY > 0` restando (`deltaY === 0` se ignora). Sin foco la página se desplaza con normalidad. `ArrowUp`/`ArrowDown` aplican el mismo ajuste con foco; `Enter` normaliza y desenfoca. Editar H/M/S mientras corre una cuenta no altera el aviso activo hasta volver a iniciar tras cancelar.
- Motivos (claves estables guardadas; textos traducidos en `js/i18n.js`):
  - **Temporizadores** (`chronometerTimerReasons`): `opsSecPersonal` («OpsSec Personal»), `opsSecAllianceHelp` («Ayuda OpsSec Alianza»), `caravanRegular` («Caravana Regular»), `caravanCommercial` («Caravana Comercial»).
  - **Alarmas** (`chronometerAlarmReasons`): `bonus50Construction` («Bono 50% Construcción»), `bonus50Research` («Bono 50% Investigación»), `bonus25Soldiers` («Bono 25% Soldados»), `bonus100Production` («Bono 100% Producción») y `bonus60Multiple` («Bono 60% Multiple»).

### Cálculo de activación de alarmas (`nextLocalActivationTimestamp`)

Al pulsar **Iniciar** en una tarjeta de alarma en reposo se calcula `endAtMs = nextLocalActivationTimestamp(alarmParts, now)` en hora local del dispositivo (`new Date(año, mes, día, h, m, s, 0)`):

- Si hoy a esa `HH:MM:SS` **todavía no ha pasado**, la alarma se programa para **hoy** a esa hora.
- Si **ya pasó hoy** o coincide exactamente con el segundo actual (`candidateMs <= nowMs`), se programa para **mañana** a esa misma `HH:MM:SS` (`candidate.setDate(candidate.getDate() + 1)`), siempre en el futuro.
- **`00:00:00` es una hora válida** en alarmas (medianoche de la próxima ocurrencia): no se aplica la regla de «cero = no hacer nada» de los temporizadores.
- Al recargar la página o sincronizar desde otra pestaña, los inputs de una alarma con `endAtMs > 0` se restauran con `timeOfDayPartsFromTimestamp(endAtMs)` (su hora local `HH:MM:SS` de activación), mientras que los de un temporizador se restauran desde `secondsToParts(configuredSeconds)`.

### Ciclo de vida por fases (`slotPhase`), displays y banners

La fase se deriva con `slotPhase(endAtMs, nowMs)` (`idle` si `endAtMs <= 0`, `running` si `endAtMs > nowMs`, `done` si `endAtMs > 0` y `endAtMs <= nowMs`). En `chronometer.html` el display y el banner se actualizan desde el mismo array `slots` en cada `renderAll()`, y en el resto de páginas los banners siguen la misma fase sobre los mismos datos persistidos. Ningún aviso se auto-oculta al terminar.

1. **Reposo (`idle`)**:
   - Display de la ranura y su banner llevan `hidden` (si no hay displays visibles, `#toolsTimeDisplay` también recibe `hidden` para no dejar hueco). Botón en **Iniciar** sin `.is-danger`.
   - Pulsar **Iniciar** en un temporizador fija `endAtMs = now + totalSec * 1000` y captura `configuredSeconds`, `startedPlayerId` (del `<select>` compartido) y `startedPlayerName` (del diccionario). Con `00:00:00` no hace nada. En una alarma fija `endAtMs` con `nextLocalActivationTimestamp` (ver arriba) sin `playerId`/`playerName`.

2. **Activo (`running`, `rem > 0`)**:
   - Sin regla de ocultar en el último segundo. Banner y display en azul cielo (`#1e96e0`) y texto blanco; al entrar en **`isAlertWindow` (`0 < rem <= 300`, 5 minutos)** ambos reciben **`.is-alert`** (fondo **amarillo rey `#ffd700`**, texto **rojo `#d40000`** en negrita) y la tarjeta marca borde izquierdo rojo (`is-alert` y `is-running` en activo).
   - En `running` ni banner ni display son cerrables por clic: no tienen `.is-dismissible`, `pointer-events` del banner es `none`, y `canDismissSlot` devuelve `false`.
   - **Temporizador**:
     - Display grande `T-HH:MM:SS` y debajo `Player <nombre>: <motivo>` (`startedPlayerName` guardado con respaldo al diccionario por `player_id`; si no hay nombre `Player -: ...`).
     - Banner: `T-HH:MM:SS · Player <nombre>: <motivo>`.
   - **Alarma**:
     - Display grande (`chronometer-display-time`): **`⚐ HH:MM:SS`** con la **hora exacta de activación local** (`formatAlarmClock(endAtMs)` incluye horas, minutos y segundos).
     - Display pequeño (`chronometer-display-detail`): **`HH:MM:SS · <motivo>`** con la **cuenta regresiva calculada** (`formatAlarmRunningDetail(rem, reasonText)`).
     - Banner: **`⚐ HH:MM:SS · <motivo>`** con el remanente calculado (`formatCountdown(rem, "alarm")` + ` · ` + motivo).

3. **Finalizado (`done`, `now >= endAtMs`)**:
   - Permanece visible de forma persistente (limpieza de avisos con más de 24 h al leer `localStorage`) hasta cierre manual o botón Cancelar. Botón en **Cancelar** con clase **`.is-danger`** (fondo/borde `var(--alert)` rojo `#df1b1b`, texto `#fff`, `hover`/`focus-visible`/`:active` `#b41414`). Fuera de `running` se retiran `is-alert` e `is-running`.
   - **Temporizador finalizado**:
     - Texto **`COMPLETADO`** (`chronometerCompleted`): display `COMPLETADO` + `Player <nombre>: <motivo>` debajo; banner `COMPLETADO · Player <nombre>: <motivo>`.
     - Clase `.is-completed` con animación `uxm-chronometer-completed` (`1.8s ease-in-out infinite`, pasos discretos `0%, 49.99%` / `50%, 100%`): en cada elemento el `@keyframes` resuelve `var(--chronometer-green)` y `var(--chronometer-green-dark)` según su contenedor. En los **displays** (tokens editados manualmente por el usuario en `css/chronometer.css`) usa fondo `#00ff26` y texto/fase oscura `#004b6e` alternando con fondo `#004b6e` y texto `#fff`; en los **banners** (variables de `.chronometer-banners` en `css/style.css`) mantiene fondo verde `#38b54a` con texto `#063b16` y fondo `#063b16` con texto `#fff`. Es clicable de inmediato (`.is-dismissible` activo).
   - **Alarma finalizada (cuenta extra de 5 minutos con cierre bloqueado y cierre en `+ TERMINADO`)**:
     - Al cumplirse la Hora de Activación arranca `extraAlarmRemainingSeconds(endAtMs, nowMs)` (`EXTRA_ALARM_SECONDS = 300`) con formato **`+ HH:MM:SS`**: baja de **`+ 00:05:00`** hasta **`+ 00:00:01`**. Al completarse los 5 minutos (`extraRem === 0`), el texto cambia a **`+ TERMINADO`** (prefijo literal `"+ "` + palabra traducida `T.chronometerExtraFinished`, compuesto por la función pura **`formatAlarmExtraText(extraRemainingSec, finishedWord)`**, con respaldo `"TERMINADO"`) y permanece en `+ TERMINADO` sin cambiar de texto hasta cerrarse.
     - Mientras baja: display grande `+ HH:MM:SS` y motivo debajo, banner `+ HH:MM:SS · <motivo>`. Al terminar: **display grande `+ TERMINADO`** (con motivo debajo) y **banner `+ TERMINADO · <motivo>`**.
     - Clase **`.is-alarm-finished`** durante toda la fase `done` de alarma con animación `uxm-chronometer-alarm-finished` (`1.8s ease-in-out infinite`): fondo **rojo `#e32626`** alternando con `--chronometer-red-dark` (en displays el valor manual del usuario **`#b11800`**; en banners el valor de `style.css` `#8f1200`) y **texto blanco** constante.
     - **Bloqueo de cierre durante los 5 min**: mientras `0 < extraRem` (`+ 00:05:00` … `+ 00:00:01`) **no** se aplica `.is-dismissible` (el banner mantiene `pointer-events: none` y sin `cursor: pointer`), ni `role="button"` ni `tabindex`, y el clic/`Enter`/Espacio en banner o display se ignora (`dismissIfDone` solo actúa si `canDismissSlot(kind, endAtMs, Date.now())` es `true`). En ese intervalo **la única forma de cerrar la alarma es el botón Cancelar de esa alarma específica** en `chronometer.html` (accesible desde cualquier página gracias a la entrada de menú). Tampoco se cierra sola al llegar a cero.
     - **Al mostrarse `+ TERMINADO` (`extraRem === 0`)**: se activa **`.is-dismissible`** en banner y display, con `role="button"` y `tabindex="0"` (`setDoneInteractivity`): desde ese instante **el usuario puede cerrarla haciendo clic (o `Enter`/Espacio) en el banner de cualquier página o en el display**, o con **Cancelar** en la tarjeta. Sigue visible en `+ TERMINADO` hasta que lo cierre.

### Cierre manual por clic o teclado (`canDismissSlot` y `.is-dismissible`)

- Regla pura única `canDismissSlot(kind, endAtMs, nowMs)`: para `timer` vale `slotPhase(...) === "done"`; para `alarm` exige además `extraAlarmRemainingSeconds(endAtMs, nowMs) === 0`. `dismissIfDone` y el `keydown` de `Enter`/`" "` la consultan antes de resetear (y solo llaman `preventDefault()` en teclado cuando realmente se cierra).
- Los estados visuales (`.is-completed`, `.is-alarm-finished`) se encargan únicamente de color y animación; la interactividad de cierre se controla **solo** con `.is-dismissible` (`pointer-events: auto; cursor: pointer` en banner y `cursor: pointer` en display, más foco visible con `outline: 2px solid #ffbf47; outline-offset: -2px`). `role="button"` y `tabindex="0"` se aplican y retiran de forma síncrona con `.is-dismissible`, sin `aria-label` que oculte el texto.
- Al cerrar un aviso por clic o teclado, `dismissIfDone` resetea la ranura, guarda estado, refresca y, si existe la tarjeta en esa página, devuelve el foco a `startBtn.focus()`. Si se cierra por teclado en una página sin tarjetas de Chronometer, el foco se lleva al botón del menú `#navToggle` para no dejarlo perdido en `body`.

### Banners fijos justo debajo del navbar (globales)

- El contenedor `#chronometerBanners` (`.chronometer-banners`) es hijo directo de `<body>`, fuera de `<main>` (en páginas sin él en el HTML lo crea el script y lo añade a `document.body`).
- Se muestra **un `.chronometer-banner-item` por ranura en fase `running` o `done`**, apilados en orden de `SLOT_DEFS` (`alarm-0`, `alarm-1`, `timer-0`, `timer-1`, `timer-2`). Los ocultos llevan `hidden` (`.chronometer-banner-item[hidden] { display: none; }`).
- Cada banner tiene `position: fixed; left: 0; width: 100%; height: 32px; z-index: 35` (por debajo de `.topbar` 40, `.nav-backdrop` 50 y `.nav-panel` 60, de modo que el menú lateral abierto y su fondo quedan por encima de los banners) y `top` inline = `Math.round(alturaRealDeTopbar) + indiceVisible * 32` px, donde `indiceVisible` solo cuenta banners visibles. La altura de `.topbar` se mide con `getBoundingClientRect()` al iniciar, en `load`, en `resize` y con `ResizeObserver` si existe (respaldo `54px`).
- El texto va en `<span class="chronometer-banner-text">` en una sola línea truncada con ellipsis y `font-variant-numeric: tabular-nums`.

### Distribución de displays y ancho de columna (solo Chronometer)

- Dentro de `#toolsTimeDisplay` hay `.chronometer-display-columns` con `#chronometerAlarmDisplays` (izquierda, `.chronometer-display-alarm`) y `#chronometerTimerDisplays` (derecha, `.chronometer-display-timer`).
- `.chronometer-display-columns` usa las mismas pistas y gap que `.chronometer-columns` (`repeat(2, minmax(0, 1fr))`, `gap: 24px`, `align-items: start`) para que **cada display tenga exactamente el ancho de su columna de tarjetas** (además `width: 100%`). En el corte de tablet `768px` ambas rejillas pasan a `minmax(0, 1fr)` (alarmas arriba, temporizadores debajo).
- Los displays tienen IDs `chronometer-display-<slotId>` y los banners `chronometer-banner-<slotId>`.

### Reloj, intervalo inteligente, persistencia y sincronización entre pestañas/páginas

- `remainingSeconds(endAtMs, nowMs) = max(0, ceil((endAtMs - nowMs) / 1000))` calcula por marca de tiempo absoluta: al navegar entre páginas del sitio (recarga completa) los conteos continúan exactos sin perder segundos.
- Un único `setInterval` de `1000` ms por pestaña solo existe cuando `needsInterval(now)` es `true` (alguna ranura en `running` o alguna alarma en `done` con `extraRem > 0`). Cuando todo está en reposo, `COMPLETADO` o el estado final de alarma (`+ FINALIZADO` en `es`, `+ TERMINADO` en respaldo interno / otros idiomas según clave) estático, el intervalo se apaga solo (el último `tick` ya dejó pintado el texto final y `.is-dismissible` y **ejecutó `evaluateAndEmitAlarmCues()` entre `renderAll()` y `syncInterval()`**, por lo que el *Game Over* suena justo en la transición antes de que el intervalo se apague) y las animaciones de fondo siguen en CSS puro. Al apagar el intervalo no se reescribe `localStorage`, evitando sobrescribir datos recién guardados por otra pestaña. `evaluateAndEmitAlarmCues()` también se llama tras `syncFromStorage()` (cubierto al volver a la pestaña con `visibilitychange` y al recibir `storage`) y tras el `restoreState()` inicial.
- Estado persistido en `localStorage` bajo **`uxmChronometerStateV2`** (misma clave, retrocompatible): `{ playerId, soundEnabled, slots: { [slotId]: { endAtMs, configuredSeconds, reasonKey, startedPlayerId, startedPlayerName, notifiedEndAtMs, fireballStepIndex, activationSoundEndAtMs, finishSoundEndAtMs } } }` (con `try/catch` para funcionar en memoria si está bloqueado; nunca escribe archivos en `db/`). `sanitizeStoredState` valida longitudes (`playerId`/`startedPlayerId` ≤ 30, `startedPlayerName` ≤ 40), `reasonKey` permitido, `endAtMs` positivo y antigüedad menor de 24 h, y rellena los campos nuevos con valores por defecto seguros: `soundEnabled = true` (salvo `false` explícito), `notifiedEndAtMs`/`activationSoundEndAtMs`/`finishSoundEndAtMs` en `0` (solo conserva números finitos `> 0`) y `fireballStepIndex` en `-1` (acotado al rango `-1`…`13`).
- **Sincronización en vivo entre pestañas abiertas** (`syncFromStorage`): cada contexto escucha `window` `storage` (`evt.key === STORAGE_KEY` o `evt.key === null`) y además relee al volver a la pestaña (`visibilitychange` con `!document.hidden`). `readStoredRaw()` devuelve `undefined` cuando `localStorage` está **bloqueado** (lanza excepción) o el JSON está corrupto, frente a `null` cuando simplemente no hay clave guardada: `syncFromStorage()` **ignora `undefined`** para que un fallo de almacenamiento nunca borre las cuentas activas en memoria (siguen funcionando en memoria en esa pestaña). Cuando la lectura es válida aplica el estado saneado a las 5 ranuras (reseteando a `idle` las que ya no estén en `clean.slots`, por ejemplo canceladas o cerradas en otra pestaña), refresca `renderAll()` y `syncInterval()` y actualiza los inputs/selects de tarjeta **sin pisar el campo que tenga el foco**. En el `<select>` de jugador, si el id guardado aún no tiene `<option>` cargada (durante el `fetch` o si falla), se fuerza `selectedIndex = 0` para que se vea el placeholder en vez de una caja en blanco, sin perder `selectedPlayerId` en memoria para cuando lleguen las opciones. Como `localStorage` se comparte por origen, al recargar o navegar a cualquier otra página los banners ya aparecen actualizados.
- **Escritura fusionada por ranura (`saveState(changedSlotId)`)**: cada acción guarda indicando qué cambió (`saveState(slot.id)` al iniciar/cancelar/cerrar o cambiar motivo de una tarjeta; `saveState("playerId")` al cambiar el `<select>` de jugador). La función relee y sanea `localStorage` y solo sobrescribe esa ranura (o solo `playerId`), conservando del almacenamiento el resto de ranuras activas y el `playerId` que no se estaban modificando aquí: dos pestañas que inicien cuentas distintas casi a la vez no se pisan sus ranuras ni `playerId`. Tampoco se llama a `saveState` al apagar el intervalo ni al sincronizar desde almacenamiento (evita bucles de escritura entre pestañas).

### Avisos sonoros 8 bits y toast nativo de 5 minutos (solo Alarmas A1/A2)

Alcance exclusivo de `kind === "alarm"` (`alarm-0` y `alarm-1`, tarjetas A1 y A2). Los **Temporizadores (T1–T3) nunca emiten sonidos 8 bits ni toast nativo**: conservan únicamente su aviso visual actual. Todo el sonido se **sintetiza en el navegador con Web Audio API**: no hay `<audio>`, ni archivos `.mp3`/`.wav`/`.ogg`, ni descargas de audio externas, ni `fetch` adicional (sigue habiendo una única llamada `fetch` local al diccionario).

#### Coreografía por fases

| Momento exacto | Fase en código | Sonido emitido | Toast nativo del SO |
|---|---|---|---|
| **De 5 a 1 min antes de activarse** (ventana amarilla `.is-alert`) | `running` con `0 < rem <= 300` | **Fireball doble** (2 pew seguidos) en los hitos `rem` de `ALARM_FIREBALL_STEPS_SEC`: **300, 270, 240, 210, 180, 150, 120, 90** s (cadencia de **30 s**) | **1 solo toast** al entrar en la ventana (`0 < rem <= 300`), solo si el permiso ya está concedido |
| **Último minuto antes de activarse** | `running` con `0 < rem <= 60` | **Fireball doble** en los hitos **60, 50, 40, 30, 20, 10** s (cadencia de **10 s**) | Ninguno adicional |
| **Activación de la alarma** (inicio de la cuenta extra `+ 00:05:00`) | `running` → `done` con `extraRem > 0` | **Castle Complete Theme** (melodía `square` duty 50 % + bajo `triangle`), 364 frames a 60 fps = **6,0667 s**, **1 sola vez** | **Ninguno** (solo sonido) |
| **Fin de la cuenta extra de 5 min** (aparece `+ FINALIZADO` en español) | `done` con `extraRem === 0` | **Game Over Theme** (melodía `square` duty 50 % + bajo `triangle`), 216 frames a 60 fps = **3,6 s**, **1 sola vez** | **Ninguno** (solo sonido) |

- Funciones puras de selección (en `window.UxmChronometer`): `selectNextFireballStep(remSec, lastPlayedIndex)`, `collectDueAlarmCues(slots, nowMs)` (como mucho **1 aviso sonoro por ranura y evaluación**), `selectDueAlarmToasts(slots, nowMs)`, `voiceTotalFrames`, `buildVoiceTimeline(notes, fps)`, `buildAlarmAlertContent(reasonText, remainingSec, titleText)` y `isCuePatchFresh(slotState, patch)`.
- **Anclaje a tramos cruzados (`selectNextFireballStep`)**: devuelve el índice mayor `i` tal que `STEPS[i] >= rem` solo si es mayor que `fireballStepIndex` (índice del último tramo sonado, inicial `-1`). Si Chrome ralentiza `setInterval` en segundo plano o el usuario recarga en mitad de la ventana, **no suenan ráfagas acumuladas de hitos pasados**: suena como máximo el tramo actual (si no había sonado ya). Tras el hito `10` s ya no hay más Fireball antes de activar; al activarse (`rem = 0`) ya no suena Fireball.
- **Prioridad `finish` sobre `activation` si el equipo durmió varios minutos**: en fase `done`, si `extraRem === 0` y falta marcar cualquiera de los dos hitos largos, solo se emite `finish` y el parche persiste **ambas** marcas (`finishSoundEndAtMs` y `activationSoundEndAtMs`), evitando un *Castle Complete* a destiempo seguido de *Game Over* al despertar.

#### Síntesis 8 bits Web Audio

- `AudioContext` perezoso (`window.AudioContext || window.webkitAudioContext`) → `GainNode` maestro → `DynamicsCompressorNode` (si el navegador lo soporta) → `destination`. Sin compresor si la implementación no lo expone, con conexión directa.
- **Melodía**: osciladores `osc.type = "square"` (onda cuadrada al **50 % de duty**, idéntico al byte de envolvente NES `%10xxxxxx` verificado) con volumen pico `SFX_MELODY_VOLUME = 0.13`.
- **Bajo**: osciladores `osc.type = "triangle"` con volumen pico `SFX_BASS_VOLUME = 0.17`.
- **Temporización interna exacta**: al dispararse una melodía se programan de una sola vez todas sus notas sobre el reloj de audio `baseTime = audioContext.currentTime + 0.05`, a partir de `buildVoiceTimeline(notes, NES_FRAME_RATE)` (`startSec` acumulado de `frames / 60`, `durSec = frames / 60`; silencios `f === 0` sin oscilador). Una vez iniciada, **el ritmo interno y la separación entre las 2 voces son exactos aunque la pestaña esté minimizada u oculta** (el motor Web Audio no sufre throttling de `setInterval`). Solo el instante de detección del hito depende del tick del reloj de la página (puede retrasarse si Chrome aplica *intensive timer throttling* en una pestaña oculta más de 5 min).
- **Envelope por nota sin chasquidos ni notas pegadas**: ataque lineal de ~3 ms (`min(0.003, durSec * 0.2)`), meseta y caída lineal a `0` en los últimos `min(0.008, durSec * 0.25)` s. Esa pequeña ventana de corte articula notas repetidas consecutivas (p. ej. los tres `F` de *Castle Complete*) y cada oscilador hace `stop(endAt + 0.005)` para liberar recursos.
- **Un pew de Fireball** (`playFireballDouble` lo repite 2 veces): `square` (duty 50 %, pico `0.15`) con los 3 escalones discretos de frecuencia `FIREBALL_PEW_STEPS` mediante `setValueAtTime` (no rampa continua): **`195.9 Hz` en `0 s`** (período 570) → **`392.5 Hz` en `0,03333 s`** (período 284, 2 frames) → **`787.8 Hz` en `0,06667 s`** (período 141, 4 frames), con corte en **`0,08333 s`** (5 frames, duración del contador de software original). El barrido es **ascendente** (en NES `$4001 = $99` pone `negate = 1`, que en el canal pulse 1 resta período con complemento a 1 y sube Hz).
- **Separación del doble pew**: `FIREBALL_DOUBLE_GAP_SEC = 0.18` s entre el inicio del primer y segundo pew (~0,26 s de ráfaga total). La pista 9 «Fire Ball» del álbum SFX de KHInsider figura como `0:02` (segundos redondeados del MP3 de referencia) y no publica el hueco interno entre disparos: `0,18 s` es **parámetro de síntesis elegido y ajustable**, no una constante extraída del ROM.

#### Datos musicales verificados (2 voces) y fuentes

Las secuencias `SMB_CASTLE_MELODY`, `SMB_CASTLE_BASS` (364 frames exactos en ambas, verificado con tests) y `SMB_GAME_OVER_MELODY`, `SMB_GAME_OVER_BASS` (216 frames exactos en ambas, verificado con tests) se obtuvieron decodificando programáticamente los bytes de música originales del driver NES con las tablas `FreqRegLookupTbl` y `MusicLengthLookupTbl` y la lógica de `ProcessLengthData`/`HandleSquare2Music`/`HandleTriangleMusic` (cabecera byte 0 = sumador de longitud de square 2 y triangle; bytes 3 y 4 = **offsets de inicio en bytes** para triangle y square 1, no sumadores de longitud). Fórmulas de frecuencia verificadas: pulso `f = 1789773 / (16 * (period + 1))` y triángulo `f = 1789773 / (32 * (period + 1))`. Los silencios consecutivos se fusionaron en entradas `{ f: 0, frames }` sin alterar duraciones.

- **Páginas de referencia de melodías** (páginas específicas verificadas de MarioWiki; la URL `/wiki/Sounds_of_Super_Mario_Bros.` es en realidad un minijuego de *WarioWare Gold*, no un catálogo técnico):
  - Castle Complete: `https://www.mariowiki.com/Course_Clear_(Super_Mario_Bros.)` (artículo que documenta Course Clear y sus variantes; clip `Castle Clear SMB.oga` de 6,174 s medido vía API `imageinfo`).
  - Game Over: `https://www.mariowiki.com/Game_Over_(Super_Mario_Bros.)` (distinto de `https://www.mariowiki.com/Player_Down_(Super_Mario_Bros.)`, que corresponde al stream `DeathMusData` al perder una vida; clip `Game Over SMB.oga` de 3,696 s).
  - Fireball: `https://www.mariowiki.com/Fireball_(sound_effect)` (clip `SMB Fireball.oga` de 0,112 s).
- **Patrones de referencia de KHInsider** (no se descargan ni enlazan sus MP3; KHInsider responde HTTP 403 Cloudflare a fetch automatizado, listado comprobado mediante búsqueda web):
  - `https://downloads.khinsider.com/game-soundtracks/album/super-mario-bros`: pista **7. Castle Complete Theme** (`0:07` redondeado) y pista **9. Game Over Theme** (`0:05` redondeado; los MP3 añaden cola/silencio sobre los 3,6 s y 6,067 s exactos de los datos del motor).
  - `https://downloads.khinsider.com/game-soundtracks/album/super-mario-bros-sfx-gamerip-1985`: pista **9. Fire Ball** (`0:02`, efecto repetido en el rip).
- **Código fuente leído** (archivos raw de GitHub):
  - `https://raw.githubusercontent.com/Xkeeper0/smb1/main/src/music-data.asm` (cabeceras L57-58 `GameOverMusHdr` y L61-62 `WinCastleMusHdr`, formato L34-39; streams `GameOverMusData` L254-255 square 2 y L259-260 triangle; `EndOfCastleMusData` L332-335 square 2 y L344-347 triangle; `FreqRegLookupTbl` L362-375; `MusicLengthLookupTbl` L377-383; envolventes `EndOfCastleMusicEnvData` L386 `$98,$99,$9a,$9b` duty 50 % y eventos L391-397).
  - `https://raw.githubusercontent.com/Xkeeper0/smb1/main/src/music-engine.asm` (`LoadHeader` L662-684; `HandleSquare2Music` L691-746; `HandleTriangleMusic` L814-835; `ProcessLengthData` L925-932 con `AND #%00000111` + `ADC $f0`; `Dump_Freq_Regs` L107-115; `SetFreq_Tri` L130-132 mismo índice `y` de tabla y divisor 32 de registro).
  - `https://raw.githubusercontent.com/RetrolariumLab/smb1_src/main/src/audio/sound_effects.asm` (inicio Fireball L214-226 `$05`, `$99`, `$9e` e índice `$0c` → período `570`; decremento por frame L320-321 y parada por `$4015`).
  - Fórmulas y semántica APU citadas en: `https://forums.nesdev.org/viewtopic.php?t=15565` (divisores 16 pulso / 32 triángulo), `https://forums.nesdev.org/viewtopic.php?t=691` (reloj `M2 = 1789773 Hz` NTSC), `https://digitalfood.dev/post/nes-apu-sound-chip-python-register-writes.md` (vector de comprobación período 253 → 440,4 Hz pulso / 220 Hz triángulo), `https://fileformats.org/code/firmware/nes/apu-mixer` (texto NESDev sobre `$4001 EPPP NSSS` y reloj de barrido ~120 Hz) y `https://github.com/mstan/nesrecomp` (negate en pulse 1 por complemento a 1).
- **Autoría y copyright (hecho factual)**: *Fireball*, *Castle Complete* y *Game Over* son composiciones de **Koji Kondo** para *Super Mario Bros.* (Nintendo, 1985), distribuidas oficialmente por Nintendo en su app *Nintendo Music* y citadas en las fichas de MarioWiki. Aquí no se copian ni sirven grabaciones de audio de Nintendo ni MP3 de terceros, pero **las secuencias de notas siguen correspondiendo a melodías con copyright de Nintendo** si se publican en un sitio web público; este dato queda documentado para conocimiento del propietario del sitio.

#### Persistencia, dedupe entre pestañas y emisión en las 10 páginas

- `markSlotCueState(slotId, expectedEndAtMs, patch)` guarda la marca **antes de emitir** y solo si la ranura sigue existiendo en `localStorage` con **el mismo `endAtMs`** (si fue cancelada, cerrada o reiniciada en otra pestaña devuelve `false` y no suena nada). Relee `localStorage` en cada llamada y comprueba `isCuePatchFresh(storedSlot, patch)`:
  - `fireballStepIndex` exige estrictamente `next > current` (monótono creciente por cuenta).
  - `notifiedEndAtMs`, `activationSoundEndAtMs` y `finishSoundEndAtMs` exigen `current !== next` cuando `next > 0`; en el parche combinado de `finish` el campo acompañante `activationSoundEndAtMs` no bloquea aunque ya estuviera marcado, solo se exige frescura en `finishSoundEndAtMs`.
- Si `localStorage` está bloqueado o corrupto (`readStoredRaw()` devuelve `undefined`), `markSlotCueState` aplica el mismo `isCuePatchFresh` sobre la ranura en memoria y devuelve `true` (emite una vez en esa pestaña).
- `resetSlot` (cancelar/cerrar/ausencia en almacenamiento) y `onPrimaryAction` al iniciar una cuenta nueva ponen las 4 marcas a `0`/`fireballStepIndex` a `-1`, para que una nueva cuenta vuelva a poder avisar. `saveState(changedSlotId)` conserva la fusión por ranura y fusiona además la preferencia raíz `soundEnabled` cuando `changedSlotId === "soundEnabled"` (igual que hace con `"playerId"`).
- **Sin robar avisos a otras pestañas cuando falta contexto listo**:
  - En sonido (`evaluateAndEmitAlarmCues`): si `soundEnabled` es `true` pero `AudioContext` aún no existe o no está en estado `"running"` (política de autoplay antes del primer gesto en esa pestaña), **no se marca ni se emite sonido** en esa pestaña. Así otra pestaña abierta que sí tenga audio desbloqueado sí puede reclamarlo y emitirlo, y en la propia pestaña se emitirá (sin ráfaga retroactiva gracias a los tramos) en cuanto `unlockAlarmAudio()` resuelva `resume()`.
  - Cuando `soundEnabled` es `false` sí se persiste la marca sin reproducir audio, para que al reactivar el sonido no suenen avisos antiguos acumulados.
  - En toast: `selectDueAlarmToasts` solo se marca y emite si `notificationPermissionGranted()` es `true`; si aún no hay permiso y el usuario lo concede mientras sigue dentro de los 5 min previos, el toast sale en ese momento. Al crear el toast se usa `tag: "uxm-chronometer-" + slotId` para que el sistema operativo agrupe/reemplace por ranura.

#### Permisos, desbloqueo de audio y Service Worker (regla de ámbito)

- **Permiso `Notification.requestPermission()` SOLO en `pages/chronometer.html`**:
  - Hay una única llamada literal a `window.Notification.requestPermission(...)` en `js/chronometer.js` (compatibilidad con callback heredado y promesa), dentro de `requestNotificationsPermission()`, que comienza con la guardia `if (!hasChronometerPage) return;` y solo actúa si `Notification.permission === "default"`.
  - `requestNotificationsPermission()` solo se invoca desde `buildAlertsBar()` (clic en `#chronometerEnableNotifyBtn`, con guardia `hasChronometerPage`) y desde `setupChronometerAlertsUI()` (guardia `hasChronometerPage`), que instala en `sectionEl` (`#toolsTimeSection`) un listener único de `click`/`keydown` (`gestureHandled`, retira ambos listeners al primer gesto). Así, Firefox (≥ 72), Safari y Chrome reciben el permiso con **gesto real del usuario**, evitando el bloqueo que sufriría llamarlo automáticamente en `initChronometer()`.
  - Fuera de `chronometer.html` **jamás se solicita permiso de notificaciones**. Solo se instala un listener `{ once }` de `click`/`keydown` en `document` que llama a `unlockAlarmAudio()` (`AudioContext.resume()` silencioso, sin diálogo), para habilitar sonido 8 bits si el navegador exige gesto en esa pestaña, y se registra el SW solo si ya hay permiso concedido.
  - En `onPrimaryAction` (clic en Iniciar/Cancelar en Chronometer) también se llama a `unlockAlarmAudio()` dentro del gesto del botón.
- **`sw.js` (Service Worker en la raíz)**:
  - Vive en la raíz junto a `index.html`, por lo que su scope por defecto cubre toda la raíz del proyecto en GitHub Pages (incluidas `/uxm-alliance/` y `/uxm-alliance/pages/`). Se registra con ruta relativa pura `serviceWorkerScriptPath(pathname)` (`"../sw.js"` si la URL contiene `/pages/`, `"sw.js"` en caso contrario), nunca con `/sw.js` absoluto. `ensureServiceWorker()` cachea la promesa (`swRegistrationPromise`) y resuelve con `navigator.serviceWorker.ready` (registro activo).
  - `install` → `event.waitUntil(self.skipWaiting())`; `activate` → `event.waitUntil(self.clients.claim())`.
  - `notificationclick` → cierra la notificación, calcula la URL objetivo (`data.url` por defecto `pages/chronometer.html` bajo `self.registration.scope`), **valida `candidate.origin === self.location.origin`** (si falla validación o URL usa el respaldo bajo `scope`), busca clientes abiertos de ventana con `matchAll({ type: "window", includeUncontrolled: true })` priorizando los que cuelgan de `scopePrefix` para `client.focus()` (sin recargarlos), y si no hay ninguno llama a `self.clients.openWindow(targetUrl)`.
  - **Sin** listener `fetch`, sin `caches`, sin `fetch(...)` y sin URLs externas. Requiere **contexto seguro** (`https://` en GitHub Pages o `http://localhost`); por `file://` el Service Worker y `Notification` no funcionan, y el sonido sigue operativo en cuanto haya gesto.
- **Toast nativo (`showAlarmToast`)**: solo se emite con permiso `"granted"`. Título `"UXM · " + content.title` (`chronometerAlarmAlertTitle`), cuerpo `content.body` = `motivo traducido + " · " + HH:MM:SS` remanente, `tag: "uxm-chronometer-" + item.slotId`, `data.url` = URL absoluta de `pages/chronometer.html` (calculada con `new URL` y prefijo `../` si aplica, conservando `?lang=` del documento actual). Usa preferentemente `registration.showNotification` del SW (compatible con Android Chrome) y, si no hay SW o falla `showNotification`, respaldo en `try/catch` con `new window.Notification(title, options)` (escritorio) cuyo `onclick` hace `window.focus()` y `notification.close()`.

#### Barra de estado de avisos en Chronometer

- Construida en JS solo si `hasChronometerPage` (`buildAlertsBar` con doble guardia `!hasChronometerPage || alertsBarRefs`), insertada como **primer hijo de `#toolsTimeSection`** mediante `sectionEl.insertBefore(bar, sectionEl.firstChild)`, quedando fuera de `buildSlotCard` y por encima de `.chronometer-columns`. No altera el HTML estático de `pages/chronometer.html`.
- Estructura (`.chronometer-alerts-bar` con `id="chronometerAlertsBar"`, texto creado siempre con `textContent`):
  1. `<p id="chronometerAlertsStatus" class="chronometer-alerts-status" aria-live="polite">`: muestra `chronometerNotifyStatusActive` si permiso `"granted"`, `chronometerNotifyStatusBlocked` si `"denied"` o sin soporte `Notification`, y `chronometerNotifyStatusPending` en `"default"`.
  2. `<button type="button" id="chronometerEnableNotifyBtn" class="chronometer-enable-notify-btn">` con `chronometerEnableNotifyBtn`: oculto (`hidden`) salvo `permission === "default"`. Al pulsarlo hace `unlockAlarmAudio()` + `requestNotificationsPermission()`.
  3. `<button type="button" id="chronometerSoundToggle" class="chronometer-sound-toggle" aria-pressed="...">` con `chronometerSoundOn`/`chronometerSoundOff` y clase `.is-muted` cuando `soundEnabled === false`: alterna `soundEnabled`, guarda con `saveState("soundEnabled")` y, al pasar a activado, desbloquea audio y reproduce una **preescucha de Fireball doble** para que el usuario verifique el volumen.
- `updateAlertsBar()` se llama al construir la barra, tras solicitar permiso y dentro de `syncFromStorage()`, de modo que silenciar/activar el sonido en una pestaña se refleja en las demás pestañas abiertas de `chronometer.html`.

### Estilos encapsulados y responsive

- **`css/style.css`** (cargada en las 10 páginas completas): al final contiene un bloque nuevo encapsulado con `.chronometer-banners` (que declara localmente las variables `--chronometer-sky`, `--chronometer-royal-yellow`, `--chronometer-alert-red`, `--chronometer-green`, `--chronometer-green-dark`, `--chronometer-red` y `--chronometer-red-dark` **sin tocar `:root`**), todas las reglas `.chronometer-banner-*`, `.is-alert`, `.is-completed`, `.is-alarm-finished`, `.is-dismissible`, los dos `@keyframes` (`uxm-chronometer-completed` y `uxm-chronometer-alarm-finished`), el ajuste de `font-size: 12px`/`padding` en `@media (max-width: 640px)` y `animation: none` en `@media (prefers-reduced-motion: reduce)`. No modifica ninguna regla previa de otras páginas. **Edición manual del usuario vigente**: `.chronometer-banner-item` incluye `border-bottom: 1px solid #29a5ff;` en su regla base (se conserva literalmente, también en estados `.is-alert` y demás salvo que otra regla posterior declare otro borde).
- **`css/chronometer.css`** (solo en `chronometer.html`, después de `style.css`): contiene únicamente estilos de la barra de avisos (`.chronometer-alerts-*`, `.chronometer-enable-notify-btn`, `.chronometer-sound-toggle`), displays, columnas, tarjetas, botones y etiquetas. Declara las variables locales en `#toolsTimeSection` y `#toolsTimeDisplay` —con las **ediciones manuales vigentes del usuario**: `--chronometer-green: #00ff26`, `--chronometer-green-dark: #004b6e` y `--chronometer-red-dark: #b11800`— y reutiliza los `@keyframes` globales de `style.css` para `.chronometer-display-timer.is-completed` y `.chronometer-display-alarm.is-alarm-finished`. No contiene selectores `.chronometer-banner-*` ni `@keyframes` duplicados, ni `100vw`, ni `:root`.
- **Barra de avisos (`.chronometer-alerts-bar`)**: tarjeta horizontal `display: flex` (`flex-wrap: wrap`, `align-items: center`, `justify-content: space-between`, `gap: 12px`, `margin: 0 0 20px`, `padding: 12px 16px`) con el mismo estilo de panel que las tarjetas (`background-color: var(--panel)`, `border: 1px solid var(--line)`, `border-left: 3px solid var(--primary-btn)`); texto `.chronometer-alerts-status` en `color: var(--muted)` (contraste garantizado sobre `var(--panel)`). Botones con `min-height: var(--touch-target)` (44 px en todos los anchos, no solo móvil), fondo `#fff`, texto/borde `var(--primary-btn)` y hover/focus `#26b` con texto blanco y anillo de foco `#ffbf47` (`.chronometer-sound-toggle.is-muted` en fondo `#f1f3f5` y texto `var(--muted)`). En `@media (max-width: 640px)` se apila en columna (`flex-direction: column; align-items: stretch`) con botones `width: 100%`, y en `prefers-reduced-motion: reduce` no tienen transición.
- **Estilos de la fila Motivo + Botón y etiqueta de cabecera**:
  - `.chronometer-group-label` tiene `margin: 0` (ya vive dentro de `.chronometer-card-header` flex centrado junto al badge).
  - `.chronometer-card-actions { display: flex; justify-content: space-between; align-items: center; gap: 12px; }`.
  - `.chronometer-reason-field { margin: 0 0 12px; display: inline-flex; flex: 1 1 auto; min-width: 0; }` (el `<select>` conserva `width: 100%` y crece a la izquierda).
  - `.chronometer-start-btn` usa las reglas manuales indicadas: `margin: 0 0 12px; flex-shrink: 0; min-width: 120px; min-height: 38px; padding: 8px 20px; background-color: #fff; color: var(--primary-btn); border: 1px solid var(--primary-btn); border-radius: var(--button-radius); font-family: var(--table-font); font-size: 14px; font-weight: 600; line-height: 1.2; cursor: pointer; transition: …` (sin `display: inline-flex` en la base). El margen inferior `12px` común y `align-items: center` alinean el `<select>` y el `<button>` a la misma altura.
  - Botón Iniciar en `hover`/`focus-visible`/`:active` con fondo `#26b` y texto `#fff`; `.is-danger` anclado bajo `.chronometer-card .chronometer-start-btn.is-danger` para ganar especificidad al hover base.
- Rejillas a 1 columna en `768px`. En **`640px`** (móvil) `.chronometer-card-actions` pasa a `flex-direction: column; align-items: stretch` y tanto `.chronometer-reason-field` como `.chronometer-start-btn` ocupan `width: 100%` con `margin: 0` (separados solo por el `gap: 12px`), conservando `min-height: var(--touch-target)` y `font-size: 16px` en los campos y banners de 12px de fuente. Con `prefers-reduced-motion: reduce` no hay animaciones de estado en displays ni banners ni transición del botón (quedan sus colores de fallback estáticos legibles).

### Verificación de Chronometer

- `tests/chronometer.test.cjs` cubre con `node:test` y `vm` (sin arneses DOM simulados en el repo):
  - Funciones puras: `stepTimeParts` (con tope `100` por defecto y `23` para Hora de Activación), `normalizeTimeParts`, `normalizeAlarmTimeParts`, `nextLocalActivationTimestamp` (hoy/mañana/igualdad de segundo/`00:00:00`/cambio de mes y año), `timeOfDayPartsFromTimestamp`, formatos `T-`, `⚐ HH:MM:SS`, `+ 00:05:00`…`+ 00:00:01` y `formatAlarmExtraText` (`+ TERMINADO` traducido y respaldo), `slotPhase`, `canDismissSlot` en todas las fronteras de la cuenta extra, `formatDetailLine`/`formatBannerText`, diccionario (sintético y real de `db/`) y `sanitizeStoredState`.
  - Contratos estáticos: estructura unificada de `buildSlotCard` (badges `A`/`T`, label de grupo en header, `time-block` solo en alarma, label Motivo directo y fila `card-actions` con `reason-field` + botón directo), entrada en `PAGES` al final, carga de `chronometer.js` tras `app.js` y `style.css` en las **10 páginas completas**, ausencia total de scripts/CSS de Chronometer en el stub, `visit-tracker.js` con `defer` en `<head>` de `chronometer.html`, ausencia de `setInterval` en `app.js`, CSS global de banners en `style.css` sin duplicados en `chronometer.css`, **regla global `select option` / `select option:hover` en `style.css` con `var(--scarlet)`**, colores manuales del usuario en displays, layout CSS de la fila y apilado móvil, `is-dismissible` para clic, `fetch` solo en página Chronometer (y única llamada `fetch` en todo el script), ausencia de `http(s)://`, `innerHTML`, `<audio>`/`.mp3`/`.wav`/`.ogg`, guardia `syncFromStorage` ante almacenamiento bloqueado (`undefined`), `saveState(changedSlotId)` fusionado por ranura y `soundEnabled`, `markSlotCueState` + `isCuePatchFresh` antes de emitir en `evaluateAndEmitAlarmCues` (invocado desde `tick()` antes de `syncInterval()` y desde `syncFromStorage()`), **permiso `Notification.requestPermission` con una única llamada protegida bajo `hasChronometerPage`**, barra de avisos insertada en `#toolsTimeSection` fuera de `buildSlotCard`, respaldo de foco `#navToggle`, listener `storage` y paridad/separación de claves i18n entre `js/i18n.js` y `js/i18n/chronometer/i18n.js` (incluidas `chronometerExtraFinished` = `"FINALIZADO"` en `es`, `chronometerAlarmAlertTitle`, las 6 claves de barra y `chronometerCountdownLabel`) con UTF-8, alfabetos (cirílico sin latinas en `ru`/`uk` de avisos y barra), porcentajes y textos manuales exactos.
  - `sw.js` en raíz y nomenclatura: `tests/chronometer.test.cjs` verifica su presencia, ausencia de `fetch`/`http(s)://`/caché, `skipWaiting`, `clients.claim`, validación `origin === self.location.origin` y uso de `self.registration.scope`; `tests/naming-convention.test.cjs` incluye `sw.js` en la lista de archivos JS sujetos a nomenclatura ASCII en `camelCase` y sin identificadores heredados.
- `tests/visit-tracker.test.cjs` verifica `visit-tracker.js` en las 10 páginas (`index.html` + las 9 de `PAGES`) y su ausencia en el stub. `tests/naming-convention.test.cjs` verifica nomenclatura en los archivos de Chronometer y `css/style.css`.

## Footer

- El footer queda siempre al final: `body` es flex column con `min-height: 100dvh`, `#stage` crece (`flex: 1 1 auto`) y el footer usa `flex: 0 0 auto`.
- En escritorio se usa CSS Grid `1fr auto 1fr`: YouTube a la izquierda, copyright en el centro y selector de idioma a la derecha.
- A `620px` o menos, el footer pasa a una columna y centra sus contenidos.
- El enlace de YouTube incluye icono SVG, abre en pestaña nueva con `rel="noopener noreferrer"` y usa `var(--hot)` en `hover`.
- El copyright corporativo es fijo en todos los idiomas: `© 2026 UXM – Under Xtreme Madness Alliance`.
- El selector de idioma (`#langs`) es un Menu desplegable de Bootstrap (`data-bs-toggle="menu"`, `data-bs-placement="top-end"`): se abre hacia arriba y alineado a la derecha.
- Junto al disparador se muestra la etiqueta visible «Lenguaje» (`.lang-label`, clave `language`), asociada al botón mediante `aria-labelledby="langLabel langToggle"`.
- Cada idioma se muestra en su propio idioma (`Español`, `English`, `Português`, `Italiano`, `Deutsch`, `Français`, `日本語`, `Русский`, `中文`, `Türkçe`, `Polski`), con atributo `lang` y el activo marcado con `.selected` y `aria-current="true"`.
- El cambio de idioma conserva la página actual y añade `?lang=`.

### Contador de visitas local

- El footer incluye `<p id="visitCounter" class="visit-counter"></p>` entre `#copyright` y `#langs`, presente en los seis HTML (`index.html` y `pages/*.html`).
- El contador es **exclusivamente local**: no usa backend, ni servicios externos, ni API. El valor se guarda en `localStorage` (`uxmVisitCount`) y se muestra solo en el navegador del visitante.
- La lógica vive en `js/app.js` (`countLocalVisits()`, `renderVisitCounter()`) y se ejecuta en el bloque `Init`.
- Se cuenta **una visita por sesión**: la marca de sesión se guarda en `sessionStorage` (`uxmVisitSession`) con una validez de 30 minutos. Navegar entre páginas del sitio no aumenta el contador.
- El texto usa `font-size: 10px` y `color: #ccc` (regla `.visit-counter` en `css/style.css`).
- En escritorio el contador ocupa la columna central del grid del footer (`grid-column: 2`, `grid-row: 2`), justo bajo el copyright. A `620px` o menos vuelve a `grid-column: 1` y `grid-row: auto` para seguir la columna única.
- El texto está traducido en los doce idiomas mediante la clave `visitCounter` del núcleo `js/i18n.js`, con el marcador `{n}` sustituido por el total con `toLocaleString(LANG)`.
- Si el almacenamiento está bloqueado (navegación privada, cookies bloqueadas), los accesos a `localStorage` y `sessionStorage` se capturan con `try/catch` y el contador se oculta sin romper el resto del sitio.
- El contrato funcional de este bloque vive en `tests/visit-counter.test.cjs`.

### Registro de visitas en Supabase

- Es **independiente del contador local del pie**: `js/app.js`, `countLocalVisits()`, `uxmVisitCount` y `uxmVisitSession` no cambian y el texto visible del footer sigue siendo exclusivamente local.
- La lógica vive en `js/visit-tracker.js` (IIFE autocontenido en ES5, sin SDK de Supabase ni dependencias de `app.js` o `i18n.js`). Se carga con `<script ... defer></script>` en `<head>` de `index.html` (`js/visit-tracker.js`) y de las nueve subpáginas de `PAGES` (`../js/visit-tracker.js`), incluida `pages/chronometer.html`.
- **No lo carga** el stub `pages/actividades-diarias.html` (prohibido hacer peticiones externas en stubs de redirección); es la única página HTML del sitio que no carga el tracker.
- **Sin impacto en la carga:**
  - El atributo `defer` impide que bloquee el parseo del HTML.
  - Durante la evaluación y el evento `load` no hay ninguna llamada de red: el script solo registra un listener de `load` (si `readyState` ya es `"complete"`, programa directamente el paso siguiente).
  - Tras `window.load` espera a `requestIdleCallback` (con `{ timeout: 3000 }`; respaldo `setTimeout` de `1500` ms si el navegador no tiene `requestIdleCallback`). Solo dentro de ese callback lee `localStorage` y, si procede, lanza `fetch`.
- **Deduplicación de 1 fila por día calendario y navegador:**
  - Se usa la clave `uxmVisitTrackedDay` en `localStorage` con el día local `YYYY-MM-DD` (`getFullYear()`, `getMonth()`, `getDate()`). Si ya coincide con hoy, no se hace petición alguna (tampoco al navegar entre páginas del sitio).
  - La fecha **solo se guarda si la respuesta HTTP es 2xx** (`response.ok`). Si falla la red, hay timeout o la RPC aún no se ha desplegado, el día no queda marcado y se reintenta en la siguiente carga de página de ese día (sin reintentos automáticos en bucle).
  - Si `localStorage` está bloqueado o lanza excepción (modo privado), todos los accesos van en `try/catch` y un guard en memoria del IIFE (`inMemorySentDay`) limita el envío a como máximo una vez por carga de página.
- **Petición HTTP:** `POST https://tcieolcwgisuftkyzuji.supabase.co/rest/v1/rpc/register_uxm_visit` con cabeceras `apikey` (Publishable Key `sb_publishable_...` ya pública del proyecto), `Content-Type: application/json` y `Accept: application/json`, y opciones `credentials: "omit"`, `referrerPolicy: "no-referrer"`, `cache: "no-store"`, `redirect: "error"`, `keepalive: true` y `signal` de un `AbortController` con timeout de **8 s**. No se lee ni parsea el cuerpo de la respuesta y todo error (sincrónico, red, timeout o HTTP no 2xx) se absorbe en silencio (sin `console.error` ni excepciones no capturadas).
- **Correspondencia de campos enviados en el body (`p_*`) frente a la tabla:**
  - `p_page_url` → `page_url` (`origin + pathname + search`, sin `#hash`, máx. 500 caracteres en cliente y en servidor).
  - `p_path` → `path` (`location.pathname`, máx. 300).
  - `p_referrer` → `referrer` (`document.referrer` o `null`, máx. 500).
  - `p_language` → `language` (`navigator.language`, idioma real del navegador y no el override `?lang=`, máx. 35).
  - `p_browser` → `browser` (función pura sobre `User-Agent`: `"Chrome 131"`, `"Edge 131"`, `"Opera 115"`, `"Samsung Internet 27"`, `"Firefox 133"`, `"Safari 18"`, respaldo `"Other"`; Edge/Opera/Samsung se evalúan antes que Chrome).
  - `p_device` → `device` (`"mobile"`, `"tablet"` o `"desktop"`; incluye Android sin `Mobile` e iPadOS `Macintosh` con `maxTouchPoints > 1` como tablet).
  - `p_os` → `os` (`"iOS"`, `"Chrome OS"`, `"Android"`, `"Windows"`, `"macOS"`, `"Linux"`, respaldo `"Unknown"`; `iOS` antes que macOS y `Chrome OS`/`Android` antes que Linux).
  - `country` lo añade la RPC en servidor desde `cf-ipcountry`; `uuid` y `created_at` los genera PostgreSQL por defecto.
- El contrato de este bloque vive en `tests/visit-tracker.test.cjs` y el archivo está incluido en `jsFiles` de `tests/naming-convention.test.cjs`.
