import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthCard from '../components/AuthCard';
import AvatarIcon from '../components/AvatarIcon';
import GradientButton from '../components/GradientButton';
import Header from '../components/Header';
import PillInput from '../components/PillInput';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login({ email, password });
      navigate('/home');
    } catch (err) {
      setError(err.message || 'Не удалось войти');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-shell app-shell--plain">
      <Header showNav={false} />
      <div className="page page--center">
        <AuthCard title="Вход">
          <div className="auth-card__avatar">
            <AvatarIcon size={118} />
          </div>
          <form className="auth-card__form" onSubmit={handleSubmit}>
            <PillInput
              type="email"
              name="email"
              placeholder="Почта"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
            <PillInput
              type="password"
              name="password"
              placeholder="Пароль"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
            <p className="auth-card__hint">
              Нет аккаунта? <Link to="/register">Регистрация</Link>
            </p>
            {error && <p className="error-text">{error}</p>}
            <GradientButton type="submit" className="gradient-btn--wide" disabled={loading}>
              {loading ? 'Входим…' : 'Вход'}
            </GradientButton>
          </form>
        </AuthCard>
      </div>
    </div>
  );
}
