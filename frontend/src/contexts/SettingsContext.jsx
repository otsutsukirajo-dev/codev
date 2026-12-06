import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

const SettingsContext = createContext(null);
const LANGUAGES = ['fr', 'mg', 'en'];

const translations = {
  mg: {
    'Connexion': 'Hiditra',
    'Se connecter': 'Hiditra',
    'Connexion…': 'Miditra…',
    'Créer un compte client': 'Mamorona kaontin’ny mpanjifa',
    'Créer mon compte': 'Mamorona ny kaontiko',
    'Création…': 'Mamorona…',
    'Adresse courriel': 'Adiresy mailaka',
    'Mot de passe': 'Tenimiafina',
    'Mot de passe oublié ?': 'Adino ny tenimiafina?',
    'Nom complet': 'Anarana feno',
    'Afficher le mot de passe': 'Asehoy ny tenimiafina',
    'Masquer le mot de passe': 'Afeno ny tenimiafina',
    'HEUREUX DE VOUS REVOIR': 'FALY MAHAZO ANAO INDRAY',
    'Connectez-vous pour retrouver votre espace.': 'Midira mba hahafahanao mampiasa ny kaontinao.',
    'VOTRE ESPACE PERSONNEL': 'NY KAONTINAO MANOKANA',
    'Quelques informations suffisent pour commencer.': 'Mila fampahalalana vitsivitsy fotsiny vao manomboka.',
    '12 caractères minimum': 'Litera 12 farafahakeliny',
    'Les comptes professionnels sont créés et autorisés par l’administration.': 'Ny kaontin’ny mpiasa matihanina dia foronin’ny mpitantana ary ankatoaviny.',
    'Votre espace est protégé par une session sécurisée.': 'Voaaro amin’ny fidirana azo antoka ny kaontinao.',
    'Vos informations sont utilisées pour créer votre espace Tohana.': 'Ampiasaina hamoronana ny kaontinao Tohana ny mombamomba anao.',
    'Pas encore de compte ?': 'Mbola tsy manana kaonty?',
    'Vous avez déjà un compte ?': 'Efa manana kaonty ve ianao?',
    'Se connecter': 'Hiditra',
    'Préférences': 'Safidy',
    'Langue de l’application': 'Fitenin’ny rindranasa',
    'Choisir la langue': 'Safidio ny fiteny',
    'Français': 'Frantsay',
    'Malagasy': 'Malagasy',
    'Mode clair': 'Endrika mazava',
    'Mode sombre': 'Endrika maizina',
    'Activer le mode clair': 'Alefaso ny endrika mazava',
    'Activer le mode sombre': 'Alefaso ny endrika maizina',
    'Tableau de bord': 'Tabilao fitantanana',
    'Profil': 'Mombamomba',
    'Déconnexion': 'Hivoaka',
    'Déconnexion…': 'Mivoaka…',
    'Notifications': 'Fampandrenesana',
    'Messages': 'Hafatra',
    'Historique': 'Tantara',
    'Paramètres': 'Fikirana',
    'Rechercher': 'Hitady',
    'Enregistrer': 'Tehirizo',
    'Annuler': 'Aoka ihany',
    'Modifier': 'Hanova',
    'Supprimer': 'Fafao',
    'Confirmer': 'Hamafiso',
    'Fermer': 'Hidio',
    'Retour': 'Hiverina',
    'Chargement…': 'Eo am-pamatrarana…',
    'Aucun résultat': 'Tsy misy valiny',
    'Voir tout': 'Jereo daholo',
    'Accueil': 'Fandraisana',
    'Demandes': 'Fangatahana',
    'Interventions': 'Asa atao',
    'Disponibilités': 'Fotoana malalaka',
    'Planning': 'Fandaharam-potoana',
    'Clients': 'Mpanjifa',
    'Professionnels': 'Mpiasa matihanina',
    'Administration': 'Fitantanana',
    'Statistiques': 'Antontan’isa',
    'Catégories': 'Sokajy',
    'Contrats': 'Fifanarahana',
    'Créer une demande': 'Hamorona fangatahana',
    'Trouver un professionnel': 'Mitady mpiasa matihanina',
    'Bienvenue': 'Tongasoa',
    'Bienvenue !': 'Tongasoa!',
    'Aucun élément pour le moment.': 'Tsy misy eto aloha.',
    'Erreur': 'Hadisoana',
    'Succès': 'Vita soa aman-tsara',
    'Adresse e-mail': 'Adiresy mailaka',
    'Téléphone': 'Finday',
    'Description': 'Mombamomba',
    'Date': 'Daty',
    'Statut': 'Sata',
    'Actions': 'Asa',
    'En attente': 'Miandry',
    'Acceptée': 'Ekena',
    'Refusée': 'Lavina',
    'Terminée': 'Vita',
    'Annulée': 'Nofoanana',
    'Français / Malagasy': 'Frantsay / Malagasy',
    'Vérification de la session…': 'Fanamarinana ny fidirana…',
    'ANALYSE DES DEMANDES': 'FANDINIHANA NY FANGATAHANA',
    'Activité globale': 'Asa rehetra',
    'Consulter les données en tableau': 'Hijery ny angona anaty tabilao',
    'Nombre de demandes par service et par période': 'Isan’ny fangatahana isaky ny tolotra sy fe-potoana',
    'Période': 'Fe-potoana',
    'Total': 'Fitambarany',
    'Source : demandes récentes retournées par l’API (maximum 100).': 'Loharano: fangatahana farany avy amin’ny API (100 farafahabetsany).',
    'ÉCHANGES PRIVÉS': 'HAFATRA MANOKANA',
    'Conversations': 'Resaka',
    'En direct': 'Mivantana',
    'Mode actualisation': 'Fomba fanavaozana',
    'Chargement des conversations…': 'Famenoana ny resaka…',
    'Démarrer la conversation': 'Hanomboka resaka',
    'Aucune conversation pour le moment.': 'Tsy mbola misy resaka.',
    'Une conversation s’ouvre quand une invitation de service est acceptée.': 'Misokatra ny resaka rehefa ekena ny fanasana hanao asa.',
    'Chargement des messages…': 'Famenoana ny hafatra…',
    'Aucun message. Vous pouvez commencer la conversation.': 'Tsy mbola misy hafatra. Afaka manomboka resaka ianao.',
    'Votre message': 'Ny hafatrao',
    'Envoyer': 'Alefaso',
    'Envoi…': 'Eo am-pandefasana…',
    'Sélectionnez une conversation pour afficher les messages.': 'Misafidiana resaka iray hijerena ny hafatra.',
    'UNE PLATEFORME INCLUSIVE': 'SEHATRA HO AN’NY REHETRA',
    'Un accompagnement adapté,': 'Fanohanana mifanaraka amin’ny filàna,',
    'à chaque étape.': 'isaky ny dingana.',
    'Un espace simple et sécurisé pour accéder aux services, aux professionnels et aux missions qui vous correspondent.': 'Sehatra tsotra sy azo antoka hahazoana tolotra, mpiasa matihanina ary asa mifanaraka aminao.',
    'Des services adaptés': 'Tolotra mifanaraka amin’ny filàna',
    'Transport, accompagnement et interprétation.': 'Fitaterana, fanampiana ary fandikan-teny.',
    'Des échanges protégés': 'Fifandraisana voaaro',
    'Un espace organisé selon votre rôle.': 'Sehatra voalamina araka ny andraikitrao.',
    'Ensemble vers un monde plus inclusif.': 'Miara-miasa ho amin’ny tontolo iray mandray ny rehetra.',
    'Client': 'Mpanjifa',
    'Admin': 'Mpitantana',
    'Cette fonctionnalité est prévue, mais n’est pas encore développée.': 'Efa voaomana ity endri-javatra ity saingy mbola tsy novolavolaina.',
    'Aller au contenu principal': 'Hankany amin’ny votoaty fototra',
    'VOTRE ESPACE': 'NY SEHATRANAO',
    'L’inclusion, notre priorité.': 'Ny fampidirana ny rehetra no laharam-pahamehanay.',
    'Ensemble, avançons à votre rythme.': 'Miara-mandroso araka ny hafainganam-pandehanao.',
    'Besoin d’aide ?': 'Mila fanampiana ve ianao?',
    'Rechercher un service ou un professionnel': 'Mitady tolotra na mpiasa matihanina',
    'Chargement de votre espace…': 'Famenoana ny kaontinao…',
    'VOTRE ESPACE, VOTRE RYTHME': 'NY SEHATRANAO, NY HAFANANAO',
    'Des services adaptés et des professionnels de confiance pour vous accompagner au quotidien.': 'Tolotra mifanaraka aminao sy mpiasa matihanina azo itokisana hanampy anao isan’andro.',
    'Découvrir les services': 'Hijery ny tolotra',
    'Mes demandes': 'Ny fangatahako',
    'en cours': 'eo am-panaovana',
    'Invitations': 'Fanasana',
    'en attente de réponse': 'miandry valiny',
    'avec vos professionnels': 'miaraka amin’ny mpiasa matihanina',
    'À venir': 'Ho avy',
    'dans votre planning': 'ao amin’ny fandaharam-potoananao',
    'SERVICES D’ACCOMPAGNEMENT': 'TOLOTRA FANAMPIANA',
    'De quoi avez-vous besoin ?': 'Inona no ilainao?',
    'Tout voir': 'Hijery daholo',
    'Demander': 'Hangataka',
    'Aucun service ne correspond à « {search} ».': 'Tsy misy tolotra mifanaraka amin’ny « {search} ».',
    'Mon espace client': 'Ny kaontiko mpanjifa',
    'Trouver un professionnel': 'Mitady mpiasa matihanina',
    'Créer une demande': 'Mamorona fangatahana',
    'Demandes de service': 'Fangatahana tolotra',
    'Mes invitations': 'Ny fanasako',
    'Mes contrats': 'Ny fifanarahana',
    'Mes réclamations': 'Ny fitarainako',
    'Suivi': 'Fanaraha-maso',
    'Historique des demandes': 'Tantaran’ny fangatahana',
    'Gestion des clients': 'Fitantanana ny mpanjifa',
    'Gestion des professionnels': 'Fitantanana ny mpiasa matihanina',
    'Gestion des demandes': 'Fitantanana ny fangatahana',
    'Gestion des interventions': 'Fitantanana ny asa',
    'Gestion des contrats': 'Fitantanana ny fifanarahana',
    'Gestion des catégories': 'Fitantanana ny sokajy',
    'Nouvelle demande': 'Fangatahana vaovao',
    'Ajouter': 'Hanampy',
    'Créer': 'Hamorona',
    'Enregistrer les modifications': 'Tehirizo ny fanovana',
    'Aucun professionnel trouvé.': 'Tsy nahitana mpiasa matihanina.',
    'Aucune demande pour le moment.': 'Tsy mbola misy fangatahana.',
    'Aucune notification.': 'Tsy misy fampandrenesana.',
    'Aucun résultat trouvé.': 'Tsy nahitana valiny.',
    'En attente': 'Miandry',
    'Acceptée': 'Ekena',
    'Refusée': 'Lavina',
    'Terminée': 'Vita',
    'Annulée': 'Nofoanana',
    'Transport': 'Fitaterana',
    'Sécurité': 'Fiarovana',
    'Interprétation': 'Fandikan-teny',
    'Nom': 'Anarana',
    'Téléphone': 'Finday',
    'Adresse': 'Adiresy',
    'Description': 'Mombamomba',
    'Date': 'Daty',
    'Statut': 'Sata',
    'Actions': 'Asa',
    'Voir les détails': 'Hijery ny antsipiriany',
    'Accepter': 'Ekeo',
    'Refuser': 'Lavina',
    'Confirmer': 'Hamafiso',
    'Fermer': 'Hidio',
    'Retour': 'Hiverina',
    'Réessayer': 'Andramo indray',
    'Enregistrer': 'Tehirizo',
    'Annuler': 'Aoka ihany',
    'Modifier': 'Hanova',
    'Supprimer': 'Fafao',
    'Voir tout': 'Hijery daholo',
    'Bienvenue': 'Tongasoa',
    'Bienvenue !': 'Tongasoa!',
    'Erreur lors du chargement des données.': 'Nisy hadisoana teo am-pamenoana ny angona.',
    'Aucune donnée disponible.': 'Tsy misy angona azo ampiasaina.',
  },
  en: {
    'Connexion': 'Sign in',
    'Se connecter': 'Sign in',
    'Connexion…': 'Signing in…',
    'Créer un compte client': 'Create a client account',
    'Créer mon compte': 'Create my account',
    'Création…': 'Creating…',
    'Adresse courriel': 'Email address',
    'Mot de passe': 'Password',
    'Mot de passe oublié ?': 'Forgot password?',
    'Nom complet': 'Full name',
    'Afficher le mot de passe': 'Show password',
    'Masquer le mot de passe': 'Hide password',
    'Connectez-vous pour retrouver votre espace.': 'Sign in to access your account.',
    'Quelques informations suffisent pour commencer.': 'A few details are all you need to get started.',
    'Notifications': 'Notifications',
    'Messages': 'Messages',
    'Historique': 'History',
    'Paramètres': 'Settings',
    'Enregistrer': 'Save',
    'Annuler': 'Cancel',
    'Modifier': 'Edit',
    'Supprimer': 'Delete',
    'Fermer': 'Close',
    'Retour': 'Back',
    'Chargement…': 'Loading…',
    'Tableau de bord': 'Dashboard',
    'Profil': 'Profile',
    'Déconnexion': 'Sign out',
    'Demandes': 'Requests',
    'Interventions': 'Jobs',
    'Clients': 'Clients',
    'Professionnels': 'Professionals',
    'Administration': 'Administration',
    'Statistiques': 'Statistics',
    'Contrats': 'Contracts',
  },
};

function readPreference(key, fallback) {
  try {
    return localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

const originalTextNodes = new WeakMap();
const originalAttributes = new WeakMap();

function translateDocument(language) {
  const dictionary = translations[language] || {};

  const translateNode = (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const original = originalTextNodes.get(node) ?? node.nodeValue;
      if (!original || !original.trim()) return;
      if (!originalTextNodes.has(node)) originalTextNodes.set(node, original);
      const leading = original.match(/^\s*/)?.[0] ?? '';
      const trailing = original.match(/\s*$/)?.[0] ?? '';
      const key = original.trim();
      const translated = dictionary[key];
      const next = language === 'fr' ? original : (translated ? `${leading}${translated}${trailing}` : original);
      if (node.nodeValue !== next) node.nodeValue = next;
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    for (const attribute of ['placeholder', 'title', 'aria-label']) {
      let stored = originalAttributes.get(node);
      if (!stored) { stored = {}; originalAttributes.set(node, stored); }
      const value = stored[attribute] ?? node.getAttribute(attribute);
      if (value !== null && value !== undefined) {
        stored[attribute] = value;
        const next = language === 'fr' ? value : (dictionary[value] || value);
        if (node.getAttribute(attribute) !== next) node.setAttribute(attribute, next);
      }
    }
    node.childNodes.forEach(translateNode);
  };

  translateNode(document.body);
  const observer = new MutationObserver((records) => {
    records.forEach((record) => {
      if (record.type === 'characterData') translateNode(record.target);
      record.addedNodes?.forEach(translateNode);
      if (record.type === 'attributes') translateNode(record.target);
    });
  });
  observer.observe(document.body, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['placeholder', 'title', 'aria-label'],
  });
  return () => observer.disconnect();
}

export function SettingsProvider({ children }) {
  const [theme, setThemeState] = useState(() => readPreference('tohana-theme', 'light'));
  const [language, setLanguageState] = useState(() => {
    const saved = readPreference('tohana-language', 'fr');
    return LANGUAGES.includes(saved) ? saved : 'fr';
  });

  const setTheme = useCallback((value) => {
    if (['light', 'dark'].includes(value)) setThemeState(value);
  }, []);
  const setLanguage = useCallback((value) => {
    if (LANGUAGES.includes(value)) setLanguageState(value);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;
    try { localStorage.setItem('tohana-theme', theme); } catch { /* stockage facultatif */ }
  }, [theme]);

  useEffect(() => {
    try { localStorage.setItem('tohana-language', language); } catch { /* stockage facultatif */ }
    return translateDocument(language);
  }, [language]);

  const value = useMemo(() => ({ theme, language, setTheme, setLanguage }), [
    theme, language, setTheme, setLanguage,
  ]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings doit être utilisé dans SettingsProvider.');
  return context;
}
