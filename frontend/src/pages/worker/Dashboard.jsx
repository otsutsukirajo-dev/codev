import { useEffect, useState } from 'react';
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
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Search,
  Send,
  ShieldCheck,
  UsersRound,
  X,
} from 'lucide-react';
import ApiStatus from '../../components/common/ApiStatus.jsx';
import PortalSwitcher from '../../components/common/PortalSwitcher.jsx';
import MessagingPanel from '../../components/messaging/MessagingPanel.jsx';
import { useAuthContext } from '../../contexts/AuthContext.jsx';
import { apiRequest } from '../../services/api.js';

const workerSections = ['Accueil', 'Mon profil', 'Mes invitations', 'Mes missions', 'Mon planning', 'Messages'];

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
  const [profile, setProfile] = useState(null);
  const [languagesText, setLanguagesText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [error, setError] = useState('');
  const [profileMessage, setProfileMessage] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [pendingAction, setPendingAction] = useState('');
  const [search, setSearch] = useState('');
  const { user, signOut } = useAuthContext();
  const navigate = useNavigate();

  async function loadWorkerData() {
    setIsLoading(true);
    try {
      const [invitationList, requestList, workerProfile] = await Promise.all([
        apiRequest('/invitations'),
        apiRequest('/requests'),
        apiRequest('/workers/me'),
      ]);
      setInvitations(invitationList);
      setRequests(requestList);
      setProfile(workerProfile);
      setLanguagesText(workerProfile.languages.join(', '));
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

  function updateProfileField(field, value) {
    setProfile((current) => current ? { ...current, [field]: value } : current);
    setProfileMessage('');
  }

  async function saveWorkerProfile(event) {
    event.preventDefault();
    if (!profile) return;
    setIsSavingProfile(true);
    setProfileMessage('');
    setError('');
    try {
      const savedProfile = await apiRequest('/workers/me/profile', {
        method: 'PATCH',
        body: {
          biography: profile.biography ?? '',
          serviceArea: profile.service_area ?? '',
          languages: languagesText.split(',').map((language) => language.trim()).filter(Boolean),
          isAvailable: profile.is_available,
          vehicleType: profile.vehicle_type ?? '',
          wheelchairAccess: profile.wheelchair_access === true,
          passengerCapacity: profile.passenger_capacity === null ? null : Number(profile.passenger_capacity),
          experienceYears: profile.experience_years === null ? null : Number(profile.experience_years),
        },
      });
      setProfile(savedProfile);
      setLanguagesText(savedProfile.languages.join(', '));
      setProfileMessage('Votre profil a été enregistré.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSavingProfile(false);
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

  function openSection(section) {
    setActiveSection(section);
    setIsMenuOpen(false);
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
  const searchTerm = search.trim().toLocaleLowerCase();
  const matchesSearch = (record) => !searchTerm || [
    categoryLabels[record.category],
    record.client_name,
    record.location,
    record.description,
    statusLabels[record.status],
  ].some((value) => String(value ?? '').toLocaleLowerCase().includes(searchTerm));
  const filteredPendingInvitations = pendingInvitations.filter(matchesSearch);
  const filteredInvitations = invitations.filter(matchesSearch);
  const filteredRequests = requests.filter(matchesSearch);
  const filteredUpcomingRequests = upcomingRequests.filter(matchesSearch);

  return (
    <div className="app-shell worker-shell">
      <a className="skip-link" href="#worker-main">Aller au contenu principal</a>
      <aside className={`sidebar worker-sidebar ${isMenuOpen ? 'sidebar-open' : ''}`} aria-label="Navigation principale">
        <a className="brand" href="#worker-main" onClick={() => openSection('Accueil')} aria-label="Tohana, accueil">
          <span className="brand-mark"><HeartHandshake size={23} strokeWidth={2.2} /></span>
          <span>Tohana<span className="brand-period">.</span></span>
        </a>
        <div className="side-label">ESPACE PROFESSIONNEL</div>
        <nav className="nav-list" aria-label="Menu professionnel">
          {workerSections.map((section) => {
            const Icon = section === 'Accueil' ? HeartHandshake
              : section === 'Mon profil' ? UsersRound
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
                <span>{section}</span>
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
      {isMenuOpen && <button className="mobile-backdrop" aria-label="Fermer le menu" onClick={() => setIsMenuOpen(false)} />}

      <main className="main-content worker-main" id="worker-main">
        <header className="topbar">
          <button className="mobile-menu-button icon-button" aria-label="Ouvrir le menu" onClick={() => setIsMenuOpen(true)}><Menu size={21} /></button>
          <form className="worker-searchbar" role="search" onSubmit={(event) => event.preventDefault()}>
            <Search size={18} aria-hidden="true" />
            <label className="sr-only" htmlFor="worker-search">Rechercher une invitation ou une mission</label>
            <input id="worker-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher un client, une mission…" />
          </form>
          <div className="topbar-actions">
            <PortalSwitcher current="worker" />
            <ApiStatus />
            <button className="worker-notification" aria-label={`${pendingInvitations.length} invitations en attente, afficher les invitations`} onClick={() => openSection('Mes invitations')} type="button"><Bell size={19} /><span>{pendingInvitations.length}</span></button>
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
                  <h1>Bienvenue, <em>{user?.fullName?.split(' ')[0] ?? 'professionnel'} !</em></h1>
                  <p>Retrouvez vos invitations, vos missions et vos prochains rendez-vous au même endroit.</p>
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

              <div className="worker-overview-layout">
                <div className="worker-dashboard-grid">
                <section className="worker-panel worker-invitations-panel" aria-labelledby="worker-invitations-title">
                  <div className="worker-panel-heading"><div><span className="section-kicker">À CONSULTER</span><h2 id="worker-invitations-title">Invitations récentes</h2></div><button className="text-button" onClick={() => openSection('Mes invitations')}>Voir tout <ArrowRight size={14} /></button></div>
                  {filteredPendingInvitations.length ? filteredPendingInvitations.slice(0, 4).map((invitation) => (
                    <article className="worker-invitation-row" key={invitation.id}>
                      <span className="worker-list-icon"><UsersRound size={17} /></span>
                      <div className="worker-invitation-copy"><strong>{invitation.client_name}</strong><span>{categoryLabels[invitation.category] ?? invitation.category} · {invitation.location ?? 'Lieu à préciser'}</span><small>{new Date(invitation.requested_at).toLocaleString('fr-FR')}</small></div>
                      <span className="worker-status worker-status-pending">En attente</span>
                      <div className="worker-row-actions">
                        <button className="worker-accept-button" disabled={pendingAction === invitation.id} onClick={() => respondToInvitation(invitation.id, 'accepted')}><Check size={14} /> Accepter</button>
                        <button className="worker-decline-button" aria-label="Refuser l’invitation" disabled={pendingAction === invitation.id} onClick={() => respondToInvitation(invitation.id, 'declined')}><X size={15} /></button>
                      </div>
                    </article>
                  )) : <div className="worker-empty-state"><Send size={23} /><p>{isLoading ? 'Chargement des invitations…' : searchTerm ? 'Aucune invitation ne correspond à votre recherche.' : 'Aucune invitation en attente pour le moment.'}</p></div>}
                </section>

                <section className="worker-panel worker-activity-panel" aria-labelledby="worker-activity-title">
                  <div className="worker-panel-heading"><div><span className="section-kicker">SUIVI PERSONNEL</span><h2 id="worker-activity-title">Activité récente</h2></div><Clock3 size={18} className="worker-muted-icon" /></div>
                  {filteredRequests.slice(0, 4).map((request) => (
                    <div className="worker-activity-row" key={request.id}>
                      <span className="worker-activity-icon"><FileText size={15} /></span>
                      <div><strong>{categoryLabels[request.category] ?? request.category}</strong><span>{request.client_name} · {statusLabels[request.status] ?? request.status}</span></div>
                      <time dateTime={request.requested_at}>{new Date(request.requested_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</time>
                    </div>
                  ))}
                  {!isLoading && filteredRequests.length === 0 && <div className="worker-empty-state worker-empty-compact"><p>{searchTerm && requests.length ? 'Aucune mission ne correspond à votre recherche.' : 'Vos missions apparaîtront ici lorsqu’une demande vous sera attribuée.'}</p></div>}
                  <div className="worker-safety-note"><ShieldCheck size={17} /><span>Vos échanges et informations sont protégés.</span></div>
                </section>
                </div>

                <aside className="worker-overview-aside" aria-label="Votre espace professionnel">
                  <article className="worker-profile-card">
                    <span className="worker-profile-avatar">{initials || 'PR'}</span>
                    <div className="worker-profile-copy">
                      <strong>{user?.fullName ?? 'Professionnel'}</strong>
                      <span>Espace professionnel</span>
                    </div>
                    {user?.email && <div className="worker-profile-email"><Mail size={14} /><span>{user.email}</span></div>}
                    <button className="text-button" onClick={() => openSection('Mon profil')}>Modifier mon profil <ArrowRight size={14} /></button>
                  </article>

                  <article className="worker-next-mission-card">
                    <div className="worker-panel-heading"><div><span className="section-kicker">À VENIR</span><h2>Prochaine mission</h2></div><CalendarDays size={18} className="worker-muted-icon" /></div>
                    {nextRequest ? (
                      <>
                        <div className="worker-next-mission-detail">
                          <span className="worker-next-mission-date">{new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short' }).format(new Date(nextRequest.requested_at))}</span>
                          <div><strong>{categoryLabels[nextRequest.category] ?? nextRequest.category}</strong><span>{nextRequest.client_name}</span></div>
                        </div>
                        <p className="worker-next-mission-location"><Clock3 size={14} /> {new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' }).format(new Date(nextRequest.requested_at))} <MapPin size={14} /> {nextRequest.location || 'Lieu à préciser'}</p>
                      </>
                    ) : <p className="worker-no-next-mission">Aucune mission planifiée pour le moment.</p>}
                    <button className="text-button" onClick={() => openSection(nextRequest ? 'Mon planning' : 'Mes invitations')}>{nextRequest ? 'Ouvrir mon planning' : 'Consulter les invitations'} <ArrowRight size={14} /></button>
                  </article>

                  <article className="worker-inclusion-card">
                    <HeartHandshake size={20} />
                    <div><strong>Votre engagement compte.</strong><span>Merci de contribuer à un accompagnement plus inclusif.</span></div>
                  </article>
                </aside>
              </div>

              <section className="worker-service-strip" aria-label="Vos services">
                <span className="worker-service-strip-icon"><HeartHandshake size={20} /></span>
                <div><strong>Un accompagnement de qualité change tout.</strong><span>Merci de faire partie de la communauté Tohana.</span></div>
                <button className="text-button" onClick={() => openSection('Mon planning')}>Mon planning <ArrowRight size={14} /></button>
              </section>
            </>
          ) : activeSection === 'Mes invitations' ? (
            <section className="worker-panel worker-list-page" aria-labelledby="worker-all-invitations-title">
              <div className="worker-panel-heading"><div><span className="section-kicker">DEMANDES DE CLIENTS</span><h1 id="worker-all-invitations-title">Mes invitations</h1></div><span className="worker-panel-count">{pendingInvitations.length} en attente</span></div>
              {error && <p className="auth-error" role="alert">{error}<button className="text-button" onClick={loadWorkerData}>Réessayer</button></p>}
              {isLoading ? <p className="worker-list-message" role="status">Chargement de vos invitations…</p> : filteredInvitations.length ? filteredInvitations.map((invitation) => (
                <article className="worker-invitation-row" key={invitation.id}>
                  <span className="worker-list-icon"><BriefcaseBusiness size={17} /></span>
                  <div className="worker-invitation-copy"><strong>{categoryLabels[invitation.category] ?? invitation.category} · {invitation.client_name}</strong><span>{new Date(invitation.requested_at).toLocaleString('fr-FR')} · {invitation.location ?? 'Lieu non précisé'}</span><small>{invitation.description}</small></div>
                  <span className={`worker-status worker-status-${invitation.status}`}>{statusLabels[invitation.status] ?? invitation.status}</span>
                  {invitation.status === 'pending' && <div className="worker-row-actions"><button className="worker-accept-button" disabled={pendingAction === invitation.id} onClick={() => respondToInvitation(invitation.id, 'accepted')}><Check size={14} /> Accepter</button><button className="worker-decline-button" aria-label="Refuser l’invitation" disabled={pendingAction === invitation.id} onClick={() => respondToInvitation(invitation.id, 'declined')}><X size={15} /></button></div>}
                </article>
              )) : <div className="worker-empty-state"><Send size={23} /><p>{searchTerm && invitations.length ? 'Aucune invitation ne correspond à votre recherche.' : 'Aucune invitation reçue pour le moment.'}</p></div>}
            </section>
          ) : activeSection === 'Mes missions' ? (
            <section className="worker-panel worker-list-page" aria-labelledby="worker-missions-title">
              <div className="worker-panel-heading"><div><span className="section-kicker">SUIVI DES DEMANDES</span><h1 id="worker-missions-title">Mes missions</h1></div><span className="worker-panel-count">{requests.length} demandes</span></div>
              {error && <p className="auth-error" role="alert">{error}<button className="text-button" onClick={loadWorkerData}>Réessayer</button></p>}
              {isLoading ? <p className="worker-list-message" role="status">Chargement de vos missions…</p> : filteredRequests.length ? filteredRequests.map((request) => (
                <article className="worker-invitation-row" key={request.id}>
                  <span className="worker-list-icon"><BriefcaseBusiness size={17} /></span>
                  <div className="worker-invitation-copy"><strong>{categoryLabels[request.category] ?? request.category} · {request.client_name}</strong><span>{new Date(request.requested_at).toLocaleString('fr-FR')} · {request.location ?? 'Lieu non précisé'}</span><small>{request.description}</small></div>
                  <span className={`worker-status worker-status-${request.status}`}>{statusLabels[request.status] ?? request.status}</span>
                </article>
              )) : <div className="worker-empty-state"><BriefcaseBusiness size={23} /><p>{searchTerm && requests.length ? 'Aucune mission ne correspond à votre recherche.' : 'Vos missions apparaîtront ici après acceptation d’une invitation.'}</p></div>}
            </section>
          ) : activeSection === 'Mon planning' ? (
            <section className="worker-panel worker-list-page" aria-labelledby="worker-planning-title">
              <div className="worker-panel-heading"><div><span className="section-kicker">DATES À VENIR</span><h1 id="worker-planning-title">Mon planning</h1></div><span className="worker-panel-count">{upcomingRequests.length} à venir</span></div>
              {error && <p className="auth-error" role="alert">{error}<button className="text-button" onClick={loadWorkerData} type="button">Réessayer</button></p>}
              {isLoading ? <p className="worker-list-message" role="status">Chargement du planning…</p> : filteredUpcomingRequests.length ? filteredUpcomingRequests.map((request) => (
                <article className="worker-invitation-row" key={request.id}>
                  <span className="worker-list-icon"><CalendarDays size={17} /></span>
                  <div className="worker-invitation-copy"><strong>{categoryLabels[request.category] ?? request.category} · {request.client_name}</strong><span>{new Date(request.requested_at).toLocaleString('fr-FR')} · {request.location || 'Lieu non précisé'}</span><small>{request.description}</small></div>
                  <span className={`worker-status worker-status-${request.status}`}>{statusLabels[request.status] ?? request.status}</span>
                </article>
              )) : <div className="worker-empty-state"><CalendarDays size={23} /><p>{searchTerm && upcomingRequests.length ? 'Aucune mission ne correspond à votre recherche.' : 'Aucune demande future en attente ou acceptée.'}</p></div>}
            </section>
          ) : activeSection === 'Mon profil' ? (
            <section className="worker-panel worker-profile-page" aria-labelledby="worker-profile-title">
              <div className="worker-panel-heading">
                <div><span className="section-kicker">VOTRE PRÉSENTATION</span><h1 id="worker-profile-title">Mon profil professionnel</h1></div>
                <span className={`worker-profile-approval ${profile?.is_approved ? 'is-approved' : ''}`}>{profile?.is_approved ? 'Profil approuvé' : 'En attente d’approbation'}</span>
              </div>
              <p className="worker-profile-intro">Mettez à jour vos informations. Votre profil est visible aux clients uniquement lorsqu’il est approuvé et que vous êtes disponible.</p>
              {profile?.is_demo && <p className="worker-demo-account-note" role="status">Compte de démonstration actif : les demandes et conversations sont réservées aux essais.</p>}
              {error && <p className="auth-error" role="alert">{error}<button className="text-button" onClick={loadWorkerData} type="button">Réessayer</button></p>}
              {isLoading ? (
                <p className="worker-list-message" role="status">Chargement de votre profil…</p>
              ) : !profile ? (
                <p className="worker-list-message">Votre profil professionnel est indisponible pour le moment.</p>
              ) : (
                <form className="worker-profile-form" onSubmit={saveWorkerProfile}>
                  <div className="worker-profile-form-grid">
                    <label>Nom affiché
                      <input value={profile.full_name} disabled />
                    </label>
                    <label>Adresse courriel
                      <input type="email" value={profile.email} disabled />
                    </label>
                    <label>Spécialité
                      <input value={categoryLabels[profile.category] ?? profile.category} disabled />
                    </label>
                    <label>Zone desservie
                      <input maxLength={160} value={profile.service_area ?? ''} onChange={(event) => updateProfileField('service_area', event.target.value)} placeholder="Ex. Montréal et environs" />
                    </label>
                    <label className="worker-profile-field-wide">Langues parlées
                      <input value={languagesText} onChange={(event) => { setLanguagesText(event.target.value); setProfileMessage(''); }} placeholder="Français, anglais" />
                      <small>Séparez les langues par des virgules (10 maximum).</small>
                    </label>
                    <label className="worker-profile-field-wide">Présentation
                      <textarea maxLength={1000} rows={4} value={profile.biography ?? ''} onChange={(event) => updateProfileField('biography', event.target.value)} placeholder="Présentez votre expérience et votre accompagnement." />
                      <small>{(profile.biography ?? '').length}/1 000 caractères</small>
                    </label>
                    <label>Années d’expérience
                      <input type="number" min="0" max="60" value={profile.experience_years ?? ''} onChange={(event) => updateProfileField('experience_years', event.target.value === '' ? null : Number(event.target.value))} />
                    </label>
                    <label className="worker-profile-availability">
                      <input type="checkbox" checked={profile.is_available} onChange={(event) => updateProfileField('is_available', event.target.checked)} />
                      Accepter de nouveaux clients
                    </label>
                    {profile.category === 'transport' && (
                      <>
                        <div className="worker-profile-field-wide worker-profile-subheading"><h2>Informations sur le véhicule</h2><p>Ces précisions aident les clients à choisir un transport adapté.</p></div>
                        <label>Type de véhicule
                          <input maxLength={100} value={profile.vehicle_type ?? ''} onChange={(event) => updateProfileField('vehicle_type', event.target.value)} placeholder="Ex. minibus adapté" />
                        </label>
                        <label>Nombre de passagers
                          <input type="number" min="1" max="50" value={profile.passenger_capacity ?? ''} onChange={(event) => updateProfileField('passenger_capacity', event.target.value === '' ? null : Number(event.target.value))} />
                        </label>
                        <label className="worker-profile-availability">
                          <input type="checkbox" checked={profile.wheelchair_access} onChange={(event) => updateProfileField('wheelchair_access', event.target.checked)} />
                          Accès pour fauteuil roulant
                        </label>
                      </>
                    )}
                  </div>
                  {profileMessage && <p className="worker-profile-success" role="status">{profileMessage}</p>}
                  <div className="worker-profile-form-actions">
                    <span>Vos changements sont enregistrés après validation.</span>
                    <button className="button worker-profile-save" type="submit" disabled={isSavingProfile}>{isSavingProfile ? 'Enregistrement…' : 'Enregistrer mon profil'}</button>
                  </div>
                </form>
              )}
            </section>
          ) : (
            <MessagingPanel />
          )}

          <footer className="page-footer worker-footer"><span>© {new Date().getFullYear()} Tohana</span><span>Professionnels engagés, société inclusive <HeartHandshake size={14} /></span></footer>
        </div>
      </main>
    </div>
  );
}

export default WorkerDashboard;
