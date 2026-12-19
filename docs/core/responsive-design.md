# Diseño Responsive y Espaciado

Reglas vigentes del diseño adaptativo del sitio. Describen el comportamiento que
implementa el CSS actual y sustituyen a cualquier indicación anterior sobre
porcentajes de margen, breakpoints dispersos o áreas táctiles.

## Principios

1. **Un solo margen lateral.** El espacio horizontal del contenido lo define
   `--content-gutter`. Ningún bloque lo duplica.
2. **Un solo punto de corte por familia.** Tablet a `768px`, móvil a `640px`.
   No hay reglas sueltas con `620px` ni `900px` que respondan a lo mismo.
3. **El escritorio no se toca.** Los cambios afect mainly a anchos estrechos.
4. **El desplazamiento horizontal solo donde hace falta.** Las tablas anchas se
   desplazan dentro de su contenedor y lo avisan. La página nunca se desplaza
   horizontalmente.

## Tokens de espaciado

Declarados en `:root` dentro de `css/style.css`:

| Token | Valor | Uso |
|---|---|---|
| `--content-gutter` | `clamp(10px, 2.5vw, 24px)` | Único margen lateral del contenido |
| `--section-space` | `clamp(24px, 4vw, 40px)` | Separación vertical entre secciones |
| `--touch-target` | `44px` | Área táctil mínima de los controles |

### Ancho útil resultante

Ancho del bloque de contenido menos los dos gutters:

| Ancho de pantalla | Gutter por lado | Ancho útil |
|---|---|---|
| 320px | 10px | 300px |
| 360px | 10px | 340px |
| 390px | 10px | 370px |
| 768px | 19.2px | 729.6px |
| 1024px | 24px | 976px |
| 1440px | 24px | 1392px |

El gutter nunca es más ancho que el 3% + 3% que aplicaban antes los bloques y
sus subtítulos, salvo en 320px, donde la diferencia es de 0.8px.

## Márgenes laterales

El margen lateral vive **solo** en `.block-content-info` y `.block-content-featured`:

```css
.block-content-info,
.block-content-featured {
  margin: var(--section-space) auto;
  padding: 0 var(--content-gutter);
}
```

`.subtitle-info` **no** declara `padding-left` ni `padding-right`: antes añadía
otro 3% y desplazaba los subtítulos respecto al texto que colgaba de ellos.

## Puntos de corte

| Breakpoint | Qué cambia |
|---|---|
| `768px` | Las tarjetas de tutorial pasan a una columna. El video tutorial y sus botones se apilan. El footer pasa a una sola columna. |
| `640px` | La portada de subpágina reduce su aire vertical. Los controles crecen hasta el área táctil mínima. |

Los bloques `@media (max-width: 640px)` de `css/style.css` están consolidados en
uno solo. Los que existían para el video tutorial, las tarjetas y el formulario
se fusionaron en el bloque de tablet o en el de móvil según correspondiera.

## Portada de subpágina

`#content.subpage-content` reserva espacio para la barra fija superior:

| Contexto | Padding |
|---|---|
| Escritorio | `120px var(--content-gutter) 96px` |
| Móvil (`≤640px`) | `88px var(--content-gutter) 48px` |

En móvil la portada de subpágina pasa de 216px a 136px de espacio vertical.

## Áreas táctiles

En móvil (`≤640px`) estos controles alcanzan `--touch-target` (44px):

| Control | Selector |
|---|---|
| Botón del menú | `.nav-toggle` |
| Enlaces del menú lateral | `.nav-list a` |
| Control de sonido de las tarjetas | `.card-video-sound` |
| Botón de reproducción | `.card-video-play` (64×44px) |

El selector de idioma (`.lang-toggle`) queda en 36px por su altura de barra.

## Tipografía mínima

| Elemento | Tamaño | Motivo |
|---|---|---|
| `.alliance-data-meta` | 11px | Antes era 8px, ilegible en móvil |
| `.hero-upgrade-menu-level` | 16px | 16px evita el zoom automático de iOS al enfocar |
| `.table-scroll-hint` | 12px | Texto auxiliar |

## Tablas con desplazamiento horizontal

Las tablas anchas conservan su `min-width` y se desplazan dentro de su
contenedor. Los contenedores son:

| Tabla | Contenedor |
|---|---|
| Cronograma de Batalla de Supervivencia | `.bs-wrap` |
| Duelo de Alianzas | `.ad-wrap` |
| Miembros y Grandes Guerreros | `.alliance-table-wrap` |
| Clasificación de Guerra de Reinos | `.kingdom-table-wrap` |
| Tecnologías a actualizar | `.hero-upgrade-table-wrap` |

Todos declaran `overflow-x: auto` de forma explícita. `.hero-upgrade-table-wrap`
usaba `overflow: auto`, que se separó en `overflow-x` y `overflow-y` para
igualarse al resto.

### Aviso de desplazamiento

`js/app.js` inserta un aviso `.table-scroll-hint` antes de cada tabla. El aviso
se crea oculto y **solo se muestra si la tabla desborda de verdad**
(`scrollWidth > clientWidth`), de modo que en escritorio no aparece.

- El texto viene de la clave `tableScrollHint` de `js/i18n.js`, presente en los
  once idiomas.
- El aviso se recalcula en cada `resize`, para responder a la rotación del
  dispositivo.
- Cada aviso conserva su propio contenedor: el bucle usa una IIFE para que los
  escuchadores no compartan la última iteración.

> No se deben eliminar los `min-width` de las tablas. Comprimir las columnas
> haría el texto ilegible. El desplazamiento horizontal es intencionado y
> está avisado.

## Plano 3D de la Ciudad Real

`.kingdom-render canvas` declara `touch-action: pan-y`. Con `touch-action: none`
el plano capturaba el gesto y el visitante no podía desplazar la página
verticalmente. La rotación se realiza con dos dedos.

## Reglas para futuros cambios

- Ningún identificador nuevo en CSS puede usar `padding` lateral en porcentaje
  sobre `.block-content-info`, `.block-content-featured` o `.subtitle-info`.
- Un comportamiento responsive nuevo debe entrar en el bloque de `768px` o en
  el de `640px` de `css/style.css`, no en una media query aislada.
- Todo contenedor con `min-width` de tabla necesita `overflow-x: auto` y su
  aviso de desplazamiento.
- `width: 100vw` está prohibido: desborda la página cuando aparece la barra de
  desplazamiento vertical.

## Verificación

`tests/responsive-layout.test.cjs` cubre estos comportamientos:

- Existencia y rango de los tokens de espaciado.
- Margen lateral único en los bloques y ausencia de padding en `.subtitle-info`.
- Reducción vertical de la portada de subpágina en móvil.
- Áreas táctiles de 44px.
- Tipografía mínima de los metadatos y campos editables.
- Colapso de rejillas y footer en tablet.
- Aviso de scroll: estilo, i18n en once idiomas y comportamiento ejecutable
  con el arnés `tests/helpers/scroll-hint-dom-harness.cjs`.
- Contenedores de scroll de todas las tablas anchas.
- `touch-action` del canvas y `flex-wrap` de los títulos de fase.
- Ausencia de `width: 100vw` y presencia del `viewport` en las nueve páginas.

Para comprobar el resultado visual se revisan 320, 360, 390, 768 y 1024px, en
las nueve páginas, verificando que la página no se desplaza horizontalmente y
que solo lo hacen las tablas.
