import { Moon, Sun } from 'lucide-react';
import { usePreferences } from '../../contexts/PreferencesContext.jsx';

export default function PreferencesControls() {
  const { language, setLanguage, theme, toggleTheme } = usePreferences();
  const mg = language === 'mg';

  return (
    <div className="preferences-controls" aria-label={mg ? 'Safidy fampiharana' : 'Préférences'}>
      <label className="preferences-language">
        <span className="sr-only">{mg ? 'Fiteny' : 'Langue'}</span>
        <select
          value={language}
          onChange={event => setLanguage(event.target.value)}
          aria-label={mg ? 'Fiteny' : 'Langue'}
        >
          <option value="fr">🇫🇷 FR</option>
          <option value="mg">🇲🇬 MG</option>
        </select>
      </label>
      <button
        className="preferences-theme"
        type="button"
        onClick={toggleTheme}
        title={theme === 'dark' ? (mg ? 'Fomba mazava' : 'Mode clair') : (mg ? 'Fomba maizina' : 'Mode sombre')}
        aria-label={theme === 'dark' ? (mg ? 'Alefaso ny fomba mazava' : 'Activer le mode clair') : (mg ? 'Alefaso ny fomba maizina' : 'Activer le mode sombre')}
      >
        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </button>
    </div>
  );
}
