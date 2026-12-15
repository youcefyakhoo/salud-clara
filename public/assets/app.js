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
})();
