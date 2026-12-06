import { Link } from 'react-router-dom';
import { HeartHandshake, ShieldCheck } from 'lucide-react';

export default function AuthLayout({ children }) {
  return (
    <main className="auth-page auth-shell">
      <section className="auth-showcase" aria-label="La plateforme Tohana">
        <Link className="auth-showcase-brand" to="/login" aria-label="Tohana, accueil">
          <span><HeartHandshake size={25} strokeWidth={2.2} /></span>
          <strong>Tohana<span>.</span></strong>
        </Link>
        <div className="auth-showcase-content">
          <span className="auth-showcase-kicker"><ShieldCheck size={15} /> UNE PLATEFORME INCLUSIVE</span>
          <h2>Un accompagnement adapté, <em>à chaque étape.</em></h2>
          <p>Un espace simple et sécurisé pour accéder aux services, aux professionnels et aux missions qui vous correspondent.</p>
          <div className="auth-feature-list">
            <div><span className="auth-feature-icon"><HeartHandshake size={18} /></span><span><strong>Des services adaptés</strong><small>Transport, accompagnement et interprétation.</small></span></div>
            <div><span className="auth-feature-icon"><ShieldCheck size={18} /></span><span><strong>Des échanges protégés</strong><small>Un espace organisé selon votre rôle.</small></span></div>
          </div>
        </div>
        <div className="auth-showcase-art" aria-hidden="true">
          <span className="auth-art-orbit auth-art-orbit-one" />
          <span className="auth-art-orbit auth-art-orbit-two" />
          <span className="auth-art-leaf auth-art-leaf-one" />
          <span className="auth-art-leaf auth-art-leaf-two" />
          <span className="auth-art-emblem"><HeartHandshake size={72} strokeWidth={1.4} /></span>
          <span className="auth-art-spark auth-art-spark-one">✦</span>
          <span className="auth-art-spark auth-art-spark-two">✳</span>
        </div>
        <p className="auth-showcase-footer">Ensemble vers un monde plus inclusif.</p>
      </section>

      <section className="auth-panel" aria-label="Espace d’authentification">
        <div className="auth-card">
          <Link className="auth-mobile-brand" to="/login">
            <span><HeartHandshake size={22} /></span> Tohana<span className="auth-brand-dot">.</span>
          </Link>
          {children}
        </div>
      </section>
    </main>
  );
}
