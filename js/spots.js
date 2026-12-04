// Logique de la page d'accueil : sélection des spots, affichage des conditions et chronomètre de session

(function () {
  const { STORAGE_KEYS, getSpots, getSessions, formatDurationHHMM, saveSessionDraft } =
    window.JulesData;

  let spots = [];
  let selectedSpot = null;
  let timerIntervalId = null;

  // Récupération des éléments du DOM
  const els = {
    sessionsCount: document.getElementById('home-sessions-count'),
    spotSelect: document.getElementById('spot-select'),
    spotPills: document.getElementById('spot-pills'),
    spotRegion: document.getElementById('spot-region'),
    spotTitle: document.getElementById('spot-title'),
    spotStatus: document.getElementById('spot-status'),
    spotMeteo: document.getElementById('spot-meteo'),
    spotHoule: document.getElementById('spot-houle'),
    spotMaree: document.getElementById('spot-maree'),
    spotVent: document.getElementById('spot-vent'),
    spotFond: document.getElementById('spot-fond'),
    spotWaterTemp: document.getElementById('spot-water-temp'),
    spotConseil: document.getElementById('spot-conseil'),
    spotWebcam: document.getElementById('spot-webcam'),
    timerCard: document.getElementById('timer-card'),
    timerBadge: document.getElementById('timer-badge'),
    timerDisplay: document.getElementById('timer-display'),
    timerSpotLabel: document.getElementById('timer-spot-label'),
    timerStartLabel: document.getElementById('timer-start-label'),
    btnStart: document.getElementById('btn-start-timer'),
    btnStop: document.getElementById('btn-stop-timer'),
    btnCancel: document.getElementById('btn-cancel-timer'),
    btnDirectDeclare: document.getElementById('btn-direct-declare'),
  };

  // Formate une date JS en "HH:MM"
  function formatTimeHHMM(dateObj) {
    const h = String(dateObj.getHours()).padStart(2, '0');
    const m = String(dateObj.getMinutes()).padStart(2, '0');
    return `${h}:${m}`;
  }

  // Formate une date JS en "YYYY-MM-DD"
  function formatDateISO(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  // Formate un nombre de secondes en "HH:MM:SS"
  function formatElapsedHHMMSS(totalSeconds) {
    const safe = Math.max(0, Math.floor(totalSeconds));
    const h = Math.floor(safe / 3600);
    const m = Math.floor((safe % 3600) / 60);
    const s = safe % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  // Lit l'état du chronomètre sauvegardé dans localStorage
  function getActiveTimer() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.ACTIVE_TIMER);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  }

  // Sauvegarde ou supprime l'état du chronomètre dans localStorage
  function setActiveTimer(timerState) {
    if (timerState) {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_TIMER, JSON.stringify(timerState));
    } else {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_TIMER);
    }
  }

  // Affiche les informations d'un spot sélectionné
  function renderSelectedSpot(spot) {
    if (!spot) return;
    selectedSpot = spot;

    els.spotSelect.value = spot.id;
    els.spotRegion.textContent = `${spot.ville} · ${spot.region}`;
    els.spotTitle.textContent = spot.nom;
    els.spotStatus.textContent = spot.statut;
    els.spotMeteo.textContent = spot.meteo;
    els.spotHoule.textContent = spot.houle;
    els.spotMaree.textContent = spot.maree;
    els.spotVent.textContent = spot.vent;
    els.spotFond.textContent = spot.fond;
    els.spotWaterTemp.textContent = spot.temperatureEau;
    els.spotConseil.textContent = spot.conseil;
    els.spotWebcam.href = spot.webcamUrl || '#';

    // Met à jour le lien de saisie manuelle avec le spot choisi
    const params = new URLSearchParams({
      ville: spot.ville,
      spot: spot.nom,
    });
    els.btnDirectDeclare.href = `session.html?${params.toString()}`;

    // Met à jour le label spot sur le chrono si aucun chrono n'est en cours
    if (!getActiveTimer()) {
      els.timerSpotLabel.textContent = spot.nom;
    }

    renderSpotPills();
  }

  // Affiche les boutons pilules d'accès rapide
  function renderSpotPills() {
    els.spotPills.innerHTML = '';
    spots.forEach((spot) => {
      const isActive = selectedSpot && selectedSpot.id === spot.id;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = `${spot.ville} · ${spot.nom}`;
      btn.className = isActive
        ? 'px-3 py-1.5 rounded-full text-xs font-bold bg-sky-600 text-white shadow-sm transition-colors'
        : 'px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 hover:bg-sky-50 hover:text-sky-700 transition-colors';
      btn.addEventListener('click', () => renderSelectedSpot(spot));
      els.spotPills.appendChild(btn);
    });
  }

  // Met à jour l'interface du chronomètre chaque seconde
  function updateTimerUI() {
    const active = getActiveTimer();

    if (!active) {
      els.timerCard.classList.remove('timer-active-ring', 'border-sky-300');
      els.timerBadge.textContent = 'Prêt';
      els.timerBadge.className =
        'text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600';
      els.timerDisplay.textContent = '00:00:00';
      els.timerStartLabel.textContent = '--:--';
      els.timerSpotLabel.textContent = selectedSpot ? selectedSpot.nom : '-';

      els.btnStart.classList.remove('hidden');
      els.btnStop.classList.add('hidden');
      els.btnCancel.classList.add('hidden');
      return;
    }

    const elapsedSec = Math.floor((Date.now() - active.startedAtMs) / 1000);
    els.timerCard.classList.add('timer-active-ring', 'border-sky-300');
    els.timerBadge.textContent = 'En session';
    els.timerBadge.className =
      'text-xs font-bold px-2.5 py-1 rounded-full bg-sky-100 text-sky-700';
    els.timerDisplay.textContent = formatElapsedHHMMSS(elapsedSec);
    els.timerStartLabel.textContent = active.heureDebut;
    els.timerSpotLabel.textContent = active.spot;

    els.btnStart.classList.add('hidden');
    els.btnStop.classList.remove('hidden');
    els.btnCancel.classList.remove('hidden');
  }

  // Démarre la session chronométrée
  function startSessionTimer() {
    if (!selectedSpot) return;
    const now = new Date();
    const timerState = {
      startedAtMs: now.getTime(),
      date: formatDateISO(now),
      heureDebut: formatTimeHHMM(now),
      spotId: selectedSpot.id,
      spot: selectedSpot.nom,
      ville: selectedSpot.ville,
    };
    setActiveTimer(timerState);
    startTicking();
    updateTimerUI();
  }

  // Termine la session et redirige vers session.html avec les infos pré-remplies
  function stopSessionTimer() {
    const active = getActiveTimer();
    if (!active) return;

    const endNow = new Date();
    const elapsedMinutes = Math.max(1, Math.round((endNow.getTime() - active.startedAtMs) / 60000));
    const duree = formatDurationHHMM(elapsedMinutes);
    const heureFin = formatTimeHHMM(endNow);

    // Sauvegarde un brouillon fiable + paramètres URL pour le formulaire
    const draft = {
      ville: active.ville,
      spot: active.spot,
      date: active.date,
      heureDebut: active.heureDebut,
      heureFin: heureFin,
      duree: duree,
    };
    saveSessionDraft(draft);
    setActiveTimer(null);
    stopTicking();

    const params = new URLSearchParams(draft);
    window.location.href = `session.html?${params.toString()}`;
  }

  // Annule le chronomètre sans rediriger
  function cancelSessionTimer() {
    setActiveTimer(null);
    stopTicking();
    updateTimerUI();
  }

  function startTicking() {
    stopTicking();
    timerIntervalId = setInterval(updateTimerUI, 1000);
  }

  function stopTicking() {
    if (timerIntervalId) {
      clearInterval(timerIntervalId);
      timerIntervalId = null;
    }
  }

  // Initialisation au chargement de la page
  function init() {
    spots = getSpots();
    const sessions = getSessions();
    if (els.sessionsCount) {
      els.sessionsCount.textContent = String(sessions.length);
    }

    // Remplit le <select> des spots
    els.spotSelect.innerHTML = '';
    spots.forEach((spot) => {
      const option = document.createElement('option');
      option.value = spot.id;
      option.textContent = `${spot.ville} — ${spot.nom}`;
      els.spotSelect.appendChild(option);
    });

    els.spotSelect.addEventListener('change', (event) => {
      const found = spots.find((s) => s.id === event.target.value);
      if (found) renderSelectedSpot(found);
    });

    els.btnStart.addEventListener('click', startSessionTimer);
    els.btnStop.addEventListener('click', stopSessionTimer);
    els.btnCancel.addEventListener('click', cancelSessionTimer);

    // Restaure le spot si un chrono était déjà actif
    const active = getActiveTimer();
    const initialSpot =
      (active && spots.find((s) => s.id === active.spotId || s.nom === active.spot)) || spots[0];

    if (initialSpot) {
      renderSelectedSpot(initialSpot);
    }

    if (active) {
      startTicking();
    }
    updateTimerUI();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
