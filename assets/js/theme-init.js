// External synchronous script in <head> prevents theme flash while keeping CSP script-src 'self'.
(function () {
  var saved = null;
  try {
    saved = window.localStorage.getItem('theme');
  } catch (e) {
    saved = null;
  }

  var prefersDark =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;

  if (saved === 'dark' || (!saved && prefersDark)) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
})();
