'use strict';

(function () {
  const root = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');
  const metaTheme = document.getElementById('theme-color');

  function applyTheme(theme) {
    const mode = theme === 'dark' ? 'dark' : 'light';
    root.setAttribute('data-theme', mode);
    if (themeBtn) {
      themeBtn.textContent = mode === 'dark' ? 'Light' : 'Dark';
      themeBtn.setAttribute('aria-pressed', String(mode === 'dark'));
    }
    if (metaTheme) metaTheme.setAttribute('content', mode === 'dark' ? '#101216' : '#f6f5f1');
  }

  let initial = 'light';
  try {
    const saved = localStorage.getItem('mini-cloud:theme');
    if (saved === 'dark' || saved === 'light') initial = saved;
    else if (window.matchMedia('(prefers-color-scheme: dark)').matches) initial = 'dark';
  } catch {
    initial = 'light';
  }
  applyTheme(initial);

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        localStorage.setItem('mini-cloud:theme', next);
      } catch {
        // Ignora almacenamiento bloqueado
      }
    });
  }

  const toast = document.getElementById('toast');
  let toastTimer = 0;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { toast.hidden = true; }, 2200);
  }

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.getAttribute('data-copy') || '';
      try {
        await navigator.clipboard.writeText(text);
        showToast('Comando copiado');
      } catch {
        showToast('Copia manualmente el comando');
      }
    });
  });

  const helpFilter = document.getElementById('help-filter');
  const helpClear = document.getElementById('help-clear');
  const helpCount = document.getElementById('help-count');
  const helpEmpty = document.getElementById('help-empty');
  const helpItems = Array.from(document.querySelectorAll('[data-help-item]'));

  function updateHelpFilter() {
    if (!helpFilter || !helpItems.length) return;
    const q = helpFilter.value.trim().toLowerCase();
    let visible = 0;
    helpItems.forEach((item) => {
      const match = !q || item.textContent.toLowerCase().includes(q);
      item.hidden = !match;
      if (match) visible += 1;
      if (q && match) item.open = true;
    });
    if (helpCount) {
      helpCount.textContent =
        visible === 1 ? '1 solución disponible' : `${visible} soluciones disponibles`;
    }
    if (helpEmpty) helpEmpty.hidden = visible > 0;
  }

  if (helpFilter && helpItems.length) {
    helpFilter.addEventListener('input', updateHelpFilter);
    if (helpClear) {
      helpClear.addEventListener('click', () => {
        helpFilter.value = '';
        updateHelpFilter();
        helpFilter.focus();
      });
    }
  }
})();
