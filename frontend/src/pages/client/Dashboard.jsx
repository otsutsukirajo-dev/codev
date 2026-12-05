import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  CalendarCheck,
  CalendarDays,
  CarFront,
  Check,
  Clock3,
  FileText,
  Headphones,
  HeartHandshake,
  Home,
  Languages,
  Lightbulb,
  LogOut,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Send,
  UserRound,
  X,
} from 'lucide-react';
import MessagingPanel from '../../components/messaging/MessagingPanel.jsx';
import { useAuthContext } from '../../contexts/AuthContext.jsx';
import { apiRequest } from '../../services/api.js';

const services = [
  { id: 'transport', title: 'Transport adapté', description: 'Un trajet confortable, pensé pour vous.', icon: CarFront, color: 'mint' },
  { id: 'security', title: 'Accompagnement', description: 'Un professionnel à vos côtés, en toute confiance.', icon: ShieldCheck, color: 'lavender' },
  { id: 'interpretation', title: 'Interprétation', description: 'Échangez librement, dans votre langue.', icon: Languages, color: 'peach' },
];

const navigation = [
  { label: 'Accueil', icon: Home },
  { label: 'Mes demandes', icon: FileText },
  { label: 'Mes invitations', icon: Send },
  { label: 'Messages', icon: MessageCircle },
  { label: 'Mon planning', icon: CalendarDays },
  { label: 'Profil', icon: UserRound },
  { label: 'Paramètres', icon: Settings },
];

const clientTips = [
  {
    title: 'Une demande claire facilite votre accompagnement',
    description: 'Précisez le lieu, l’horaire et vos besoins pour aider le professionnel à bien préparer sa venue.',
  },
  {
    title: 'Suivez vos invitations en un seul endroit',
    description: 'Retrouvez le statut de chaque professionnel contacté dans la rubrique Mes invitations.',
  },
  {
    title: 'Échangez en toute confidentialité',
    description: 'Une conversation privée s’ouvre dès qu’un professionnel accepte votre invitation.',
  },
];

const requestStatusLabels = {
  pending: 'En attente',
  accepted: 'Acceptée',
  declined: 'Refusée',
  cancelled: 'Annulée',
};

function getLocalDateTimeMinimum() {
  const date = new Date(Date.now() + 60_000);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

function formatRequestedDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date à confirmer';
  return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'full', timeStyle: 'short' }).format(date);
}

function ClientPageHeader({ kicker, title, description, titleId, children }) {
  return (
    <header className="client-subpage-header">
      <div>
        <span className="section-kicker">{kicker}</span>
        <h1 id={titleId}>{title}</h1>
        <p>{description}</p>
      </div>
      {children && <div className="client-subpage-header-action">{children}</div>}
    </header>
  );
}

function ClientSummaryMetrics({ items, label }) {
  return (
    <section className="client-section-metrics" aria-label={label}>
      {items.map(({ title, value, icon: Icon, detail }) => (
        <article className="client-section-metric" key={title}>
          <span><Icon size={18} /></span>
          <div><small>{title}</small><strong>{value}</strong>{detail && <em>{detail}</em>}</div>
        </article>
      ))}
    </section>
  );
}

function ClientDashboard() {
  const [activeNav, setActiveNav] = useState('Accueil');
  const [serviceFilter, setServiceFilter] = useState('tous');
  const [requestStatusFilter, setRequestStatusFilter] = useState('all');
  const [requestSearch, setRequestSearch] = useState('');
  const [isRequestOpen, setIsRequestOpen] = useState(false);
  const [selectedProfessional, setSelectedProfessional] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [requestSent, setRequestSent] = useState(false);
  const [isSubmittingRequest, setIsSubmittingRequest] = useState(false);
  const [invitingWorkerId, setInvitingWorkerId] = useState(null);
  const [search, setSearch] = useState('');
  const [workers, setWorkers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [conversationCount, setConversationCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [activeTip, setActiveTip] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);
  const modalRef = useRef(null);
  const professionalModalRef = useRef(null);
  const { user, signOut } = useAuthContext();
  const navigate = useNavigate();
  const today = new Date();
  const isClientAccount = user?.role === 'client';

  async function loadClientData() {
    try {
      const [workerList, requestList, invitationList, conversationList] = await Promise.all([
        apiRequest('/workers'),
        apiRequest('/requests'),
        apiRequest('/invitations'),
        apiRequest('/conversations'),
      ]);
      setWorkers(workerList);
      setRequests(requestList);
      setInvitations(invitationList);
      setConversationCount(conversationList.length);
      setError('');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadClientData();
  }, []);

  useEffect(() => {
    if (!isRequestOpen) return undefined;

    const previousFocus = document.activeElement;
    const modal = modalRef.current;
    const focusableElements = modal?.querySelectorAll('button, input, select, textarea, [href], [tabindex]:not([tabindex="-1"])');
    const firstFocusable = focusableElements?.[0];
    const lastFocusable = focusableElements?.[focusableElements.length - 1];
    firstFocusable?.focus();

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsRequestOpen(false);
      } else if (event.key === 'Tab' && focusableElements?.length) {
        if (event.shiftKey && document.activeElement === firstFocusable) {
          event.preventDefault();
          lastFocusable.focus();
        } else if (!event.shiftKey && document.activeElement === lastFocusable) {
          event.preventDefault();
          firstFocusable.focus();
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previousFocus?.focus?.();
    };
  }, [isRequestOpen]);

  useEffect(() => {
    if (!selectedProfessional) return undefined;

    const previousFocus = document.activeElement;
    const modal = professionalModalRef.current;
    const focusableElements = modal?.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])');
    const firstFocusable = focusableElements?.[0];
    const lastFocusable = focusableElements?.[focusableElements.length - 1];
    firstFocusable?.focus();

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setSelectedProfessional(null);
      } else if (event.key === 'Tab' && focusableElements?.length) {
        if (event.shiftKey && document.activeElement === firstFocusable) {
          event.preventDefault();
          lastFocusable.focus();
        } else if (!event.shiftKey && document.activeElement === lastFocusable) {
          event.preventDefault();
          firstFocusable.focus();
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previousFocus?.focus?.();
    };
  }, [selectedProfessional]);

  const normalizedSearch = search.trim().toLocaleLowerCase('fr-FR');
  const visibleServices = services.filter((service) => !normalizedSearch
    || `${service.title} ${service.description}`.toLocaleLowerCase('fr-FR').includes(normalizedSearch));
  const formattedWorkers = workers.map((worker) => ({
    ...worker,
    isDemo: worker.is_demo === true,
    name: worker.full_name,
    role: services.find((service) => service.id === worker.category)?.title ?? worker.category,
    service: worker.category,
    initials: worker.full_name.split(' ').map((part) => part[0]).join('').slice(0, 2),
    color: worker.category === 'transport' ? 'blue' : worker.category === 'security' ? 'rose' : 'gold',
    distance: worker.service_area || 'Secteur à préciser',
    next: worker.languages?.length ? worker.languages.join(', ') : 'Langues à préciser',
    transportDetails: worker.category === 'transport' ? [
      worker.vehicle_type,
      worker.wheelchair_access ? 'Accès fauteuil roulant' : null,
      worker.passenger_capacity ? `${worker.passenger_capacity} passagers` : null,
      worker.experience_years !== null && worker.experience_years !== undefined
        ? `${worker.experience_years} ans d’expérience`
        : null,
    ].filter(Boolean) : [],
  }));
  const filteredProfessionals = formattedWorkers.filter((person) => {
    const matchesService = serviceFilter === 'tous' || person.service === serviceFilter;
    const matchesSearch = `${person.name} ${person.role} ${person.distance}`.toLocaleLowerCase('fr-FR').includes(normalizedSearch);
    return matchesService && matchesSearch;
  });
  const activeRequestCount = requests.filter((request) => ['pending', 'accepted'].includes(request.status)).length;
  const pendingInvitationCount = invitations.filter((invitation) => invitation.status === 'pending').length;
  const acceptedInvitationCount = invitations.filter((invitation) => invitation.status === 'accepted').length;
  const declinedInvitationCount = invitations.filter((invitation) => invitation.status === 'declined').length;
  const processedRequests = requests.filter((request) => request.status !== 'pending').length;
  const requestProgressRate = requests.length ? Math.round((processedRequests / requests.length) * 100) : 0;
  const invitationAcceptanceRate = invitations.length ? Math.round((acceptedInvitationCount / invitations.length) * 100) : 0;
  const nextRequest = [...requests]
    .filter((request) => request.status === 'accepted'
      && new Date(request.requested_at).getTime() >= Date.now())
    .sort((left, right) => new Date(left.requested_at) - new Date(right.requested_at))[0];
  const upcomingRequests = requests
    .filter((request) => ['pending', 'accepted'].includes(request.status)
      && new Date(request.requested_at).getTime() >= Date.now())
    .sort((left, right) => new Date(left.requested_at) - new Date(right.requested_at));
  const acceptedUpcomingCount = upcomingRequests.filter((request) => request.status === 'accepted').length;
  const pendingUpcomingCount = upcomingRequests.filter((request) => request.status === 'pending').length;
  const requestStatusCounts = {
    all: requests.length,
    pending: requests.filter((request) => request.status === 'pending').length,
    accepted: requests.filter((request) => request.status === 'accepted').length,
    closed: requests.filter((request) => ['declined', 'cancelled'].includes(request.status)).length,
  };
  const normalizedRequestSearch = requestSearch.trim().toLocaleLowerCase('fr-FR');
  const filteredClientRequests = [...requests]
    .filter((request) => {
      const matchesStatus = requestStatusFilter === 'all'
        || (requestStatusFilter === 'closed'
          ? ['declined', 'cancelled'].includes(request.status)
          : request.status === requestStatusFilter);
      const serviceTitle = services.find((service) => service.id === request.category)?.title ?? request.category;
      const searchContent = [
        serviceTitle,
        request.location,
        request.description,
        request.worker_name,
        requestStatusLabels[request.status] ?? request.status,
      ].filter(Boolean).join(' ').toLocaleLowerCase('fr-FR');
      return matchesStatus && (!normalizedRequestSearch || searchContent.includes(normalizedRequestSearch));
    })
    .sort((left, right) => new Date(right.created_at ?? right.requested_at) - new Date(left.created_at ?? left.requested_at));

  function openSection(section) {
    setActiveNav(section);
    setIsMenuOpen(false);
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  function openRequest(category = 'tous') {
    if (!isClientAccount) {
      setError('');
      setNotice('Mode aperçu : connectez-vous avec un compte client pour créer une demande.');
      return;
    }
    setServiceFilter(category);
    setIsRequestOpen(true);
    setRequestSent(false);
    setError('');
    setNotice('');
  }

  function showProfessionals(category) {
    setServiceFilter(category);
    setSearch('');
    openSection('Accueil');
    window.setTimeout(() => {
      document.getElementById('professionals-title')?.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }, 0);
  }

  function handleProfessionalSearch(event) {
    event.preventDefault();
    openSection('Accueil');
    window.setTimeout(() => {
      document.getElementById('professionals-title')?.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }, 0);
  }

  async function submitRequest(event) {
    event.preventDefault();
    if (!isClientAccount) {
      setIsRequestOpen(false);
      setNotice('Connectez-vous avec un compte client pour envoyer cette demande.');
      return;
    }
    const form = event.currentTarget;
    setIsSubmittingRequest(true);
    setError('');
    try {
      const createdRequest = await apiRequest('/requests', {
        method: 'POST',
        body: {
          category: form.elements.category.value,
          requestedAt: new Date(form.elements.requestedAt.value).toISOString(),
          description: form.elements.description.value,
          location: form.elements.location.value,
        },
      });
      setRequests((current) => [createdRequest, ...current]);
      setRequestSent(true);
      setNotice('Votre demande a été enregistrée.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmittingRequest(false);
    }
  }

  async function inviteWorker(worker) {
    if (!isClientAccount) {
      setNotice('Connectez-vous avec un compte client pour envoyer une invitation.');
      return;
    }
    const matchingRequest = requests.find((request) => (
      request.category === worker.category && request.status === 'pending'
    ));
    if (!matchingRequest) {
      setServiceFilter(worker.category);
      setRequestSent(false);
      setIsRequestOpen(true);
      setError('Créez d’abord une demande de ce service pour pouvoir inviter ce professionnel.');
      return;
    }

    setInvitingWorkerId(worker.id);
    setError('');
    try {
      await apiRequest('/invitations', {
        method: 'POST',
        body: { requestId: matchingRequest.id, workerId: worker.id },
      });
      await loadClientData();
      setNotice(`Invitation envoyée à ${worker.full_name}.`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setInvitingWorkerId(null);
    }
  }

  async function handleSignOut() {
    try {
      await signOut();
      navigate('/login', { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <div className={`app-shell client-shell ${reduceMotion ? 'client-reduced-motion' : ''}`}>
      <a className="skip-link" href="#main-content">Aller au contenu principal</a>
      <aside className={`sidebar ${isMenuOpen ? 'sidebar-open' : ''}`} aria-label="Navigation principale">
        <a className="brand" href="#main-content" onClick={() => openSection('Accueil')} aria-label="Tohana, accueil">
          <span className="brand-mark"><HeartHandshake size={23} strokeWidth={2.2} /></span>
          <span>Tohana<span className="brand-period">.</span></span>
        </a>

        <div className="side-label">VOTRE ESPACE</div>
        <nav className="nav-list" aria-label="Menu">
          {navigation.map(({ label, icon: Icon }) => (
            <button
              className={`nav-item ${activeNav === label ? 'nav-item-active' : ''}`}
              key={label}
              onClick={() => openSection(label)}
              aria-current={activeNav === label ? 'page' : undefined}
              type="button"
            >
              <Icon size={19} aria-hidden="true" />
              <span>{label}</span>
              {label === 'Mes demandes' && activeRequestCount > 0 && <span className="nav-badge">{activeRequestCount}</span>}
              {label === 'Mes invitations' && pendingInvitationCount > 0 && <span className="nav-badge">{pendingInvitationCount}</span>}
              {label === 'Messages' && conversationCount > 0 && <span className="nav-badge">{conversationCount}</span>}
            </button>
          ))}
          <button className="nav-item client-logout-link" onClick={handleSignOut} type="button">
            <LogOut size={19} aria-hidden="true" />
            <span>Déconnexion</span>
          </button>
        </nav>

        <div className="client-sidebar-promo">
          <span><HeartHandshake size={24} /></span>
          <strong>L’inclusion, notre priorité.</strong>
          <small>Ensemble, avançons à votre rythme.</small>
          <button onClick={() => openSection('Centre d’aide')}>Besoin d’aide ? <ArrowRight size={14} /></button>
        </div>

        <div className="sidebar-bottom">
          <span>© {today.getFullYear()} Tohana</span>
        </div>
      </aside>

      {isMenuOpen && <button className="mobile-backdrop" aria-label="Fermer le menu" onClick={() => setIsMenuOpen(false)} />}

      <main className="main-content" id="main-content">
        <header className="topbar">
          <button className="mobile-menu-button icon-button" aria-label="Ouvrir le menu" onClick={() => setIsMenuOpen(true)}><Menu size={21} /></button>
            <form className="client-searchbar" role="search" onSubmit={handleProfessionalSearch}>
              <Search size={18} aria-hidden="true" />
              <label className="sr-only" htmlFor="client-search">Rechercher un service ou un professionnel</label>
              <input id="client-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher un service, un professionnel…" />
              <button type="submit" aria-label="Lancer la recherche"><ArrowUpRight size={17} /></button>
            </form>
          <div className="topbar-actions">
              <button className="icon-button notification-button client-notification-button" aria-label={`${pendingInvitationCount} invitations en attente, afficher les invitations`} onClick={() => openSection('Mes invitations')} type="button">
                <Bell size={19} />
                {pendingInvitationCount > 0 && <span className="client-notification-count">{pendingInvitationCount}</span>}
              </button>
              <button className="client-top-profile" onClick={() => openSection('Profil')} type="button" aria-label={`Afficher le profil de ${user?.fullName ?? 'votre compte'}`}>
                <span className="avatar avatar-user">{user?.fullName?.split(' ').map((part) => part[0]).join('').slice(0, 2)}</span>
                <span>{user?.fullName?.split(' ')[0]}</span>
              </button>
          </div>
        </header>

        <div className="page-content">
          {error && <p className="auth-error" role="alert">{error}{!isRequestOpen && <button className="text-button" onClick={loadClientData}>Réessayer</button>}</p>}
          {notice && <p className="api-notice" role="status">{notice}</p>}
          {user?.role === 'admin' && <p className="client-preview-notice" role="status">Mode aperçu administrateur : la consultation est permise, mais les demandes et invitations nécessitent un compte client.</p>}
          {isLoading && <p role="status">Chargement de votre espace…</p>}
            {!isLoading && activeNav === 'Accueil' && (
            <>
                <div className="client-overview-grid">
                  <section className="client-hero" aria-labelledby="hero-title">
                    <div className="client-hero-copy">
                      <span className="client-hero-kicker"><Sparkles size={14} /> VOTRE ESPACE, VOTRE RYTHME</span>
                      <h1 id="hero-title">Bienvenue, {user?.fullName?.split(' ')[0] ?? 'chez vous'} !</h1>
                      <p>Des services adaptés et des professionnels de confiance pour vous accompagner au quotidien.</p>
                      <button className="button client-hero-button" onClick={() => document.getElementById('services-title')?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' })}>
                        Découvrir les services <ArrowRight size={16} />
                      </button>
                    </div>
                    <div className="client-hero-art" aria-hidden="true">
                      <svg viewBox="0 0 620 270" role="presentation">
                        <defs>
                          <linearGradient id="client-scene-bg" x1="0" x2="1" y1="0" y2="1">
                            <stop offset="0" stopColor="#e9f4e8" />
                            <stop offset="1" stopColor="#c8e7ce" />
                          </linearGradient>
                          <linearGradient id="client-scene-clothes" x1="0" x2="1">
                            <stop offset="0" stopColor="#16834a" />
                            <stop offset="1" stopColor="#31ae69" />
                          </linearGradient>
                        </defs>
                        <rect width="620" height="270" rx="22" fill="url(#client-scene-bg)" />
                        <circle cx="492" cy="50" r="32" fill="#f3cb73" opacity=".8" />
                        <path d="M0 205c86-39 148-24 217 3s130 17 190-7 130-28 213 1v68H0z" fill="#afd9b8" />
                        <path d="M0 226c107-30 177-12 256 8s173 7 235-9 90-12 129 1v44H0z" fill="#8fc99e" />
                        <path d="M32 185c18-49 37-49 55 0m-41-17c-27-12-34-30-26-40 20 2 31 16 34 39m28-13c12-24 29-29 40-20-4 18-17 27-38 31" fill="none" stroke="#5b9e6d" strokeWidth="7" strokeLinecap="round" />
                        <path d="M567 189c15-42 32-44 47 0m-37-15c-22-9-28-25-20-34 16 2 26 14 29 32m26-11c10-21 25-25 34-17-4 15-15 22-33 25" fill="none" stroke="#5b9e6d" strokeWidth="7" strokeLinecap="round" />
                        <ellipse cx="273" cy="219" rx="133" ry="13" fill="#6ba77a" opacity=".25" />
                        <circle cx="234" cy="178" r="43" fill="none" stroke="#263f33" strokeWidth="8" />
                        <circle cx="234" cy="178" r="6" fill="#263f33" />
                        <circle cx="334" cy="208" r="10" fill="none" stroke="#263f33" strokeWidth="6" />
                        <circle cx="288" cy="88" r="20" fill="#b87953" />
                        <path d="M272 115c-16 7-24 23-22 44l4 24h57l-7-40c-3-18-14-28-32-28z" fill="url(#client-scene-clothes)" />
                        <path d="m274 176-27 35m49-29 34 26m-67-49-33 17m65-14 40 6" fill="none" stroke="#b87953" strokeWidth="10" strokeLinecap="round" />
                        <path d="m251 210-8 12m87-4 10 5" fill="none" stroke="#263f33" strokeWidth="8" strokeLinecap="round" />
                        <circle cx="424" cy="71" r="20" fill="#d39a72" />
                        <path d="M405 98c-16 9-22 25-18 46l6 33h57l-4-48c-2-19-17-31-41-31z" fill="#5578a8" />
                        <path d="m401 119-35 22m68-23 23 25m-56 34-17 37m48-36 17 35" fill="none" stroke="#d39a72" strokeWidth="10" strokeLinecap="round" />
                        <path d="M353 139c16-16 28-20 43-14" fill="none" stroke="#d39a72" strokeWidth="8" strokeLinecap="round" />
                        <path d="M355 117c-12 0-22 8-27 20" fill="none" stroke="#263f33" strokeWidth="5" strokeLinecap="round" />
                        <path d="M182 43h25m-12-12v25m244 119h18m-9-9v18" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".8" />
                      </svg>
                    </div>
                    <div className="client-hero-wave" aria-hidden="true" />
                  </section>

                  <section className="client-kpi-grid" aria-label="Résumé de votre activité">
                    <button className="client-kpi-card" onClick={() => openSection('Mes demandes')}>
                      <span className="client-kpi-icon kpi-mint"><FileText size={19} /></span>
                      <span className="client-kpi-label">Mes demandes</span>
                      <strong>{requests.length}</strong>
                      <small>{activeRequestCount} en cours</small>
                    </button>
                    <button className="client-kpi-card" onClick={() => openSection('Mes invitations')}>
                      <span className="client-kpi-icon kpi-violet"><Send size={19} /></span>
                      <span className="client-kpi-label">Invitations</span>
                      <strong>{pendingInvitationCount}</strong>
                      <small>en attente de réponse</small>
                    </button>
                    <button className="client-kpi-card" onClick={() => openSection('Messages')}>
                      <span className="client-kpi-icon kpi-peach"><MessageCircle size={19} /></span>
                      <span className="client-kpi-label">Conversations</span>
                      <strong>{conversationCount}</strong>
                      <small>avec vos professionnels</small>
                    </button>
                    <button className="client-kpi-card" onClick={() => openSection('Mon planning')}>
                      <span className="client-kpi-icon kpi-blue"><CalendarCheck size={19} /></span>
                      <span className="client-kpi-label">À venir</span>
                      <strong>{upcomingRequests.length}</strong>
                      <small>dans votre planning</small>
                    </button>
                  </section>

                  <section className="client-services-section" aria-labelledby="services-title">
                    <div className="client-section-heading">
                      <div><span className="section-kicker">SERVICES D’ACCOMPAGNEMENT</span><h2 id="services-title">De quoi avez-vous besoin ?</h2></div>
                      <button className="client-link-button" onClick={() => openRequest()}>Tout voir <ArrowRight size={15} /></button>
                    </div>
                    <div className="client-services-grid">
                      {visibleServices.map(({ id, title, description, icon: Icon, color }) => (
                        <button className={`client-service-card service-${color}`} key={id} onClick={() => showProfessionals(id)}>
                          <span className="client-service-visual"><Icon size={27} strokeWidth={1.8} /></span>
                          <span className="client-service-title">{title}</span>
                          <span className="client-service-description">{description}</span>
                          <span className="client-service-action">Voir les professionnels <ArrowRight size={14} /></span>
                        </button>
                      ))}
                      {!visibleServices.length && <p className="client-empty-search">Aucun service ne correspond à « {search} ».</p>}
                    </div>
                  </section>

                  <aside className="client-overview-aside" aria-label="Votre espace personnel">
                    <article className="client-profile-card">
                      <div className="client-profile-card-top">
                        <span className="avatar avatar-user">{user?.fullName?.split(' ').map((part) => part[0]).join('').slice(0, 2)}</span>
                        <span><strong>{user?.fullName}</strong><small>Mon espace client</small></span>
                      </div>
                      <div className="client-profile-contact"><Mail size={14} /><span>{user?.email || 'Adresse e-mail non renseignée'}</span></div>
                      <button className="client-link-button" onClick={() => openSection('Profil')}>Voir mon profil <ArrowRight size={14} /></button>
                    </article>

                    <article className="client-appointment-card">
                      <div className="client-appointment-heading"><span className="client-appointment-icon"><CalendarDays size={18} /></span><span>Prochain rendez-vous</span></div>
                      {nextRequest ? (
                        <>
                          <strong>{services.find((service) => service.id === nextRequest.category)?.title ?? nextRequest.category}</strong>
                          <p>{new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(nextRequest.requested_at))}</p>
                          <small><MapPin size={13} /> {nextRequest.location || 'Lieu à préciser'} · {requestStatusLabels[nextRequest.status] ?? nextRequest.status}</small>
                        </>
                      ) : (
                        <div className="client-no-appointment"><p>Aucun rendez-vous prévu pour le moment.</p><button onClick={() => openRequest()}>Faire une demande <ArrowRight size={14} /></button></div>
                      )}
                      {nextRequest && <button className="client-appointment-link" onClick={() => openSection('Mon planning')}>Voir le planning <ArrowRight size={14} /></button>}
                    </article>

                    <article className="client-inclusion-card">
                      <span><HeartHandshake size={22} /></span>
                      <div><strong>À vos côtés, chaque jour</strong><p>Votre autonomie commence par un accompagnement qui vous ressemble.</p></div>
                      <button onClick={() => openSection('Centre d’aide')} aria-label="Consulter le centre d’aide"><ArrowRight size={17} /></button>
                    </article>
                  </aside>

                  <div className="client-insights-grid">
                    <article className="client-tip-card">
                      <div className="client-tip-icon"><Lightbulb size={20} /></div>
                      <div className="client-tip-copy">
                        <span className="section-kicker">LE CONSEIL DU JOUR</span>
                        <h3>{clientTips[activeTip].title}</h3>
                        <p>{clientTips[activeTip].description}</p>
                        <div className="client-tip-controls" aria-label="Choisir un conseil">
                          {clientTips.map((tip, index) => (
                            <button key={tip.title} className={index === activeTip ? 'tip-dot tip-dot-active' : 'tip-dot'} onClick={() => setActiveTip(index)} aria-label={`Conseil ${index + 1}`} aria-pressed={index === activeTip} />
                          ))}
                        </div>
                      </div>
                    </article>
                    <article className="client-activity-card">
                      <div className="client-section-heading">
                        <div><span className="section-kicker">VOTRE ACTIVITÉ</span><h3>En un coup d’œil</h3></div>
                        <button className="client-icon-link" onClick={() => openSection('Mes demandes')} aria-label="Afficher mes demandes"><ArrowUpRight size={17} /></button>
                      </div>
                      <div className="client-progress-row">
                        <div><span>Demandes traitées</span><strong>{processedRequests} / {requests.length}</strong></div>
                        <div className="client-progress-track"><span style={{ width: `${requestProgressRate}%` }} /></div>
                      </div>
                      <div className="client-progress-row">
                        <div><span>Invitations acceptées</span><strong>{acceptedInvitationCount} / {invitations.length}</strong></div>
                        <div className="client-progress-track progress-violet"><span style={{ width: `${invitationAcceptanceRate}%` }} /></div>
                      </div>
                      <div className="client-activity-footnote"><span>{workers.length}</span> professionnels disponibles</div>
                    </article>
                  </div>
                </div>

                <section className="professionals-section client-professionals-section" aria-labelledby="professionals-title">
                  <div className="section-heading professionals-heading">
                    <div><span className="section-kicker">DES PROFESSIONNELS PRÈS DE VOUS</span><h2 id="professionals-title">Ils peuvent vous aider</h2></div>
                    <span className="client-result-count">{filteredProfessionals.length} résultat{filteredProfessionals.length > 1 ? 's' : ''}</span>
                  </div>
                  <div className="filter-row" aria-label="Filtrer par spécialité">
                    {[
                      ['tous', 'Tous'],
                      ['transport', 'Transport'],
                      ['security', 'Accompagnement'],
                      ['interpretation', 'Interprétation'],
                    ].map(([id, label]) => (
                      <button key={id} className={`filter-chip ${serviceFilter === id ? 'filter-chip-active' : ''}`} onClick={() => setServiceFilter(id)} aria-pressed={serviceFilter === id}>{label}</button>
                    ))}
                  </div>
                  <div className="professionals-grid">
                    {filteredProfessionals.length ? filteredProfessionals.map((person) => (
                      <article className="professional-card client-worker-card" key={person.id}>
                        <aside className="client-worker-card-identity" aria-label={`Profil de ${person.name}`}>
                          <span className={`avatar avatar-${person.color}`}>{person.initials}</span>
                          <button className="client-worker-profile-button" onClick={() => setSelectedProfessional(person)} type="button">Voir le profil</button>
                        </aside>
                        <div className="client-worker-card-content">
                          <div className="client-worker-card-heading">
                            <h3>{person.name}</h3>
                            {person.isDemo
                              ? <span className="professional-demo-label">Actif · démo</span>
                              : <span className="availability"><span /> Disponible</span>}
                          </div>
                          <p className="professional-role">{person.role}</p>
                          <div className="client-worker-card-facts">
                            <span><MapPin size={13} /> {person.distance}</span>
                            <span><Languages size={13} /> {person.next}</span>
                          </div>
                          {person.transportDetails.length > 0 && <p className="professional-transport-details">{person.transportDetails.join(' · ')}</p>}
                          <div className="client-worker-card-footer">
                            <span className={person.isDemo ? 'client-worker-demo-note' : 'client-worker-verified'}>{person.isDemo ? 'Compte de test actif' : 'Profil autorisé'}</span>
                            <button aria-label={!isClientAccount ? 'Un compte client est nécessaire pour inviter' : `Inviter ${person.name}${person.isDemo ? ', compte de démonstration' : ''}`} disabled={!isClientAccount || invitingWorkerId === person.id} onClick={() => inviteWorker(person)} type="button">
                              {!isClientAccount ? 'Client requis' : invitingWorkerId === person.id ? 'Envoi…' : 'Inviter'}
                              {isClientAccount && <ArrowRight size={14} />}
                            </button>
                          </div>
                        </div>
                      </article>
                    )) : <p className="empty-state">{workers.length ? 'Aucun professionnel ne correspond à votre recherche. Essayez un autre nom ou service.' : 'Aucun professionnel autorisé et disponible pour le moment.'}</p>}
                  </div>
                </section>
            </>
          )}

          {!isLoading && activeNav === 'Mes demandes' && (
            <section className="client-requests-page" aria-labelledby="client-requests-title">
              <ClientPageHeader
                kicker="SUIVI PERSONNEL"
                title="Mes demandes"
                description="Consultez les dates, les lieux et le statut de vos demandes de service."
                titleId="client-requests-title"
              >
                <button className="button button-primary" onClick={() => openRequest()} type="button"><Plus size={17} /> Nouvelle demande</button>
              </ClientPageHeader>

              <div className="client-request-summary" aria-label="Résumé des demandes">
                {[
                  ['all', 'Toutes', FileText],
                  ['pending', 'En attente', Clock3],
                  ['accepted', 'Acceptées', Check],
                  ['closed', 'Clôturées', X],
                ].map(([filter, label, Icon]) => (
                  <button
                    className={`client-request-summary-card ${requestStatusFilter === filter ? 'client-request-summary-active' : ''}`}
                    key={filter}
                    onClick={() => setRequestStatusFilter(filter)}
                    aria-pressed={requestStatusFilter === filter}
                    type="button"
                  >
                    <span><Icon size={17} /></span>
                    <span>{label}</span>
                    <strong>{requestStatusCounts[filter]}</strong>
                  </button>
                ))}
              </div>

              <div className="client-requests-toolbar">
                <label className="client-request-search">
                  <Search size={17} aria-hidden="true" />
                  <span className="sr-only">Rechercher dans mes demandes</span>
                  <input
                    value={requestSearch}
                    onChange={(event) => setRequestSearch(event.target.value)}
                    placeholder="Service, lieu, professionnel…"
                  />
                </label>
                <span className="client-request-result-count">
                  {filteredClientRequests.length} résultat{filteredClientRequests.length > 1 ? 's' : ''}
                </span>
              </div>

              {filteredClientRequests.length ? (
                <div className="client-request-list">
                  {filteredClientRequests.map((request) => {
                    const category = services.find((service) => service.id === request.category);
                    const CategoryIcon = category?.icon ?? FileText;
                    return (
                      <article className="client-request-card" key={request.id}>
                        <div className="client-request-card-heading">
                          <span className={`client-request-category-icon category-${request.category}`}><CategoryIcon size={20} /></span>
                          <div className="client-request-title">
                            <span className="client-request-reference">DEMANDE #{request.id}</span>
                            <h2>{category?.title ?? request.category}</h2>
                          </div>
                          <span className={`client-request-status status-${request.status}`}>
                            {requestStatusLabels[request.status] ?? request.status}
                          </span>
                        </div>
                        <div className="client-request-details">
                          <div><CalendarDays size={16} /><span><small>Date souhaitée</small><strong>{formatRequestedDate(request.requested_at)}</strong></span></div>
                          <div><MapPin size={16} /><span><small>Lieu</small><strong>{request.location || 'À préciser'}</strong></span></div>
                          <div><UserRound size={16} /><span><small>Professionnel</small><strong>{request.worker_name || 'Pas encore attribué'}</strong></span></div>
                        </div>
                        {request.description && <p className="client-request-description">{request.description}</p>}
                      </article>
                    );
                  })}
                </div>
              ) : requests.length ? (
                <div className="client-request-empty">
                  <Search size={23} />
                  <h2>Aucune demande trouvée</h2>
                  <p>Essayez un autre terme ou réinitialisez les filtres.</p>
                  <button className="client-link-button" onClick={() => { setRequestSearch(''); setRequestStatusFilter('all'); }} type="button">Réinitialiser les filtres</button>
                </div>
              ) : (
                <div className="client-request-empty">
                  <FileText size={25} />
                  <h2>Vous n’avez pas encore de demande</h2>
                  <p>Créez une demande pour trouver un accompagnement adapté à vos besoins.</p>
                  <button className="button button-primary" onClick={() => openRequest()} type="button"><Plus size={16} /> Créer ma première demande</button>
                </div>
              )}
            </section>
          )}

          {!isLoading && activeNav === 'Mes invitations' && (
            <div className="client-subpage">
              <ClientPageHeader
                kicker="MISES EN RELATION"
                title="Mes invitations"
                description="Suivez les réponses des professionnels contactés pour vos demandes."
              >
                <button className="button button-primary" onClick={() => openRequest()} type="button"><Plus size={17} /> Nouvelle demande</button>
              </ClientPageHeader>
              <ClientSummaryMetrics
                label="Résumé de vos invitations"
                items={[
                  { title: 'Total des invitations', value: invitations.length, icon: Send },
                  { title: 'En attente', value: pendingInvitationCount, icon: Clock3 },
                  { title: 'Acceptées', value: acceptedInvitationCount, icon: Check },
                  { title: 'Refusées', value: declinedInvitationCount, icon: X },
                ]}
              />
              <section className="client-record-list-panel" aria-label="Historique des invitations">
                <div className="client-record-list-heading">
                  <div><span className="section-kicker">SUIVI DES RÉPONSES</span><h2>Historique des invitations</h2></div>
                  <span>{invitations.length} au total</span>
                </div>
                {invitations.length ? (
                  <div className="client-record-list">
                    {invitations.map((invitation) => (
                      <article className="client-record-card" key={invitation.id}>
                        <span className="client-record-icon"><Send size={18} /></span>
                        <div className="client-record-copy">
                          <strong>{invitation.worker_name || 'Professionnel'}</strong>
                          <span>{services.find((service) => service.id === invitation.category)?.title ?? invitation.category}</span>
                          <small><CalendarDays size={13} /> {formatRequestedDate(invitation.requested_at)}{invitation.location ? ` · ${invitation.location}` : ''}</small>
                        </div>
                        <span className={`client-request-status status-${invitation.status}`}>
                          {requestStatusLabels[invitation.status] ?? invitation.status}
                        </span>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="client-request-empty">
                    <Send size={25} />
                    <h2>Aucune invitation pour le moment</h2>
                    <p>Créez une demande de service pour pouvoir contacter un professionnel.</p>
                    <button className="button button-primary" onClick={() => openRequest()} type="button"><Plus size={16} /> Créer une demande</button>
                  </div>
                )}
              </section>
            </div>
          )}

          {!isLoading && activeNav === 'Messages' && (
            <div className="client-subpage">
              <ClientPageHeader
                kicker="ÉCHANGES PRIVÉS"
                title="Messages"
                description="Échangez en toute confidentialité avec les professionnels qui ont accepté vos invitations."
              >
                <button className="button button-secondary" onClick={() => openSection('Mes invitations')} type="button"><Send size={16} /> Mes invitations</button>
              </ClientPageHeader>
              <div className="client-message-summary">
                <span><MessageCircle size={18} /></span>
                <div><strong>{conversationCount} conversation{conversationCount > 1 ? 's' : ''}</strong><small>Vos messages sont visibles uniquement par les participants.</small></div>
              </div>
              <MessagingPanel />
            </div>
          )}

          {!isLoading && activeNav === 'Mon planning' && (
            <div className="client-subpage">
              <ClientPageHeader
                kicker="ORGANISATION PERSONNELLE"
                title="Mon planning"
                description="Retrouvez les demandes à venir, qu’elles soient en attente ou confirmées."
              >
                <button className="button button-primary" onClick={() => openRequest()} type="button"><Plus size={17} /> Nouvelle demande</button>
              </ClientPageHeader>
              <ClientSummaryMetrics
                label="Résumé du planning"
                items={[
                  { title: 'À venir', value: upcomingRequests.length, icon: CalendarDays },
                  { title: 'Confirmées', value: acceptedUpcomingCount, icon: Check },
                  { title: 'En attente', value: pendingUpcomingCount, icon: Clock3 },
                ]}
              />
              <section className="client-record-list-panel" aria-label="Demandes à venir">
                <div className="client-record-list-heading">
                  <div><span className="section-kicker">DATES À VENIR</span><h2>Vos prochains services</h2></div>
                  <span>{upcomingRequests.length} à venir</span>
                </div>
                {upcomingRequests.length ? (
                  <div className="client-record-list">
                    {upcomingRequests.map((request) => (
                      <article className="client-record-card" key={request.id}>
                        <span className="client-record-icon"><CalendarDays size={18} /></span>
                        <div className="client-record-copy">
                          <strong>{services.find((service) => service.id === request.category)?.title ?? request.category}</strong>
                          <span>{request.worker_name ? `Professionnel : ${request.worker_name}` : 'En attente d’un professionnel'}</span>
                          <small><Clock3 size={13} /> {formatRequestedDate(request.requested_at)} · <MapPin size={13} /> {request.location || 'Lieu à préciser'}</small>
                        </div>
                        <span className={`client-request-status status-${request.status}`}>
                          {requestStatusLabels[request.status] ?? request.status}
                        </span>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="client-request-empty">
                    <CalendarDays size={25} />
                    <h2>Aucun service à venir</h2>
                    <p>Les demandes futures en attente ou confirmées apparaîtront ici.</p>
                    <button className="button button-primary" onClick={() => openRequest()} type="button"><Plus size={16} /> Créer une demande</button>
                  </div>
                )}
              </section>
            </div>
          )}

          {!isLoading && activeNav === 'Centre d’aide' && (
            <div className="client-subpage">
              <ClientPageHeader
                kicker="ACCOMPAGNEMENT ET CONSEILS"
                title="Centre d’aide"
                description="Des réponses simples pour utiliser votre espace et suivre vos services."
              />
              <section className="client-help-page" aria-label="Questions fréquentes">
                <div className="client-help-heading"><span><Headphones size={19} /></span><div><strong>Questions fréquentes</strong><small>Choisissez une question pour afficher la réponse.</small></div></div>
                <details><summary>Comment demander un service ?</summary><p>Choisissez « Nouvelle demande », sélectionnez le service et indiquez la date, le lieu et les précisions utiles. Votre demande apparaîtra ensuite dans « Mes demandes ».</p></details>
                <details><summary>Quand puis-je contacter un professionnel ?</summary><p>Après l’acceptation d’une invitation, une conversation privée est disponible dans « Messages ».</p></details>
                <details><summary>Où suivre mes rendez-vous ?</summary><p>La rubrique « Mon planning » affiche les demandes à venir qui sont encore en attente ou acceptées.</p></details>
                <div className="client-help-action">
                  <div><strong>Besoin d’un service ?</strong><span>Créez une demande et détaillez vos besoins.</span></div>
                  <button className="button button-primary" onClick={() => openRequest()} type="button"><Plus size={16} /> Créer une demande</button>
                </div>
              </section>
            </div>
          )}

          {!isLoading && activeNav === 'Profil' && (
            <div className="client-subpage">
              <ClientPageHeader
                kicker="VOTRE COMPTE"
                title="Mon profil"
                description="Consultez les informations associées à votre espace client."
              />
              <section className="client-content-panel client-profile-page">
                <div className="client-profile-details">
                  <span className="client-profile-large-avatar">{user?.fullName?.split(' ').map((part) => part[0]).join('').slice(0, 2)}</span>
                  <div><h2>{user?.fullName}</h2><p>Compte client Tohana</p></div>
                </div>
                <dl className="client-profile-fields">
                  <div><dt>Nom complet</dt><dd>{user?.fullName || 'Non renseigné'}</dd></div>
                  <div><dt>Adresse e-mail</dt><dd>{user?.email || 'Non renseignée'}</dd></div>
                  <div><dt>Type de compte</dt><dd>Client</dd></div>
                  <div><dt>Demandes créées</dt><dd>{requests.length}</dd></div>
                </dl>
                <p className="client-profile-note">Pour protéger votre compte, vos informations personnelles ne sont visibles que par vous et les professionnels concernés par vos demandes.</p>
              </section>
            </div>
          )}

          {!isLoading && activeNav === 'Paramètres' && (
            <div className="client-subpage">
              <ClientPageHeader
                kicker="PRÉFÉRENCES"
                title="Paramètres"
                description="Personnalisez votre confort d’utilisation et consultez les informations de confidentialité."
              />
              <section className="client-content-panel client-settings-page">
                <div className="client-setting-row">
                  <div><strong>Réduire les animations</strong><p>Désactive les mouvements décoratifs et les défilements animés dans votre espace.</p></div>
                  <label className="client-toggle">
                    <input type="checkbox" checked={reduceMotion} onChange={(event) => setReduceMotion(event.target.checked)} />
                    <span aria-hidden="true" />
                    <span className="sr-only">Réduire les animations</span>
                  </label>
                </div>
                <div className="client-security-note"><ShieldCheck size={20} /><p><strong>Vos données sont protégées.</strong><br />Les messages restent privés entre vous et le professionnel avec lequel vous échangez.</p></div>
              </section>
            </div>
          )}

          <footer className="page-footer client-page-footer">
            <span>© {today.getFullYear()} Tohana</span>
            <span>Un accompagnement qui vous ressemble <HeartHandshake size={14} aria-hidden="true" /></span>
          </footer>
        </div>
      </main>

      {isRequestOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsRequestOpen(false); }}>
          <section ref={modalRef} className="request-modal" role="dialog" aria-modal="true" aria-labelledby="request-title">
            <button className="modal-close icon-button" onClick={() => setIsRequestOpen(false)} aria-label="Fermer"><X size={20} /></button>
            {requestSent ? (
              <div className="success-state">
                <span className="success-icon"><Check size={27} /></span>
                <span className="section-kicker">DEMANDE ENREGISTRÉE</span>
                <h2 id="request-title">C’est noté, {user?.fullName?.split(' ')[0]}.</h2>
                <p>Votre demande est enregistrée. Vous pouvez maintenant inviter un professionnel disponible.</p>
                <button className="button button-primary" onClick={() => setIsRequestOpen(false)}>Terminer</button>
              </div>
            ) : (
              <>
                <span className="section-kicker">UN ACCOMPAGNEMENT SUR MESURE</span>
                <h2 id="request-title">Votre nouvelle demande</h2>
                <p className="modal-intro">Quelques détails nous aideront à trouver la bonne personne pour vous.</p>
                <form className="request-form" onSubmit={submitRequest}>
                  <label>Type de service
                    <select name="category" defaultValue={serviceFilter === 'tous' ? '' : serviceFilter} required>
                      <option value="" disabled>Choisir un service</option>
                      {services.map((service) => <option value={service.id} key={service.id}>{service.title}</option>)}
                    </select>
                  </label>
                  <label>Quand avez-vous besoin d’aide ?
                    <input name="requestedAt" type="datetime-local" min={getLocalDateTimeMinimum()} required />
                  </label>
                  <label>Lieu de prestation
                    <input name="location" maxLength="300" placeholder="Adresse ou lieu de rendez-vous" />
                  </label>
                  <label>Quelques précisions
                    <textarea name="description" rows="3" minLength="5" maxLength="2000" required placeholder="Indiquez les informations utiles à votre accompagnement..." />
                  </label>
                  {error && <p className="auth-error" role="alert">{error}</p>}
                  <button className="button button-primary modal-submit" type="submit" disabled={isSubmittingRequest}>{isSubmittingRequest ? 'Enregistrement…' : 'Continuer'} <ArrowRight size={16} /></button>
                  <p className="form-note">Vos informations restent confidentielles.</p>
                </form>
              </>
            )}
          </section>
        </div>
      )}

      {selectedProfessional && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedProfessional(null); }}>
          <section ref={professionalModalRef} className="worker-profile-modal" role="dialog" aria-modal="true" aria-labelledby="worker-profile-dialog-title">
            <button className="modal-close icon-button" onClick={() => setSelectedProfessional(null)} aria-label="Fermer le profil" type="button"><X size={20} /></button>
            <div className="client-worker-modal-heading">
              <span className={`avatar avatar-${selectedProfessional.color}`}>{selectedProfessional.initials}</span>
              <div>
                <span className="section-kicker">PROFIL PROFESSIONNEL</span>
                <h2 id="worker-profile-dialog-title">{selectedProfessional.name}</h2>
                <p>{selectedProfessional.role}</p>
              </div>
            </div>
            <div className="client-worker-modal-status">
              {selectedProfessional.isDemo
                ? <span className="professional-demo-label">Compte de démonstration actif</span>
                : <span className="availability"><span /> Disponible</span>}
            </div>
            <dl className="client-worker-modal-facts">
              <div><dt>Zone desservie</dt><dd>{selectedProfessional.distance}</dd></div>
              <div><dt>Langues</dt><dd>{selectedProfessional.next}</dd></div>
              {selectedProfessional.transportDetails.length > 0 && <div><dt>Transport</dt><dd>{selectedProfessional.transportDetails.join(' · ')}</dd></div>}
            </dl>
            {selectedProfessional.biography && <div className="client-worker-modal-bio"><h3>Présentation</h3><p>{selectedProfessional.biography}</p></div>}
            {selectedProfessional.isDemo && <p className="client-worker-modal-demo-note">Compte fictif actif pour tester les invitations et les conversations. N’envoyez pas d’informations sensibles.</p>}
            <div className="client-worker-modal-actions"><button className="button button-primary" onClick={() => setSelectedProfessional(null)} type="button">Fermer</button></div>
          </section>
        </div>
      )}
    </div>
  );
}

export default ClientDashboard;
