import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const PUBLIC = path.join(ROOT, 'public');
const CONTENT = path.join(ROOT, 'content');

const SITE = {
  name: 'Salud Clara',
  tagline: 'Salud y bienestar sin ruido',
  description:
    'Artículos de salud y bienestar explicados simple: hábitos, nutrición, sueño y prevención.',
  url: 'https://salud-clara.pages.dev',
  author: 'Equipo Salud Clara',
  email: 'hola@saludclara.pages.dev',
  locale: 'es_ES',
};

// ---------- helpers ----------

const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char],
  );

const formatDate = (iso) =>
  new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }).format(
    new Date(iso),
  );

const readingTime = (html) => {
  const words = html.replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
};

const write = (file, contents) => {
  const target = path.join(PUBLIC, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, contents, 'utf8');
  console.log(`  ✓ ${file}`);
};

// ---------- layout ----------

const head = ({ title, description, canonical, type = 'website', image }) => {
  const imageUrl = image ? (image.startsWith('http') ? image : SITE.url + image) : '';
  const imageMeta = imageUrl
    ? `\n  <meta property=\"og:image\" content=\"${escapeHtml(imageUrl)}\">\n  <meta name=\"twitter:card\" content=\"summary_large_image\">\n  <meta name=\"twitter:image\" content=\"${escapeHtml(imageUrl)}\">`
    : `\n  <meta name=\"twitter:card\" content=\"summary\">`;
  return `<!doctype html>
<html lang=\"es\">
<head>
  <script data-cfasync="false" src="https://cmp.gatekeeperconsent.com/min.js"></script>
  <script data-cfasync="false" src="https://the.gatekeeperconsent.com/cmp.min.js"></script>
  <script async src="//www.ezojs.com/ezoic/sa.min.js"></script>
  <script>
    window.ezstandalone = window.ezstandalone || {};
    ezstandalone.cmd = ezstandalone.cmd || [];
  </script>
  <script src="//ezoicanalytics.com/analytics.js"></script>
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5634091835281348" crossorigin="anonymous"></script>
  <meta charset=\"utf-8\">
  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">
  <title>${escapeHtml(title)}</title>
  <meta name=\"description\" content=\"${escapeHtml(description)}\">
  <link rel=\"canonical\" href=\"${canonical}\">
  <meta name=\"robots\" content=\"index, follow\">
  <meta name=\"theme-color\" content=\"#0f7a5c\">
  <meta property=\"og:type\" content=\"${type}\">
  <meta property=\"og:site_name\" content=\"${SITE.name}\">
  <meta property=\"og:title\" content=\"${escapeHtml(title)}\">
  <meta property=\"og:description\" content=\"${escapeHtml(description)}\">
  <meta property=\"og:url\" content=\"${canonical}\">
  <meta property=\"og:locale\" content=\"${SITE.locale}\">${imageMeta}
  <link rel=\"icon\" href=\"/favicon.svg\" type=\"image/svg+xml\">
  <link rel=\"alternate\" type=\"application/rss+xml\" title=\"${SITE.name}\" href=\"/rss.xml\">
  <link rel=\"stylesheet\" href=\"/assets/styles.css\">
  <script>
    try {
      const stored = localStorage.getItem('theme');
      const preferred = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      document.documentElement.dataset.theme = stored || preferred;
    } catch (e) {}
  </script>
</head>
<body>`;
};

const header = (current = '') => {
  const link = (href, label, key) =>
    `<a href="${href}"${current === key ? ' aria-current="page"' : ''}>${label}</a>`;
  return `
  <header class="site-header">
    <div class="container">
      <a class="brand" href="/">
        <img class="brand__logo" src="/assets/logo.svg" alt="" width="34" height="34">
        ${SITE.name}
      </a>
      <nav class="nav" aria-label="Principal">
        ${link('/', 'Inicio', 'home')}
        ${link('/about.html', 'Sobre', 'about')}
        ${link('/privacy.html', 'Privacidad', 'privacy')}
        <button class="theme-toggle" type="button" data-theme-toggle aria-label="Cambiar tema">◐</button>
      </nav>
    </div>
  </header>`;
};

const footer = () => `
  <footer class=\"site-footer\">
    <div class=\"container footer__grid\">
      <div class=\"footer__brand\">
        <strong>${SITE.name}</strong>
        <p class=\"footer__eyebrow\">Guías claras, sin promesas milagro</p>
        <p class=\"footer__tagline\">Bienestar que se entiende y se aplica</p>
        <p class=\"footer__desc\">${SITE.description}</p>
        <span class=\"footer__legal\">© ${new Date().getFullYear()} · Contenido informativo, no es consejo médico.</span>
      </div>
      <div class=\"footer__side\">
        <p class=\"hero__aside-label\">Temas</p>
        <ul class=\"hero__topics\">
          ${['Nutrición','Sueño','Movimiento','Prevención','Hábitos'].map((t) => `<li>${escapeHtml(t)}</li>`).join('')}
        </ul>
        <p class=\"hero__count\"><strong>${posts.length}</strong> artículos publicados</p>
        <nav aria-label=\"Pie de página\" class=\"footer__nav\">
          <a href=\"/about.html\">Sobre</a>
          <a href=\"/aviso-legal.html\">Aviso legal</a>
          <a href=\"/dmca.html\">DMCA</a>
          <a href=\"/privacy.html\">Datos y privacidad</a>
          <a href=\"/rss.xml\">RSS</a>
          <a href=\"/sitemap.xml\">Sitemap</a>
        </nav>
      </div>
    </div>
  </footer>
  <script src=\"/assets/app.js\" defer></script>
</body>
</html>`;

const layout = ({ title, description, canonical, current, content, type, image }) =>
  head({ title, description, canonical, type, image }) + header(current) + content + footer();

// ---------- contenido ----------

const posts = JSON.parse(fs.readFileSync(path.join(CONTENT, 'posts.json'), 'utf8')).sort(
  (a, b) => new Date(b.date) - new Date(a.date),
);

const postCard = (post, index = 0, cover = '') => {
  const featured = index === 0 ? ' post-card--featured' : '';
  const search = `${post.title} ${post.description} ${post.tags.join(' ')}`.toLowerCase();
  return `
  <li class="post-card${featured}" data-search="${escapeHtml(search)}" data-tags="${escapeHtml(post.tags.join('|').toLowerCase())}">
    <a class="post-card__link" href="/posts/${post.slug}.html">
      ${cover ? `<img class="post-card__cover" src="${cover}" alt="" loading="lazy" width="1200" height="420">` : ''}
      <div class="post-card__body">
        <div class="post-card__meta">
          <time datetime="${post.date}">${formatDate(post.date)}</time>
          <span aria-hidden="true">·</span>
          <span>${readingTime(post.content)} min de lectura</span>
        </div>
        <h3>${escapeHtml(post.title)}</h3>
        <p>${escapeHtml(post.description)}</p>
        <div class="post-card__meta">${post.tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join('')}</div>
        <span class="post-card__more">Leer artículo →</span>
      </div>
    </a>
  </li>`;
};

// Portada SVG generada (marca + iniciales), sin servicios externos.
const coverPalette = [
  ['#00b2a9', '#007a74'],
  ['#0aa89f', '#045e58'],
  ['#14b8a6', '#0f766e'],
  ['#22c1b4', '#0b6b64'],
];

const coverFor = (post) => {
  if (post.image) return post.image;
  const hash = [...post.slug].reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const [from, to] = coverPalette[hash % coverPalette.length];
  const initials = post.title
    .split(/\s+/)
    .filter((word) => word.length > 3)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
  const category = (post.tags[0] || 'salud').toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 420" role="img" aria-label="${escapeHtml(post.title)}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${from}"/>
      <stop offset="1" stop-color="${to}"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="420" fill="url(#g)"/>
  <circle cx="1050" cy="70" r="230" fill="rgba(255,255,255,0.08)"/>
  <circle cx="170" cy="430" r="190" fill="rgba(255,255,255,0.06)"/>
  <text x="72" y="130" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-size="28" letter-spacing="8" fill="rgba(255,255,255,0.8)">${escapeHtml(category)}</text>
  <text x="64" y="345" font-family="Georgia, serif" font-size="250" fill="rgba(255,255,255,0.2)">${escapeHtml(initials)}</text>
  <text x="1130" y="390" text-anchor="end" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-size="24" letter-spacing="4" fill="rgba(255,255,255,0.6)">${escapeHtml(SITE.name.toUpperCase())}</text>
</svg>`;
  write(`assets/covers/${post.slug}.svg`, svg);
  return `/assets/covers/${post.slug}.svg`;
};

// ---------- páginas ----------

const covers = {};
for (const post of posts) covers[post.slug] = coverFor(post);

const topics = ['Nutrición', 'Sueño', 'Movimiento', 'Prevención', 'Hábitos'];

const indexContent = `
  <main>
    <script>
      ezstandalone.cmd.push(function () {
        ezstandalone.showAds({ location: "top_of_page" });
      });
    </script>
    <section class="section container home-articles">
      <div class="filters">
        <div class="filters__top">
          <label class="search" aria-label="Buscar artículos">
            <svg class="search__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
            <input id="article-search" class="search__input" type="search" placeholder="Buscar artículos..." autocomplete="off" spellcheck="false">
          </label>
          <p class="filters__count"><span id="results-count">${posts.length}</span> artículos</p>
        </div>
        <div class="filters__tags" aria-label="Filtrar por tema">
          <button class="filter-pill is-active" type="button" data-filter="all">Todos</button>
          ${topics.map((t) => `<button class="filter-pill" type="button" data-filter="${escapeHtml(t.toLowerCase())}">${escapeHtml(t)}</button>`).join('')}
        </div>
      </div>
      <ul class="post-grid" id="posts-grid">
        ${posts.map((post, index) => postCard(post, index, covers[post.slug])).join('\n')}
      </ul>
      <p class="no-results" id="no-results" hidden>No se encontraron artículos para esa búsqueda.</p>
    </section>
  </main>`;

write(
  'index.html',
  layout({
    title: `${SITE.name} · ${SITE.tagline}`,
    description: SITE.description,
    canonical: `${SITE.url}/`,
    current: 'home',
    content: indexContent,
  }),
);

for (const post of posts) {
  const canonical = `${SITE.url}/posts/${post.slug}.html`;
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    author: { '@type': 'Organization', name: SITE.author },
    publisher: { '@type': 'Organization', name: SITE.name },
    mainEntityOfPage: canonical,
    inLanguage: 'es',
  });
  const content = `
  <main class="article container">
    <header class="article__header">
      <img class="article__cover" src="${covers[post.slug]}" alt="" width="1200" height="420">
      <div class="article__meta">${post.tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join('')}</div>
      <h1>${escapeHtml(post.title)}</h1>
      <div class="article__meta">
        <span>Por ${SITE.author}</span>
        <span aria-hidden="true">·</span>
        <time datetime="${post.date}">${formatDate(post.date)}</time>
        <span aria-hidden="true">·</span>
        <span>${readingTime(post.content)} min de lectura</span>
      </div>
    </header>
    <script>
      ezstandalone.cmd.push(function () {
        ezstandalone.showAds({ location: "under_page_title" });
      });
    </script>
    <!-- annonce display top -->
    <div style="margin: 18px 0;">
      <ins class="adsbygoogle"
           style="display:block"
           data-ad-client="ca-pub-5634091835281348"
           data-ad-slot="6197589012"
           data-ad-format="auto"
           data-full-width-responsive="true"></ins>
      <script>
           (adsbygoogle = window.adsbygoogle || []).push({});
      </script>
    </div>
    <article class="prose">${post.content}</article>
    <!-- annonce autorelaxed bottom -->
    <div style="margin: 24px 0;">
      <ins class="adsbygoogle"
           style="display:block"
           data-ad-format="autorelaxed"
           data-ad-client="ca-pub-5634091835281348"
           data-ad-slot="9200679388"></ins>
      <script>
           (adsbygoogle = window.adsbygoogle || []).push({});
      </script>
    </div>
    <script>
      ezstandalone.cmd.push(function () {
        ezstandalone.showAds({ location: "bottom_of_page" });
      });
    </script>
    <footer class="article__footer">
      <a class="button" href="/">← Volver al inicio</a>
      <button class="button" type="button" data-copy-link>Copiar enlace</button>
    </footer>
  </main>
  <script type="application/ld+json">${jsonLd}</script>`;
  write(
    `posts/${post.slug}.html`,
    layout({
      title: `${post.title} · ${SITE.name}`,
      description: post.description,
      canonical,
      current: '',
      content,
      type: 'article',
      image: post.image,
    }),
  );
}

const aboutContent = `
  <main class="page container">
    <h1>Sobre ${SITE.name}</h1>
    <div class="prose">
      <p>${SITE.name} es un blog independiente de salud y bienestar. Publicamos artículos breves, prácticos y en lenguaje claro sobre hábitos, nutrición, sueño, movimiento y prevención.</p>
      <h2>Cómo trabajamos</h2>
      <p>Seleccionamos temas de interés general, redactamos con asistencia de herramientas de IA y revisamos el contenido antes de publicarlo. Citamos fuentes cuando corresponde y corregimos los errores que nos reportan.</p>
      <h2>Aviso importante</h2>
      <p>El contenido es informativo y educativo: no reemplaza el diagnóstico, tratamiento ni consejo de un profesional de la salud. Ante cualquier síntoma o duda, consultá con un médico.</p>
      <h2>Contacto</h2>
      <p>Podés escribirnos a <a href="mailto:${SITE.email}">${SITE.email}</a> para correcciones, sugerencias o temas de privacidad.</p>
    </div>
  </main>`;

write(
  'about.html',
  layout({
    title: `Sobre · ${SITE.name}`,
    description: `Qué es ${SITE.name} y cómo trabajamos.`,
    canonical: `${SITE.url}/about.html`,
    current: 'about',
    content: aboutContent,
  }),
);

const privacyContent = `
  <main class="page container">
    <h1>Política de Datos y Privacidad</h1>
    <div class="prose">
      <p>Última actualización: ${formatDate(new Date().toISOString())}.</p>
      <h2>Responsable</h2>
      <p>${SITE.name} (${SITE.url}) es un sitio informativo de salud y bienestar. Para consultas sobre privacidad podés escribir a <a href="mailto:${SITE.email}">${SITE.email}</a>.</p>
      <h2>Qué datos recopilamos</h2>
      <p>No recopilamos datos personales de forma directa: no hay formularios de registro, cuentas de usuario ni bases de datos propias. La única preferencia que guardamos es el tema claro/oscuro en el <code>localStorage</code> de tu navegador; ese dato no se envía a nuestros servidores.</p>
      <h2>Cookies y tecnologías similares</h2>
      <p>Mostramos publicidad a través de Ezoic y sus socios publicitarios. Ezoic y terceros pueden usar cookies o identificadores similares para mostrar anuncios, medir su rendimiento y, según tu configuración y consentimiento, personalizarlos. El consentimiento se gestiona mediante la plataforma de consentimiento (CMP) incluida en el sitio.</p>
      <span id="ezoic-privacy-policy-embed"></span>
      <p>Podés gestionar tus preferencias de privacidad y publicidad desde el aviso de consentimiento del sitio o desde el enlace de divulgaciones de Ezoic que aparece arriba. También podés configurar tu navegador para bloquear o eliminar cookies.</p>
      <h2>Registros del servidor</h2>
      <p>El sitio se sirve a través de Cloudflare Pages. Como cualquier proveedor de hosting, Cloudflare puede tratar datos técnicos de las visitas (como dirección IP, agente de usuario y fecha) por motivos de seguridad y operación de la red. No tenemos acceso a esos registros para identificarte personalmente.</p>
      <h2>Enlaces externos</h2>
      <p>Los artículos pueden enlazar a sitios de terceros. No somos responsables de sus prácticas de privacidad o contenido.</p>
      <h2>Tus derechos</h2>
      <p>Podés solicitar acceso, rectificación, supresión u oposición respecto de datos que pudieran tratarse a través de los proveedores indicados, o contactarnos en <a href="mailto:${SITE.email}">${SITE.email}</a>. También podés configurar tu navegador para bloquear o eliminar cookies.</p>
      <h2>Menores</h2>
      <p>El contenido está dirigido al público general y no recopilamos deliberadamente datos de menores.</p>
      <h2>Cambios</h2>
      <p>Si esta política cambia, actualizaremos la fecha en esta misma página.</p>
    </div>
  </main>`;

write(
  'privacy.html',
  layout({
    title: `Política de Datos y Privacidad · ${SITE.name}`,
    description: 'Política de datos y privacidad de Salud Clara: cookies, publicidad, derechos y contacto.',
    canonical: `${SITE.url}/privacy.html`,
    current: 'privacy',
    content: privacyContent,
  }),
);

const avisoLegalContent = `
  <main class="page container">
    <h1>Aviso Legal</h1>
    <div class="prose">
      <p>Última actualización: ${formatDate(new Date().toISOString())}.</p>
      <h2>Titular y objeto</h2>
      <p>${SITE.name} (${SITE.url}) es un sitio web informativo dedicado a contenidos de salud y bienestar. El acceso y uso del sitio implica la aceptación de este aviso legal.</p>
      <h2>Finalidad informativa</h2>
      <p>El contenido publicado tiene fines exclusivamente informativos y educativos. No constituye consejo médico, diagnóstico, prescripción ni tratamiento, y no sustituye la consulta con un profesional de la salud cualificado. Ante síntomas, dudas o decisiones sobre tu salud, consultá siempre con un médico u otro profesional competente.</p>
      <h2>Uso del contenido</h2>
      <p>Salvo indicación en contrario, los textos y materiales originales de este sitio están destinados a lectura personal. No está permitida su reproducción comercial o redistribución sin autorización previa. Las imágenes utilizadas se publican con licencia indicada en cada artículo (por ejemplo, CC0/Creative Commons) o como material propio.</p>
      <h2>Responsabilidad</h2>
      <p>Aunque procuramos que la información sea clara y esté actualizada, no garantizamos su exactitud, integridad o vigencia en todo momento. ${SITE.name} no se hace responsable de decisiones tomadas únicamente con base en el contenido del sitio ni de daños derivados del uso de la información publicada.</p>
      <h2>Enlaces externos</h2>
      <p>Este sitio puede incluir enlaces a páginas de terceros. No controlamos ni asumimos responsabilidad por su contenido, disponibilidad o políticas.</p>
      <h2>Contacto</h2>
      <p>Para correcciones, consultas o avisos relacionados con el contenido, escribí a <a href="mailto:${SITE.email}">${SITE.email}</a>.</p>
    </div>
  </main>`;

write(
  'aviso-legal.html',
  layout({
    title: `Aviso Legal · ${SITE.name}`,
    description: 'Aviso legal de Salud Clara: condiciones de uso, responsabilidad y finalidad informativa.',
    canonical: `${SITE.url}/aviso-legal.html`,
    current: '',
    content: avisoLegalContent,
  }),
);

const dmcaContent = `
  <main class="page container">
    <h1>Política DMCA / Derechos de Autor</h1>
    <div class="prose">
      <p>Última actualización: ${formatDate(new Date().toISOString())}.</p>
      <h2>Respeto a la propiedad intelectual</h2>
      <p>${SITE.name} respeta los derechos de autor y la propiedad intelectual de terceros. Si creés que algún contenido publicado en este sitio infringe tus derechos, podés enviarnos una notificación para revisarlo.</p>
      <h2>Cómo enviar una notificación</h2>
      <p>Enviá un correo a <a href="mailto:${SITE.email}">${SITE.email}</a> con el asunto “DMCA / Derechos de autor” e incluí:</p>
      <ul>
        <li>Identificación de la obra protegida que considerás infringida.</li>
        <li>URL exacta del material en ${SITE.url} que querés reportar.</li>
        <li>Tu nombre y un medio de contacto (correo electrónico).</li>
        <li>Una declaración de buena fe indicando que el uso no está autorizado por el titular, su agente o la ley.</li>
        <li>Una declaración de que la información enviada es precisa y, bajo pena de perjurio, que sos el titular o estás autorizado a actuar en su nombre.</li>
      </ul>
      <h2>Qué haremos</h2>
      <p>Tras recibir una notificación completa, revisaremos el material reportado y podremos retirarlo, despublicarlo o añadir la atribución/licencia correspondiente cuando proceda.</p>
      <h2>Contranotificación</h2>
      <p>Si considerás que el material fue retirado por error o identificación incorrecta, podés responder al mismo correo con la información que respalde tu derecho a publicar el contenido.</p>
    </div>
  </main>`;

write(
  'dmca.html',
  layout({
    title: `DMCA · ${SITE.name}`,
    description: 'Política DMCA y de derechos de autor de Salud Clara: cómo reportar contenido infractor.',
    canonical: `${SITE.url}/dmca.html`,
    current: '',
    content: dmcaContent,
  }),
);

write(
  '404.html',
  layout({
    title: `Página no encontrada · ${SITE.name}`,
    description: 'La página que buscás no existe.',
    canonical: `${SITE.url}/404.html`,
    current: '',
    content: `
  <main class="page container">
    <h1>404 · Página no encontrada</h1>
    <div class="prose">
      <p>El enlace puede estar roto o el artículo se movió.</p>
      <p><a class="button" href="/">← Volver al inicio</a></p>
    </div>
  </main>`,
  }),
);

// ---------- sitemap + rss ----------

const urls = [
  { loc: `${SITE.url}/`, lastmod: posts[0]?.date ?? new Date().toISOString().slice(0, 10) },
  ...posts.map((post) => ({ loc: `${SITE.url}/posts/${post.slug}.html`, lastmod: post.date })),
  { loc: `${SITE.url}/about.html`, lastmod: new Date().toISOString().slice(0, 10) },
  { loc: `${SITE.url}/aviso-legal.html`, lastmod: new Date().toISOString().slice(0, 10) },
  { loc: `${SITE.url}/dmca.html`, lastmod: new Date().toISOString().slice(0, 10) },
  { loc: `${SITE.url}/privacy.html`, lastmod: new Date().toISOString().slice(0, 10) },
];

write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((entry) => `  <url><loc>${entry.loc}</loc><lastmod>${entry.lastmod}</lastmod></url>`).join('\n')}
</urlset>
`,
);

write(
  'rss.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${SITE.name}</title>
    <link>${SITE.url}/</link>
    <description>${escapeHtml(SITE.description)}</description>
    <language>es</language>
    <atom:link href="${SITE.url}/rss.xml" rel="self" type="application/rss+xml"/>
${posts
  .map(
    (post) => `    <item>
      <title>${escapeHtml(post.title)}</title>
      <link>${SITE.url}/posts/${post.slug}.html</link>
      <guid>${SITE.url}/posts/${post.slug}.html</guid>
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
      <description>${escapeHtml(post.description)}</description>
    </item>`,
  )
  .join('\n')}
  </channel>
</rss>
`,
);

console.log(`\nListo: ${posts.length} artículos generados en public/`);
