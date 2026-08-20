import { useNavigate } from 'react-router-dom';
import GradientButton from '../components/GradientButton';
import Header from '../components/Header';
import './HomePage.css';

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="app-shell">
      <Header />
      <div className="page page--center home-page">
        <h1 className="home-page__title">Тренируйся общаться с клиентами с помощью ИИ</h1>
        <GradientButton className="home-page__cta" onClick={() => navigate('/create-dialog')}>
          Новый диалог
        </GradientButton>
      </div>
    </div>
  );
}
