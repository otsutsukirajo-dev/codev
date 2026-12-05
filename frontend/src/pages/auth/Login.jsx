import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
} from 'lucide-react';
import AuthLayout from '../../components/layouts/AuthLayout.jsx';
import { useAuthContext } from '../../contexts/AuthContext.jsx';

function dashboardPath(role) {
  return `/${role}`;
}

function Login() {
  const { signIn } = useAuthContext();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      const user = await signIn(form);
      navigate(location.state?.from?.pathname ?? dashboardPath(user.role), { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout>
      <div className="auth-heading">
        <span className="auth-kicker">HEUREUX DE VOUS REVOIR</span>
        <h1 id="login-title">Connexion</h1>
        <p className="auth-description">Connectez-vous pour retrouver votre espace.</p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit} aria-busy={isSubmitting}>
        <div className="auth-field">
          <label htmlFor="login-email">Adresse courriel</label>
          <div className="auth-input-wrap">
            <Mail size={18} aria-hidden="true" />
            <input
              autoComplete="username"
              id="login-email"
              name="email"
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              required
              type="email"
              value={form.email}
            />
          </div>
        </div>
        <div className="auth-field">
          <div className="auth-password-label">
            <label htmlFor="login-password">Mot de passe</label>
            <Link to="/forgot-password">Mot de passe oublié ?</Link>
          </div>
          <div className="auth-input-wrap">
            <LockKeyhole size={18} aria-hidden="true" />
            <input
              autoComplete="current-password"
              id="login-password"
              name="password"
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              required
              type={isPasswordVisible ? 'text' : 'password'}
              value={form.password}
            />
            <button
              aria-label={isPasswordVisible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
              aria-pressed={isPasswordVisible}
              className="auth-password-toggle"
              onClick={() => setIsPasswordVisible((visible) => !visible)}
              type="button"
            >
              {isPasswordVisible ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="button button-primary auth-submit" disabled={isSubmitting} type="submit">
          {isSubmitting ? 'Connexion…' : 'Se connecter'}
          {!isSubmitting && <ArrowRight size={17} aria-hidden="true" />}
        </button>
      </form>

      <div className="auth-security-note">
        <span className="auth-security-icon"><LockKeyhole size={16} /></span>
        <span>Votre espace est protégé par une session sécurisée.</span>
      </div>
      <p className="auth-register-note">
        <strong>Accès ouvrier :</strong> utilisez ce même formulaire avec le compte créé par l’administration. La connexion à l’espace professionnel est activée après approbation du profil.
      </p>
      <p className="auth-switch">Pas encore de compte ? <Link to="/register">Créer un compte client</Link></p>
    </AuthLayout>
  );
}

export default Login;
