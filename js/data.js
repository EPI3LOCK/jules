// Gestion des données du projet Jules (spots, sessions, localStorage et exports CSV/JSON)

(function () {
  const STORAGE_KEYS = {
    SPOTS: 'jules_spots_v1',
    SESSIONS: 'jules_sessions_v1',
    INITIALIZED: 'jules_initialized_v1',
    ACTIVE_TIMER: 'jules_active_timer_v1',
    DRAFT_SESSION: 'jules_draft_session_v1',
  };

  // Liste officielle des produits utilisés dans la journée (fiche Surfrider)
  const PRODUITS_LIST = [
    'Crème solaire',
    'Parfum / déodorant',
    'Crème hydratante',
    'Maquillage',
    'Essence',
    'Cigarette',
    'Engrais / pesticides',
    'Peintures',
    'Autre',
  ];

  // Spots de démonstration avec conditions maritimes réalistes
  const DEFAULT_SPOTS = [
    {
      id: 'biarritz-cote-des-basques',
      ville: 'Biarritz',
      nom: 'Côte des Basques',
      region: 'Pays Basque (64)',
      meteo: 'Éclaircies · 18 °C',
      houle: '1,2 m · 11 s (ONO)',
      maree: 'Montante (coeff. 74)',
      vent: '12 km/h Offshore (ESE)',
      fond: 'Sable & dalles rocheuses',
      temperatureEau: '17 °C',
      statut: 'Conditions idéales',
      webcamUrl: 'https://www.viewsurf.com/',
      conseil: 'Accessible à marée basse et mi-marée. Vigilance sur les rochers à marée haute.',
    },
    {
      id: 'hossegor-la-graviere',
      ville: 'Hossegor',
      nom: 'La Gravière',
      region: 'Landes (40)',
      meteo: 'Ensoleillé · 20 °C',
      houle: '1,6 m · 13 s (O)',
      maree: 'Descendante (coeff. 82)',
      vent: '9 km/h Offshore (E)',
      fond: 'Sable (beach break puissant)',
      temperatureEau: '18 °C',
      statut: 'Vagues creuses',
      webcamUrl: 'https://www.viewsurf.com/',
      conseil: 'Pics rapides et puissants près du bord. Recommandé aux pratiquants confirmés.',
    },
    {
      id: 'carcans-plage',
      ville: 'Carcans',
      nom: 'Carcans Plage',
      region: 'Gironde (33)',
      meteo: 'Voilé · 19 °C',
      houle: '1,1 m · 10 s (ONO)',
      maree: 'Étale basse (coeff. 65)',
      vent: '15 km/h Side-off (NE)',
      fond: 'Sable',
      temperatureEau: '17 °C',
      statut: 'Tous niveaux',
      webcamUrl: 'https://www.viewsurf.com/',
      conseil: 'Grande plage de sable avec baïnes : surveiller les courants latéraux à mi-marée.',
    },
    {
      id: 'quiberon-port-blanc',
      ville: 'Saint-Pierre-Quiberon',
      nom: 'Port Blanc (Côte Sauvage)',
      region: 'Morbihan (56)',
      meteo: 'Averses éparses · 15 °C',
      houle: '1,4 m · 12 s (O)',
      maree: 'Montante (coeff. 68)',
      vent: '18 km/h Cross-on (SO)',
      fond: 'Sable & roches',
      temperatureEau: '14 °C',
      statut: 'Courants modérés',
      webcamUrl: 'https://www.viewsurf.com/',
      conseil: 'Site naturel exposé à la houle atlantique. Anticiper la sortie avant la pleine mer.',
    },
    {
      id: 'palavas-rive-gauche',
      ville: 'Palavas-les-Flots',
      nom: 'Rive Gauche',
      region: 'Hérault (34)',
      meteo: 'Grand soleil · 22 °C',
      houle: '0,8 m · 7 s (SE)',
      maree: 'Micro-marée',
      vent: '22 km/h Side (SE)',
      fond: 'Sable',
      temperatureEau: '20 °C',
      statut: 'Idéal wingfoil / kite',
      webcamUrl: 'https://www.viewsurf.com/',
      conseil: 'Vent soutenu de sud-est, zone de mise à l’eau dégagée pour kite et wingfoil.',
    },
  ];

  // Jeu de 15 sessions réalistes réparties sur l'année pour la démonstration Surfrider
  const DEFAULT_SESSIONS = [
    {
      id: 'demo-01',
      ville: 'Biarritz',
      spot: 'Côte des Basques',
      waterman: 'Jules Etcheverry',
      date: '2026-01-18',
      heureDebut: '09:15',
      heureFin: '10:45',
      duree: '01:30',
      dureeMinutes: 90,
      frequentation: { baigneurs: 2, nautiques: 14, bateauxPeche: 1, bateauxLoisir: 0, bateauxVoile: 0 },
      produits: ['Crème hydratante'],
      observations: 'Eau froide mais limpide, quelques microplastiques en laisse de mer après la tempête.',
      createdAt: '2026-01-18T10:50:00.000Z',
    },
    {
      id: 'demo-02',
      ville: 'Hossegor',
      spot: 'La Gravière',
      waterman: 'Camille Moreau',
      date: '2026-02-07',
      heureDebut: '11:00',
      heureFin: '12:45',
      duree: '01:45',
      dureeMinutes: 105,
      frequentation: { baigneurs: 0, nautiques: 22, bateauxPeche: 2, bateauxLoisir: 0, bateauxVoile: 1 },
      produits: ['Crème solaire', 'Crème hydratante'],
      observations: 'Belle houle d’hiver, RAS sur la qualité de l’eau.',
      createdAt: '2026-02-07T12:55:00.000Z',
    },
    {
      id: 'demo-03',
      ville: 'Carcans',
      spot: 'Carcans Plage',
      waterman: 'Théo Bernard',
      date: '2026-03-14',
      heureDebut: '14:30',
      heureFin: '16:00',
      duree: '01:30',
      dureeMinutes: 90,
      frequentation: { baigneurs: 4, nautiques: 16, bateauxPeche: 0, bateauxLoisir: 1, bateauxVoile: 0 },
      produits: ['Crème solaire', 'Cigarette'],
      observations: 'Mégots retrouvés près de l’accès plage nord.',
      createdAt: '2026-03-14T16:10:00.000Z',
    },
    {
      id: 'demo-04',
      ville: 'Saint-Pierre-Quiberon',
      spot: 'Port Blanc (Côte Sauvage)',
      waterman: 'Maëlle Le Goff',
      date: '2026-04-05',
      heureDebut: '10:00',
      heureFin: '11:30',
      duree: '01:30',
      dureeMinutes: 90,
      frequentation: { baigneurs: 3, nautiques: 19, bateauxPeche: 3, bateauxLoisir: 1, bateauxVoile: 2 },
      produits: ['Crème hydratante', 'Parfum / déodorant'],
      observations: 'Présence d’algues vertes éparses dans la crique sud.',
      createdAt: '2026-04-05T11:40:00.000Z',
    },
    {
      id: 'demo-05',
      ville: 'Biarritz',
      spot: 'Côte des Basques',
      waterman: 'Inès Larralde',
      date: '2026-05-02',
      heureDebut: '08:00',
      heureFin: '10:00',
      duree: '02:00',
      dureeMinutes: 120,
      frequentation: { baigneurs: 8, nautiques: 34, bateauxPeche: 1, bateauxLoisir: 2, bateauxVoile: 1 },
      produits: ['Crème solaire', 'Parfum / déodorant', 'Maquillage'],
      observations: 'Forte fréquentation dès le matin, eau légèrement trouble près de la falaise.',
      createdAt: '2026-05-02T10:15:00.000Z',
    },
    {
      id: 'demo-06',
      ville: 'Palavas-les-Flots',
      spot: 'Rive Gauche',
      waterman: 'Hugo Fabre',
      date: '2026-05-23',
      heureDebut: '15:00',
      heureFin: '16:45',
      duree: '01:45',
      dureeMinutes: 105,
      frequentation: { baigneurs: 25, nautiques: 27, bateauxPeche: 2, bateauxLoisir: 6, bateauxVoile: 4 },
      produits: ['Crème solaire', 'Essence'],
      observations: 'Légère irisation à la surface près du chenal de sortie des bateaux.',
      createdAt: '2026-05-23T17:00:00.000Z',
    },
    {
      id: 'demo-07',
      ville: 'Hossegor',
      spot: 'La Gravière',
      waterman: 'Lucas Martin',
      date: '2026-06-15',
      heureDebut: '07:30',
      heureFin: '09:15',
      duree: '01:45',
      dureeMinutes: 105,
      frequentation: { baigneurs: 10, nautiques: 31, bateauxPeche: 1, bateauxLoisir: 2, bateauxVoile: 0 },
      produits: ['Crème solaire', 'Crème hydratante'],
      observations: 'Eau propre, quelques débris de filets de pêche sur le haut de plage.',
      createdAt: '2026-06-15T09:20:00.000Z',
    },
    {
      id: 'demo-08',
      ville: 'Carcans',
      spot: 'Carcans Plage',
      waterman: 'Chloé Dupuis',
      date: '2026-07-11',
      heureDebut: '16:30',
      heureFin: '18:30',
      duree: '02:00',
      dureeMinutes: 120,
      frequentation: { baigneurs: 65, nautiques: 42, bateauxPeche: 0, bateauxLoisir: 3, bateauxVoile: 1 },
      produits: ['Crème solaire', 'Parfum / déodorant', 'Crème hydratante'],
      observations: 'Pleine saison : pellicule huileuse visible dans la zone de baignade.',
      createdAt: '2026-07-11T18:45:00.000Z',
    },
    {
      id: 'demo-09',
      ville: 'Biarritz',
      spot: 'Côte des Basques',
      waterman: 'Jules Etcheverry',
      date: '2026-08-03',
      heureDebut: '07:45',
      heureFin: '09:30',
      duree: '01:45',
      dureeMinutes: 105,
      frequentation: { baigneurs: 40, nautiques: 55, bateauxPeche: 1, bateauxLoisir: 5, bateauxVoile: 2 },
      produits: ['Crème solaire'],
      observations: 'Très forte affluence estivale, bonne visibilité mais emballages plastiques sur le sable.',
      createdAt: '2026-08-03T09:40:00.000Z',
    },
    {
      id: 'demo-10',
      ville: 'Palavas-les-Flots',
      spot: 'Rive Gauche',
      waterman: 'Nora Benali',
      date: '2026-08-22',
      heureDebut: '17:00',
      heureFin: '18:15',
      duree: '01:15',
      dureeMinutes: 75,
      frequentation: { baigneurs: 48, nautiques: 24, bateauxPeche: 1, bateauxLoisir: 9, bateauxVoile: 5 },
      produits: ['Crème solaire', 'Maquillage', 'Parfum / déodorant'],
      observations: 'Beaucoup de bateaux à moteur au large, eau chaude et un peu trouble.',
      createdAt: '2026-08-22T18:25:00.000Z',
    },
    {
      id: 'demo-11',
      ville: 'Saint-Pierre-Quiberon',
      spot: 'Port Blanc (Côte Sauvage)',
      waterman: 'Yannick Kerjean',
      date: '2026-09-12',
      heureDebut: '13:15',
      heureFin: '15:00',
      duree: '01:45',
      dureeMinutes: 105,
      frequentation: { baigneurs: 6, nautiques: 26, bateauxPeche: 2, bateauxLoisir: 2, bateauxVoile: 3 },
      produits: ['Crème solaire', 'Peintures'],
      observations: 'Nettoyage de coque observé au mouillage voisin, eau globalement claire.',
      createdAt: '2026-09-12T15:10:00.000Z',
    },
    {
      id: 'demo-12',
      ville: 'Hossegor',
      spot: 'La Gravière',
      waterman: 'Camille Moreau',
      date: '2026-10-04',
      heureDebut: '09:30',
      heureFin: '11:30',
      duree: '02:00',
      dureeMinutes: 120,
      frequentation: { baigneurs: 5, nautiques: 38, bateauxPeche: 2, bateauxLoisir: 1, bateauxVoile: 0 },
      produits: ['Crème hydratante', 'Autre'],
      observations: 'Après de fortes pluies : eau marron à l’embouchure, odeur de ruissellement.',
      createdAt: '2026-10-04T11:40:00.000Z',
    },
    {
      id: 'demo-13',
      ville: 'Carcans',
      spot: 'Carcans Plage',
      waterman: 'Antoine Girard',
      date: '2026-10-25',
      heureDebut: '14:00',
      heureFin: '15:20',
      duree: '01:20',
      dureeMinutes: 80,
      frequentation: { baigneurs: 2, nautiques: 15, bateauxPeche: 0, bateauxLoisir: 0, bateauxVoile: 0 },
      produits: ['Engrais / pesticides', 'Essence'],
      observations: 'Jardinage et tondeuse le matin avant la session ; beaucoup de bois flotté et cordages.',
      createdAt: '2026-10-25T15:30:00.000Z',
    },
    {
      id: 'demo-14',
      ville: 'Biarritz',
      spot: 'Côte des Basques',
      waterman: 'Inès Larralde',
      date: '2026-11-11',
      heureDebut: '10:30',
      heureFin: '12:00',
      duree: '01:30',
      dureeMinutes: 90,
      frequentation: { baigneurs: 3, nautiques: 21, bateauxPeche: 1, bateauxLoisir: 0, bateauxVoile: 1 },
      produits: ['Crème hydratante', 'Cigarette'],
      observations: 'Session d’automne propre, ramassage de 3 bouteilles plastiques en sortant.',
      createdAt: '2026-11-11T12:15:00.000Z',
    },
    {
      id: 'demo-15',
      ville: 'Hossegor',
      spot: 'La Gravière',
      waterman: 'Jules Etcheverry',
      date: '2026-11-29',
      heureDebut: '08:45',
      heureFin: '10:15',
      duree: '01:30',
      dureeMinutes: 90,
      frequentation: { baigneurs: 1, nautiques: 18, bateauxPeche: 2, bateauxLoisir: 0, bateauxVoile: 0 },
      produits: ['Crème hydratante'],
      observations: 'Eau fraîche à 14°C, houle propre, présence de granulés plastiques industriels (larmes de sirène).',
      createdAt: '2026-11-29T10:25:00.000Z',
    },
  ];

  // Convertit une durée "hh:mm" en minutes
  function parseDurationToMinutes(hhmm) {
    if (!hhmm || typeof hhmm !== 'string' || !hhmm.includes(':')) {
      return 0;
    }
    const parts = hhmm.split(':');
    const hours = parseInt(parts[0], 10);
    const minutes = parseInt(parts[1], 10);
    if (Number.isNaN(hours) || Number.isNaN(minutes)) {
      return 0;
    }
    return Math.max(0, hours * 60 + minutes);
  }

  // Formate un nombre de minutes en "hh:mm"
  function formatDurationHHMM(totalMinutes) {
    const safeMinutes = Math.max(0, Math.round(totalMinutes || 0));
    const hours = Math.floor(safeMinutes / 60);
    const mins = safeMinutes % 60;
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
  }

  // Calcule la durée "hh:mm" entre deux heures "HH:MM"
  function computeDuration(startHHMM, endHHMM) {
    if (!startHHMM || !endHHMM) return '00:00';
    const startMins = parseDurationToMinutes(startHHMM);
    let endMins = parseDurationToMinutes(endHHMM);
    if (endMins < startMins) {
      endMins += 24 * 60; // Gère le passage minuit si besoin
    }
    return formatDurationHHMM(endMins - startMins);
  }

  // Initialise localStorage au premier chargement avec les données de démo
  function initStorage() {
    try {
      if (!localStorage.getItem(STORAGE_KEYS.SPOTS)) {
        localStorage.setItem(STORAGE_KEYS.SPOTS, JSON.stringify(DEFAULT_SPOTS));
      }
      if (!localStorage.getItem(STORAGE_KEYS.INITIALIZED)) {
        localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(DEFAULT_SESSIONS));
        localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
      } else if (!localStorage.getItem(STORAGE_KEYS.SESSIONS)) {
        localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify([]));
      }
    } catch (error) {
      console.error('Erreur lors de l’initialisation du localStorage :', error);
    }
  }

  // Lit la liste des spots
  function getSpots() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SPOTS);
      return raw ? JSON.parse(raw) : DEFAULT_SPOTS.slice();
    } catch (error) {
      console.error('Erreur lecture spots :', error);
      return DEFAULT_SPOTS.slice();
    }
  }

  // Lit la liste des sessions (triées de la plus récente à la plus ancienne)
  function getSessions() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SESSIONS);
      const list = raw ? JSON.parse(raw) : [];
      return list.sort((a, b) => {
        const keyA = `${a.date || ''}T${a.heureDebut || '00:00'}`;
        const keyB = `${b.date || ''}T${b.heureDebut || '00:00'}`;
        return keyB.localeCompare(keyA);
      });
    } catch (error) {
      console.error('Erreur lecture sessions :', error);
      return [];
    }
  }

  // Ajoute une nouvelle session dans localStorage
  function addSession(sessionData) {
    const sessions = getSessions();
    const duree = sessionData.duree || computeDuration(sessionData.heureDebut, sessionData.heureFin);
    const dureeMinutes =
      typeof sessionData.dureeMinutes === 'number'
        ? sessionData.dureeMinutes
        : parseDurationToMinutes(duree);

    const newSession = {
      id: `sess-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      ville: (sessionData.ville || '').trim(),
      spot: (sessionData.spot || '').trim(),
      waterman: (sessionData.waterman || '').trim(),
      date: sessionData.date || '',
      heureDebut: sessionData.heureDebut || '',
      heureFin: sessionData.heureFin || '',
      duree: duree,
      dureeMinutes: dureeMinutes,
      frequentation: {
        baigneurs: Number(sessionData.frequentation?.baigneurs) || 0,
        nautiques: Number(sessionData.frequentation?.nautiques) || 0,
        bateauxPeche: Number(sessionData.frequentation?.bateauxPeche) || 0,
        bateauxLoisir: Number(sessionData.frequentation?.bateauxLoisir) || 0,
        bateauxVoile: Number(sessionData.frequentation?.bateauxVoile) || 0,
      },
      produits: Array.isArray(sessionData.produits) ? sessionData.produits : [],
      observations: (sessionData.observations || '').trim(),
      createdAt: new Date().toISOString(),
    };

    sessions.unshift(newSession);
    localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(sessions));
    return newSession;
  }

  // Réinitialise les données avec le jeu de démonstration
  function resetDemoData() {
    localStorage.setItem(STORAGE_KEYS.SPOTS, JSON.stringify(DEFAULT_SPOTS));
    localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(DEFAULT_SESSIONS));
    localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
    return getSessions();
  }

  // Vide toutes les sessions enregistrées
  function clearAllSessions() {
    localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify([]));
  }

  // Échappe proprement une valeur pour CSV (séparateur ;)
  function escapeCSVValue(value) {
    const str = String(value ?? '');
    if (str.includes(';') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  // Construit le contenu CSV complet (compatible Excel FR avec BOM UTF-8 et ;)
  function buildCSVString(sessions) {
    const headers = [
      'ID',
      'Date',
      'Heure début',
      'Heure fin',
      'Durée (hh:mm)',
      'Durée (min)',
      'Ville',
      'Spot',
      'Waterman',
      'Baigneurs',
      'Activités nautiques',
      'Bateaux pêche',
      'Bateaux loisir',
      'Bateaux voile',
      'Produits utilisés',
      'Observations',
    ];

    const rows = sessions.map((s) => {
      const freq = s.frequentation || {};
      const produits = Array.isArray(s.produits) ? s.produits.join(', ') : '';
      return [
        s.id,
        s.date,
        s.heureDebut,
        s.heureFin,
        s.duree,
        s.dureeMinutes ?? parseDurationToMinutes(s.duree),
        s.ville,
        s.spot,
        s.waterman,
        freq.baigneurs ?? 0,
        freq.nautiques ?? 0,
        freq.bateauxPeche ?? 0,
        freq.bateauxLoisir ?? 0,
        freq.bateauxVoile ?? 0,
        produits,
        s.observations || '',
      ]
        .map(escapeCSVValue)
        .join(';');
    });

    return '\uFEFF' + [headers.map(escapeCSVValue).join(';'), ...rows].join('\r\n');
  }

  // Construit le contenu JSON formaté
  function buildJSONString(sessions) {
    return JSON.stringify(
      {
        projet: 'Jules - Surfrider Foundation Europe',
        exportDate: new Date().toISOString(),
        totalSessions: sessions.length,
        sessions: sessions,
      },
      null,
      2
    );
  }

  // Déclenche le téléchargement d'un fichier texte côté navigateur
  function triggerDownload(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // Exporte toutes les sessions en .csv
  function exportSessionsCSV() {
    const sessions = getSessions();
    const csvContent = buildCSVString(sessions);
    const dateTag = new Date().toISOString().slice(0, 10);
    triggerDownload(`jules-sessions-surfrider-${dateTag}.csv`, csvContent, 'text/csv;charset=utf-8;');
    return csvContent;
  }

  // Exporte toutes les sessions en .json
  function exportSessionsJSON() {
    const sessions = getSessions();
    const jsonContent = buildJSONString(sessions);
    const dateTag = new Date().toISOString().slice(0, 10);
    triggerDownload(
      `jules-sessions-surfrider-${dateTag}.json`,
      jsonContent,
      'application/json;charset=utf-8;'
    );
    return jsonContent;
  }

  // Gestion d'un brouillon de session (ex. transmis par le chronomètre)
  function saveSessionDraft(draft) {
    localStorage.setItem(STORAGE_KEYS.DRAFT_SESSION, JSON.stringify(draft));
  }

  function consumeSessionDraft() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.DRAFT_SESSION);
      if (!raw) return null;
      localStorage.removeItem(STORAGE_KEYS.DRAFT_SESSION);
      return JSON.parse(raw);
    } catch (error) {
      return null;
    }
  }

  // Initialisation automatique au chargement du script
  initStorage();

  // Exposition globale pour les autres scripts JS natifs
  window.JulesData = {
    STORAGE_KEYS,
    PRODUITS_LIST,
    initStorage,
    getSpots,
    getSessions,
    addSession,
    resetDemoData,
    clearAllSessions,
    parseDurationToMinutes,
    formatDurationHHMM,
    computeDuration,
    buildCSVString,
    buildJSONString,
    exportSessionsCSV,
    exportSessionsJSON,
    saveSessionDraft,
    consumeSessionDraft,
  };
})();
