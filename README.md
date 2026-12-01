# Grupo SESLUM — Landing Page

Sitio de una página para Grupo SESLUM, integrador de seguridad electrónica,
protección contra incendios e infraestructura con servicio en todo México y atención
local en Ciudad de México, Guadalajara, Tijuana y Monterrey. Su objetivo es que
las empresas soliciten cotización.

**Producción:** https://seslum.com.mx (pendiente) · **Staging:** alias `develop` en Cloudflare Pages · **Repo:** GitHub (privado)

Desarrollado por [YiSoft Development](https://yisoft-development.com): páginas web
y sistemas para tu negocio.

---

## Estado del proyecto

| # | Sección | Rama | Estado | PR |
|---|---|---|---|---|
| 0 | Fundaciones | `feature/foundations` | ✅ Publicado | #1 |
| 1 | Navbar | `feature/navbar` | ✅ Publicado | #2 |
| 2 | Encabezado | `feature/hero` | ✅ Publicado | — |
| 3 | Servicios | `feature/services` | ✅ Publicado | #10 |
| 4 | Sectores | `feature/sectors` | ✅ Publicado | — |
| 5 | Por qué SESLUM | `feature/why-seslum` | ✅ Publicado | — |
| 6 | Proyectos | `feature/projects` → `content/proyectos-por-servicio` | ✅ Publicado (pies de foto a revisión de SESLUM) | — |
| 13 | Noticias (LinkedIn) | `feature/news` | 🔨 En PR | — |
| 7 | Alianzas comerciales | `feature/brands` | ✅ Publicado (textos en revisión) | — |
| 8 | Preguntas frecuentes | `feature/faq` | ✅ Publicado | — |
| 9 | Contacto | `feature/contact` | ✅ Publicado (pendiente: pruebas de correo desde iCloud) | — |
| 10 | Formulario + aviso de privacidad | `feature/contact-form` | 🔨 En PR | — |
| 11 | Pie de página | `feature/footer` | ✅ Publicado (textos en revisión) | — |
| 12 | Consentimiento | `feature/consent-banner` | ✅ Publicado (textos en revisión) | — |

**Siguiente bloque:** Alianzas (7), cuando lleguen las marcas nuevas.

---

## Stack

| Capa | Elección |
|---|---|
| Framework | Next.js 16 (App Router), exportación estática (`output: "export"`) |
| Lenguaje | TypeScript estricto |
| Estilos | CSS plano con design tokens |
| Animación | Entradas en CSS; GSAP + ScrollTrigger con carga diferida para el scroll (`src/lib/motion.ts`, `src/lib/use-motion.ts`) |
| Formularios | Cloudflare Pages Function (bloque 10) |
| Medición | Google Tag Manager → GA4, con Consent Mode v2 |
| Pruebas | Vitest (`src/lib`) |
| Gestor de paquetes | npm |
| Hosting | Cloudflare Pages (Direct Upload desde GitHub Actions) |

Requiere Node.js ≥ 22.12.

---

## Cómo correrlo

```bash
npm ci
npm run dev          # http://localhost:3000 — desarrollo, sin cabeceras de seguridad
npm run build        # exporta a out/ en modo staging (no indexable), inserta el JSON-LD, difiere la hidratación y calcula los hashes de la CSP
npm run build:audit  # igual, pero en modo producción: es el que se audita con Lighthouse
npm run preview      # http://localhost:8788 — sirve out/ con las cabeceras reales de Pages
npm run lint         # ESLint, cero advertencias
npm run typecheck
npm test
npm run images:strip # quita EXIF, XMP y C2PA de las imágenes, JPEG incluido (images:check solo verifica)
npm run og:image     # regenera la imagen de vista previa al compartir (Playwright + sharp)
node scripts/optimize-image.mjs <original> <salida> <anchos> [--brand]  # variantes WebP de una foto
```

`npm run preview` es la forma correcta de revisar el sitio antes de un PR: aplica
`_headers`, así que una CSP que bloquee algo se ve en la consola.

Para auditar con Lighthouse usa `npm run build:audit`. Con `npm run build` el sitio
sale como staging (`noindex` y `robots.txt` con `Disallow: /`) y SEO marca ~66: es
lo esperado, así se protege el preview de ser indexado.

### Variables de entorno

Copia `.env.example` a `.env.local`. Los valores reales viven en el gestor de
contraseñas de YiSoft, en las variables del repo de GitHub y en Cloudflare, nunca
en este repo.

| Variable | Para qué |
|---|---|
| `NEXT_PUBLIC_SITE_ENV` | `production` solo en `main`. Cualquier otro valor marca el sitio como no indexable. |
| `NEXT_PUBLIC_SITE_MODE` | `coming-soon` = solo la página "Sitio en construcción" (sin secciones, sin GTM, sin banner, `noindex`). Cualquier otro valor o vacío = sitio completo. El workflow solo la toma en el push a `main`, de la variable del repo `SITE_MODE`. |
| `NEXT_PUBLIC_GTM_ID` | Contenedor de GTM. Vacío = no se carga GTM. |
| `NEXT_PUBLIC_SITE_URL` | Solo staging: URL del alias de la rama en Pages, base de canonical y `og:image`. La calcula el workflow; en local puede ir vacía. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Clave pública del widget de Turnstile. Obligatoria en producción (el build falla sin ella); vacía en staging o local = clave de prueba de Cloudflare. |

Secretos de la Pages Function del formulario: viven en Cloudflare Pages →
`seslum-landing` → Configuración → Variables y secretos, en **Producción y Vista
previa**. Nunca en GitHub ni en el repo.

| Secreto | Para qué |
|---|---|
| `RESEND_API_KEY` | Clave de Resend con permiso *Sending access* solo para `mail.seslum.com.mx`. |
| `TURNSTILE_SECRET_KEY` | Clave secreta del widget `seslum-landing-formulario`. |

Para probar el formulario en local: `cp .dev.vars.example .dev.vars`,
`npm run build` y `npx wrangler pages dev out`. Con las claves de prueba
Turnstile siempre pasa; sin clave de Resend la Function responde 503.

---

## Estructura

```
src/
├── app/                    # rutas de Next: layout, página, 404, robots, sitemap, ícono
├── components/             # piezas reutilizables (ButtonLink, SectionHeading, ScrollReveal, LineIcon y sus catálogos ServiceIcon/SectorIcon/ComparisonIcon, StructuredData)
├── content/site.json       # datos del cliente: nombre, contacto, horario, SEO
├── fonts/                  # Source Sans 3 variable (OFL)
├── lib/                    # lógica pura y probada: medición, consentimiento, GTM, SEO, JSON-LD, entrada al scroll, teclado de pestañas, media queries, validación de contenido
├── sections/               # una por bloque, con su CSS Module al lado
├── styles/
│   ├── tokens.css          # único lugar con valores de diseño literales
│   ├── base.css            # reset y utilidades globales
│   └── pages/              # estilos por página
└── types/content.ts        # contratos de tipos del contenido
public/_headers             # cabeceras de seguridad (plantilla de la CSP)
scripts/                    # gates, QA responsive, hashes de CSP y humo de consola
```

Principio: cada archivo tiene una sola razón para cambiar. Detalle del proyecto en `SPEC.md`.

---

## Secciones

### 0 · Fundaciones

- Next.js 16 en exportación estática, TypeScript estricto, ESLint y Vitest.
- Design tokens de SESLUM y fuente Source Sans 3 autoalojada: una sola petición
  de 28 KB, precargada y con `font-display: swap`.
- Layout base con `lang="es-MX"`, enlace para saltar al contenido, metadatos,
  canonical, Open Graph, JSON-LD `LocalBusiness`, `robots.txt` y `sitemap.xml`.
  En staging el sitio es no indexable.
- Google Tag Manager con Consent Mode v2: todo denegado por defecto. Desde el
  18/oct se instala con los fragmentos oficiales de Google (ver *Medición*).
- Helper `trackEvent` para los eventos de conversión (`src/lib/analytics.ts`).
- CSP estricta con hashes calculados en cada build y página 404 propia.
- Workflow de CI con los gates y despliegue por Direct Upload.
- Marcador temporal en la página principal, que se retira con el primer bloque visible.
- **Logo e identidad** (rama `feat/brand-logo`):
  - Logo horizontal claro en SVG (`public/images/brand/logo-seslum.svg`, 3 KB),
    extraído del tablero de marca que entregó diseño (`assets-src/logo-seslum.svg`).
  - Favicon SVG (isotipo claro sobre azul marino), ícono de Apple 180 px y el
    logo cuadrado de 512 px que declara el JSON-LD.
- **Vista previa al compartir (Open Graph):**
  - Imagen 1200×630 en JPG (`public/images/og/seslum-og.jpg`, ~30 KB) generada
    con `npm run og:image` a partir de la foto, el logo y el título del encabezado.
    Composición centrada: WhatsApp recorta a cuadrado desde el centro.
  - `og:image` con dimensiones y `alt`, tarjeta `summary_large_image`.
  - Las direcciones absolutas salen de la URL pública de cada despliegue: en
    producción `seslum.com.mx` y en staging el alias de la rama en `pages.dev`
    (`NEXT_PUBLIC_SITE_URL`, que calcula el workflow). Así un link de prueba
    compartido carga su propia imagen.
  - `robots.txt` de staging deja pasar solo a los lectores de vista previa
    (WhatsApp, Facebook, LinkedIn, X, Slack, Telegram, Discord); Google sigue
    fuera por el `noindex`.
  - `Cross-Origin-Resource-Policy: cross-origin` solo en `/images/og/*`, para
    las apps que muestran la imagen directo desde el sitio.

### 1 · Navbar

- Barra fija casi opaca (sin `backdrop-filter`: ver Decisiones). Al pasar 48 px de scroll se compacta (68 → 56 px) y
  una línea de 2 px en el color de acento marca el avance de lectura.
- Logo SVG a 34 px de alto (123 px de ancho; 36 px desde 1180 px), respetando el
  ancho mínimo de 120 px del manual de marca. Enlaza a `#inicio`.
- Desde 1180 px: los 5 enlaces a las secciones y un indicador que se desliza bajo
  la sección visible (`aria-current="location"`). Verificado con Servicios: al
  llegar a `#servicios` el indicador se coloca bajo su enlace.
- Por debajo de 1180 px: menú a pantalla completa en un `<dialog>` modal. Foco
  atrapado, cierre con Esc y regreso del foco al botón. Se revela con un recorte
  hexagonal que nace del botón, con los enlaces entrando uno por uno.
- CTA "Solicitar cotización" con alto mínimo de 44 px; por debajo de 480 px dice
  "Cotizar" para caber en 320 px sin desbordar.
- Contenido en `src/content/sections/navbar.json`; componente reutilizable nuevo:
  `ButtonLink` (variantes `primary` y `outline`, texto corto opcional).
- Con `prefers-reduced-motion` no hay animaciones de entrada ni de menú; la línea
  de avance sigue al scroll porque la controla el visitante.

### 2 · Encabezado

- Foto de obra a sangre (`#inicio`) con el tratamiento del manual de marca: la
  desaturación (0.34) va horneada en la imagen y el tinte azul `#114E81` al 42 %
  es una capa plana en CSS; encima, un velo vertical en móvil y horizontal desde
  1024 px para que el texto siempre tenga contraste.
- Eyebrow "Integrador de seguridad · Cobertura en la República Mexicana".
  Título "Proyectos que no admiten falla" con entrada palabra por palabra bajo
  máscara, descripción en dos frases (una por línea, `lead` es un arreglo en el
  JSON, con `text-wrap: pretty` para no dejar palabras sueltas), CTA "Solicitar
  cotización" y "Ver proyectos" (variante `outline`, con las esquinas biseladas
  dibujadas completas).
- Panel "Líneas integradas": las luces de estado se encienden en secuencia, con
  un pulso suave y un barrido de escaneo al entrar. "+ 6 líneas adicionales"
  enlaza a `#servicios`.
- La entrada es CSS puro: se ve animada desde el primer pintado, sin esperar a
  JavaScript. El parallax al hacer scroll (la foto baja más lento y el contenido
  se desvanece) es GSAP con carga diferida.
- Fondo en carrusel de 6 fotos de obra reales, una por línea de servicio
  (videovigilancia, control de acceso, detección, extinción, voz y datos,
  instalaciones eléctricas): 6 s cada una con 1 s de fundido y un zoom lento,
  en CSS puro (ciclo de 36 s). La primera queda fija debajo y las demás entran
  encima; la última se desvanece y deja ver la primera, sin saltos. Igual en
  escritorio y en celular. Con `prefers-reduced-motion` solo se ve la primera
  y las demás ni se descargan.
- Cada foto tiene un recorte horizontal (768/1280/1920 px, `srcset`) y dos
  verticales: 430 px para teléfonos y ~900 px para tabletas, a densidad 1x a
  propósito (van detrás del tinte y el velo; así la foto LCP en móvil pesa
  ~13 KB). Las tres condiciones de `media` son excluyentes y cada pantalla
  precarga solo su versión de la primera foto.
- Solo la primera foto es el LCP y se precarga con `fetchpriority="high"`. Las
  otras cinco salen con sus URLs en `data-deferred-*` y `HeroSlideLoader` las
  pide al terminar la carga de la página (no con ahorro de datos ni movimiento
  reducido); sin JavaScript, el carrusel corre sobre capas vacías y se ve la
  primera. Altura del bloque acotada entre 36 y 64 rem.
- `hero-content.ts` exige exactamente 6 fotos con ids únicos: los porcentajes
  de los keyframes están calculados para ese número (ver `Hero.module.css`).
- Contenido en `src/content/sections/hero.json` (`media.slides`). Recortes
  originales en `assets-src/hero/<id>-horizontal.jpg` y `-vertical.jpg`, sin
  metadatos; variantes con `node scripts/optimize-image.mjs
  assets-src/hero/<id>-horizontal.jpg public/images/hero/<id>-horizontal
  768,1280,1920 --brand --quality=40` (vertical: `430,900`). La vista previa
  al compartir usa la primera foto: `npm run og:image`.
- Fotos de la carpeta de proyectos de SESLUM (13/oct). Se evitaron las que
  muestran el rostro de técnicos.
- **Foto de videovigilancia** (20/oct, observación de SESLUM): la primera foto
  del carrusel pasó de la cámara domo a una cámara bala en techo que entregó el
  cliente (1523×1032, sin más resolución disponible). Por eso su horizontal
  llega a 1523 px (768/1280/1523) y no a 1920; la tableta usa un recorte de
  774×1032 sin ampliar y el teléfono una composición propia: la cámara
  completa arriba, donde el velo es más ligero, sobre el mismo gris del techo
  que se funde hacia abajo, para que el alto de ~1000 px del encabezado en
  celular no la recorte a una franja
  (`assets-src/hero/videovigilancia-{horizontal,tablet,celular}.jpg`). Los
  archivos llevan `camara` en el nombre porque `_headers` cachea las imágenes
  30 días. La vista previa al compartir se regeneró con `npm run og:image`.
- **Mensaje del director** (18/oct): tarjeta debajo de las llamadas a la acción
  con miniatura, "Mensaje de nuestro director comercial" y la duración
  (`HeroVideo`). La miniatura es el isotipo sobre navy
  (`assets-src/hero/director-miniatura-logo.svg`, 320 px a calidad 70). Abre
  el video en un `<dialog>` modal, arranca dentro del mismo clic (Safari en
  iPhone solo reproduce con sonido así) y al cerrar se detiene y vuelve al
  inicio. No pesa en la carga: el video lleva `preload="none"`, el póster se
  asigna al abrir y la miniatura va con `loading="lazy"` (sin eso React la
  precarga y compite con la foto LCP). Los subtítulos vienen grabados en el
  video. Abrirlo publica `video_start`.
- Video en `public/videos/` (la CSP solo permite medios del propio sitio;
  Pages admite hasta 25 MB por archivo). El original de 30 MB (`.mov` 1080p)
  se comprimió a MP4 de unos 6 MB y se le recortaron 32 px del borde derecho,
  que traía una franja blanca: `ffmpeg -i original.mov -map_metadata -1 -vf
  "crop=1888:1062:0:9,scale=1920:1080:flags=lanczos" -c:v libx264 -preset slow
  -crf 23 -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 128k
  mensaje-director-v1.mp4`. Miniatura (segundo 17) y póster en
  `assets-src/hero/director-*.jpg`. Si cambia el video, lleva otro nombre
  (`-v2`), por la caché de 30 días.

### 3 · Servicios

- `#servicios`: encabezado "Qué hacemos", tres tarjetas por especialidad
  (seguridad electrónica, protección contra incendios, infraestructura) y una
  franja con los dos servicios que aplican a todas las líneas: ocho en total.
- Nombres de las seis líneas = títulos de las carpetas de fotos de SESLUM
  (13/oct). "Alarma e intrusión" y "Clima de precisión" se quitaron (decisión
  de Adrián, 13/oct); también salen del formulario y del panel del Hero.
- Una columna en móvil y tres desde 900 px; la franja pasa a dos columnas desde
  768 px. Tarjetas con la esquina biselada y su borde completo (`.chamfer-frame`).
- Entrada al hacer scroll (`ScrollReveal`, que se monta una sola vez en
  `page.tsx` con los ids de las secciones que la usan): el encabezado y las tarjetas entran en cascada y el trazo de cada
  ícono se dibuja fila por fila. Es mejora progresiva: el HTML sale visible y solo
  se oculta para animarse lo que aún no está en pantalla cuando GSAP carga. Sin
  JavaScript o con movimiento reducido, la sección se ve completa.
- Al pasar el cursor por un servicio, su ícono se aclara y aparece una línea de
  acento en el borde de la tarjeta. Solo con puntero (`hover: hover`); las filas
  no son interactivas, así que no reciben foco.
- Encabezado de sección reutilizable (`SectionHeading`) e íconos de línea como
  componente (`ServiceIcon`), tomados del prototipo.
- Contenido en `src/content/sections/services.json`. Los íconos se validan en el
  build (`src/lib/services-content.ts`): un nombre mal capturado detiene la
  publicación con la ruta exacta del error.
- Textos aprobados por el cliente el 29/sep; la entrada se ajustó a su redacción.

### 4 · Sectores

- `#sectores` sobre el fondo alterno: encabezado "A quién servimos" y siete
  pestañas (Industrial, Corporativo, Bancario, Hotelero, Salud, Retail,
  Residencial Plus) con su panel de detalle.
- Patrón WAI-ARIA Tabs: una sola parada de Tab en la lista, flechas en ambos
  ejes, Inicio y Fin, activación automática y `aria-orientation` según el ancho.
  Las pestañas no rotan solas.
- Los siete paneles están en el HTML estático (los buscadores leen todos); solo
  se muestra el activo.
- Móvil: tira horizontal deslizable con el panel justo debajo; la pestaña elegida
  se centra sola. Desde 900 px: lista vertical a la izquierda y panel a la derecha.
- Animación: el encabezado, la lista y el panel entran con `ScrollReveal` y los
  íconos de las pestañas se dibujan al entrar. Un indicador de acento se desliza
  hacia la pestaña activa, y al cambiar de sector el panel entra con un leve
  desplazamiento y su ícono se vuelve a dibujar. Todo con transiciones y
  animaciones CSS; con movimiento reducido el cambio es instantáneo.
- Cada panel tiene de fondo una foto de obra propia (13/oct), con el tinte de
  marca y un velo que oscurece hacia abajo; nombre (26–32 px), subtítulo y
  descripción (18 px) van abajo, sobre la zona oscura. La foto es decorativa
  (`alt=""`) y lleva `loading="lazy"`: solo se descarga la del sector abierto
  y las demás al cambiar de pestaña. Variantes 480/800/1200 px
  (`node scripts/optimize-image.mjs assets-src/sectores/<id>.jpg
  public/images/sectores/<id> 480,800,1200 --brand --quality=50`). Recortes
  4:3 en `assets-src/sectores/`; la de Hotelero va aclarada. Las de Hotelero y
  Salud no muestran un hotel ni un hospital: si SESLUM manda fotos de esos
  sectores, se cambian con un nombre de archivo nuevo y sus rutas en
  `sectors.json` (ver "Reemplazar una imagen" en Mantenimiento).
- El borde biselado del panel se repinta encima de la foto con `::after`.
- Íconos de línea unificados en `LineIcon`; cada sección conserva solo su
  catálogo (`ServiceIcon`, `SectorIcon`).
- Contenido en `src/content/sections/sectors.json`, validado en el build
  (`src/lib/sectors-content.ts`): íconos del catálogo, ids únicos y al menos un sector.
- Textos aprobados por marketing.

### 5 · Por qué SESLUM

- `#nosotros` (destino del enlace "Por qué SESLUM" del navbar): encabezado y tabla
  comparativa de 5 criterios entre trabajar con un integrador y con proveedores
  separados.
- Tabla real con encabezados de fila y de columna, y roles ARIA explícitos para
  conservar la semántica cuando cambia el `display`. Cada opción lleva su texto
  completo; la palomita y la tacha son decorativas.
- Móvil (decisión de Adrián): una tarjeta biselada por criterio, con la opción
  del integrador arriba y la de proveedores separados abajo, cada una con su
  etiqueta. Desde 768 px: tabla de tres columnas en un marco biselado, con la
  columna del integrador resaltada.
- Animación: la tabla entra con `ScrollReveal`; un brillo recorre la columna del
  integrador fila por fila mientras se dibujan las palomitas, y las tachas
  aparecen al final, tenues. Al pasar el cursor se resalta la fila.
- `ScrollReveal` marca cada elemento con `data-reveal-state` (`pending` /
  `revealed`) para que las secciones encadenen efectos en CSS; sin el atributo,
  todo se ve en su estado final. El aspecto de `pending` (opacidad 0, desplazado
  y con los trazos de los íconos sin dibujar) lo declara `src/styles/base.css`.
- Contenido en `src/content/sections/why-seslum.json`. Textos aprobados por marketing.

### 6 · Proyectos

- `#proyectos`, después de Por qué SESLUM. Desde el 19/oct va **por línea de
  servicio** (pedido de SESLUM): seis pestañas (patrón WAI-ARIA Tabs, como
  Sectores) con ícono y etiqueta corta; el nombre completo del panel se toma de
  Servicios por el ícono (`service` en `projects.json`).
- Cinco fotos de obra por línea, de la carpeta "FOTOS PROYECTOS" de SESLUM: en
  móvil una a todo el ancho y cuatro en 2 × 2; desde 860 px una grande que ocupa
  dos filas y cuatro chicas a su derecha. Cada foto lleva un pie sobre un velo.
  `projects-content.ts` exige exactamente cinco por línea, un servicio que
  exista y no se repita, y nombres, anchos y medidas coherentes.
- Cada foto es un botón que abre un `<dialog>` con la foto completa, el pie y
  la posición ("3 de 5"); flechas del teclado y botones para recorrer la línea,
  Esc o clic fuera para cerrar, y el foco vuelve a la foto.
- Rendimiento: los seis paneles están en el HTML pero los ocultos no
  descargan nada (`loading="lazy"`); la ventana no pide imagen hasta abrirse.
  Las medidas de la tira de pestañas solo se leen tras una elección del
  visitante. Entrada al hacer scroll con `animation-timeline`, sin ScrollReveal.
- Fotos: originales reducidos a 1600 px en `assets-src/proyectos/` y variantes
  WebP de 480, 800 y 1200 px (`scripts/optimize-image.mjs`, calidad 62, sin
  `--brand` para conservar el color real de la obra). Dos fotos de WhatsApp
  solo llegan a 344 y 357 px de ancho: van en posiciones chicas.
- Se evitaron fotos con rostros de técnicos. Los pies los propuso YiSoft según
  lo que se ve en cada foto; ⏳ revisión de SESLUM.

### 13 · Noticias

- `#noticias`, después de Proyectos, con enlace "Noticias" en el menú (cabe en
  una línea desde 1180 px). Se activó el 01/dic/2026, cuando SESLUM tuvo las
  tres publicaciones acordadas en la propuesta (opción A: publicación integrada
  de LinkedIn, decisión de Adrián).
- Contenido en `src/content/sections/news.json`. Por publicación: `urn` (el
  identificador que trae el código de LinkedIn "Insertar esta publicación",
  `urn:li:share:…` o `urn:li:ugcPost:…`), `date` (AAAA-MM-DD), `height` (alto
  del iframe en px), `title` y `excerpt` (primera frase y extracto, tal cual del
  texto de SESLUM). `news-content.ts` valida el URN con un patrón estricto, la
  fecha, la altura (300–1200), los textos, que no haya repetidas y un mínimo de
  tres; ordena de la más reciente a la más antigua y arma el iframe, el enlace y
  la fecha en español.
- Cada tarjeta muestra autor, fecha, título y extracto con "Ver publicación". El
  iframe de LinkedIn solo se inserta con ese clic (`NewsPost`): al cargar, manda
  datos de seguimiento (`linkedin.com/li/track`) y guarda cookies, así que lo
  decide el visitante y no se carga nada antes. El texto propio sí lo indexa
  Google. Al cargarse, el foco pasa al iframe, la tarjeta crece al alto de la
  publicación (sigue a un clic: no cuenta como CLS) y se publica
  `news_post_open`. El iframe va con `sandbox` (scripts, mismo origen de
  LinkedIn, ventanas emergentes y acceso a almacenamiento tras el clic) y
  `referrerpolicy="strict-origin-when-cross-origin"`.
- La CSP solo suma `frame-src https://www.linkedin.com`.
- "Síguenos en LinkedIn" usa `site.json` (`social.linkedin`), que también
  activa el ícono del pie y el `sameAs` del JSON-LD.
- **Agregar una publicación:** en LinkedIn, `⋯` → "Insertar esta publicación",
  copiar el URN del `src`; agregar el objeto en `posts` con su fecha, título y
  extracto, y el alto: el del código de LinkedIn sirve de punto de partida, se
  ajusta para que en la columna de 3 no quede blanco abajo ni se corte.

### 8 · Preguntas frecuentes

- `#faq` sobre el fondo alterno: encabezado y acordeón de 8 preguntas en una columna centrada. Se
  agregan más en el JSON sin tocar el código.
- `<details>`/`<summary>` nativos agrupados por `name` (decisión de Adrián: una
  sola abierta a la vez, la primera desplegada al cargar). Funciona sin
  JavaScript y con teclado, y la búsqueda del navegador abre la respuesta que encuentra.
- Las respuestas están en el HTML estático y se publican también como JSON-LD
  `FAQPage` con el mismo texto. Google ya casi no muestra estas preguntas como
  resultado enriquecido, pero el marcado le ayuda a entender la página.
- Animación: las preguntas entran en cascada con `ScrollReveal`. Al abrir, la
  respuesta se despliega animando la altura de `::details-content`
  (`interpolate-size`), la flecha gira y la tarjeta toma el borde en acento. En
  navegadores sin ese soporte abre al instante; con movimiento reducido, también.
- Contenido en `src/content/sections/faq.json`, validado en el build
  (`src/lib/faq-content.ts`): al menos una pregunta, ids únicos y textos no vacíos.
- Textos aprobados por marketing (05/oct). La pregunta de cobertura dice
  "¿Atienden proyectos en todo el país?" (corrección del cliente, 06/oct):
  servicio en toda la República y atención local en cuatro ciudades.

### 9 · Contacto + botón flotante de WhatsApp

- `#contacto` sobre el fondo principal: encabezado y tres tarjetas biseladas
  equivalentes (WhatsApp, correo y llamada), apiladas en móvil y en tres columnas
  desde 700 px. Cada tarjeta es un solo enlace con toda su superficie como área
  táctil. Debajo, una línea con las ciudades con atención local y la cobertura
  nacional. El formulario del bloque 10 va debajo.
- Los datos (número, correo, horario, mensaje de WhatsApp, ciudades con atención
  local en `location.offices`) viven solo en `site.json`, que se valida en el
  build (`src/lib/site-content.ts`: al menos una ciudad, sin vacías ni
  repetidas); `contact.json` aporta el nombre y la nota de cada vía. Las vías se
  validan en el build (`src/lib/contact-links.ts`): tipo conocido, sin repetir y
  al menos una.
- Botón flotante de WhatsApp abajo a la derecha, visible desde la carga
  (decisión de Adrián). Al entrar se muestra extendido con "¿Tiene dudas?
  Escríbanos por mensaje" (dos líneas en móvil, una en escritorio); con el primer
  desplazamiento de más de 48 px se recoge al ícono y no vuelve a extenderse al
  regresar arriba. Recogido, el texto reaparece al pasar el cursor o con foco. El
  nombre accesible es el texto más "(WhatsApp)" y el aviso de pestaña nueva.
  Respeta el área segura de los teléfonos.
- Mensaje precargado ("Hola, me interesa cotizar un proyecto con Grupo
  SESLUM.") en `site.json`, aprobado por marketing como definitivo (05/oct).
- WhatsApp abre en otra pestaña con `noopener noreferrer` y lo anuncia a lectores
  de pantalla. WhatsApp se representa con un globo de conversación genérico, no
  con el logotipo de la marca.
- Medición: los enlaces son HTML estático marcados con `trackingAttributes()`
  (`data-track-event`, `data-track-source`); `ClickTracker` escucha los clics de
  toda la página con un solo listener y publica `click_whatsapp`, `click_email` y
  `click_phone` con `source: "contact"`, y el flotante `click_whatsapp` con
  `source: "floating"`. Así no se hidrata cada enlace por separado.
- Datos estructurados fuera de React: `src/app/structured-data.json/route.ts`
  genera el manifiesto en el build y `scripts/inline-structured-data.mjs` inserta
  el JSON-LD (`LocalBusiness` y `FAQPage`) en `index.html`. Renderizado con React,
  su texto viajaba dos veces en el HTML (etiqueta y payload de hidratación) y ese
  peso empujó el LCP simulado de Lighthouse por encima de 2.5 s. En `npm run dev`
  no aparece.
- Animación: las tarjetas entran en cascada y su ícono se dibuja; al pasar el
  cursor se tiñen borde y fondo y el ícono sube. El flotante entra con una escala
  suave y se recoge con una transición de ancho. Con movimiento reducido, nada se anima.
- Textos aprobados por marketing (05/oct). Funcionamiento validado en PC y
  celular; el correo enviado desde iCloud rebota en el servidor de GoDaddy
  (*552 5.2.0 bare CR*), ajeno al sitio: el enlace es un `mailto:` sin cuerpo.

### 10 · Formulario de cotización + aviso de privacidad

- Tarjeta "O déjenos sus datos y nosotros lo contactamos" al final de
  `#contacto` (`#formulario`): Nombre, Empresa, Correo corporativo, Teléfono,
  Servicio de interés y Mensaje. Obligatorios: nombre, correo, servicio de
  interés y mensaje (el servicio pasó a obligatorio en la junta del 08/oct). Una columna en móvil, dos desde 700 px.
- Servicio de interés: las 8 capacidades de `services.json` + "Otro / varios"
  (`serviceOptions()`), sin duplicar textos.
- Reglas compartidas por navegador y servidor en `src/lib/contact-form.ts`:
  longitudes, formato de correo y teléfono (≥ 8 dígitos), servicio de la lista,
  sin saltos de línea en campos de una línea (inyección de cabeceras) ni
  caracteres de control. Se rechaza lo que no cuadra; no se "limpia".
- Errores bajo cada campo con `aria-describedby` y `aria-invalid`; al fallar,
  el foco va al primer campo con error y una línea de estado (`role="status"`)
  lo anuncia. Con éxito se abre una ventana de confirmación (`SuccessDialog`,
  `<dialog>` nativo modal): el foco entra en "Cerrar", se cierra con Esc, con la
  equis o con un clic fuera, y al cerrarse el foco vuelve al título del
  formulario, que queda vacío y con un token de Turnstile nuevo. El ícono dibuja
  el círculo, luego la palomita y al final se rellena (solo CSS; con movimiento
  reducido aparece completo).
- **Envío:** `POST /api/contact` → Pages Function `functions/api/contact.ts`,
  que solo enlaza con `src/server/contact-handler.ts`. Orden: mismo origen,
  `Content-Type: application/json`, cuerpo ≤ 16 KB, honeypot, validación,
  Turnstile y Resend. Respuestas `{ ok }` o un código genérico (`invalid`,
  `captcha`, `server`), con `Cache-Control: no-store`; nunca repiten lo enviado.
  Sin secretos responde 503 (falla cerrado).
- **Anti-bots, tres capas:** Turnstile verificado en el servidor (con la acción
  `contact`), honeypot `website` invisible que descarta en silencio, y regla de
  rate limiting de Cloudflare sobre `/api/contact` al conectar el dominio.
- **Turnstile:** el script se carga cuando el formulario está a 600 px de la
  vista, para no tocar el LCP; modo administrado con apariencia
  *interaction-only* (solo se ve si Cloudflare necesita preguntar). Cada token
  sirve una vez: el widget se reinicia tras cada intento. CSP:
  `challenges.cloudflare.com` en `script-src` y `frame-src`.
- **Correo:** Resend desde `formulario@mail.seslum.com.mx` (subdominio
  verificado con DKIM y SPF propios; el dominio principal tiene SPF `-all` y
  DMARC `p=reject`) a `ventas@seslum.com.mx` (de `site.json`), con `reply_to`
  al visitante. Todo lo escrito se escapa antes de entrar al HTML. Sin SDK: una
  llamada `fetch` a la API.
- Medición: `generate_lead` con `source: "form"` y `service` solo cuando el
  servidor confirma el envío.
- **Aviso de privacidad** en `/aviso-privacidad` (`src/app/aviso-privacidad/`),
  con el texto en `src/content/pages/privacy.json`: responsable Grupo SESLUM,
  datos del formulario, finalidad solo de cotización, encargados (Cloudflare,
  Resend, GoDaddy), cookies, derechos ARCO por `avisoprivacidad@seslum.com.mx`,
  conservación de hasta 12 meses. Encabezado y pie mínimos propios; enlazado
  desde el formulario, el pie y el banner de cookies, y en `sitemap.xml`.
  Borrador aprobado por Adrián; pendiente la revisión legal de SESLUM.

### 11 · Pie de página

- `<footer id="pie">` sobre el fondo alterno, separado por una línea. Cuatro
  columnas desde 900 px y dos desde 560 px. En móvil, Navegación y Servicios
  comparten fila; Marca y Contacto ocupan el ancho completo.
- Sin contenido repetido: los enlaces salen del navbar, las 8 líneas de servicio
  de `services.json` (enlazan a `#servicios`, decisión de Adrián) y los datos de
  contacto de `site.json`. `footer.json` solo trae rótulos y el crédito.
- Íconos sociales: WhatsApp siempre (como en el prototipo); LinkedIn aparece
  cuando `site.social.linkedin` tenga el perfil.
- Barra inferior: derechos con el año del build y "Desarrollado por YiSoft
  Development". Deja libre la esquina del botón flotante. Junto a
  "Preferencias de cookies", el enlace al aviso de privacidad (bloque 10).
- La columna de Contacto cierra con las ciudades con atención local
  ("Matriz en Monterrey" y debajo "Además, atención local en" con `officesInline()`) y
  "Servicio en toda la República Mexicana".
- Medición: correo, teléfono y WhatsApp con `source: "footer"`.
- Animación: las columnas entran en cascada con `ScrollReveal`; enlaces y
  botones sociales se tiñen de acento al pasar el cursor.

### 7 · Alianzas comerciales

- `#alianzas` entre Por qué SESLUM y Preguntas frecuentes (el eyebrow cambió de
  "Marcas y aliados" a "Alianzas comerciales", decisión de Adrián). Desde 860 px,
  texto y respaldos (garantía, refacciones, soporte) a la izquierda y alianzas a
  la derecha.
- Logos de las marcas con las que se trabaja. Con Vo.Bo. por escrito: Edwards
  Authorized Partner y Kidde Commercial (Kidde Global Solutions) y Sectrol.
  Tiandy y Honeywell no tienen Vo.Bo.; Adrián decidió mostrarlas con logo
  (05/oct), bajo responsabilidad de SESLUM. Honeywell va con el logo de
  Honeywell Technologies (sus marcas pertenecen al grupo).
- Avigilon, Motorola Solutions y ADISES (19/oct): logos que entregó SESLUM como
  JPG de baja resolución (404–627 px de ancho, con artefactos de compresión). Se
  recortaron a su contenido, se limpiaron (escala ×4, filtro bilateral, fondo
  llevado a blanco, reducción y enfoque leve) y se guardaron como WebP calidad 90
  (6–10 KB). Originales en `assets-src/marcas/`. Si llegan vectores oficiales, se
  sustituyen cambiando solo el archivo y las medidas en el JSON.
- Las marcas que todavía no tienen logo van **en texto**, agrupadas por
  especialidad ("También trabajamos con"): LenelS2, Onity, Supra, NOTIFIER,
  System Sensor, Fire-Lite y Silent Knight. Pasan a logo cambiando solo el JSON.
- Logos en sus **colores originales** sobre tarjetas blancas
  (`--color-logo-surface`), dentro de la sección oscura (corrección del cliente,
  06/oct: las marcas pueden pedir su color oficial). En SVG:
  - Edwards, del EPS oficial: `gs` (EPS → PDF), `pdftocairo -svg` y `svgo`
    (#231F20 y #8293AB, 4.6 KB).
  - Sectrol (PNG oficial) y Kidde Commercial (firma del correo de autorización):
    una máscara y un `potrace` por color (negro y rojo), luego `svgo`.
  - Tiandy (banner del distribuidor, #33A722) y Honeywell Technologies (PNG
    compartido por Adrián, #E20100): trazo a una tinta con el color de la marca.
  - Kidde, Tiandy y Honeywell son trazos de capturas; se sustituyen por los
    vectores oficiales cuando lleguen (Kidde, en MyEDDIE).
  - Originales en `assets-src/marcas/`.
- Validación en el build (`src/lib/brands-content.ts`): al menos una alianza con
  logo, ids únicos, logos en `/images/brands/` con texto alternativo y medidas, y
  ninguna marca repetida ni como logo y texto a la vez.
- Animación: entrada en cascada con `ScrollReveal`, la línea de acento sobre los
  respaldos se dibuja de izquierda a derecha, y las tarjetas de logo toman el
  borde en acento al pasar el cursor (el fondo blanco no cambia).
- Textos del prototipo, pendientes de aprobación de marketing.

### 12 · Consentimiento (banner de cookies)

- `CookieConsent` en el layout: aparece solo si el visitante no ha decidido o si
  su decisión venció (12 meses). Se monta después de hidratar y es fijo, así que
  no compite con el LCP ni mueve el contenido.
- Tres acciones con el mismo peso: Aceptar todo, Rechazar y Configurar. En
  Configurar: Necesarias (siempre activas), Analítica y Publicidad como
  interruptores (`role="switch"`). Publicidad va desde ahora aunque Google Ads
  no esté confirmado (decisión de Adrián): si se activa, el consentimiento ya existe.
- Formato (decisión de Adrián): tarjeta biselada abajo a la izquierda desde
  640 px; en móvil, a lo ancho con margen. Mientras está visible publica su alto
  en `--consent-offset` y el botón flotante de WhatsApp sube en móvil.
- No es un modal: región con título que no bloquea la página. "Preferencias de
  cookies" en la barra del pie (`data-consent-open`) reabre el panel, mueve el
  foco a su título y lo devuelve al enlace al cerrar.
- Medición: la decisión se guarda con su fecha en `localStorage`
  (`seslum.consent.v1`), publica `consent update` de Consent Mode v2 y el evento
  `consent_update` con `analytics` y `advertising`. Sin almacenamiento disponible,
  vale para la visita. La lógica pura (vencimiento, formato, mapeo a Consent
  Mode) está en `src/lib/consent.ts`; el lado del navegador, en
  `src/lib/consent-runtime.ts`; el consentimiento por defecto, antes de GTM, en
  `src/lib/consent-bootstrap.ts`.
- Animación: la tarjeta entra deslizándose desde abajo y el panel de
  preferencias con un leve desplazamiento; el interruptor desliza su perilla.
  Con movimiento reducido, nada se anima.
- Textos propuestos por YiSoft, pendientes de aprobación de marketing. El enlace
  al aviso de privacidad se agrega en el bloque 10.

---

## Design system

Tokens en `src/styles/tokens.css`.

| Token | Valor | Uso |
|---|---|---|
| `--color-navy` | `#142036` | Fondo principal |
| `--color-void` | `#0B1120` | Secciones alternas |
| `--color-raised` | `#1A2942` | Tarjetas |
| `--color-deep` | `#114E81` | Tinte de fotos |
| `--color-mid` | `#0D71B2` | Botones sobre fondo claro |
| `--color-signal` | `#23B5E9` | Acento y CTA sobre oscuro; no usar sobre blanco |
| `--color-paper` | `#F0F1FA` | Texto principal |

**Tipografía:** Source Sans 3 variable, pesos 300 a 900. Tamaño mínimo de texto
14 px (`--fs-small`, `--fs-eyebrow`), por regla del método: el prototipo usaba
10.5–12.5 px en etiquetas y enlaces.
**Firma visual:** esquinas biseladas (`.chamfer-lg`, `.chamfer-md`, `.chamfer-sm`) y,
para tarjetas con borde, `.chamfer-frame` (dibuja también la línea del bisel).
**Breakpoints:** 375 · 768 · 1024 · 1180 (navbar) · 1440 (mobile-first, `min-width`).
**QA responsive:** 320 · 375 · 425 · 768 · 1024 · 1440 · 2560.

---

## Medición

GTM carga la medición, con las cuentas a nombre de Grupo SESLUM. El sitio sigue
el procedimiento de marketing de SESLUM: cuando Google les entrega un fragmento
para pegar en la página, se instala tal cual (con el ID validado) por el mismo
manifiesto que GTM; lo demás lo configuran en su contenedor. El código publica
además los avisos del `dataLayer` de la tabla.

Instalación, igual que la indica GTM. Los fragmentos no pasan por React:
`src/app/gtm.json/route.ts` genera el manifiesto (`src/lib/gtm-manifest.ts`) y
`scripts/inline-gtm.mjs` los inserta después del build en cada página, antes de
calcular los hashes de la CSP:

1. Justo después del `<meta charset>`, el consentimiento por defecto (`src/lib/consent-bootstrap.ts`):
   denegado, o la decisión guardada si sigue vigente. Va antes de GTM para que
   ninguna etiqueta se dispare sin estado de consentimiento.
2. Enseguida, el fragmento oficial de Google (`buildGtmHeadSnippet` en
   `src/lib/gtm.ts`), idéntico al que entrega GTM salvo el ID. Se ejecuta cuando
   la página terminó de cargar y el hilo principal está libre
   (`buildGtmDeferredScript`: evento `load` y después `requestIdleCallback`, con
   3 s de tope), para que `gtm.js` no entre en el LCP.
3. Al inicio del `<body>`, el `<noscript>` oficial. Solo se carga sin JavaScript,
   donde no hay banner: va sin consentimiento (decisión de Adrián, a petición de
   marketing). El `style` en línea de Google se cambia por `hidden`, porque la CSP
   no permite estilos en línea.

Con el sitio en construcción o sin `NEXT_PUBLIC_GTM_ID` válido no se instala nada.

Qué permite la CSP en GTM:

| En GTM | ¿Funciona? |
|---|---|
| Etiquetas de plantilla de GA4 y Google Ads | Sí |
| Etiquetas de HTML personalizado | No: la CSP bloquea scripts en línea sin hash |
| Pixeles o scripts de otros dominios (Meta, Hotjar, TikTok…) | No, hasta agregar su dominio a `public/_headers` en un PR |

| Evento | Se dispara cuando | Parámetros |
|---|---|---|
| `generate_lead` | El servidor confirma el envío del formulario (evento clave en GA4) | `source` (`form`), `service` |
| `video_start` | Se abre el mensaje del director en el encabezado | `source` (`hero`), `video_title` |
| `virtual_page_view` | Justo después de `generate_lead`: página vista virtual del agradecimiento. La URL real no cambia y `/gracias` no existe como página, así que no se puede abrir, recargar ni contar dos veces | `page_path` (`/gracias`), `page_title`, `page_location` |
| `click_whatsapp` | Clic en cualquier enlace de WhatsApp | `source` |
| `click_phone` | Clic en un enlace `tel:` | `source` |
| `click_email` | Clic en un enlace `mailto:` | `source` |
| `news_post_open` | Se carga una publicación de LinkedIn en Noticias | `post_id`, `post_date` |

`source`: `header`, `hero`, `contact`, `footer`, `floating` o `form`. Los eventos
se conectan en los bloques que contienen esos enlaces.

Para contar leads en GTM se usan estos eventos (disparador *Evento personalizado*),
no los disparadores genéricos de *Envío de formulario* o *Clic*: esos se activan
en cada intento, aunque falten datos o el envío falle. Para registrar `/gracias`
como página en GA4: etiqueta de evento GA4 `page_view` con el disparador
`virtual_page_view` y los parámetros `page_location`, `page_path` y `page_title`
leídos como variables de la capa de datos.

---

## Calidad y seguridad

Gates en cada PR (`.github/workflows/quality-gates.yml`):

| Gate | Herramienta | Umbral |
|---|---|---|
| Secretos | Gitleaks | 0 hallazgos |
| Dependencias | `npm run audit:gate` (npm audit con excepciones acotadas) + OSV-Scanner | 0 high/critical fuera de las excepciones vigentes, con fecha de vencimiento |
| Código | Semgrep (`p/default`, `p/secrets` y reglas propias) + ESLint + tsc + Vitest + `images:check` | 0 hallazgos, 0 advertencias, imágenes sin metadatos |
| Cabeceras | Verificación de `public/_headers` | CSP sin `unsafe-*` |
| Web | Lighthouse CI (build de producción) | ≥ 90 en las 4 categorías (móvil) |
| Consola | `scripts/console-smoke.mjs` sobre `wrangler pages dev` | 0 errores, advertencias o violaciones de CSP |
| Accesibilidad | axe-core con Playwright (`scripts/axe-check.mjs`), 375 y 1440 px | 0 serious/critical |
| Responsive | `scripts/responsive-shots.mjs` | Sin errores en los 7 anchos |

En local, con `npm run preview` corriendo en otra terminal:

```bash
npm run build:audit
./scripts/verify-block.sh --dist out --url http://localhost:8788
node scripts/console-smoke.mjs --url http://localhost:8788
node scripts/responsive-shots.mjs --url http://localhost:8788 --section <slug>
```

### Excepciones vigentes

| Qué | Por qué | Desde | Qué haría falta para quitarla |
|---|---|---|---|
| `prefer-rest-params` apagado solo en `src/lib/consent-runtime.ts` | Consent Mode de GTM solo reconoce comandos publicados como objeto `arguments`; con un arreglo, los ignora sin avisar | 28/sep/2026 | Que Google acepte arreglos en el `dataLayer` para comandos de consentimiento |
| `network-dependency-tree-insight` como advertencia en Lighthouse | Es un *insight* informativo de Lighthouse 12.6 que no afecta la calificación; el preset lo evalúa como error | 28/sep/2026 | Que el preset de LHCI lo excluya |
| `legacy-javascript-insight` como advertencia en Lighthouse | Next.js mete siempre en su bundle principal un módulo de polyfills (`Array.prototype.at`, `flat`, `Object.fromEntries`, ~13 KB) que no se puede quitar por configuración. Es parte del costo de haber elegido Next; no afecta la calificación de Performance | 28/sep/2026 | Que Next permita desactivar `polyfill-module` para navegadores modernos |
| `@next/next/no-img-element` apagado | Con exportación estática, `next/image` no optimiza y además escribe `style="color:transparent"`, que la CSP bloquea. Las imágenes se entregan ya optimizadas (WebP, `srcset`, `width`/`height`) | 28/sep/2026 | Un loader de imágenes que no escriba estilos en línea |
| ESLint 9 en lugar de 10 (Dependabot ignora sus versiones mayores) | `eslint-plugin-react` (incluido en `eslint-config-next`) todavía no es compatible con ESLint 10: el lint del CI falla con "contextOrFilename.getFilename is not a function" | 28/sep/2026 | Soporte de ESLint 10 en `eslint-plugin-react`; entonces se quita el `ignore` de `.github/dependabot.yml` |
| TypeScript 6 en lugar de 7 (Dependabot ignora sus versiones mayores) | `typescript-eslint` todavía no soporta TypeScript 7: el lint del CI falla con "does not support TS 7.0" | 29/sep/2026 | Soporte de TypeScript 7 en `typescript-eslint`; entonces se quita el `ignore` de `.github/dependabot.yml` |

---

## Despliegue

`main` → producción · `develop` → staging · cada PR → preview propio, con la URL
comentada en el PR.

El despliegue lo hace GitHub Actions con `wrangler pages deploy`, solo si todos
los gates están en verde. Cloudflare nunca tiene acceso a este repo.

**Alta (una vez):**

1. En la cuenta de Cloudflare de Grupo SESLUM: Workers & Pages → Create → Pages →
   *Upload assets* → nombre del proyecto (`seslum-landing`) → rama de producción `main`.
2. My Profile → API Tokens → Create token → *Custom*: permiso
   `Account · Cloudflare Pages · Edit`, limitado a la cuenta de Grupo SESLUM.
3. En GitHub → Settings → Secrets and variables → Actions:
   - Secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`.
   - Variables: `CF_PAGES_PROJECT=seslum-landing`, `GTM_ID` (cuando exista),
     `TURNSTILE_SITE_KEY` y `SITE_MODE` (`coming-soon` hasta el lanzamiento).
4. Formulario: en Resend (cuenta con `sitioweb@`), dominio `mail.seslum.com.mx`
   verificado con sus registros en Cloudflare en *DNS only*; en Turnstile, el
   widget `seslum-landing-formulario` (hosts `seslum.com.mx` y
   `seslum-landing.pages.dev`, modo administrado); y los dos secretos de la
   Function en Pages (Producción y Vista previa).
5. Al conectar el dominio: regla de rate limiting en Security → WAF para
   `/api/contact` (pocas solicitudes por minuto por IP).

**Antes del lanzamiento (página en construcción):** con `SITE_MODE=coming-soon`,
`main` tiene el mismo código que `develop` pero su build publica solo la página
"Sitio en construcción". El dominio ya apunta a Pages y muestra esa página.

**Lanzamiento:** `gh variable set SITE_MODE --body live` y volver a correr el
último despliegue de `main` (`gh run rerun <id>`). No hay merge ni conflictos;
los cambios posteriores siguen el flujo normal de PR de `develop` a `main`.

**Rollback:** revertir el merge en `main` y hacer push, o promover un deployment
anterior desde el panel de Pages. Para volver a la página en construcción:
`SITE_MODE=coming-soon` y volver a correr el despliegue de `main`.

---

## Mantenimiento

- **Cambiar un texto o un dato de contacto:** `src/content/`. No hace falta tocar código.
- **Reemplazar una imagen:** la nueva lleva un nombre de archivo distinto y se
  actualizan sus rutas en el JSON. Las imágenes se sirven con
  `Cache-Control: max-age=2592000` (30 días): con el mismo nombre, quien ya visitó
  el sitio sigue viendo la anterior hasta que expire. El CSS y el JavaScript no
  tienen este problema porque Next les pone un hash en el nombre.
- **Cambiar el aviso de privacidad:** `src/content/pages/privacy.json` (y su
  fecha `updated`).
- **Rotar una clave del formulario:** crear la nueva en Resend o Turnstile,
  reemplazar el secreto en Pages (Producción y Vista previa) y revocar la vieja.
- **Cambiar un color o la tipografía:** `src/styles/tokens.css`.
- **Agregar una sección:** método de bloques: rama, gates, PR a `develop`.
- **Actualizar dependencias:** Dependabot abre PRs semanales contra `develop`;
  se mergean solo con los gates en verde.

---

## Decisiones

- **28/sep/2026** — Next.js en exportación estática. Decisión de Adrián; el
  costo es más JS base que Astro, así que el rendimiento en móvil se vigila en cada bloque.
- **28/sep/2026** — Direct Upload en lugar de *Git integration*. El código vive en
  la cuenta de GitHub de YiSoft y la cuenta de Cloudflare es del cliente: ninguno
  depende del otro para operar, y el deploy solo ocurre con gates en verde.
- **28/sep/2026** — CSP con hashes calculados en el build. El export estático no
  admite nonces, y abrir `unsafe-inline` anularía el control.
- **28/sep/2026** — Fuente autoalojada con `next/font/local`. Evita una petición a
  Google Fonts, quita dos entradas de la CSP y mejora el LCP.
- **28/sep/2026** — GTM se descarga después de la carga, en tiempo ocioso. La
  medición no le cuesta rendimiento al visitante; el consentimiento por defecto se
  declara antes. Reemplazado el 18/oct por los fragmentos oficiales.
- **28/sep/2026** — Lighthouse audita un build de producción. En staging el sitio
  es no indexable y SEO siempre saldría en rojo; el build desplegado solo difiere
  en `robots`.
- **28/sep/2026** — Acciones de GitHub fijadas por SHA. Evita que una etiqueta
  movida ejecute código distinto en el pipeline; Dependabot las actualiza.
- **28/sep/2026** — axe-core con Playwright en lugar de `@axe-core/cli`. La CLI
  necesita que ChromeDriver y Chrome tengan la misma versión, y en CI se rompió en
  cuanto el runner actualizó uno sin el otro. Playwright trae su propio navegador.
- **28/sep/2026** — GSAP 3 + ScrollTrigger como motor de animación (≈ 44 KB gz). Da control fino de timelines y scroll que CSS no cubre, y
  su licencia es gratuita para uso comercial. Todo movimiento pasa por
  `gsap.matchMedia` o por `prefers-reduced-motion`.
- **29/sep/2026** — GSAP con carga diferida (`src/lib/use-motion.ts`): se descarga
  después de `load` y en tiempo ocioso. En el JavaScript inicial competía con el
  primer pintado y subía el LCP simulado de 1.4 a 2.8 s. Las entradas de sección
  son CSS para no depender de él; se quitó `@gsap/react` (ya no hace falta).
- **29/sep/2026** — Sin `filter: saturate()` ni `backdrop-filter` en tiempo de
  ejecución. Rasterizar la foto completa con filtro retrasaba el primer pintado
  ~1 s en móvil; la desaturación se hornea en la imagen (`optimize-image.mjs
  --brand`) y el header y el panel usan fondos casi opacos.
- **29/sep/2026** — `sharp` como dependencia de desarrollo para el pipeline de
  imágenes (`scripts/optimize-image.mjs`): WebP en varios anchos, sin metadatos
  y sin ampliar nunca. Solo WebP: AVIF pesaba lo mismo en estas fotos.
- **29/sep/2026** — axe y el QA responsive auditan con movimiento reducido: miden
  el estado final, no un fotograma a mitad de una animación de entrada.
- **30/sep/2026** — La tabla comparativa se ve como tarjetas en móvil (decisión de
  Adrián): con tres columnas en 375 px solo cabía la primera y había que deslizar.
  Es la misma tabla con otro `display`, no contenido duplicado.
- **29/sep/2026** — Logo extraído del tablero de marca, aprobado por Adrián. Diseño
  entregó el tablero completo de Illustrator (1.9 MB, con paleta, variantes y
  PNG incrustados) y el horizontal solo venía en colores oscuros. Se armó el
  horizontal claro con las proporciones exactas del oscuro y el isotipo claro del
  propio tablero, sin el eslogan (ilegible a 34 px). Si diseño exporta los
  archivos por separado, se sustituyen en `public/images/brand/` sin tocar código.
- **29/sep/2026** — La URL de staging se calcula en el workflow con la misma regla
  que usa Cloudflare para el alias de rama; un paso posterior al despliegue avisa
  si no coincide con el alias real.
- **29/sep/2026** — Entrada al scroll como mejora progresiva (`ScrollReveal`).
  El contenido nunca depende de JavaScript para verse: GSAP solo oculta y anima lo
  que todavía está fuera de pantalla cuando termina de cargar, así nada parpadea.
  Oculta con `opacity` y no con `visibility`, para que un lector de pantalla siga
  encontrando ese contenido antes del scroll.
- **29/sep/2026** — Las filas de servicios no reciben foco de teclado. No son
  enlaces ni controles; hacerlas enfocables solo agregaría paradas vacías al
  recorrido con Tab. El efecto al pasar el cursor es decorativo.
- **29/sep/2026** — Sectores en móvil como tira horizontal deslizable (decisión
  de Adrián). Con las pestañas apiladas, el panel quedaba fuera de pantalla y el
  cambio de sector no se veía; la tira deja el panel justo debajo.
- **29/sep/2026** — El indicador de pestañas y el cambio de panel usan CSS, no
  GSAP. JavaScript solo escribe la posición del indicador como propiedades CSS
  (permitido por la CSP); así la interacción funciona aunque GSAP aún no cargue.
- **29/sep/2026** — El QA responsive ignora los desbordes dentro de cualquier
  contenedor con scroll o recorte propio, no solo en el padre directo. La tira de
  sectores se desliza a propósito; el scroll horizontal de la página se sigue
  verificando con `scrollWidth`.
- **28/sep/2026** — Imágenes sin metadatos (`scripts/strip-image-metadata.mjs`,
  gate `images:check` en CI). El puente de archivos del entorno de desarrollo
  añade un manifiesto C2PA de ~6 KB a cada imagen, y las fotos de obra pueden
  traer la ubicación GPS en su EXIF. Ninguna de las dos cosas debe publicarse.
- **28/sep/2026** — Menú móvil con `<dialog>` nativo: el navegador resuelve foco
  atrapado, Esc y fondo inerte, sin librería.
- **28/sep/2026** — Tamaño mínimo de texto de 14 px y alto táctil de 44 px, por
  encima del prototipo. Lo dicta el método; visualmente casi no cambia.
- **28/sep/2026** — Dependabot con `cooldown` de 7 días. Una versión recién
  publicada puede venir comprometida; esperar una semana deja que la comunidad la
  detecte antes de que llegue a este repo.
- **28/sep/2026** — `undici` forzado a ≥ 7.30 con `overrides`. Cierra un aviso
  moderado heredado de `wrangler`, que es una herramienta de desarrollo.
- **05/oct/2026** — Fondos alternados de principio a fin (decisión de Adrián):
  Preguntas frecuentes pasa a fondo oscuro y Contacto a navy, para que con
  Proyectos la página quede navy / oscuro sin dos secciones seguidas del mismo
  fondo (el prototipo tenía Alianzas y FAQ, y Contacto y Footer, juntas).
- **19/oct/2026** — Proyectos (pedido de SESLUM): la pestaña de eléctricas dice
  "Inst. eléctricas e infraestructura". Las pestañas van siempre en una sola
  fila (decisión de SESLUM, sin dos renglones): con el texto completo faltaban
  20 px y abreviado sobran 35 px a 1200 px. Desde 1200 px las seis se reparten
  en el ancho con menos relleno; por debajo siguen en la tira deslizable. El
  texto alternativo de la foto del encabezado también menciona infraestructura.
- **19/oct/2026** — Proyectos pasa de sectores a líneas de servicio (pedido de
  SESLUM, opción A de tres prototipos: pestañas con galería, frente a tarjetas
  con ventana y mosaico con filtros). Así entran las fotos de obra, que están
  organizadas por sistema y no muestran el sector. Se retiran las tarjetas por
  sector, el destacado y las etiquetas de sistemas.
- **19/oct/2026** — Alianzas: se suman Avigilon, Motorola Solutions y ADISES con
  logo (pedido de SESLUM). Llegaron como JPG pequeños con artefactos; se limpiaron
  sin redibujarlos, que es lo que permite la calidad de origen. Con nueve logos la
  rejilla de escritorio queda en 3 × 3; en móvil (dos columnas) el último queda
  solo.
- **19/oct/2026** — Botón flotante de WhatsApp más visible (pedido de SESLUM),
  propuesta 2 de Adrián: extendido con "¿Tiene dudas? Escríbanos por mensaje" al
  entrar y solo ícono desde el primer scroll. Se descartaron el borde (seguía
  confundiéndose con los demás elementos azules) y el verde de WhatsApp (fuera de
  la paleta). Se quita el anillo que pulsaba: el texto cumple esa función. El
  componente pasa a cliente solo para escribir `data-collapsed`; lee `scrollY` y
  no fuerza layout.
- **19/oct/2026** — Por qué SESLUM (observación de SESLUM): subtítulo nuevo,
  "Un sistema mal diseñado puede terminar costando el doble…", que cambia la
  invitación a ver la tabla por el compromiso de diseñar bien desde el inicio.
- **19/oct/2026** — Mensaje del director (pedido de SESLUM): el botón dice
  "Mensaje de nuestro director comercial" y la miniatura pasa de la cara de Carlos
  al isotipo sobre navy (opción A; el logo horizontal quedaba ilegible a 104 px y
  el botón de reproducir lo tapaba). Nombre nuevo por la caché de 30 días; el
  póster dentro del video no cambia.
- **19/oct/2026** — El fragmento de GTM espera además a tiempo ocioso
  (`requestIdleCallback`, tope de 3 s). Solo con `load`, el PR de Por qué SESLUM
  falló Lighthouse (LCP 2.55, 2.76 y 2.76 s): la página dispara `load` antes de
  pintar la foto del encabezado, así que `gtm.js` empezaba antes del LCP observado
  y la simulación de Lighthouse lo sumaba a él. Medido con Lighthouse y un
  `gtm.js` de prueba de 95 KB: con `load` empezaba a los 151 ms con el LCP a los
  262 ms; con tiempo ocioso, siempre después del LCP. Es el mismo momento en que
  cargaba `TagManager` (LCP de 1.4–1.5 s); el fragmento de Google sigue sin cambios.
- **18/oct/2026** — El fragmento de GTM corre en el evento `load` (opción A de
  Adrián). Ejecutado desde el `<head>`, el push a `develop` falló Lighthouse: LCP
  de 2.63 s (2.67, 2.63 y 2.93 en las tres corridas; con la carga diferida de
  `TagManager` estaba en 1.4–1.5 s) y el trabajo del hilo principal en 0. El texto
  de Google no cambia y sigue visible en el código fuente; el consentimiento por
  defecto se declara de inmediato. Costo: no se cuentan las visitas que cierran
  antes de que termine la carga.
- **18/oct/2026** — GTM con los fragmentos oficiales de Google (decisión de
  Adrián, para seguir el procedimiento de marketing). Se elimina `TagManager`.
  Se insertan después del build, como el JSON-LD: desde React exigían
  `dangerouslySetInnerHTML` (regla de Semgrep) y su texto viajaba dos veces en el
  HTML (etiqueta y payload de hidratación). El
  consentimiento por defecto pasa a un script en línea antes del fragmento: el
  fragmento corre al leer el `<head>`, antes de React, y sin ese script GTM
  arrancaría sin estado de consentimiento. El script elige entre los cuatro
  estados que calcula `buildConsentDefault` en el build, así el mapeo a Consent
  Mode sigue en un solo lugar; una prueba compara su lectura de `localStorage`
  contra `parseStoredConsent`. Costo: `gtm.js` baja desde el inicio en lugar de en
  tiempo ocioso; Lighthouse lo vigila en cada PR. Ganancia: se cuentan las visitas
  que salen en el primer segundo.
- **18/oct/2026** — Mensaje del director en el encabezado (pedido de SESLUM),
  opción C de las tres propuestas: tarjeta con miniatura que abre el video en una
  ventana. El cierre con clic fuera pasa a `src/lib/dialog.ts`, compartido con la
  confirmación del formulario. Se probó un hook común para abrir las ventanas,
  pero el React Compiler lo rechaza (trata como lectura de la ref cualquier uso
  del objeto que la contiene) y el video necesita abrir y reproducir dentro del
  clic, no en un efecto.
- **16/oct/2026** — Las variantes de Bancario se renombran a
  `bancario-cajero-*.webp`. Con el mismo nombre, el navegador seguía mostrando la
  foto del monitor desde su caché de 30 días en `develop` (en el preview del PR se
  veía bien porque es otro dominio). Queda como regla en Mantenimiento.
- **16/oct/2026** — Sectores · Bancario (observación de SESLUM): la foto del
  monitor se sustituye por la puerta de un cajero automático abierta, enviada por
  el cliente. Mismo recorte 4:3 y mismas variantes (`--brand --quality=50`); el
  JSON no cambia. La de 1200 px baja de 80 KB a 17 KB.
- **16/oct/2026** — Logo del navbar en escritorio de 36 a 46 px de alto (166 px
  de ancho; observación de SESLUM: se veía pequeño en PC). Cabe en el encabezado
  compacto (57 px) y a 1180 px quedan 194 px libres hasta el primer enlace. En
  celular no cambia.
- **15/oct/2026** — La confirmación del formulario pasa de reemplazar la tarjeta
  a una ventana emergente (pedido de marketing; diseño aprobado por Adrián con la
  vista previa sobre el sitio). Como el formulario ya no se desmonta, Turnstile se
  reinicia tras cada envío exitoso para que el siguiente lleve un token nuevo
  (cada token sirve una vez). Verificado en navegador con Turnstile y el endpoint
  simulados: foco, Esc, clic fuera, segundo envío con token nuevo, eventos una
  vez por envío y axe sin violaciones dentro de la ventana.
- **15/oct/2026** — Página vista virtual `/gracias` tras un envío exitoso del
  formulario (pedido de marketing: medir el agradecimiento por URL sin contar
  envíos incompletos). Se descartó cambiar la URL de verdad (`pushState`) o crear
  una página `/gracias`: al recargar daría 404 o contaría el lead otra vez. El
  formulario ya no envía datos incompletos (valida en navegador y servidor) y
  `generate_lead` solo se publica con la confirmación del servidor.
- **14/oct/2026** — Página "Sitio en construcción" para el dominio antes del
  lanzamiento, detrás de la variable `SITE_MODE` (opción elegida por Adrián frente
  a una página aparte en `main`, que habría chocado con `develop` el día del
  lanzamiento). Solo logo, título y una línea (`src/content/pages/coming-soon.json`).
  En ese modo no se carga GTM ni el banner de cookies (sin medición no hay
  consentimiento que pedir), la página es `noindex` y `robots.txt` cierra el
  sitio salvo a las vistas previas de mensajería, y el JSON-LD sale vacío.
  Verificado: ningún texto de las secciones llega a `out/`, consola y CSP limpias,
  axe sin violaciones, y el sitio completo sigue igual.
- **14/oct/2026** — Proyectos (observación de SESLUM): la etiqueta "Voz y datos"
  va en los siete sectores (antes solo en Corporativo). Al final de cada lista; en
  el destacado caben las cinco en una fila desde escritorio.
- **14/oct/2026** — Reflow forzado de `ScrollReveal` resuelto de raíz. El audit
  `forced-reflow-insight` de Lighthouse fallaba de forma intermitente en el CI.
  Con trazas de Chrome se vio que no era la cantidad de secciones: al ocultar con
  `gsap.set`, GSAP lee y escribe el `transform` de cada elemento al iniciar, y
  eso forzaba un recálculo de estilo por elemento (unos 57 con 49 elementos).
  Ahora el estado oculto lo declara el CSS (`base.css`), `ScrollReveal` solo marca
  `data-reveal-state="pending"` y GSAP anima con `fromTo` cuando cada elemento
  entra en pantalla. Además: un solo `ScrollReveal` en `page.tsx` (ya no uno por
  sección), disparadores creados antes de marcar los elementos y lectura previa a
  escritura en el indicador de `SectorTabs`. Medido con la configuración del CI,
  5 corridas por versión: el audit pasa 5 de 5 (antes fallaba 5 de 5) y
  Performance sube de 93 a 95 de mediana. Con CPU 4× el forced style/layout bajó
  de 74 a 26 ms de mediana. Mismo comportamiento: los 49 elementos se revelan, los
  72 trazos se dibujan, el salto por ancla no deja nada oculto y con movimiento
  reducido todo se ve de inicio.
- **14/oct/2026** — Build compatible con Next.js 16.4: `scripts/defer-hydration.mjs`
  exigía el arranque como `<script id="_R_" src=...>`; desde 16.4.0 ese id va en
  un `<script>` en línea que registra los chunks de Turbopack y el chunk de
  entrada ya no lo lleva, así que el build de auditoría fallaba en `404.html`.
  El script acepta los dos formatos (sigue fallando si no encuentra ninguno).
  Verificado con 16.4.0: la página hidrata, las pestañas responden y axe queda
  sin violaciones. La subida de `next` y `eslint-config-next` a 16.4.0 llega por
  el PR de Dependabot.
- **14/oct/2026** — Alianzas: se suma JAM Electroservicios con logo (el cliente
  lo entregó como JPG de 302 × 309 px, sin vector). Se recortó a su contenido, el
  fondo gris (#F8F8F8) se llevó a blanco para que no se note sobre la tarjeta y
  se guardó como WebP sin pérdida (22 KB, 266 × 299 px; fuente en
  `assets-src/marcas/`). Es casi cuadrado, así que a la altura estándar de 3 rem su
  nombre no se leía: los logos con proporción menor a 1.5 (`isStackedLogo`)
  usan hasta 5 rem, que es el máximo que cabe en la tarjeta. Con 6 logos la
  rejilla queda completa en 3 × 2. Si llega el vector, se sustituye el WebP.
- **14/oct/2026** — FAQ (observación de SESLUM): la última pregunta, "¿Manejan
  precios de lista?", pasa a "¿Pueden cotizar una solución de acuerdo con mis
  necesidades?", con la respuesta que dictó el cliente. El id pasa de `precios`
  a `cotizacion`; el JSON-LD `FAQPage` toma el texto nuevo del mismo JSON.
- **14/oct/2026** — Proyectos (bloque 6) por sector y sin fotos (decisión de
  Adrián): la carpeta de obra está organizada por sistema y ninguna foto muestra
  de qué sector es, así que cada tarjeta lleva solo el ícono y el nombre del
  sector (tomados de Sectores) y los sistemas instalados como etiquetas, sin
  cifras ni nombres de clientes. Industrial va como destacado. Las etiquetas se
  derivan de los textos aprobados de Sectores, sin las líneas retiradas.
- **13/oct/2026** — El sector "Comercial" pasa a "Retail" (observación de la
  junta; también su id). "Alianzas comerciales" no cambia: es otro concepto.
- **12/oct/2026** — Formulario y Contacto (observaciones de la junta): el
  servicio de interés pasa a obligatorio (navegador y servidor, con la misma
  regla) y las tres tarjetas de Contacto llevan la misma nota de horario,
  "Lunes a viernes, 8:00 a 18:00 h". El aviso de privacidad ya no lo marca como
  opcional.
- **12/oct/2026** — FAQ y matriz en Monterrey (observaciones de la junta): la
  matriz es `location.locality` de `site.json` (la misma que usa el JSON-LD) y
  sale de la lista de atención local, que queda en Ciudad de México,
  Guadalajara y Tijuana; el build falla si se repite. Se dice igual en la FAQ,
  bajo Contacto y en el pie. En la FAQ también: "análisis de riesgo real" y las
  áreas de oportunidad detectadas en el levantamiento. "¿Manejan precios de
  lista?" queda pendiente del texto de sustitución de SESLUM.
- **12/oct/2026** — Por qué SESLUM: "trabajar con un integrador" pasa a
  "trabajar con Grupo SESLUM", también en el encabezado de la tabla (y en las
  tarjetas de móvil) y en su `caption`.
- **12/oct/2026** — Servicios (observaciones de la junta): subtítulo nuevo de
  marketing; "Control de acceso e intercomunicación" (con biométricos),
  "Alarma e intrusión", fibra óptica y charola en Voz y datos, UPS en
  Instalaciones eléctricas. El nombre largo se repite en el panel del Hero para
  que coincida; el pie y el selector del formulario lo toman de `services.json`.
- **12/oct/2026** — Next.js y `eslint-config-next` de 16.3.6 a 16.3.8 por seis
  avisos de seguridad publicados ese día (entre ellos GHSA-cjq9-62q9-8jv4, SSRF
  en la optimización de imágenes). Con exportación estática y `images.unoptimized`
  el sitio no expone esas rutas, pero el parche es una versión menor y se aplica
  en lugar de abrir una excepción.
- **12/oct/2026** — Observaciones de la junta del 08/oct, una rama por sección.
  Hero: cobertura en toda la República en el eyebrow, descripción en dos frases
  ("Soluciones integrales a la medida y acompañamiento durante todo el
  proyecto") y "+ 6 líneas adicionales" como enlace a Servicios. La foto nueva
  va en otra rama cuando lleguen las de Javier.
- **07/oct/2026** — Formulario con Resend + Turnstile en una Pages Function.
  Resend porque autentica un subdominio propio sin tocar el SPF/DMARC estricto
  del correo de GoDaddy, y tiene plan gratuito suficiente. La lógica vive en
  `src/server/` (probada con Vitest) y la Function solo la enlaza. Turnstile se
  carga perezosamente para no afectar el LCP. El build de auditoría usa la
  clave de prueba de Turnstile porque se sirve en localhost.
- **07/oct/2026** — Aviso de privacidad publicado con el borrador aprobado por
  Adrián (responsable "Grupo SESLUM", sin domicilio por decisión de SESLUM).
  La ley pide el domicilio; queda para la revisión legal de SESLUM.
- **06/oct/2026** — Cobertura nacional (corrección del cliente): servicio en
  toda la República con atención local en Ciudad de México, Guadalajara, Tijuana
  y Monterrey. Se dice en la pregunta de cobertura, bajo las tarjetas de Contacto
  y en el pie. `areaServed` del JSON-LD pasa a "México"; la dirección de
  `LocalBusiness` se queda en Monterrey, N.L. Sin domicilio público (decisión de
  SESLUM).
- **06/oct/2026** — `sharp` forzado a ≥ 0.35.5 y `source-map-js` a ≥ 1.2.2 con
  `overrides`. Cierran dos avisos high publicados ese día (GHSA-wq5f-xc86-pv6w,
  librsvg en `sharp`, heredado por `wrangler` → `miniflare`; y GHSA-68fv-2mgg-jv7q,
  DoS en `source-map-js`, vía `postcss`). Ambos tienen parche, así que no van a
  la lista de excepciones.
- **06/oct/2026** — Logos de alianzas en colores originales sobre tarjetas
  blancas (corrección del cliente: las marcas pueden reclamar si su logo no va
  en su color oficial). Sectrol, Edwards y Kidde llevan negro, que no se lee
  sobre el fondo oscuro; la tarjeta blanca lo resuelve sin cambiar la
  alternancia de fondos.
- **01/oct/2026** — JSON-LD insertado después del build y medición de clics por
  delegación. El bloque 9 llevó el LCP simulado de Lighthouse CI a 2.59 s (límite
  2.5 s): el HTML crecía con texto repetido en el payload de hidratación. Sacar el
  JSON-LD de React y dejar los enlaces medidos como HTML estático reduce ese peso
  sin bajar el umbral. El margen sigue siendo corto; antes del bloque 10 va un PR
  de rendimiento.
- **05/oct/2026** — Hidratación diferida al primer pintado
  (`scripts/defer-hydration.mjs`) y foto del hero a calidad WebP 40. Con el
  footer, el LCP simulado de Lighthouse CI volvió a rozar 2.5 s (2.53 s). El
  desglose mostró que el 54 % era *render delay*: los chunks de Next se ejecutaban
  antes de pintar la foto y la hidratación de React ocupaba el hilo principal.
  Ahora el HTML (que ya trae todo el contenido) se pinta primero y los chunks se
  insertan en el cuadro siguiente. Medido con la configuración del CI, 5 corridas:
  LCP de 1.9–2.7 s a 1.44–1.53 s, Performance 97–99. Costo: la interacción
  (menú, pestañas, medición) llega unos milisegundos después del primer pintado.
  La foto va detrás de un velo oscuro y desaturada; a calidad 40 no se nota y
  pesa 11 KB en lugar de 15 KB en móvil (`optimize-image.mjs --quality`).
- **20/oct/2026** — Conversión de llamadas de Google Ads ("Llamadas desde su
  sitio web", `AW-18509852761/JD4QCOP-gqQdENngl_pE`): marketing la configuró en
  su contenedor de GTM (etiqueta `__awcc`), así que no se pega su fragmento
  `gtag('config', …, {'phone_conversion_number': …})` en el código: se contaría
  cada llamada dos veces. El número que reemplaza Google es el visible,
  `811 764 7400` (`contact.phone.display`); si cambia, avisar a marketing. Lo que
  sí cambió en el código: la etiqueta carga `www.gstatic.com/call-tracking/…`
  (agregado a `script-src`) y Google Ads manda sus avisos a
  `pagead2.googlesyndication.com/ccm/collect` (agregado a `connect-src` e
  `img-src`; lo detectó el gate de consola con las cabeceras reales). Lighthouse
  CI sirve `out/` por `http://localhost` sin las cabeceras reales, así que ese
  script viaja por HTTP y la auditoría `is-on-https` bajaba buenas prácticas a
  0.82; se omite en el CI como `uses-http2` y `canonical` (su aserción ya estaba
  en `off`). En producción el sitio va por HTTPS con HSTS y
  `upgrade-insecure-requests`. El 21/oct el diagnóstico de Google Ads reportó
  `https://ad.doubleclick.net` bloqueado en `connect-src` (no salió en el CI: lo
  dispara la etiqueta de Ads con condiciones que la prueba no reproduce); se
  agregó solo a esa directiva.
- **20/oct/2026** — Lighthouse CI mide solo el código del repo:
  `blockedUrlPatterns` en `lighthouserc.json` bloquea GTM y los dominios de Google
  (`googletagmanager.com`, `gstatic.com`, `googleadservices.com`,
  `googlesyndication.com`, `doubleclick.net`, `google-analytics.com`). Decisión de
  Adrián. Con la etiqueta de Google Ads que marketing activó en GTM, el TBT
  pasó de 200 ms en todas las corridas, también en el código ya publicado: de
  ~270 ms de bloqueo de terceros, 189 ms eran `gtag/js?id=AW-18509852761` y 82 ms
  `gtm.js`. Esa etiqueta es la que mide sus conversiones y no depende del código,
  así que un cambio en el contenedor ya no tumba un PR. Los umbrales no cambian.
  GTM se sigue probando con las cabeceras reales en el paso «Consola y CSP», que
  es donde aparecen los dominios bloqueados. Costo: el CI ya no mide cuánto pesa
  el contenedor; si marketing agrega etiquetas, revisar a mano en PageSpeed
  Insights sobre `seslum.com.mx`.
- **01/dic/2026** — Noticias activada con tres publicaciones de LinkedIn
  (opción A de la propuesta: publicación integrada). Las publicaciones se cargan
  con un clic y no al llegar, en PC y en celular: el iframe de LinkedIn manda
  seguimiento y guarda cookies en cuanto carga, y así no depende del banner.
  Para no romper la alternancia de fondos (05/oct) se invirtieron los de
  Servicios, Sectores, Por qué SESLUM y Proyectos: con una sección más, invertir
  las de abajo habría dejado Contacto y el pie con el mismo fondo. El ícono de
  LinkedIn pasó a `LineIcon/linkedin.ts` para compartirlo con el pie, y
  `ButtonLink` acepta `external` (otra pestaña con `noopener noreferrer`).
- **01/dic/2026** — Dependencias con avisos high/critical corregidas (el gate
  fallaba en todos los PRs): `next` y `eslint-config-next` 16.4.0 → 16.4.6
  (GHSA-2464-fhr4-w9xw y GHSA-673q-mjm6-r5xr, ejecución remota de código, y
  GHSA-p3m5-59mp-jv5r; el sitio es exportación estática y no usa esas rutas del
  servidor de Next, pero el gate no distingue y no se acepta excepción con
  parche publicado), `wrangler` → 4.170, `undici` ≥ 7.30.2 y `ws` ≥ 8.22.3 por
  `overrides` (`miniflare` fija `ws` 8.21.0), y `zod` y `cross-spawn` por
  `npm audit fix`. `npm audit` queda en 0. Se quitó la excepción de `braces`
  (venció el 05/nov y el aviso ya no aparece) de `audit-allowlist.json` y
  `osv-scanner.toml`.

---

## Contacto

YiSoft Development · jesus-adrian@yisoft-development.com · 81 4984 6477
