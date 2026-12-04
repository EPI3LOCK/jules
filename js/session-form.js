// Logique du formulaire post-session Surfrider

(function () {
  const {
    PRODUITS_LIST,
    getSpots,
    addSession,
    computeDuration,
    consumeSessionDraft,
  } = window.JulesData;

  const COUNTER_FIELDS = [
    { key: 'baigneurs', label: 'Baigneurs' },
    { key: 'nautiques', label: 'Activités nautiques' },
    { key: 'bateauxPeche', label: 'Bateaux de pêche' },
    { key: 'bateauxLoisir', label: 'Bateaux de loisir' },
    { key: 'bateauxVoile', label: 'Bateaux à voile' },
  ];

  const QUICK_OBSERVATIONS = [
    'Eau limpide (RAS)',
    'Déchets plastiques / mégots',
    'Présence d’algues',
    'Eau trouble / ruissellement',
    'Irisation / hydrocarbures',
  ];

  const els = {
    form: document.getElementById('session-form'),
    prefillBanner: document.getElementById('prefill-banner'),
    confirmation: document.getElementById('session-confirmation'),
    confirmationSummary: document.getElementById('confirmation-summary'),
    btnNewSession: document.getElementById('btn-new-session'),
    quickSpotSelect: document.getElementById('quick-spot-select'),
    ville: document.getElementById('input-ville'),
    spot: document.getElementById('input-spot'),
    waterman: document.getElementById('input-waterman'),
    date: document.getElementById('input-date'),
    heureDebut: document.getElementById('input-start'),
    heureFin: document.getElementById('input-end'),
    duree: document.getElementById('input-duration'),
    countersGrid: document.getElementById('counters-grid'),
    produitsGrid: document.getElementById('produits-grid'),
    quickObsTags: document.getElementById('quick-obs-tags'),
    observations: document.getElementById('input-observations'),
  };

  let durationEditedManually = false;

  // Remplit la liste de raccourcis vers les spots connus
  function renderSpotQuickSelect() {
    const spots = getSpots();
    spots.forEach((spot) => {
      const option = document.createElement('option');
      option.value = spot.id;
      option.textContent = `${spot.ville} — ${spot.nom}`;
      els.quickSpotSelect.appendChild(option);
    });

    els.quickSpotSelect.addEventListener('change', (event) => {
      const found = spots.find((s) => s.id === event.target.value);
      if (found) {
        els.ville.value = found.ville;
        els.spot.value = found.nom;
      }
    });
  }

  // Génère les 5 compteurs de fréquentation avec boutons - et +
  function renderCounters() {
    els.countersGrid.innerHTML = '';

    COUNTER_FIELDS.forEach((field) => {
      const wrapper = document.createElement('div');
      wrapper.className =
        'flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5';

      wrapper.innerHTML = `
        <label for="counter-${field.key}" class="text-sm font-semibold text-slate-700">
          ${field.label}
        </label>
        <div class="flex items-center gap-1.5">
          <button type="button" data-action="dec" data-target="counter-${field.key}"
                  aria-label="Diminuer ${field.label}"
                  class="w-9 h-9 rounded-lg bg-white border border-slate-300 text-slate-700 font-bold hover:bg-slate-100 active:scale-95 transition-all">
            −
          </button>
          <input id="counter-${field.key}" name="${field.key}" type="number" min="0" value="0"
                 class="w-14 h-9 text-center rounded-lg border border-slate-300 bg-white text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500">
          <button type="button" data-action="inc" data-target="counter-${field.key}"
                  aria-label="Augmenter ${field.label}"
                  class="w-9 h-9 rounded-lg bg-sky-600 text-white font-bold hover:bg-sky-700 active:scale-95 transition-all">
            +
          </button>
        </div>
      `;

      els.countersGrid.appendChild(wrapper);
    });

    // Délégation des clics sur les boutons + / -
    els.countersGrid.addEventListener('click', (event) => {
      const btn = event.target.closest('button[data-action]');
      if (!btn) return;

      const input = document.getElementById(btn.dataset.target);
      if (!input) return;

      const current = parseInt(input.value, 10) || 0;
      const next = btn.dataset.action === 'inc' ? current + 1 : Math.max(0, current - 1);
      input.value = String(next);
    });
  }

  // Génère les cases à cocher pour les produits utilisés dans la journée
  function renderProduits() {
    els.produitsGrid.innerHTML = '';

    PRODUITS_LIST.forEach((produit, index) => {
      const id = `produit-${index}`;
      const label = document.createElement('label');
      label.setAttribute('for', id);
      label.className =
        'flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 cursor-pointer hover:border-sky-300 hover:bg-sky-50/50 transition-colors';

      label.innerHTML = `
        <input id="${id}" type="checkbox" name="produits" value="${produit}"
               class="w-4 h-4 rounded text-sky-600 border-slate-300 focus:ring-sky-500">
        <span class="text-sm font-medium text-slate-800">${produit}</span>
      `;

      els.produitsGrid.appendChild(label);
    });
  }

  // Génère les boutons d'observations rapides
  function renderQuickObservations() {
    els.quickObsTags.innerHTML = '';
    QUICK_OBSERVATIONS.forEach((tag) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = `+ ${tag}`;
      btn.className =
        'px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-sky-100 hover:text-sky-800 transition-colors';

      btn.addEventListener('click', () => {
        const current = els.observations.value.trim();
        if (current.toLowerCase().includes(tag.toLowerCase())) return;
        els.observations.value = current ? `${current}. ${tag}` : tag;
      });

      els.quickObsTags.appendChild(btn);
    });
  }

  // Met à jour automatiquement la durée à partir des heures de début et fin
  function syncDurationFromTimes() {
    if (durationEditedManually) return;
    if (els.heureDebut.value && els.heureFin.value) {
      els.duree.value = computeDuration(els.heureDebut.value, els.heureFin.value);
    }
  }

  // Pré-remplit le formulaire (valeurs par défaut + URL + brouillon du chrono)
  function prefillForm() {
    const now = new Date();
    const todayISO = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')}`;

    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const defaultStart = `${String(oneHourAgo.getHours()).padStart(2, '0')}:${String(
      oneHourAgo.getMinutes()
    ).padStart(2, '0')}`;
    const defaultEnd = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;

    els.date.value = todayISO;
    els.heureDebut.value = defaultStart;
    els.heureFin.value = defaultEnd;
    els.duree.value = computeDuration(defaultStart, defaultEnd);

    // Lecture des paramètres d'URL et du brouillon du chronomètre
    const params = new URLSearchParams(window.location.search);
    const draft = consumeSessionDraft();

    const source = {
      ville: params.get('ville') || draft?.ville || '',
      spot: params.get('spot') || draft?.spot || '',
      date: params.get('date') || draft?.date || '',
      heureDebut: params.get('heureDebut') || draft?.heureDebut || '',
      heureFin: params.get('heureFin') || draft?.heureFin || '',
      duree: params.get('duree') || draft?.duree || '',
    };

    if (source.ville) els.ville.value = source.ville;
    if (source.spot) els.spot.value = source.spot;
    if (source.date) els.date.value = source.date;
    if (source.heureDebut) els.heureDebut.value = source.heureDebut;
    if (source.heureFin) els.heureFin.value = source.heureFin;
    if (source.duree) {
      els.duree.value = source.duree;
    } else {
      syncDurationFromTimes();
    }

    if (source.heureDebut && source.heureFin && (params.get('duree') || draft)) {
      els.prefillBanner.classList.remove('hidden');
    }
  }

  // Enregistrement de la session à la soumission
  function handleSubmit(event) {
    event.preventDefault();

    const selectedProduits = Array.from(
      els.form.querySelectorAll('input[name="produits"]:checked')
    ).map((checkbox) => checkbox.value);

    const sessionPayload = {
      ville: els.ville.value,
      spot: els.spot.value,
      waterman: els.waterman.value,
      date: els.date.value,
      heureDebut: els.heureDebut.value,
      heureFin: els.heureFin.value,
      duree: els.duree.value,
      frequentation: {
        baigneurs: document.getElementById('counter-baigneurs').value,
        nautiques: document.getElementById('counter-nautiques').value,
        bateauxPeche: document.getElementById('counter-bateauxPeche').value,
        bateauxLoisir: document.getElementById('counter-bateauxLoisir').value,
        bateauxVoile: document.getElementById('counter-bateauxVoile').value,
      },
      produits: selectedProduits,
      observations: els.observations.value,
    };

    const saved = addSession(sessionPayload);

    els.form.classList.add('hidden');
    els.prefillBanner.classList.add('hidden');
    els.confirmationSummary.textContent = `${saved.waterman} · ${saved.spot} (${saved.ville}) le ${saved.date} — durée ${saved.duree}.`;
    els.confirmation.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Réinitialise le formulaire pour saisir une autre session
  function resetForNewSession() {
    els.form.reset();
    durationEditedManually = false;
    els.confirmation.classList.add('hidden');
    els.form.classList.remove('hidden');
    prefillForm();
  }

  function init() {
    renderSpotQuickSelect();
    renderCounters();
    renderProduits();
    renderQuickObservations();
    prefillForm();

    els.heureDebut.addEventListener('change', () => {
      durationEditedManually = false;
      syncDurationFromTimes();
    });
    els.heureFin.addEventListener('change', () => {
      durationEditedManually = false;
      syncDurationFromTimes();
    });
    els.duree.addEventListener('input', () => {
      durationEditedManually = true;
    });

    els.form.addEventListener('submit', handleSubmit);
    els.btnNewSession.addEventListener('click', resetForNewSession);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
