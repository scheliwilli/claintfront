import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthCard from '../components/AuthCard';
import GradientButton from '../components/GradientButton';
import Header from '../components/Header';
import PillInput from '../components/PillInput';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register({ email, password, name });
      navigate('/home');
    } catch (err) {
      setError(err.message || 'Не удалось зарегистрироваться');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-shell app-shell--plain">
      <Header showNav={false} />
      <div className="page page--center">
        <AuthCard title="Регистрация">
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
              type="text"
              name="name"
              placeholder="Ник"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="nickname"
              required
            />
            <PillInput
              type="password"
              name="password"
              placeholder="Пароль"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              required
            />
            <p className="auth-card__hint">
              Уже есть аккаунт? <Link to="/login">Вход</Link>
            </p>
            {error && <p className="error-text">{error}</p>}
            <GradientButton type="submit" className="gradient-btn--wide" disabled={loading}>
              {loading ? 'Создаём…' : 'Создать аккаунт'}
            </GradientButton>
          </form>
        </AuthCard>
      </div>
    </div>
  );
}
