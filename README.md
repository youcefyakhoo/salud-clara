# Salud Clara - blog estático privacy-first

**Publicado:** https://salud-clara.pages.dev · **Repo:** https://github.com/youcefyakhoo/salud-clara

Deploy automático: Cloudflare Pages está conectado al repo y publica cada push a `main`.

Blog de salud y bienestar en HTML estático, generado con Node (sin dependencias), pensado para
**GitHub + Cloudflare Pages** y para que n8n le agregue artículos automáticamente.

## Características

- Diseño responsive, modo claro/oscuro, tipografía del sistema (sin fuentes externas).
- **Privacidad por diseño**: sin cookies, sin analytics, sin terceros. El tema se guarda solo en `localStorage`.
- SEO listo: `title`/`description`, canonical, Open Graph, JSON-LD (`Article`), `sitemap.xml`, `rss.xml`, `robots.txt`.
- Páginas de Sobre, Privacidad y 404 generadas con el mismo layout.

## Estructura

```
content/posts.json      # artículos (slug, title, description, date, tags, content HTML)
scripts/build.mjs       # genera el sitio en public/
scripts/serve.mjs       # servidor local http://localhost:4321
public/                 # salida estática + assets (styles.css, app.js, favicon)
```

## Uso

```powershell
node scripts/build.mjs   # genera el sitio
node scripts/serve.mjs   # previsualiza en http://localhost:4321
```

Para agregar un artículo: sumá un objeto en `content/posts.json` y ejecutá el build.

## Deploy en Cloudflare Pages

1. Creá un repo en GitHub con este proyecto y subilo.
2. Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git.
3. Build command: `node scripts/build.mjs` · Build output directory: `public`.
4. Cada push a `main` redeploya el sitio.

## Integración con n8n

El workflow de n8n puede:
1. Transcribir el video (`Video → TXT completo`).
2. Generar el artículo con un LLM.
3. Hacer commit de un nuevo objeto en `content/posts.json` (API de GitHub).
4. Cloudflare Pages compila y publica solo.

## Personalización

Nombre, URL, descripción y email están en `SITE` dentro de `scripts/build.mjs`.
Los colores y la tipografía se tocan en `public/assets/styles.css` (variables CSS al inicio).
