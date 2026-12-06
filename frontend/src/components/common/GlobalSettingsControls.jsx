import { Languages, Moon, Sun } from 'lucide-react';
import { useSettings } from '../../contexts/SettingsContext.jsx';

export default function GlobalSettingsControls() {
  const { theme, language, setTheme, setLanguage } = useSettings();
  return (
    <div className="tohana-global-settings" aria-label="Préférences">
      <button
        type="button"
        className="tohana-theme-toggle"
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        aria-label={theme === 'dark' ? 'Activer le mode clair' : 'Activer le mode sombre'}
        title={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}
      >
        {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
      </button>
      <Languages size={18} aria-hidden="true" />
      <label className="sr-only" htmlFor="tohana-language">Langue de l’application</label>
      <select id="tohana-language" value={language}
        onChange={(event) => setLanguage(event.target.value)} aria-label="Choisir la langue">
        <option value="fr">🇫🇷 Français</option>
        <option value="mg">🇲🇬 Malagasy</option>
        <option value="en">🇬🇧 English</option>
      </select>
    </div>
  );
}
