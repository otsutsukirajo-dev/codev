import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  Clock3,
  FileText,
  HeartHandshake,
  LogOut,
  Menu,
  MessageCircle,
  Send,
  ShieldCheck,
  UsersRound,
  X,
} from 'lucide-react';
import ApiStatus from '../../components/common/ApiStatus.jsx';
import PreferencesControls from '../../components/common/PreferencesControls.jsx';
import PortalSwitcher from '../../components/common/PortalSwitcher.jsx';
import MessagingPanel from '../../components/messaging/MessagingPanel.jsx';
import { useAuthContext } from '../../contexts/AuthContext.jsx';
import { apiRequest } from '../../services/api.js';
import { usePreferences } from '../../contexts/PreferencesContext.jsx';

const workerSections = ['Accueil', 'Mes invitations', 'Mes missions', 'Mon planning', 'Messages'];

const statusLabels = {
  pending: 'En attente',
  accepted: 'Acceptée',
  declined: 'Refusée',
  cancelled: 'Annulée',
};

const categoryLabels = {
  transport: 'Transport adapté',
  security: 'Accompagnement',
  interpretation: 'Interprétation',
};

function WorkerDashboard() {
  const [activeSection, setActiveSection] = useState(workerSections[0]);
  const [invitations, setInvitations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const menuButtonRef = useRef(null);
  const [error, setError] = useState('');
  const [pendingAction, setPendingAction] = useState('');
  const { user, signOut } = useAuthContext();
  const { language } = usePreferences();
  const mg = language === 'mg';
  const navigate = useNavigate();

  async function loadWorkerData() {
    setIsLoading(true);
    try {
      const [invitationList, requestList] = await Promise.all([
        apiRequest('/invitations'),
        apiRequest('/requests'),
      ]);
      setInvitations(invitationList);
      setRequests(requestList);
      setError('');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadWorkerData();
  }, []);

  async function respondToInvitation(invitationId, status) {
    setPendingAction(invitationId);
    setError('');
    try {
      await apiRequest(`/invitations/${invitationId}/respond`, {
        method: 'PATCH',
        body: { status },
      });
      await loadWorkerData();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setPendingAction('');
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

  function closeMenu() {
    if (isMenuOpen) menuButtonRef.current?.focus();
    setIsMenuOpen(false);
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
        setIsMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    }

    document.addEventListener('keydown', handleMenuKeyDown);
    return () => document.removeEventListener('keydown', handleMenuKeyDown);
  }, [isMenuOpen]);

  function openSection(section) {
    setActiveSection(section);
    closeMenu();
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    window.scrollTo({ top: 0, behavior });
  }

  const pendingInvitations = invitations.filter((invitation) => invitation.status === 'pending');
  const activeMissions = requests.filter((request) => ['pending', 'accepted'].includes(request.status));
  const upcomingRequests = requests
    .filter((request) => ['pending', 'accepted'].includes(request.status)
      && new Date(request.requested_at).getTime() >= Date.now())
    .sort((left, right) => new Date(left.requested_at) - new Date(right.requested_at));
  const nextRequest = upcomingRequests[0];
  const initials = user?.fullName?.split(' ').map((part) => part[0]).join('').slice(0, 2);

  return (
    <div className="app-shell worker-shell">
      <a className="skip-link" href="#worker-main">Aller au contenu principal</a>
      <aside ref={menuRef} id="app-navigation" className={`sidebar worker-sidebar ${isMenuOpen ? 'sidebar-open' : ''}`} aria-label={mg ? 'Fikarohana lehibe' : 'Navigation principale'}>
        <a className="brand" href="#worker-main" onClick={() => openSection('Accueil')} aria-label="Ouvrier, accueil">
          <span className="brand-mark"><HeartHandshake size={23} strokeWidth={2.2} /></span>
          <span>Ouvrier<span className="brand-period">.</span></span>
        </a>
        <div className="side-label">{mg ? "TOERAN’NY MATIHANINA" : "ESPACE PROFESSIONNEL"}</div>
        <nav className="nav-list" aria-label="Menu professionnel">
          {workerSections.map((section) => {
            const navLabel = mg ? ({ 'Accueil': 'Fandraisana', 'Mes invitations': 'Fanasana', 'Mes missions': 'Ny asako', 'Mon planning': 'Fandaharam-potoanako', 'Messages': 'Hafatra' }[section] ?? section) : section;
            const Icon = section === 'Accueil' ? HeartHandshake
              : section === 'Mes invitations' ? Send
                : section === 'Mes missions' ? BriefcaseBusiness
                  : section === 'Messages' ? MessageCircle
                    : CalendarDays;
            return (
              <button
                className={`nav-item ${activeSection === section ? 'nav-item-active' : ''}`}
                key={section}
                onClick={() => openSection(section)}
                aria-current={activeSection === section ? 'page' : undefined}
                type="button"
              >
                <Icon size={19} />
                <span>{navLabel}</span>
                {section === 'Mes invitations' && pendingInvitations.length > 0 && <span className="nav-badge">{pendingInvitations.length}</span>}
              </button>
            );
          })}
        </nav>
        <div className="worker-sidebar-promo">
          <span className="worker-promo-mark"><HeartHandshake size={27} /></span>
          <strong>L’inclusion commence avec vous.</strong>
          <span>Ensemble, faisons la différence.</span>
        </div>
        <div className="sidebar-bottom">
          <button className="profile-button" onClick={handleSignOut}>
            <span className="avatar avatar-user">{initials}</span>
            <span className="profile-copy"><strong>{user?.fullName ?? 'Professionnel'}</strong><small>Se déconnecter</small></span>
            <LogOut size={15} className="profile-chevron" />
          </button>
        </div>
      </aside>
      {isMenuOpen && <button className="mobile-backdrop" aria-label="Fermer le menu" onClick={closeMenu} />}

      <main className="main-content worker-main" id="worker-main">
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
          <div className="breadcrumb"><span>{mg ? 'Ny toerako' : 'Mon espace'}</span><span className="breadcrumb-slash">/</span><strong>{activeSection}</strong></div>
          <div className="topbar-actions">
            <PortalSwitcher current="worker" />
            <ApiStatus />
            <PreferencesControls />
            <button className="worker-notification" aria-label={`${pendingInvitations.length} invitations en attente, afficher les invitations`} onClick={() => openSection('Mes invitations')} type="button"><Bell size={19} aria-hidden="true" /><span>{pendingInvitations.length}</span></button>
            <span className="worker-profile-label">{user?.fullName?.split(' ')[0]}</span>
            <span className="avatar avatar-user worker-top-avatar">{initials}</span>
          </div>
        </header>

        <div className="page-content worker-page-content">
          {activeSection === 'Accueil' ? (
            <>
              <section className="worker-hero">
                <div className="worker-hero-copy">
                  <span className="worker-hero-kicker"><ShieldCheck size={15} /> ESPACE PROFESSIONNEL</span>
                  <h1>{mg ? <>Miara-mamorona fiarahamonina <em>misokatra ho an’ny rehetra.</em></> : <>Ensemble pour une société <em>plus inclusive.</em></>}</h1>
                  <p>Votre engagement contribue à rendre l’accompagnement accessible à toutes et à tous.</p>
                  <button className="button worker-hero-button" onClick={() => openSection('Mes invitations')}>Voir mes invitations <ArrowRight size={16} /></button>
                </div>
                <div className="worker-hero-art" aria-hidden="true">
                  <span className="worker-art-orbit worker-art-orbit-one" />
                  <span className="worker-art-orbit worker-art-orbit-two" />
                  <span className="worker-art-person worker-art-person-one" />
                  <span className="worker-art-person worker-art-person-two" />
                  <span className="worker-art-heart"><HeartHandshake size={35} /></span>
                  <span className="worker-art-spark worker-art-spark-one">✦</span>
                  <span className="worker-art-spark worker-art-spark-two">✳</span>
                </div>
              </section>

              <section className="worker-stats-grid" aria-label="Résumé de votre activité">
                <article className="worker-stat-card"><span className="worker-stat-icon worker-stat-green"><Send size={20} /></span><div><strong>{isLoading ? '—' : pendingInvitations.length}</strong><span>Invitations à traiter</span></div><small>À votre attention</small></article>
                <article className="worker-stat-card"><span className="worker-stat-icon worker-stat-orange"><BriefcaseBusiness size={20} /></span><div><strong>{isLoading ? '—' : activeMissions.length}</strong><span>Missions en cours</span></div><small>{requests.length} demande{requests.length > 1 ? 's' : ''} suivie{requests.length > 1 ? 's' : ''}</small></article>
                <article className="worker-stat-card"><span className="worker-stat-icon worker-stat-blue"><Check size={20} /></span><div><strong>{isLoading ? '—' : invitations.filter((invitation) => invitation.status === 'accepted').length}</strong><span>Invitations acceptées</span></div><small>Votre activité</small></article>
                <article className="worker-stat-card"><span className="worker-stat-icon worker-stat-purple"><CalendarDays size={20} /></span><div><strong>{nextRequest ? new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short' }).format(new Date(nextRequest.requested_at)) : '—'}</strong><span>Prochaine demande</span></div><small>{nextRequest ? categoryLabels[nextRequest.category] ?? nextRequest.category : 'Aucune demande à venir'}</small></article>
              </section>

              {error && <p className="auth-error" role="alert">{error}<button className="text-button" onClick={loadWorkerData}>Réessayer</button></p>}
              {isLoading && <p className="worker-loading" role="status">Chargement de votre espace…</p>}

              <div className="worker-dashboard-grid">
                <section className="worker-panel worker-invitations-panel" aria-labelledby="worker-invitations-title">
                  <div className="worker-panel-heading"><div><span className="section-kicker">À CONSULTER</span><h2 id="worker-invitations-title">{mg ? 'Fanasana vao haingana' : 'Invitations récentes'}</h2></div><button className="text-button" onClick={() => openSection('Mes invitations')}>{mg ? 'Jereo rehetra' : 'Voir tout'} <ArrowRight size={14} /></button></div>
                  {pendingInvitations.length ? pendingInvitations.slice(0, 4).map((invitation) => (
                    <article className="worker-invitation-row" key={invitation.id}>
                      <span className="worker-list-icon"><UsersRound size={17} /></span>
                      <div className="worker-invitation-copy"><strong>{invitation.client_name}</strong><span>{categoryLabels[invitation.category] ?? invitation.category} · {invitation.location ?? 'Lieu à préciser'}</span><small>{new Date(invitation.requested_at).toLocaleString('fr-FR')}</small></div>
                      <span className="worker-status worker-status-pending">En attente</span>
                      <div className="worker-row-actions">
                        <button className="worker-accept-button" disabled={pendingAction === invitation.id} onClick={() => respondToInvitation(invitation.id, 'accepted')}><Check size={14} aria-hidden="true" /> Accepter</button>
                        <button className="worker-decline-button" aria-label="Refuser l’invitation" disabled={pendingAction === invitation.id} onClick={() => respondToInvitation(invitation.id, 'declined')}><X size={15} aria-hidden="true" /></button>
                      </div>
                    </article>
                  )) : <div className="worker-empty-state"><Send size={23} /><p>{isLoading ? 'Chargement des invitations…' : 'Aucune invitation en attente pour le moment.'}</p></div>}
                </section>

                <section className="worker-panel worker-activity-panel" aria-labelledby="worker-activity-title">
                  <div className="worker-panel-heading"><div><span className="section-kicker">SUIVI PERSONNEL</span><h2 id="worker-activity-title">{mg ? 'Asa vao haingana' : 'Activité récente'}</h2></div><Clock3 size={18} className="worker-muted-icon" /></div>
                  {requests.slice(0, 4).map((request) => (
                    <div className="worker-activity-row" key={request.id}>
                      <span className="worker-activity-icon"><FileText size={15} /></span>
                      <div><strong>{categoryLabels[request.category] ?? request.category}</strong><span>{request.client_name} · {statusLabels[request.status] ?? request.status}</span></div>
                      <time dateTime={request.requested_at}>{new Date(request.requested_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</time>
                    </div>
                  ))}
                  {!isLoading && requests.length === 0 && <div className="worker-empty-state worker-empty-compact"><p>Vos missions apparaîtront ici lorsqu’une demande vous sera attribuée.</p></div>}
                  <div className="worker-safety-note"><ShieldCheck size={17} /><span>Vos échanges et informations sont protégés.</span></div>
                </section>
              </div>

              <section className="worker-service-strip" aria-label="Vos services">
                <span className="worker-service-strip-icon"><HeartHandshake size={20} /></span>
                <div><strong>Un accompagnement de qualité change tout.</strong><span>Merci de faire partie de la communauté Ouvrier.</span></div>
                <button className="text-button" onClick={() => openSection('Mon planning')}>Mon planning <ArrowRight size={14} /></button>
              </section>
            </>
          ) : activeSection === 'Mes invitations' ? (
            <section className="worker-panel worker-list-page" aria-labelledby="worker-all-invitations-title">
              <div className="worker-panel-heading"><div><span className="section-kicker">DEMANDES DE CLIENTS</span><h1 id="worker-all-invitations-title">{mg ? 'Ny fanasako' : 'Mes invitations'}</h1></div><span className="worker-panel-count">{pendingInvitations.length} en attente</span></div>
              {error && <p className="auth-error" role="alert">{error}<button className="text-button" onClick={loadWorkerData}>Réessayer</button></p>}
              {isLoading ? <p className="worker-list-message" role="status">Chargement de vos invitations…</p> : invitations.length ? invitations.map((invitation) => (
                <article className="worker-invitation-row" key={invitation.id}>
                  <span className="worker-list-icon"><BriefcaseBusiness size={17} /></span>
                  <div className="worker-invitation-copy"><strong>{categoryLabels[invitation.category] ?? invitation.category} · {invitation.client_name}</strong><span>{new Date(invitation.requested_at).toLocaleString('fr-FR')} · {invitation.location ?? 'Lieu non précisé'}</span><small>{invitation.description}</small></div>
                  <span className={`worker-status worker-status-${invitation.status}`}>{statusLabels[invitation.status] ?? invitation.status}</span>
                  {invitation.status === 'pending' && <div className="worker-row-actions"><button className="worker-accept-button" disabled={pendingAction === invitation.id} onClick={() => respondToInvitation(invitation.id, 'accepted')}><Check size={14} aria-hidden="true" /> Accepter</button><button className="worker-decline-button" aria-label="Refuser l’invitation" disabled={pendingAction === invitation.id} onClick={() => respondToInvitation(invitation.id, 'declined')}><X size={15} aria-hidden="true" /></button></div>}
                </article>
              )) : <div className="worker-empty-state"><Send size={23} /><p>Aucune invitation reçue pour le moment.</p></div>}
            </section>
          ) : activeSection === 'Mes missions' ? (
            <section className="worker-panel worker-list-page" aria-labelledby="worker-missions-title">
              <div className="worker-panel-heading"><div><span className="section-kicker">SUIVI DES DEMANDES</span><h1 id="worker-missions-title">{mg ? 'Ny asako' : 'Mes missions'}</h1></div><span className="worker-panel-count">{requests.length} demandes</span></div>
              {error && <p className="auth-error" role="alert">{error}<button className="text-button" onClick={loadWorkerData}>Réessayer</button></p>}
              {isLoading ? <p className="worker-list-message" role="status">Chargement de vos missions…</p> : requests.length ? requests.map((request) => (
                <article className="worker-invitation-row" key={request.id}>
                  <span className="worker-list-icon"><BriefcaseBusiness size={17} /></span>
                  <div className="worker-invitation-copy"><strong>{categoryLabels[request.category] ?? request.category} · {request.client_name}</strong><span>{new Date(request.requested_at).toLocaleString('fr-FR')} · {request.location ?? 'Lieu non précisé'}</span><small>{request.description}</small></div>
                  <span className={`worker-status worker-status-${request.status}`}>{statusLabels[request.status] ?? request.status}</span>
                </article>
              )) : <div className="worker-empty-state"><BriefcaseBusiness size={23} /><p>Vos missions apparaîtront ici après acceptation d’une invitation.</p></div>}
            </section>
          ) : activeSection === 'Mon planning' ? (
            <section className="worker-panel worker-list-page" aria-labelledby="worker-planning-title">
              <div className="worker-panel-heading"><div><span className="section-kicker">DATES À VENIR</span><h1 id="worker-planning-title">{mg ? 'Ny fandaharam-potoanako' : 'Mon planning'}</h1></div><span className="worker-panel-count">{upcomingRequests.length} à venir</span></div>
              {error && <p className="auth-error" role="alert">{error}<button className="text-button" onClick={loadWorkerData} type="button">Réessayer</button></p>}
              {isLoading ? <p className="worker-list-message" role="status">Chargement du planning…</p> : upcomingRequests.length ? upcomingRequests.map((request) => (
                <article className="worker-invitation-row" key={request.id}>
                  <span className="worker-list-icon"><CalendarDays size={17} /></span>
                  <div className="worker-invitation-copy"><strong>{categoryLabels[request.category] ?? request.category} · {request.client_name}</strong><span>{new Date(request.requested_at).toLocaleString('fr-FR')} · {request.location || 'Lieu non précisé'}</span><small>{request.description}</small></div>
                  <span className={`worker-status worker-status-${request.status}`}>{statusLabels[request.status] ?? request.status}</span>
                </article>
              )) : <div className="worker-empty-state"><CalendarDays size={23} /><p>Aucune demande future en attente ou acceptée.</p></div>}
            </section>
          ) : (
            <MessagingPanel />
          )}

          <footer className="page-footer worker-footer"><span>© {new Date().getFullYear()} Ouvrier</span><span>Professionnels engagés, société inclusive <HeartHandshake size={14} /></span></footer>
        </div>
      </main>
    </div>
  );
}

export default WorkerDashboard;
