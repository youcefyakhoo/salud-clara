// Tema claro/oscuro (guardado solo en localStorage, sin cookies) y botón de copiar enlace.
(() => {
  const root = document.documentElement;

  document.addEventListener('click', (event) => {
    const toggle = event.target.closest('[data-theme-toggle]');
    if (toggle) {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try {
        localStorage.setItem('theme', next);
      } catch {}
      toggle.setAttribute('aria-label', next === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro');
      return;
    }

    const copy = event.target.closest('[data-copy-link]');
    if (copy && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      const original = copy.textContent;
      copy.textContent = '¡Copiado!';
      setTimeout(() => {
        copy.textContent = original;
      }, 1500);
    }
  });


  // Buscador y filtro por tema (solo en inicio)
  const searchInput = document.getElementById('article-search');
  const grid = document.getElementById('posts-grid');
  if (searchInput && grid) {
    const cards = Array.from(grid.querySelectorAll('.post-card'));
    const pills = Array.from(document.querySelectorAll('[data-filter]'));
    const countEl = document.getElementById('results-count');
    const emptyEl = document.getElementById('no-results');
    let activeTag = 'all';

    const norm = (v) => (v || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '');

    const apply = () => {
      const q = norm(searchInput.value.trim());
      let visible = 0;
      cards.forEach((card) => {
        const hay = norm(card.dataset.search || '');
        const tags = norm(card.dataset.tags || '');
        const matchQ = !q || hay.includes(q);
        const matchTag = activeTag === 'all' || tags.includes(activeTag) || hay.includes(activeTag);
        const show = matchQ && matchTag;
        card.style.display = show ? '' : 'none';
        if (show) visible++;
      });
      if (countEl) countEl.textContent = String(visible);
      if (emptyEl) emptyEl.hidden = visible !== 0;
    };

    searchInput.addEventListener('input', apply);

    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        activeTag = norm(pill.dataset.filter || 'all');
        pills.forEach((p) => p.classList.toggle('is-active', p === pill));
        apply();
      });
    });
  }

})();
