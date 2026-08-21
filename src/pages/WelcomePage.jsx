import { Link, useNavigate } from 'react-router-dom';
import GradientButton from '../components/GradientButton';
import { useAuth } from '../context/AuthContext';
import './WelcomePage.css';

export default function WelcomePage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const handleStart = () => {
    navigate(isAuthenticated ? '/home' : '/login');
  };

  return (
    <div className="app-shell app-shell--welcome welcome-page">
      <div className="welcome-page__content">
        <div className="welcome-page__logo">
          <img
            src={`/claint-logo.svg?v=${Date.now()}`}
            alt="claint"
            className="welcome-page__logo-img"
            onError={(e) => {
              console.error('Welcome logo failed to load, trying fallback', e);
              e.currentTarget.src = '/claint-logo.svg';
            }}
          />
        </div>
        <div className="welcome-page__badge">
          AI-тренажёр разговора менеджера с клиентом.
        </div>
        <GradientButton variant="dark" className="welcome-page__cta" onClick={handleStart}>
          Приступить <span aria-hidden="true">→</span>
        </GradientButton>
        {!isAuthenticated && (
          <p className="welcome-page__sub">
            Уже есть аккаунт? <Link to="/login">Войти</Link>
          </p>
        )}
      </div>
    </div>
  );
}
