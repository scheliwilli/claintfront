import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthCard from '../components/AuthCard';
import AvatarIcon from '../components/AvatarIcon';
import GradientButton from '../components/GradientButton';
import Header from '../components/Header';
import PillInput from '../components/PillInput';
import { useAuth } from '../context/AuthContext';
import './ProfilePage.css';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [savedHint, setSavedHint] = useState('');

  const dialogsCount = user?.dialogs_count ?? 0;
  const avgChecklist = useMemo(() => {
    const value = Number(user?.avg_checklist_percentage ?? 0);
    return Math.round(value);
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleSave = (event) => {
    event.preventDefault();
    setSavedHint('Изменение профиля пока недоступно на сервере');
  };

  return (
    <div className="app-shell">
      <Header active="profile" />
      <div className="page page--center profile-page">
        <div className="profile-page__layout">
          <button
            type="button"
            className="icon-btn profile-page__back"
            onClick={() => navigate(-1)}
            aria-label="Назад"
          >
            ←
          </button>

          <AuthCard>
            <div className="profile-page__user">
              <AvatarIcon size={92} />
              <div>
                <h1 className="profile-page__name">{user?.name || 'Пользователь'}</h1>
                <div className="profile-page__badges">
                  <span className="stat-badge">
                    Диалоги <span className="stat-badge__num">{dialogsCount}</span>
                  </span>
                  <span className="stat-badge">
                    Ср. % чек-листа <span className="stat-badge__num">{avgChecklist}</span>
                  </span>
                </div>
              </div>
            </div>

            <form className="auth-card__form" onSubmit={handleSave}>
              <PillInput
                type="email"
                placeholder="Почта"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                readOnly
              />
              <PillInput
                type="password"
                placeholder="Пароль"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button type="button" className="profile-page__change-pass auth-card__link">
                Изменить пароль
              </button>
              {savedHint && <p className="error-text">{savedHint}</p>}
              <GradientButton type="submit" className="gradient-btn--wide">
                Сохранить
              </GradientButton>
            </form>
          </AuthCard>
        </div>

        <GradientButton variant="danger" className="profile-page__logout" onClick={handleLogout}>
          Выйти
        </GradientButton>
      </div>
    </div>
  );
}
