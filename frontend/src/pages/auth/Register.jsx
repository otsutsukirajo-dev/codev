import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
} from 'lucide-react';
import AuthLayout from '../../components/layouts/AuthLayout.jsx';
import { useAuthContext } from '../../contexts/AuthContext.jsx';

function Register() {
  const { signUp } = useAuthContext();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await signUp(form);
      navigate('/client', { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout>
      <div className="auth-heading auth-register-heading">
        <span className="auth-kicker">VOTRE ESPACE PERSONNEL</span>
        <h1 id="register-title">Créer un compte client</h1>
        <p className="auth-description">Quelques informations suffisent pour commencer.</p>
      </div>

      <form className="auth-form auth-register-form" onSubmit={handleSubmit} aria-busy={isSubmitting}>
        <div className="auth-field">
          <label htmlFor="register-name">Nom complet</label>
          <div className="auth-input-wrap">
            <UserRound size={18} aria-hidden="true" />
            <input
              autoComplete="name"
              id="register-name"
              maxLength="120"
              minLength="2"
              name="fullName"
              onChange={(event) => setForm({ ...form, fullName: event.target.value })}
              required
              value={form.fullName}
            />
          </div>
        </div>
        <div className="auth-field">
          <label htmlFor="register-email">Adresse courriel</label>
          <div className="auth-input-wrap">
            <Mail size={18} aria-hidden="true" />
            <input
              autoComplete="email"
              id="register-email"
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
            <label htmlFor="register-password">Mot de passe</label>
            <span className="auth-password-hint">12 caractères minimum</span>
          </div>
          <div className="auth-input-wrap">
            <LockKeyhole size={18} aria-hidden="true" />
            <input
              autoComplete="new-password"
              id="register-password"
              maxLength="72"
              minLength="12"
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
              {isPasswordVisible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
            </button>
          </div>
        </div>

        <div className="auth-register-note">
          Les comptes professionnels sont créés et autorisés par l’administration.
        </div>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="button button-primary auth-submit" disabled={isSubmitting} type="submit">
          {isSubmitting ? 'Création…' : 'Créer mon compte'}
          {!isSubmitting && <ArrowRight size={17} aria-hidden="true" />}
        </button>
      </form>

      <div className="auth-security-note">
        <span className="auth-security-icon"><LockKeyhole size={16} /></span>
        <span>Vos informations sont utilisées pour créer votre espace Ouvrier.</span>
      </div>
      <p className="auth-switch">Vous avez déjà un compte ? <Link to="/login">Se connecter</Link></p>
    </AuthLayout>
  );
}

export default Register;
