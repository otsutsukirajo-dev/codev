export default function FeaturePlaceholder({ title = 'Fonctionnalité en développement' }) {
  return (
    <section className="feature-placeholder" aria-labelledby="feature-placeholder-title">
      <h1 id="feature-placeholder-title">{title}</h1>
      <p>Cette fonctionnalité est prévue, mais n’est pas encore développée.</p>
    </section>
  );
}

export function createFeaturePlaceholder(title) {
  function PagePlaceholder() {
    return <FeaturePlaceholder title={title} />;
  }
  PagePlaceholder.displayName = title;
  return PagePlaceholder;
}
