import { NavLink } from 'react-router-dom';

function PortalSwitcher({ current }) {
  return (
    <nav className="portal-switch" aria-label="Choisir un espace">
      <NavLink to="/client" className={current === 'client' ? 'portal-link portal-link-active' : 'portal-link'}>
        Client
      </NavLink>
      <NavLink to="/admin" className={current === 'admin' ? 'portal-link portal-link-active' : 'portal-link'}>
        Admin
      </NavLink>
      <NavLink to="/worker" className={current === 'worker' ? 'portal-link portal-link-active' : 'portal-link'}>
        Ouvrier
      </NavLink>
    </nav>
  );
}

export default PortalSwitcher;
