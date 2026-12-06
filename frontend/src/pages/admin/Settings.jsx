
import { useEffect, useState } from 'react';
import { Moon, Sun, Languages, Settings as SettingsIcon } from 'lucide-react';

export default function Settings() {
  const [theme, setTheme] = useState(
    () => localStorage.getItem('tohana-theme') || 'light'
  );

  const [language, setLanguage] = useState(
    () => localStorage.getItem('tohana-language') || 'fr'
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('tohana-theme', theme);
    window.dispatchEvent(new CustomEvent('tohana-settings-change', {
      detail: { theme, language }
    }));
  }, [theme, language]);

  useEffect(() => {
    localStorage.setItem('tohana-language', language);
  }, [language]);

  const isFrench = language === 'fr';

  const styles = {
    page: {
      padding: '24px',
      maxWidth: '850px',
      margin: '0 auto',
      color: 'var(--ink, #242923)',
    },
    heading: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      marginBottom: '8px',
    },
    subtitle: {
      color: 'var(--muted, #818780)',
      marginBottom: '28px',
    },
    card: {
      background: 'var(--card-bg, #ffffff)',
      border: '1px solid var(--line, #e9ebe7)',
      borderRadius: '14px',
      padding: '22px',
      marginBottom: '18px',
    },
    cardTitle: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      fontSize: '17px',
      fontWeight: 600,
      marginBottom: '8px',
    },
    description: {
      color: 'var(--muted, #818780)',
      fontSize: '14px',
      marginBottom: '18px',
    },
    options: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '12px',
    },
    option: (active) => ({
      display: 'flex',
      alignItems: 'center',
      gap: '9px',
      padding: '12px 18px',
      borderRadius: '10px',
      border: active ? '2px solid #2f6d54' : '1px solid var(--line, #e9ebe7)',
      background: active ? '#2f6d5415' : 'transparent',
      color: 'var(--ink, #242923)',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: active ? 600 : 400,
    }),
  };

  return (
    <main style={styles.page}>
      <div style={styles.heading}>
        <SettingsIcon size={26} color="#2f6d54" />
        <h1 style={{ margin: 0, fontSize: '25px' }}>
          {isFrench ? 'Paramètres' : 'Fikirana'}
        </h1>
      </div>

      <p style={styles.subtitle}>
        {isFrench
          ? 'Personnalisez votre expérience sur Tohana.'
          : 'Amboary araka izay tianao ny fampiasanao an’i Tohana.'}
      </p>

      <section style={styles.card}>
        <div style={styles.cardTitle}>
          <Sun size={20} color="#c6a15b" />
          {isFrench ? 'Apparence' : 'Endrika'}
        </div>

        <p style={styles.description}>
          {isFrench
            ? 'Choisissez le thème qui vous convient.'
            : 'Safidio ny endrika tianao hampiasaina.'}
        </p>

        <div style={styles.options}>
          <button
            type="button"
            style={styles.option(theme === 'light')}
            onClick={() => setTheme('light')}
            aria-pressed={theme === 'light'}
          >
            <Sun size={18} />
            {isFrench ? 'Mode clair' : 'Endrika mazava'}
          </button>

          <button
            type="button"
            style={styles.option(theme === 'dark')}
            onClick={() => setTheme('dark')}
            aria-pressed={theme === 'dark'}
          >
            <Moon size={18} />
            {isFrench ? 'Mode sombre' : 'Endrika maizina'}
          </button>
        </div>
      </section>

      <section style={styles.card}>
        <div style={styles.cardTitle}>
          <Languages size={20} color="#2f6d54" />
          {isFrench ? 'Langue' : 'Fiteny'}
        </div>

        <p style={styles.description}>
          {isFrench
            ? 'Sélectionnez la langue de votre choix.'
            : 'Safidio ny fiteny tianao hampiasaina.'}
        </p>

        <div style={styles.options}>
          <button
            type="button"
            style={styles.option(language === 'fr')}
            onClick={() => setLanguage('fr')}
            aria-pressed={language === 'fr'}
          >
            🇫🇷 Français
          </button>

          <button
            type="button"
            style={styles.option(language === 'mg')}
            onClick={() => setLanguage('mg')}
            aria-pressed={language === 'mg'}
          >
            🇲🇬 Malagasy
          </button>
        </div>
      </section>

      <p style={{ color: 'var(--muted, #818780)', fontSize: '13px' }}>
        {isFrench
          ? 'Vos préférences sont enregistrées automatiquement.'
          : 'Voatahiry ho azy ny safidinao.'}
      </p>
    </main>
  );
}
