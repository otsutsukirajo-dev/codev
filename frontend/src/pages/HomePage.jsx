import { HeartHandshake, ShieldCheck } from 'lucide-react';

export default function HomePage() {
  return (
    <main className="public-home">
      <header className="public-home-header">
        <a className="public-home-brand" href="/" aria-label="Tohana, accueil">
          <span className="public-home-brand-icon"><HeartHandshake size={22} aria-hidden="true" /></span>
          <strong>Tohana<span>.</span></strong>
        </a>
      </header>

      <section className="public-home-content">
        <div className="public-home-intro">
          <span className="public-home-eyebrow">
            <ShieldCheck size={16} aria-hidden="true" />
            UNE PLATEFORME INCLUSIVE
          </span>
          <h1>Un accompagnement adapté, <em>à chaque étape.</em></h1>
          <p>
            Tohana facilite l’accès aux services de transport adapté,
            d’accompagnement et d’interprétation.
          </p>
        </div>

        <div className="public-home-services" aria-label="Services proposés">
          <article className="public-home-service">
            <span>01</span>
            <h2>Transport adapté</h2>
            <p>Des déplacements pensés selon les besoins de chacun.</p>
          </article>
          <article className="public-home-service">
            <span>02</span>
            <h2>Accompagnement</h2>
            <p>Un soutien humain pour les activités du quotidien.</p>
          </article>
          <article className="public-home-service">
            <span>03</span>
            <h2>Interprétation</h2>
            <p>Une communication plus accessible et inclusive.</p>
          </article>
        </div>
      </section>

      <footer className="public-home-footer">Ensemble, sans limite.</footer>
    </main>
  );
}
