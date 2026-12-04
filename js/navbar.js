// Barre de navigation responsive (en bas sur mobile, en haut sur desktop)

(function () {
  const NAV_ITEMS = [
    {
      href: 'index.html',
      label: 'Spots',
      desktopLabel: 'Spots / Session',
      icon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
        <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
        <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
      </svg>`,
    },
    {
      href: 'session.html',
      label: 'Déclarer',
      desktopLabel: 'Déclarer',
      icon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
        <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
      </svg>`,
    },
    {
      href: 'game.html',
      label: 'Jeu Jules',
      desktopLabel: 'Jeu Jules',
      icon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
        <path stroke-linecap="round" stroke-linejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/>
        <path stroke-linecap="round" stroke-linejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
      </svg>`,
    },
    {
      href: 'dashboard.html',
      label: 'Surfrider',
      desktopLabel: 'Surfrider',
      icon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
        <path stroke-linecap="round" stroke-linejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
      </svg>`,
    },
  ];

  // Détermine la page courante (par défaut index.html)
  function getCurrentPage() {
    const path = window.location.pathname;
    const filename = path.substring(path.lastIndexOf('/') + 1);
    return filename || 'index.html';
  }

  // Construit et insère la barre de navigation dans le document
  function renderNavbar() {
    if (!document.body || document.getElementById('jules-navbar')) return;

    const currentPage = getCurrentPage();
    const isGamePage = currentPage === 'game.html';

    // Ajoute l'espace nécessaire pour ne pas masquer le contenu derrière la barre fixe
    if (!isGamePage) {
      document.body.classList.add('pb-20', 'md:pb-8', 'md:pt-16');
    }

    const nav = document.createElement('nav');
    nav.id = 'jules-navbar';
    nav.setAttribute('aria-label', 'Navigation principale');
    nav.className =
      'fixed bottom-0 left-0 right-0 md:top-0 md:bottom-auto z-50 bg-white/95 backdrop-blur border-t md:border-t-0 md:border-b border-sky-100 shadow-sm';

    const linksDesktop = NAV_ITEMS.map((item) => {
      const isActive = currentPage === item.href;
      const activeClass = isActive
        ? 'bg-sky-600 text-white shadow-sm'
        : 'text-slate-600 hover:text-sky-700 hover:bg-sky-50';

      return `
        <a href="${item.href}"
           ${isActive ? 'aria-current="page"' : ''}
           class="flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${activeClass}">
          ${item.icon}
          <span>${item.desktopLabel}</span>
        </a>
      `;
    }).join('');

    const linksMobile = NAV_ITEMS.map((item) => {
      const isActive = currentPage === item.href;
      const activeClass = isActive
        ? 'text-sky-600 font-bold'
        : 'text-slate-500 hover:text-sky-600 font-medium';

      return `
        <a href="${item.href}"
           ${isActive ? 'aria-current="page"' : ''}
           class="relative flex flex-col items-center justify-center flex-1 py-2 text-xs transition-colors ${activeClass}">
          ${isActive ? '<span class="absolute top-0 w-8 h-1 rounded-b-full bg-sky-600"></span>' : ''}
          ${item.icon}
          <span class="mt-0.5">${item.label}</span>
        </a>
      `;
    }).join('');

    nav.innerHTML = `
      <!-- Navigation Mobile (en bas) -->
      <div class="flex md:hidden items-center justify-around h-16 px-2">
        ${linksMobile}
      </div>

      <!-- Navigation Desktop (en haut) -->
      <div class="hidden md:flex max-w-6xl mx-auto h-16 px-6 items-center justify-between">
        <a href="index.html" class="flex items-center gap-2.5 group">
          <span class="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-cyan-600 text-white flex items-center justify-center font-extrabold text-lg shadow-sm group-hover:scale-105 transition-transform">
            J
          </span>
          <div class="leading-tight">
            <span class="block text-base font-extrabold text-slate-900 tracking-tight">Projet Jules</span>
            <span class="block text-[11px] font-medium text-sky-700">Surfrider · Suivi littoral</span>
          </div>
        </a>

        <div class="flex items-center gap-2">
          ${linksDesktop}
        </div>
      </div>
    `;

    document.body.prepend(nav);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderNavbar);
  } else {
    renderNavbar();
  }
})();
