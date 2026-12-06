import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  CarFront,
  ChartNoAxesColumnIncreasing,
  ChevronDown,
  FileText,
  HeartHandshake,
  Languages,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageCircle,
  RefreshCw,
  Search,
  Send,
  Settings,
  ShieldCheck,
  UsersRound,
  UserPlus,
} from 'lucide-react';
import ApiStatus from '../../components/common/ApiStatus.jsx';
import PreferencesControls from '../../components/common/PreferencesControls.jsx';
import PortalSwitcher from '../../components/common/PortalSwitcher.jsx';
import ActivityChart from '../../components/dashboard/ActivityChart.jsx';
import { useAuthContext } from '../../contexts/AuthContext.jsx';
import { apiRequest } from '../../services/api.js';
import { usePreferences } from '../../contexts/PreferencesContext.jsx';

const categoryLabels = {
  transport: 'Transport adapté',
  security: 'Accompagnement',
  interpretation: 'Interprétation',
};

const categoryDescriptions = {
  transport: 'Déplacements et transport adaptés aux besoins des clients.',
  security: 'Accompagnement et assistance lors des activités du quotidien.',
  interpretation: 'Services d’interprétation et d’aide à la communication.',
};

const requestStatusLabels = {
  pending: 'En attente',
  accepted: 'En cours',
  declined: 'Refusée',
  cancelled: 'Annulée',
};

const invitationStatusLabels = {
  pending: 'En attente',
  accepted: 'Acceptée',
  declined: 'Refusée',
};

const categoryIcons = {
  transport: CarFront,
  security: HeartHandshake,
  interpretation: Languages,
};

const adminNavigation = [
  { id: 'dashboard', label: 'Tableau de bord', Icon: LayoutDashboard },
  { id: 'users', label: 'Utilisateurs', Icon: UsersRound },
  { id: 'professionals', label: 'Professionnels', Icon: BriefcaseBusiness },
  { id: 'requests', label: 'Demandes', Icon: FileText },
  { id: 'invitations', label: 'Invitations', Icon: Send },
  { id: 'messages', label: 'Messages', Icon: MessageCircle },
  { id: 'planning', label: 'Planning', Icon: CalendarDays },
  { id: 'services', label: 'Services', Icon: HeartHandshake },
  { id: 'reports', label: 'Rapports', Icon: ChartNoAxesColumnIncreasing },
  { id: 'settings', label: 'Paramètres', Icon: Settings },
];

const sectionDetails = {
  users: { title: 'Utilisateurs', description: 'Consultez les comptes clients et les informations de contact disponibles.' },
  professionals: { title: 'Professionnels', description: 'Suivez les profils professionnels et leur statut de validation.' },
  requests: { title: 'Demandes', description: 'Retrouvez les demandes de service récentes et leur état de traitement.' },
  invitations: { title: 'Invitations', description: 'Suivez les invitations envoyées entre clients et professionnels.' },
  messages: { title: 'Messages', description: 'Consultez les volumes agrégés sans accéder aux conversations privées.' },
  planning: { title: 'Planning', description: 'Consultez les demandes qui ont une date de service planifiée.' },
  services: { title: 'Services', description: 'Vue des catégories de service actuellement proposées sur la plateforme.' },
  reports: { title: 'Rapports', description: 'Analyse des demandes par service et par période.' },
  settings: { title: 'Paramètres', description: 'Informations sur votre compte et la session d’administration.' },
};

function formatRelativeTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date inconnue';

  const minutes = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60_000));
  if (minutes < 1) return 'À l’instant';
  if (minutes < 60) return `Il y a ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Il y a ${hours} h`;
  return `Il y a ${Math.floor(hours / 24)} j`;
}

function formatDate(value, withTime = false) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('fr-FR', withTime
    ? { dateStyle: 'medium', timeStyle: 'short' }
    : { dateStyle: 'medium' }).format(date);
}

function initialsFor(name) {
  return name?.split(' ').map((part) => part[0]).join('').slice(0, 2) || 'OU';
}

function EmptyState({ Icon, title, description, actionLabel, onAction }) {
  return (
    <div className="admin-empty-state" role="status">
      <span className="admin-empty-state-icon"><Icon size={24} /></span>
      <h3>{title}</h3>
      <p>{description}</p>
      {actionLabel && <button className="admin-outline-button" onClick={onAction} type="button">{actionLabel}<ArrowRight size={15} /></button>}
    </div>
  );
}

function StatusBadge({ status, labels }) {
  return <span className={`admin-request-status admin-status-${status}`}>{labels[status] ?? status}</span>;
}

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [requests, setRequests] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [clients, setClients] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [messageSummary, setMessageSummary] = useState(null);
  const [search, setSearch] = useState('');
  const [activePage, setActivePage] = useState('dashboard');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const menuButtonRef = useRef(null);
  const [updatingWorkerId, setUpdatingWorkerId] = useState(null);
  const [isCreatingWorker, setIsCreatingWorker] = useState(false);
  const { user, signOut } = useAuthContext();
  const { language } = usePreferences();
  const mg = language === 'mg';
  const navigate = useNavigate();

  async function loadDashboard() {
    setIsLoading(true);
    try {
      const [dashboardStats, requestList, workerList, clientList, invitationList, messages] = await Promise.all([
        apiRequest('/admin/dashboard'),
        apiRequest('/admin/requests'),
        apiRequest('/admin/workers'),
        apiRequest('/admin/clients'),
        apiRequest('/admin/invitations'),
        apiRequest('/admin/messages/summary'),
      ]);
      setStats(dashboardStats);
      setRequests(requestList);
      setWorkers(workerList);
      setClients(clientList);
      setInvitations(invitationList);
      setMessageSummary(messages);
      setError('');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function handleSignOut() {
    try {
      await signOut();
      navigate('/login', { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function approveWorker(worker) {
    setUpdatingWorkerId(worker.id);
    setError('');
    setNotice('');
    try {
      await apiRequest(`/admin/workers/${worker.id}/approval`, {
        method: 'PATCH',
        body: { approved: true },
      });
      await loadDashboard();
      setNotice(`Le profil de ${worker.full_name} est maintenant approuvé.`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setUpdatingWorkerId(null);
    }
  }

  async function createWorker(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setIsCreatingWorker(true);
    setError('');
    setNotice('');
    try {
      await apiRequest('/admin/workers', {
        method: 'POST',
        body: {
          fullName: form.elements.fullName.value,
          email: form.elements.email.value,
          password: form.elements.password.value,
          category: form.elements.category.value,
        },
      });
      form.reset();
      await loadDashboard();
      setNotice('Le compte professionnel a été créé et attend son approbation.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsCreatingWorker(false);
    }
  }

  function closeMenu() {
    setIsMenuOpen(false);
    menuButtonRef.current?.focus();
  }

  function openMenu() {
    setIsMenuOpen(true);
    requestAnimationFrame(() => {
      menuRef.current?.querySelector('button, a')?.focus();
    });
  }

  useEffect(() => {
    if (!isMenuOpen) return;

    function handleMenuKeyDown(event) {
      if (event.key === 'Escape') {
        closeMenu();
      }
    }

    document.addEventListener('keydown', handleMenuKeyDown);
    return () => document.removeEventListener('keydown', handleMenuKeyDown);
  }, [isMenuOpen]);

  function openSection(id) {
    setActivePage(id);
    setIsMenuOpen(false);
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    window.scrollTo({ top: 0, behavior });
  }

  const query = search.trim().toLocaleLowerCase('fr-FR');
  const matchesSearch = (...values) => !query
    || values.filter(Boolean).join(' ').toLocaleLowerCase('fr-FR').includes(query);
  const filteredRequests = requests.filter((request) => matchesSearch(
    request.client_name,
    categoryLabels[request.category] ?? request.category,
    request.description,
    request.status,
  ));
  const filteredClients = clients.filter((client) => matchesSearch(client.full_name, client.email, client.phone));
  const filteredWorkers = workers.filter((worker) => matchesSearch(
    worker.full_name,
    worker.email,
    categoryLabels[worker.category] ?? worker.category,
    worker.service_area,
  ));
  const filteredInvitations = invitations.filter((invitation) => matchesSearch(
    invitation.client_name,
    invitation.worker_name,
    categoryLabels[invitation.category] ?? invitation.category,
    invitation.status,
  ));
  const categories = Object.entries(categoryLabels).map(([id, label]) => {
    const count = filteredRequests.filter((request) => request.category === id).length;
    return {
      id,
      label,
      count,
      share: filteredRequests.length ? Math.round((count / filteredRequests.length) * 100) : 0,
      Icon: categoryIcons[id],
    };
  });
  const filteredCategories = categories.filter(({ label, id }) => matchesSearch(label, categoryDescriptions[id]));
  const reportCategories = categories
    .map((category) => {
      const count = filteredRequests.filter((request) => request.category === category.id).length;
      return {
        ...category,
        count,
        share: filteredRequests.length ? Math.round((count / filteredRequests.length) * 100) : 0,
      };
    })
    .filter((category) => !query || matchesSearch(category.label, categoryDescriptions[category.id]) || category.count > 0);
  const categoryTotal = categories.reduce((total, category) => total + category.count, 0);
  const approvedWorkers = Number(stats?.approved_workers ?? workers.filter((worker) => worker.is_approved).length);
  const pendingWorkers = Number(stats?.pending_workers ?? 0);
  const activeRequests = Number(stats?.active_requests ?? 0);
  const totalClients = Number(stats?.clients ?? 0);
  const totalRequests = Number(stats?.total_requests ?? requests.length);
  const totalWorkers = approvedWorkers + pendingWorkers;
  const totalAccounts = totalClients + totalWorkers;
  const pendingInvitations = Number(
    stats?.pending_invitations ?? invitations.filter((invitation) => invitation.status === 'pending').length,
  );
  const recentMessages = Number(messageSummary?.messages_last_24_hours ?? 0);
  const userGroups = [
    { id: 'clients', label: 'Clients', count: totalClients, color: '#32dc7b' },
    { id: 'workers', label: 'Professionnels', count: approvedWorkers, color: '#16a7f2' },
    { id: 'pending', label: 'À valider', count: pendingWorkers, color: '#9b48ed' },
  ].map((group) => ({
    ...group,
    share: totalAccounts ? Math.round((group.count / totalAccounts) * 100) : 0,
  }));
  const recentActivities = [
    ...requests.map((request) => ({
      id: `request-${request.id}`,
      createdAt: request.created_at,
      title: {
        pending: 'Nouvelle demande reçue',
        accepted: 'Demande prise en charge',
        declined: 'Demande refusée',
        cancelled: 'Demande annulée',
      }[request.status] ?? 'Demande mise à jour',
      description: `${categoryLabels[request.category] ?? request.category} · ${request.client_name ?? 'Client'}`,
      type: 'request',
    })),
    ...workers.map((worker) => ({
      id: `worker-${worker.id}`,
      createdAt: worker.created_at,
      title: worker.is_approved ? 'Profil professionnel approuvé' : 'Nouveau profil à vérifier',
      description: `${worker.full_name} · ${categoryLabels[worker.category] ?? worker.category}`,
      type: 'worker',
    })),
  ]
    .filter((activity) => activity.createdAt && !Number.isNaN(new Date(activity.createdAt).getTime()))
    .filter((activity) => matchesSearch(activity.title, activity.description))
    .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt))
    .slice(0, 4);
  const upcomingRequests = filteredRequests
    .filter((request) => ['pending', 'accepted'].includes(request.status)
      && request.requested_at
      && new Date(request.requested_at).getTime() >= Date.now())
    .sort((left, right) => new Date(left.requested_at) - new Date(right.requested_at));
  const initials = initialsFor(user?.fullName);
  const currentSection = sectionDetails[activePage];
  const translatedSections = {
    users: { title: 'Mpampiasa', description: 'Jereo ny kaontin’ny mpanjifa sy ny mombamomba azy.' },
    professionals: { title: 'Matihanina', description: 'Araho ny mombamomba sy ny fanamarinana ireo matihanina.' },
    requests: { title: 'Fangatahana', description: 'Jereo ireo fangatahana tolotra sy ny fivoarany.' },
    invitations: { title: 'Fanasana', description: 'Araho ireo fanasana alefa eo amin’ny mpanjifa sy ny matihanina.' },
    messages: { title: 'Hafatra', description: 'Jereo ny antontan’isa momba ny hafatra.' },
    planning: { title: 'Fandaharam-potoana', description: 'Jereo ireo tolotra efa voalahatra.' },
    services: { title: 'Tolotra', description: 'Jereo ireo sokajin-tolotra misy.' },
    reports: { title: 'Tatitra', description: 'Famakafakana ny fangatahana araka ny tolotra sy ny fotoana.' },
    settings: { title: 'Fikirana', description: 'Mombamomba ny kaontinao sy ny fidirana amin’ny fitantanana.' },
  };
  const displayedSection = mg ? (translatedSections[activePage] ?? { title: 'Tabilao', description: 'Topimaso momba ny sehatra.' }) : currentSection;

  function renderDashboardPage() {
    return (
      <>
        <section className="admin-hero">
          <div className="admin-hero-copy">
            <span className="admin-hero-kicker"><ShieldCheck size={15} /> Administration</span>
            <h1>{mg ? 'Tabilao fitantanana' : 'Tableau de bord Admin'}</h1>
            <p>Gérez la plateforme et améliorez l’inclusion pour tous.</p>
            <button className="button admin-hero-button" onClick={() => openSection('reports')} type="button">
              Voir les statistiques <ArrowRight size={16} />
            </button>
          </div>
          <div className="admin-hero-art" aria-hidden="true">
            <svg viewBox="0 0 680 230" role="presentation">
              <defs>
                <linearGradient id="admin-building" x1="0" x2="1" y1="0" y2="1">
                  <stop offset="0" stopColor="#d5e5d7" />
                  <stop offset="1" stopColor="#77977c" />
                </linearGradient>
                <linearGradient id="admin-ramp" x1="0" x2="1">
                  <stop offset="0" stopColor="#dce8df" />
                  <stop offset="1" stopColor="#9bb5a1" />
                </linearGradient>
              </defs>
              <rect width="680" height="230" fill="#163a23" />
              <circle cx="570" cy="27" r="115" fill="#419456" opacity=".22" />
              <rect x="254" y="24" width="370" height="140" rx="8" fill="url(#admin-building)" />
              <rect x="274" y="42" width="120" height="102" rx="4" fill="#263e30" />
              <rect x="407" y="42" width="94" height="102" rx="4" fill="#385a41" />
              <rect x="514" y="42" width="88" height="102" rx="4" fill="#263e30" />
              <path d="M225 176h241c30 0 47-17 63-42l44-69h47l-52 90c-25 43-49 61-97 61H225z" fill="url(#admin-ramp)" />
              <path d="M300 177h166c30 0 47-17 63-42l31-49" fill="none" stroke="#edf4ef" strokeWidth="5" />
              <path d="M291 151h172c30 0 48-17 64-43l14-22" fill="none" stroke="#dce8df" strokeWidth="4" />
              <path d="M279 152v24M455 151v25M514 125l18 11" fill="none" stroke="#edf4ef" strokeLinecap="round" strokeWidth="4" />
              <rect x="559" y="37" width="61" height="70" rx="7" fill="#1766bc" stroke="#dbeaf8" strokeWidth="4" />
              <circle cx="589" cy="55" r="7" fill="#fff" />
              <path d="M586 64h12l7 10m-15-9-5 14h18l7 12m-18-26-10 9m14 7-5 11" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" />
              <path d="M95 189c19-48 38-64 61-75 24-12 42-11 60 3m-124 72c8-30 20-44 42-52m-3 52c10-40 24-60 45-73" fill="none" stroke="#50a75e" strokeLinecap="round" strokeWidth="15" opacity=".8" />
              <path d="M0 203c107-52 183-48 279-10v37H0z" fill="#0b572b" opacity=".84" />
              <path d="M625 205c22-35 39-48 55-55v80h-70z" fill="#2fc765" opacity=".8" />
            </svg>
            <div className="admin-hero-slide-dots"><span className="active" /><span /><span /><span /><span /></div>
          </div>
        </section>

        <section className="admin-stats-grid" aria-label="Statistiques principales">
          <article className="admin-stat-card admin-stat-green">
            <span className="admin-stat-icon"><UsersRound size={23} /></span>
            <div><strong>{!stats ? '—' : totalClients.toLocaleString('fr-FR')}</strong><span>Utilisateurs inscrits</span><small>Clients actifs</small></div>
          </article>
          <article className="admin-stat-card admin-stat-blue">
            <span className="admin-stat-icon"><BriefcaseBusiness size={23} /></span>
            <div><strong>{!stats ? '—' : approvedWorkers.toLocaleString('fr-FR')}</strong><span>Professionnels</span><small>{pendingWorkers} à valider</small></div>
          </article>
          <article className="admin-stat-card admin-stat-orange">
            <span className="admin-stat-icon"><FileText size={23} /></span>
            <div><strong>{!stats ? '—' : totalRequests.toLocaleString('fr-FR')}</strong><span>Demandes totales</span><small>{activeRequests} en cours</small></div>
          </article>
          <article className="admin-stat-card admin-stat-purple">
            <span className="admin-stat-icon"><CalendarDays size={23} /></span>
            <div><strong>{!stats ? '—' : activeRequests.toLocaleString('fr-FR')}</strong><span>Demandes actives</span><small>À traiter ou attribuées</small></div>
          </article>
        </section>

        <div className="admin-dashboard-grid">
          <ActivityChart requests={filteredRequests} />

          <section className="admin-widget admin-category-widget" aria-labelledby="admin-category-title">
            <div className="admin-widget-heading">
              <div><span className="admin-widget-kicker">VUE D’ENSEMBLE</span><h2 id="admin-category-title">Répartition des services</h2></div>
              <span className="admin-widget-icon"><ChartNoAxesColumnIncreasing size={18} /></span>
            </div>
            <div className="admin-category-content">
              <div
                className="admin-donut"
                style={{
                  '--transport-share': `${categories[0].share}%`,
                  '--support-share': `${categories[1].share}%`,
                  background: categoryTotal ? undefined : '#26362d',
                }}
              >
                <div><strong>{categoryTotal.toLocaleString('fr-FR')}</strong><span>Demandes</span></div>
              </div>
              <div className="admin-category-list">
                {categories.map(({ id, label, count, share, Icon }) => (
                  <div className={`admin-category-row admin-category-${id}`} key={id}>
                    <span className="admin-category-icon"><Icon size={16} /></span>
                    <span>{label}<small>{count} demande{count === 1 ? '' : 's'}</small></span>
                    <strong>{share}%</strong>
                  </div>
                ))}
              </div>
            </div>
            <p className="admin-widget-footnote">Répartition des {filteredRequests.length} demandes correspondant à la recherche.</p>
          </section>

          <section className="admin-widget admin-requests-widget" aria-labelledby="admin-requests-title">
            <div className="admin-widget-heading">
              <div><span className="admin-widget-kicker">SUIVI EN TEMPS RÉEL</span><h2 id="admin-requests-title">Demandes récentes</h2></div>
              <button className="admin-inline-link admin-link-button" onClick={() => openSection('requests')} type="button">Voir tout <ArrowRight size={14} /></button>
            </div>
            <div className="admin-request-list">
              {isLoading ? <p className="admin-empty-copy">Chargement…</p> : filteredRequests.length ? filteredRequests.slice(0, 5).map((request) => (
                <article className="admin-request-row" key={request.id}>
                  <span className={`admin-request-avatar admin-avatar-${request.category}`}>{initialsFor(request.client_name)}</span>
                  <div className="admin-request-copy"><strong>{request.client_name ?? 'Client'}</strong><span>{categoryLabels[request.category] ?? request.category}</span></div>
                  <StatusBadge status={request.status} labels={requestStatusLabels} />
                  <time dateTime={request.created_at}>{formatRelativeTime(request.created_at)}</time>
                </article>
              )) : <p className="admin-empty-copy">{search ? 'Aucune demande ne correspond à la recherche.' : 'Aucune demande à afficher pour le moment.'}</p>}
            </div>
          </section>

          <section className="admin-widget admin-management-widget" aria-labelledby="admin-management-title">
            <div className="admin-widget-heading">
              <div><span className="admin-widget-kicker">COMMUNAUTÉ</span><h2 id="admin-management-title">Gestion des utilisateurs</h2></div>
              <button className="admin-inline-link admin-link-button" onClick={() => openSection('users')} type="button">Voir tout <ArrowRight size={14} /></button>
            </div>
            <div className="admin-user-metrics">
              {userGroups.map(({ id, label, count, share, color }) => (
                <div className="admin-user-metric" key={id}>
                  <span
                    aria-label={`${share}% ${label.toLowerCase()}`}
                    className={`admin-mini-ring admin-mini-${id}`}
                    style={{ '--user-share': `${share}%`, '--ring-color': color }}
                  >
                    <span>{share}%</span>
                  </span>
                  <strong>{label}</strong>
                  <small>{count.toLocaleString('fr-FR')} comptes</small>
                </div>
              ))}
            </div>
            <p className="admin-widget-footnote">{totalAccounts.toLocaleString('fr-FR')} comptes actifs et profils à valider.</p>
          </section>

          <section className="admin-widget admin-activity-widget" aria-labelledby="admin-activity-title">
            <div className="admin-widget-heading">
              <div><span className="admin-widget-kicker">DERNIÈRES MISES À JOUR</span><h2 id="admin-activity-title">Dernières activités</h2></div>
              <button className="admin-inline-link admin-link-button" onClick={() => openSection('requests')} type="button">Voir les demandes <ArrowRight size={14} /></button>
            </div>
            {recentActivities.length ? recentActivities.map((activity) => {
              const Icon = activity.type === 'request' ? FileText : UsersRound;
              return (
                <div className={`admin-activity-row admin-activity-${activity.type}`} key={activity.id}>
                  <span className="admin-activity-dot"><Icon size={14} /></span>
                  <div><strong>{activity.title}</strong><span>{activity.description}</span></div>
                  <time dateTime={activity.createdAt}>{formatRelativeTime(activity.createdAt)}</time>
                </div>
              );
            }) : <p className="admin-empty-copy">{isLoading ? 'Chargement…' : search ? 'Aucune activité ne correspond à la recherche.' : 'Aucune activité récente à afficher.'}</p>}
          </section>

          <section className="admin-quick-actions" aria-labelledby="admin-quick-title">
            <div className="admin-quick-heading"><span className="admin-widget-kicker">RACCOURCIS</span><h2 id="admin-quick-title">Accès rapides</h2></div>
            <button onClick={() => openSection('users')} type="button"><UsersRound size={20} /><span>Gérer les utilisateurs</span></button>
            <button onClick={() => openSection('professionals')} type="button"><BriefcaseBusiness size={20} /><span>Gérer les professionnels</span></button>
            <button onClick={() => openSection('reports')} type="button"><ChartNoAxesColumnIncreasing size={20} /><span>Voir les rapports</span></button>
            <button onClick={() => openSection('requests')} type="button"><FileText size={20} /><span>Suivre les demandes</span></button>
            <button onClick={() => openSection('settings')} type="button"><Settings size={20} /><span>Paramètres du compte</span></button>
          </section>
        </div>
      </>
    );
  }

  function renderSectionPage() {
    if (activePage === 'users') {
      return (
        <>
          <div className="admin-page-metrics">
            <article><span>Clients actifs</span><strong>{totalClients.toLocaleString('fr-FR')}</strong></article>
            <article><span>Professionnels validés</span><strong>{approvedWorkers.toLocaleString('fr-FR')}</strong></article>
            <article><span>Profils à valider</span><strong>{pendingWorkers.toLocaleString('fr-FR')}</strong></article>
          </div>
          <section className="admin-widget admin-table-widget">
            <div className="admin-widget-heading"><div><span className="admin-widget-kicker">COMPTES CLIENTS</span><h2>Répertoire des utilisateurs</h2></div><span className="admin-result-count">{filteredClients.length} affiché{filteredClients.length === 1 ? '' : 's'} · limite API 100</span></div>
            {filteredClients.length ? (
              <div className="admin-table-wrap"><table className="admin-data-table">
                <thead><tr><th>Nom</th><th>Courriel</th><th>Téléphone</th><th>Inscription</th></tr></thead>
                <tbody>{filteredClients.map((client) => (
                  <tr key={client.id}>
                    <td><span className="admin-table-person"><span className="admin-request-avatar">{initialsFor(client.full_name)}</span><strong>{client.full_name}</strong></span></td>
                    <td><a href={`mailto:${client.email}`}>{client.email}</a></td>
                    <td>{client.phone || '—'}</td>
                    <td>{formatDate(client.created_at)}</td>
                  </tr>
                ))}</tbody>
              </table></div>
            ) : <EmptyState Icon={UsersRound} title="Aucun utilisateur trouvé" description={query ? 'Modifiez votre recherche puis réessayez.' : 'Les comptes clients apparaîtront ici dès leur inscription.'} />}
          </section>
        </>
      );
    }

    if (activePage === 'professionals') {
      return (
        <>
          <section className="admin-widget admin-worker-create-widget">
            <div className="admin-widget-heading">
              <div><span className="admin-widget-kicker">NOUVEAU COMPTE</span><h2>Ajouter un professionnel</h2></div>
              <span className="admin-widget-icon"><UserPlus size={18} /></span>
            </div>
            <form className="admin-worker-create-form" onSubmit={createWorker}>
              <label>Nom complet
                <input autoComplete="name" maxLength="120" minLength="2" name="fullName" required />
              </label>
              <label>Adresse courriel
                <input autoComplete="email" name="email" required type="email" />
              </label>
              <label>Mot de passe temporaire
                <input autoComplete="new-password" maxLength="72" minLength="12" name="password" required type="password" />
              </label>
              <label>Spécialité
                <select defaultValue="" name="category" required>
                  <option disabled value="">Choisir une spécialité</option>
                  {Object.entries(categoryLabels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                </select>
              </label>
              <button className="admin-outline-button" disabled={isCreatingWorker} type="submit">
                <UserPlus size={16} />{isCreatingWorker ? 'Création…' : 'Créer le compte'}
              </button>
            </form>
            <p className="admin-widget-footnote">Le nouveau compte doit être approuvé avant que le professionnel puisse se connecter.</p>
          </section>
          <div className="admin-page-metrics">
            <article><span>Profils reçus</span><strong>{workers.length.toLocaleString('fr-FR')}</strong></article>
            <article><span>Approuvés</span><strong>{approvedWorkers.toLocaleString('fr-FR')}</strong></article>
            <article><span>À valider</span><strong>{pendingWorkers.toLocaleString('fr-FR')}</strong></article>
          </div>
          <section className="admin-widget admin-table-widget">
            <div className="admin-widget-heading"><div><span className="admin-widget-kicker">RÉPERTOIRE PROFESSIONNEL</span><h2>Profils professionnels</h2></div><span className="admin-result-count">{filteredWorkers.length} affiché{filteredWorkers.length === 1 ? '' : 's'} · limite API 200</span></div>
            {filteredWorkers.length ? (
              <div className="admin-table-wrap"><table className="admin-data-table">
              <thead><tr><th>Professionnel</th><th>Spécialité</th><th>Zone</th><th>Statut</th><th>Disponibilité</th><th>Action</th></tr></thead>
                <tbody>{filteredWorkers.map((worker) => (
                  <tr key={worker.id}>
                    <td><span className="admin-table-person"><span className="admin-request-avatar admin-avatar-security">{initialsFor(worker.full_name)}</span><span><strong>{worker.full_name}</strong><small>{worker.email}</small></span></span></td>
                    <td>{categoryLabels[worker.category] ?? worker.category}</td>
                    <td>{worker.service_area || '—'}</td>
                  <td><StatusBadge status={!worker.is_active ? 'declined' : worker.is_approved ? 'accepted' : 'pending'} labels={{ accepted: 'Approuvé', pending: 'À valider', declined: 'Compte inactif' }} /></td>
                    <td>{worker.is_available ? 'Disponible' : 'Indisponible'}</td>
                  <td>{!worker.is_approved && worker.is_active && <button className="admin-outline-button admin-approval-button" disabled={updatingWorkerId === worker.id} onClick={() => approveWorker(worker)} type="button"><Check size={14} />{updatingWorkerId === worker.id ? 'Validation…' : 'Approuver'}</button>}</td>
                  </tr>
                ))}</tbody>
              </table></div>
            ) : <EmptyState Icon={BriefcaseBusiness} title="Aucun professionnel trouvé" description={query ? 'Modifiez votre recherche puis réessayez.' : 'Les profils professionnels apparaîtront ici.'} />}
          </section>
        </>
      );
    }

    if (activePage === 'requests') {
      return (
        <section className="admin-widget admin-table-widget">
          <div className="admin-widget-heading"><div><span className="admin-widget-kicker">SUIVI DES SERVICES</span><h2>Toutes les demandes récentes</h2></div><span className="admin-result-count">{filteredRequests.length} affichée{filteredRequests.length === 1 ? '' : 's'} · limite API 100</span></div>
          {filteredRequests.length ? (
            <div className="admin-table-wrap"><table className="admin-data-table">
              <thead><tr><th>Client</th><th>Service</th><th>Date souhaitée</th><th>Professionnel</th><th>Statut</th></tr></thead>
              <tbody>{filteredRequests.map((request) => (
                <tr key={request.id}>
                  <td><span className="admin-table-person"><span className="admin-request-avatar admin-avatar-transport">{initialsFor(request.client_name)}</span><strong>{request.client_name ?? 'Client'}</strong></span></td>
                  <td>{categoryLabels[request.category] ?? request.category}</td>
                  <td>{formatDate(request.requested_at, true)}</td>
                  <td>{request.worker_name || 'Non attribué'}</td>
                  <td><StatusBadge status={request.status} labels={requestStatusLabels} /></td>
                </tr>
              ))}</tbody>
            </table></div>
          ) : <EmptyState Icon={FileText} title="Aucune demande trouvée" description={query ? 'Modifiez votre recherche puis réessayez.' : 'Les demandes de service apparaîtront ici.'} />}
        </section>
      );
    }

    if (activePage === 'invitations') {
      return (
        <section className="admin-widget admin-table-widget">
          <div className="admin-widget-heading"><div><span className="admin-widget-kicker">MISES EN RELATION</span><h2>Invitations récentes</h2></div><span className="admin-result-count">{filteredInvitations.length} affichée{filteredInvitations.length === 1 ? '' : 's'}</span></div>
          {filteredInvitations.length ? (
            <div className="admin-table-wrap"><table className="admin-data-table">
              <thead><tr><th>Demande</th><th>Client</th><th>Professionnel</th><th>Envoyée le</th><th>Statut</th></tr></thead>
              <tbody>{filteredInvitations.map((invitation) => (
                <tr key={invitation.id}>
                  <td>{categoryLabels[invitation.category] ?? invitation.category}</td>
                  <td>{invitation.client_name}</td>
                  <td>{invitation.worker_name}</td>
                  <td>{formatDate(invitation.created_at, true)}</td>
                  <td><StatusBadge status={invitation.status} labels={invitationStatusLabels} /></td>
                </tr>
              ))}</tbody>
            </table></div>
          ) : <EmptyState Icon={Send} title="Aucune invitation à afficher" description={query ? 'Aucune invitation ne correspond à votre recherche.' : 'Les invitations existantes apparaîtront ici. Aucune donnée fictive n’est affichée.'} onAction={() => openSection('requests')} actionLabel="Consulter les demandes" />}
        </section>
      );
    }

    if (activePage === 'messages') {
      return (
        <>
          <div className="admin-page-metrics">
            <article><span>Conversations privées</span><strong>{Number(messageSummary?.conversations ?? 0).toLocaleString('fr-FR')}</strong></article>
            <article><span>Messages enregistrés</span><strong>{Number(messageSummary?.messages ?? 0).toLocaleString('fr-FR')}</strong></article>
            <article><span>Messages sur 24 h</span><strong>{recentMessages.toLocaleString('fr-FR')}</strong></article>
          </div>
          <section className="admin-widget">
            <EmptyState Icon={MessageCircle} title="Échanges protégés" description="Les conversations restent privées entre le client et le professionnel concernés. Cette vue admin ne présente que des volumes agrégés, sans noms ni contenu des messages." />
          </section>
        </>
      );
    }

    if (activePage === 'planning') {
      return (
        <section className="admin-widget admin-table-widget">
          <div className="admin-widget-heading"><div><span className="admin-widget-kicker">SERVICES À VENIR</span><h2>Planning des demandes</h2></div><span className="admin-result-count">{upcomingRequests.length} à venir</span></div>
          {upcomingRequests.length ? (
            <div className="admin-table-wrap"><table className="admin-data-table">
              <thead><tr><th>Date prévue</th><th>Client</th><th>Service</th><th>Lieu</th><th>Statut</th></tr></thead>
              <tbody>{upcomingRequests.map((request) => (
                <tr key={request.id}>
                  <td><span className="admin-date-cell"><CalendarDays size={15} />{formatDate(request.requested_at, true)}</span></td>
                  <td>{request.client_name ?? 'Client'}</td>
                  <td>{categoryLabels[request.category] ?? request.category}</td>
                  <td>{request.location || '—'}</td>
                  <td><StatusBadge status={request.status} labels={requestStatusLabels} /></td>
                </tr>
              ))}</tbody>
            </table></div>
          ) : <EmptyState Icon={CalendarDays} title="Aucun service planifié à venir" description="Le planning est calculé à partir des dates souhaitées des demandes en attente ou attribuées." onAction={() => openSection('requests')} actionLabel="Consulter les demandes" />}
        </section>
      );
    }

    if (activePage === 'services') {
      return (
        <>
          <div className="admin-page-metrics">
            <article><span>Catégories de service</span><strong>{filteredCategories.length}</strong></article>
            <article><span>Demandes correspondantes</span><strong>{filteredRequests.length}</strong></article>
            <article><span>Demandes totales</span><strong>{totalRequests.toLocaleString('fr-FR')}</strong></article>
          </div>
          <div className="admin-service-grid">
            {filteredCategories.length ? filteredCategories.map(({ id, label, count, share, Icon }) => (
              <article className={`admin-widget admin-service-card admin-category-${id}`} key={id}>
                <span className="admin-service-icon"><Icon size={22} /></span>
                <span className="admin-widget-kicker">CATÉGORIE DE SERVICE</span>
                <h2>{label}</h2>
                <p>{categoryDescriptions[id]}</p>
                <div className="admin-service-count"><strong>{count}</strong><span> demandes · {share}% des demandes chargées</span></div>
              </article>
            )) : <EmptyState Icon={HeartHandshake} title="Aucun service trouvé" description="Modifiez votre recherche puis réessayez." />}
          </div>
        </>
      );
    }

    if (activePage === 'reports') {
      return (
        <>
          <div className="admin-page-metrics">
            <article><span>Demandes correspondantes</span><strong>{filteredRequests.length.toLocaleString('fr-FR')}</strong></article>
            <article><span>Demandes actives</span><strong>{filteredRequests.filter((request) => ['pending', 'accepted'].includes(request.status)).length.toLocaleString('fr-FR')}</strong></article>
            <article><span>Services distincts</span><strong>{reportCategories.filter((category) => category.count > 0).length}</strong></article>
          </div>
          <div className="admin-report-grid">
            <ActivityChart requests={filteredRequests} />
            <section className="admin-widget">
              <div className="admin-widget-heading"><div><span className="admin-widget-kicker">PAR CATÉGORIE</span><h2>Demandes chargées</h2></div></div>
              <div className="admin-report-category-list">
                {reportCategories.map(({ id, label, count, share, Icon }) => (
                  <div className={`admin-report-category admin-category-${id}`} key={id}>
                    <span className="admin-category-icon"><Icon size={17} /></span>
                    <span>{label}<small>{share}% du volume chargé</small></span>
                    <strong>{count}</strong>
                  </div>
                ))}
              </div>
              <p className="admin-widget-footnote">Les calculs portent sur les demandes retournées par l’API (maximum 100).</p>
            </section>
          </div>
        </>
      );
    }

    return (
      <div className="admin-settings-grid">
        <section className="admin-widget">
          <div className="admin-widget-heading"><div><span className="admin-widget-kicker">COMPTE CONNECTÉ</span><h2>Profil administrateur</h2></div><span className="admin-widget-icon"><ShieldCheck size={18} /></span></div>
          <dl className="admin-settings-list">
            <div><dt>Nom</dt><dd>{user?.fullName ?? 'Administrateur'}</dd></div>
            <div><dt>Adresse courriel</dt><dd><Mail size={15} />{user?.email ?? '—'}</dd></div>
            <div><dt>Rôle</dt><dd>Administrateur</dd></div>
            <div><dt>État de l’API</dt><dd><ApiStatus /></dd></div>
          </dl>
          <button className="admin-outline-button admin-signout-button" onClick={handleSignOut} type="button"><LogOut size={16} />Se déconnecter</button>
        </section>
        <section className="admin-widget">
          <div className="admin-widget-heading"><div><span className="admin-widget-kicker">ACCÈS ET DONNÉES</span><h2>Informations de sécurité</h2></div><span className="admin-widget-icon"><ShieldCheck size={18} /></span></div>
          <p className="admin-settings-note">Cette console affiche uniquement les informations renvoyées par l’API d’administration. Les réglages qui ne sont pas encore pris en charge par le serveur ne sont pas présentés comme modifiables.</p>
          <div className="admin-settings-summary"><span><UsersRound size={16} />Clients chargés</span><strong>{clients.length}</strong></div>
          <div className="admin-settings-summary"><span><BriefcaseBusiness size={16} />Professionnels chargés</span><strong>{workers.length}</strong></div>
          <div className="admin-settings-summary"><span><FileText size={16} />Demandes chargées</span><strong>{requests.length}</strong></div>
        </section>
      </div>
    );
  }

  return (
    <div className="app-shell admin-shell">
      <a className="skip-link" href="#admin-main">Aller au contenu principal</a>
      <aside ref={menuRef} id="app-navigation" className={`sidebar admin-sidebar ${isMenuOpen ? 'sidebar-open' : ''}`} aria-label={mg ? 'Fikarohana lehibe' : 'Navigation principale'}>
        <button className="brand admin-brand-button" onClick={() => openSection('dashboard')} type="button" aria-label="Ouvrier, accueil">
          <span className="brand-mark"><HeartHandshake size={25} strokeWidth={2.2} /></span>
          <span>Ouvrier<span className="brand-period">.</span><small>Ensemble, sans limite</small></span>
        </button>
        <nav className="nav-list" aria-label={mg ? 'Menu fitantanana' : 'Menu d’administration'}>
          {adminNavigation.map(({ id, label, Icon }) => {
            const navLabel = mg ? ({ dashboard: 'Tabilao', users: 'Mpampiasa', professionals: 'Matihanina', requests: 'Fangatahana', invitations: 'Fanasana', messages: 'Hafatra', planning: 'Fandaharam-potoana', services: 'Tolotra', reports: 'Tatitra', settings: 'Fikirana' }[id] ?? label) : label;
            const badgeCount = {
              users: totalClients,
              professionals: pendingWorkers,
              requests: activeRequests,
              invitations: pendingInvitations,
              messages: recentMessages,
            }[id] ?? 0;
            return (
              <button
                aria-current={activePage === id ? 'page' : undefined}
                className={`nav-item ${activePage === id ? 'nav-item-active' : ''}`}
                key={id}
                onClick={() => openSection(id)}
                type="button"
              >
                <Icon size={19} aria-hidden="true" />
                <span>{navLabel}</span>
                {badgeCount > 0 && <span className="nav-badge">{badgeCount}</span>}
              </button>
            );
          })}
          <button className="nav-item admin-logout-nav" onClick={handleSignOut} type="button">
            <LogOut size={19} aria-hidden="true" /><span>{mg ? 'Hivoaka' : 'Déconnexion'}</span>
          </button>
        </nav>
        <div className="admin-sidebar-promo">
          <span className="admin-promo-art" aria-hidden="true"><HeartHandshake size={31} /></span>
          <strong>Une société inclusive commence par vous !</strong>
          <button onClick={() => openSection('dashboard')} type="button">Ensemble <ArrowRight size={14} /></button>
        </div>
        <div className="admin-sidebar-copyright">© {new Date().getFullYear()} Ouvrier</div>
      </aside>
      {isMenuOpen && <button className="mobile-backdrop" aria-label="Fermer le menu" onClick={closeMenu} />}

      <main className="main-content admin-main" id="admin-main">
        <header className="topbar">
          <button
            className="mobile-menu-button icon-button"
            aria-label="Ouvrir le menu de navigation"
            aria-expanded={isMenuOpen}
            aria-controls="app-navigation"
            ref={menuButtonRef}
            onClick={openMenu}
            type="button"
          >
            <Menu size={21} aria-hidden="true" />
          </button>
          <label className="admin-search">
            <Search size={17} aria-hidden="true" />
            <span className="sr-only">Rechercher dans la section</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher..." />
          </label>
          <div className="topbar-actions">
            <PortalSwitcher current="admin" />
            <ApiStatus />
            <PreferencesControls />
            <button
              className="admin-notification"
              onClick={() => openSection(pendingWorkers ? 'professionals' : 'invitations')}
              type="button"
              aria-label={`${pendingWorkers + pendingInvitations} éléments à traiter`}
            >
              <Bell size={20} aria-hidden="true" />
              {pendingWorkers + pendingInvitations > 0 && <span>{pendingWorkers + pendingInvitations}</span>}
            </button>
            <div className="admin-profile-button" aria-label={`Connecté en tant que ${user?.fullName ?? 'Administrateur'}`}>
              <span className="admin-profile-avatar">{initials}</span>
              <span>{user?.fullName?.split(' ')[0] ?? 'Admin'}</span>
              <ChevronDown size={15} aria-hidden="true" />
            </div>
          </div>
        </header>

        <div className={`page-content admin-page-content ${activePage === 'dashboard' ? '' : 'admin-section-page'}`}>
          {error && <p className="auth-error" role="alert">{error}<button className="text-button" onClick={loadDashboard} type="button">Réessayer</button></p>}
          {notice && <p className="api-notice" role="status">{notice}</p>}
          {isLoading && <p className="admin-loading" role="status">Chargement des données du tableau de bord…</p>}
          {activePage === 'dashboard' ? renderDashboardPage() : (
            <>
              <header className="admin-section-header">
                <div>
                  <span className="admin-widget-kicker">ESPACE ADMINISTRATION</span>
                  <h1>{displayedSection.title}</h1>
                  <p>{displayedSection.description}</p>
                </div>
                <button className="admin-outline-button" disabled={isLoading} onClick={loadDashboard} type="button">
                  <RefreshCw size={16} />Actualiser
                </button>
              </header>
              {renderSectionPage()}
            </>
          )}
          <footer className="admin-footer">
            <span>© {new Date().getFullYear()} Ouvrier</span>
            <span><span className="admin-online-dot" /> Console consultée · {new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date())}</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;
