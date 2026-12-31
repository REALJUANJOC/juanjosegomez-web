// @ts-check
document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;

  /** @returns {string | null} */
  const readTheme = () => {
    try {
      return window.localStorage.getItem('theme');
    } catch {
      return null;
    }
  };

  /** @param {'dark' | 'light'} value */
  const writeTheme = (value) => {
    try {
      window.localStorage.setItem('theme', value);
    } catch {
      // Ignore storage errors in restricted browsing modes.
    }
  };

  const themeToggle = document.getElementById('theme-toggle');
  const moonIcon = document.getElementById('icon-moon');
  const sunIcon = document.getElementById('icon-sun');

  /** @param {boolean} isDark */
  const syncTheme = (isDark) => {
    if (!themeToggle) return;
    if (moonIcon && sunIcon) {
      moonIcon.toggleAttribute('hidden', isDark);
      sunIcon.toggleAttribute('hidden', !isDark);
    }
    themeToggle.setAttribute('aria-pressed', String(isDark));
  };

  syncTheme(root.getAttribute('data-theme') === 'dark');

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const nextDark = root.getAttribute('data-theme') !== 'dark';
      if (nextDark) {
        root.setAttribute('data-theme', 'dark');
        writeTheme('dark');
      } else {
        root.removeAttribute('data-theme');
        writeTheme('light');
      }
      syncTheme(nextDark);
    });
  }

  if (typeof window.matchMedia === 'function') {
    const schemeQuery = window.matchMedia('(prefers-color-scheme: dark)');
    schemeQuery.addEventListener('change', (event) => {
      if (readTheme()) return;
      if (event.matches) {
        root.setAttribute('data-theme', 'dark');
      } else {
        root.removeAttribute('data-theme');
      }
      syncTheme(event.matches);
    });
  }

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
      // Keep static CET/CEST fallback.
    }
  }

  const navToggle = document.getElementById('nav-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  if (navToggle && mobileNav) {
    const closeNav = () => {
      mobileNav.hidden = true;
      navToggle.setAttribute('aria-expanded', 'false');
    };

    navToggle.addEventListener('click', () => {
      const open = mobileNav.hidden;
      mobileNav.hidden = !open;
      navToggle.setAttribute('aria-expanded', String(open));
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

  const filterBtns = /** @type {NodeListOf<HTMLButtonElement>} */ (
    document.querySelectorAll('.filter-btn')
  );
  const entries = /** @type {NodeListOf<HTMLElement>} */ (
    document.querySelectorAll('[data-category]')
  );
  const emptyNotes = /** @type {NodeListOf<HTMLElement>} */ (
    document.querySelectorAll('[data-segment-note]')
  );

  if (filterBtns.length > 0 && (entries.length > 0 || emptyNotes.length > 0)) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterBtns.forEach((item) => item.setAttribute('aria-pressed', 'false'));
        btn.setAttribute('aria-pressed', 'true');
        const filter = btn.dataset.filter || 'all';

        let visibleCount = 0;
        entries.forEach((entry) => {
          const match = filter === 'all' || entry.dataset.category === filter;
          entry.hidden = !match;
          if (match) visibleCount += 1;
        });

        emptyNotes.forEach((note) => {
          note.hidden = !(visibleCount === 0 && note.dataset.segmentNote === filter);
        });
      });
    });
  }

  const copyButtons = /** @type {NodeListOf<HTMLButtonElement>} */ (
    document.querySelectorAll('[data-copy-email]')
  );
  copyButtons.forEach((button) => {
    const defaultLabel = button.dataset.labelDefault || button.textContent?.trim() || 'Copy';
    const copiedLabel = button.dataset.labelCopied || 'Copied';
    const errorLabel = button.dataset.labelError || 'Select and copy';
    const email = button.dataset.copyEmail;
    const statusId = button.dataset.statusTarget;
    const statusEl = statusId ? document.getElementById(statusId) : null;
    /** @type {number | null} */
    let resetTimer = null;

    button.addEventListener('click', async () => {
      if (!email) return;
      if (resetTimer !== null) {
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
