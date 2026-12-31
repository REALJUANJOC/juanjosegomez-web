(function () {
  var savedTheme = null;
  try {
    savedTheme = window.localStorage.getItem('theme');
  } catch (e) {
    savedTheme = null;
  }

  var prefersDark =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;

  if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
})();
