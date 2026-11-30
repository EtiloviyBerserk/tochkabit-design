(() => {
  const root = document.documentElement;
  let theme;
  try { theme = localStorage.getItem('tochkabit:theme'); } catch { /* Storage is optional. */ }
  if (theme !== 'light' && theme !== 'dark') theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  root.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#191b20' : '#ffffff';
  root.classList.add('app-loading');
  const timeout = setTimeout(() => {
    root.classList.remove('app-loading');
    root.classList.add('app-load-failed');
  }, 10000);
  window.addEventListener('tochkabit:ready', () => {
    clearTimeout(timeout);
    root.classList.remove('app-loading', 'app-load-failed');
  }, { once: true });
})();
