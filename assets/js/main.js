document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;

  const readStoredTheme = () => {
    try {
      return window.localStorage.getItem('theme');
    } catch {
      return null;
    }
  };

  const writeStoredTheme = (value) => {
    try {
      window.localStorage.setItem('theme', value);
    } catch {
      // Storage unavailable (strict privacy mode)
    }
  };

  // Theme toggle and system preference sync
  const themeToggle = document.getElementById('theme-toggle');
  const moonIcon = document.getElementById('icon-moon');
  const sunIcon = document.getElementById('icon-sun');

  const syncThemeUI = (isDark) => {
    if (!themeToggle) return;
    if (moonIcon && sunIcon) {
      moonIcon.toggleAttribute('hidden', isDark);
      sunIcon.toggleAttribute('hidden', !isDark);
    }
    const labelToLight = themeToggle.dataset.labelLight || 'Switch to light theme';
    const labelToDark = themeToggle.dataset.labelDark || 'Switch to dark theme';
    themeToggle.setAttribute('aria-label', isDark ? labelToLight : labelToDark);
    themeToggle.setAttribute('aria-pressed', String(isDark));
  };

  syncThemeUI(root.getAttribute('data-theme') === 'dark');

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const nextDark = root.getAttribute('data-theme') !== 'dark';
      if (nextDark) {
        root.setAttribute('data-theme', 'dark');
        writeStoredTheme('dark');
      } else {
        root.removeAttribute('data-theme');
        writeStoredTheme('light');
      }
      syncThemeUI(nextDark);
    });
  }

  if (typeof window.matchMedia === 'function') {
    const colorSchemeQuery = window.matchMedia('(prefers-color-scheme: dark)');
    colorSchemeQuery.addEventListener('change', (event) => {
      if (readStoredTheme()) return;
      if (event.matches) {
        root.setAttribute('data-theme', 'dark');
      } else {
        root.removeAttribute('data-theme');
      }
      syncThemeUI(event.matches);
    });
  }

  // Dynamic Europe/Berlin UTC offset for Aachen telemetry pill
  const tzNode = document.getElementById('berlin-tz');
  if (tzNode && typeof Intl !== 'undefined' && typeof Intl.DateTimeFormat === 'function') {
    try {
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Berlin',
        timeZoneName: 'shortOffset'
      }).formatToParts(new Date());
      const offsetPart = parts.find((p) => p.type === 'timeZoneName');
      if (offsetPart && offsetPart.value) {
        tzNode.textContent = offsetPart.value.replace('GMT', 'UTC');
      }
    } catch {
      // Keep static CET/CEST fallback
    }
  }

  // Automatic copyright year range starting from 2026
  const yearNode = document.getElementById('copyright-year');
  if (yearNode) {
    const currentYear = new Date().getFullYear();
    if (currentYear > 2026) {
      yearNode.textContent = `2026–${currentYear}`;
    }
  }

  // Mobile navigation drawer
  const navToggle = document.getElementById('nav-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  if (navToggle && mobileNav) {
    const closeNav = () => {
      mobileNav.hidden = true;
      navToggle.setAttribute('aria-expanded', 'false');
    };

    navToggle.addEventListener('click', () => {
      const willOpen = mobileNav.hidden;
      mobileNav.hidden = !willOpen;
      navToggle.setAttribute('aria-expanded', String(willOpen));
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeNav);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !mobileNav.hidden) {
        closeNav();
        navToggle.focus();
      }
    });
  }

  // Anchor navigation with subtle green target highlight
  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      event.preventDefault();
      window.history.pushState(null, '', targetId);
      targetEl.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start'
      });

      if (!prefersReducedMotion) {
        targetEl.classList.remove('target-highlight');
        void targetEl.offsetWidth;
        targetEl.classList.add('target-highlight');
        targetEl.addEventListener(
          'animationend',
          () => targetEl.classList.remove('target-highlight'),
          { once: true }
        );
      }
    });
  });

  // Category filter buttons (supports both published articles and segment notices)
  const filterBtns = document.querySelectorAll('.filter-btn');
  const articles = document.querySelectorAll('.article-item');
  const segmentNotes = document.querySelectorAll('[data-segment-note]');

  if (filterBtns.length > 0 && (articles.length > 0 || segmentNotes.length > 0)) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterBtns.forEach((b) => b.setAttribute('aria-pressed', 'false'));
        btn.setAttribute('aria-pressed', 'true');
        const filterValue = btn.dataset.filter;

        let visibleArticles = 0;
        articles.forEach((article) => {
          const match = filterValue === 'all' || article.dataset.category === filterValue;
          article.hidden = !match;
          if (match) visibleArticles += 1;
        });

        segmentNotes.forEach((note) => {
          const isMatch = visibleArticles === 0 && note.dataset.segmentNote === filterValue;
          note.hidden = !isMatch;
        });
      });
    });
  }

  // Clipboard utility with race-condition protection
  const copyButtons = document.querySelectorAll('[data-copy-email]');
  copyButtons.forEach((button) => {
    const defaultLabel = button.dataset.labelDefault || button.textContent.trim();
    const copiedLabel = button.dataset.labelCopied || 'Copied';
    const errorLabel = button.dataset.labelError || 'Copy unavailable';
    const email = button.dataset.copyEmail;
    const statusId = button.getAttribute('aria-describedby');
    const statusEl = statusId ? document.getElementById(statusId) : null;
    let resetTimer = null;

    button.addEventListener('click', async () => {
      if (!email) return;
      if (resetTimer) {
        window.clearTimeout(resetTimer);
      }

      try {
        if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
          throw new Error('Clipboard API unavailable');
        }
        await navigator.clipboard.writeText(email);
        button.textContent = copiedLabel;
        button.classList.add('pill--copied');
        if (statusEl) statusEl.textContent = copiedLabel;
      } catch {
        button.textContent = errorLabel;
        button.classList.remove('pill--copied');
        if (statusEl) statusEl.textContent = errorLabel;
      }

      resetTimer = window.setTimeout(() => {
        button.textContent = defaultLabel;
        button.classList.remove('pill--copied');
        if (statusEl) statusEl.textContent = '';
        resetTimer = null;
      }, 2000);
    });
  });
});
