// Logique du tableau de bord Surfrider : KPIs, graphiques Chart.js, liste des sessions et exports

(function () {
  const {
    PRODUITS_LIST,
    getSessions,
    resetDemoData,
    parseDurationToMinutes,
    formatDurationHHMM,
    exportSessionsCSV,
    exportSessionsJSON,
  } = window.JulesData;

  const MONTHS_LABELS = [
    'Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin',
    'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc',
  ];

  const els = {
    kpiTotalSessions: document.getElementById('kpi-total-sessions'),
    kpiTotalDuration: document.getElementById('kpi-total-duration'),
    kpiAvgDuration: document.getElementById('kpi-avg-duration'),
    kpiTopSpot: document.getElementById('kpi-top-spot'),
    kpiTopSpotCount: document.getElementById('kpi-top-spot-count'),
    kpiProductsCount: document.getElementById('kpi-products-count'),
    kpiObsCount: document.getElementById('kpi-obs-count'),
    kpiOffseasonShare: document.getElementById('kpi-offseason-share'),
    filterSpot: document.getElementById('filter-spot'),
    sessionsList: document.getElementById('sessions-list'),
    btnExportCSV: document.getElementById('btn-export-csv'),
    btnExportJSON: document.getElementById('btn-export-json'),
    btnResetDemo: document.getElementById('btn-reset-demo'),
  };

  let spotsChart = null;
  let produitsChart = null;
  let monthsChart = null;

  // Échappe les caractères spéciaux HTML pour afficher les saisies utilisateur sans risque
  function escapeHTML(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Calcule et affiche les indicateurs clés
  function renderKPIs(sessions) {
    const total = sessions.length;
    els.kpiTotalSessions.textContent = String(total);

    if (total === 0) {
      els.kpiTotalDuration.textContent = '00:00';
      els.kpiAvgDuration.textContent = 'moyenne : 00:00';
      els.kpiTopSpot.textContent = '-';
      els.kpiTopSpotCount.textContent = '0 session';
      els.kpiProductsCount.textContent = '0';
      els.kpiObsCount.textContent = '0 observation terrain';
      els.kpiOffseasonShare.textContent = '0 % hors été';
      return;
    }

    const totalMinutes = sessions.reduce((acc, s) => {
      const mins = s.dureeMinutes ?? parseDurationToMinutes(s.duree);
      return acc + mins;
    }, 0);

    els.kpiTotalDuration.textContent = formatDurationHHMM(totalMinutes);
    els.kpiAvgDuration.textContent = `moyenne : ${formatDurationHHMM(totalMinutes / total)} / session`;

    // Spot le plus actif
    const spotCounts = {};
    sessions.forEach((s) => {
      const key = s.spot || 'Non précisé';
      spotCounts[key] = (spotCounts[key] || 0) + 1;
    });
    const topEntry = Object.entries(spotCounts).sort((a, b) => b[1] - a[1])[0];
    els.kpiTopSpot.textContent = topEntry ? topEntry[0] : '-';
    els.kpiTopSpotCount.textContent = topEntry
      ? `${topEntry[1]} session${topEntry[1] > 1 ? 's' : ''}`
      : '0 session';

    // Total des usages de produits déclarés & observations renseignées
    const totalProduits = sessions.reduce(
      (acc, s) => acc + (Array.isArray(s.produits) ? s.produits.length : 0),
      0
    );
    const obsCount = sessions.filter((s) => (s.observations || '').trim().length > 0).length;

    els.kpiProductsCount.textContent = String(totalProduits);
    els.kpiObsCount.textContent = `${obsCount} observation${obsCount > 1 ? 's' : ''} terrain`;

    // Part de sessions hors saison estivale (hors juin-septembre : mois 6, 7, 8, 9)
    const offseasonCount = sessions.filter((s) => {
      const month = parseInt((s.date || '').split('-')[1], 10);
      return month >= 1 && month <= 12 && (month < 6 || month > 9);
    }).length;
    const pctOffseason = Math.round((offseasonCount / total) * 100);
    els.kpiOffseasonShare.textContent = `${pctOffseason} % hors saison estivale (${offseasonCount}/${total})`;
  }

  // Construit ou met à jour les graphiques Chart.js
  function renderCharts(sessions) {
    if (typeof Chart === 'undefined') {
      console.warn('Chart.js non chargé : les graphiques ne peuvent pas être affichés.');
      return;
    }

    // 1. Données par spot
    const spotCounts = {};
    sessions.forEach((s) => {
      const label = s.spot || 'Autre';
      spotCounts[label] = (spotCounts[label] || 0) + 1;
    });
    const spotLabels = Object.keys(spotCounts);
    const spotValues = Object.values(spotCounts);

    if (spotsChart) spotsChart.destroy();
    spotsChart = new Chart(document.getElementById('chart-spots'), {
      type: 'doughnut',
      data: {
        labels: spotLabels,
        datasets: [
          {
            data: spotValues,
            backgroundColor: ['#0284c7', '#0ea5e9', '#14b8a6', '#f59e0b', '#6366f1', '#ec4899'],
            borderWidth: 2,
            borderColor: '#ffffff',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } },
        },
      },
    });

    // 2. Données produits utilisés
    const productCounts = {};
    PRODUITS_LIST.forEach((p) => {
      productCounts[p] = 0;
    });
    sessions.forEach((s) => {
      (s.produits || []).forEach((p) => {
        productCounts[p] = (productCounts[p] || 0) + 1;
      });
    });

    const sortedProducts = Object.entries(productCounts).sort((a, b) => b[1] - a[1]);

    if (produitsChart) produitsChart.destroy();
    produitsChart = new Chart(document.getElementById('chart-produits'), {
      type: 'bar',
      data: {
        labels: sortedProducts.map((entry) => entry[0]),
        datasets: [
          {
            label: 'Sessions concernées',
            data: sortedProducts.map((entry) => entry[1]),
            backgroundColor: '#0ea5e9',
            borderRadius: 6,
          },
        ],
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { beginAtZero: true, ticks: { precision: 0 } },
          y: { ticks: { font: { size: 11 } } },
        },
      },
    });

    // 3. Activité sur les 12 mois (pour souligner la pratique hors été)
    const monthlyCounts = new Array(12).fill(0);
    sessions.forEach((s) => {
      const month = parseInt((s.date || '').split('-')[1], 10);
      if (month >= 1 && month <= 12) {
        monthlyCounts[month - 1] += 1;
      }
    });

    const monthColors = monthlyCounts.map((_, idx) =>
      idx >= 5 && idx <= 8 ? '#38bdf8' : '#0369a1'
    );

    if (monthsChart) monthsChart.destroy();
    monthsChart = new Chart(document.getElementById('chart-months'), {
      type: 'bar',
      data: {
        labels: MONTHS_LABELS,
        datasets: [
          {
            label: 'Nombre de sessions',
            data: monthlyCounts,
            backgroundColor: monthColors,
            borderRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, ticks: { precision: 0 } },
        },
      },
    });
  }

  // Met à jour la liste déroulante de filtre par spot
  function populateSpotFilter(sessions) {
    const previousValue = els.filterSpot.value;
    const uniqueSpots = Array.from(new Set(sessions.map((s) => s.spot).filter(Boolean))).sort();

    els.filterSpot.innerHTML = '<option value="">Tous les spots</option>';
    uniqueSpots.forEach((spotName) => {
      const option = document.createElement('option');
      option.value = spotName;
      option.textContent = spotName;
      els.filterSpot.appendChild(option);
    });

    if (uniqueSpots.includes(previousValue)) {
      els.filterSpot.value = previousValue;
    }
  }

  // Affiche les cartes de l'historique des sessions
  function renderSessionsList(sessions) {
    const selectedFilter = els.filterSpot.value;
    const filtered = selectedFilter
      ? sessions.filter((s) => s.spot === selectedFilter)
      : sessions;

    if (filtered.length === 0) {
      els.sessionsList.innerHTML = `
        <div class="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
          Aucune session enregistrée pour ce filtre.
          <a href="session.html" class="text-sky-600 font-bold underline ml-1">Déclarer une session</a>
        </div>
      `;
      return;
    }

    els.sessionsList.innerHTML = filtered
      .map((s) => {
        const freq = s.frequentation || {};
        const totalBoats =
          (Number(freq.bateauxPeche) || 0) +
          (Number(freq.bateauxLoisir) || 0) +
          (Number(freq.bateauxVoile) || 0);

        const produitsHTML =
          Array.isArray(s.produits) && s.produits.length > 0
            ? s.produits
                .map(
                  (p) =>
                    `<span class="inline-block px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">${escapeHTML(
                      p
                    )}</span>`
                )
                .join(' ')
            : '<span class="text-xs text-slate-400">Aucun produit déclaré</span>';

        const obsHTML = s.observations
          ? `<p class="mt-2 text-xs text-slate-700 bg-slate-50 rounded-lg px-3 py-2 border border-slate-100"><strong>Observation :</strong> ${escapeHTML(
              s.observations
            )}</p>`
          : '';

        return `
          <article class="rounded-xl border border-slate-200 p-4 hover:border-sky-200 transition-colors">
            <div class="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 class="text-sm font-extrabold text-slate-900">
                  ${escapeHTML(s.spot)} <span class="font-medium text-slate-500">· ${escapeHTML(s.ville)}</span>
                </h3>
                <p class="text-xs text-slate-500 mt-0.5">
                  Par <strong class="text-slate-700">${escapeHTML(s.waterman)}</strong> · le ${escapeHTML(
          s.date
        )} (${escapeHTML(s.heureDebut)} → ${escapeHTML(s.heureFin)})
                </p>
              </div>
              <span class="px-2.5 py-1 rounded-lg bg-sky-50 text-sky-800 font-mono text-xs font-bold border border-sky-100">
                ${escapeHTML(s.duree)}
              </span>
            </div>

            <div class="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
              <span>Baigneurs : <strong>${Number(freq.baigneurs) || 0}</strong></span>
              <span>Nautiques : <strong>${Number(freq.nautiques) || 0}</strong></span>
              <span>Bateaux : <strong>${totalBoats}</strong></span>
            </div>

            <div class="mt-2 flex flex-wrap items-center gap-1.5">
              ${produitsHTML}
            </div>

            ${obsHTML}
          </article>
        `;
      })
      .join('');
  }

  // Rafraîchit tout le tableau de bord
  function refreshDashboard() {
    const sessions = getSessions();
    renderKPIs(sessions);
    renderCharts(sessions);
    populateSpotFilter(sessions);
    renderSessionsList(sessions);
  }

  function init() {
    refreshDashboard();

    els.filterSpot.addEventListener('change', () => {
      renderSessionsList(getSessions());
    });

    els.btnExportCSV.addEventListener('click', () => {
      exportSessionsCSV();
    });

    els.btnExportJSON.addEventListener('click', () => {
      exportSessionsJSON();
    });

    els.btnResetDemo.addEventListener('click', () => {
      resetDemoData();
      refreshDashboard();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
