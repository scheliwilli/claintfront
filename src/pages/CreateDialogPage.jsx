import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createDialog } from '../api/dialogs';
import GradientButton from '../components/GradientButton';
import Header from '../components/Header';
import RangeSlider from '../components/RangeSlider';
import './CreateDialogPage.css';

export default function CreateDialogPage() {
  const navigate = useNavigate();
  const [warmth, setWarmth] = useState(90);
  const [politeness, setPoliteness] = useState(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const startDialog = async (warmthLevel, politenessLevel) => {
    setError('');
    setLoading(true);
    try {
      const dialog = await createDialog({ warmthLevel, politenessLevel });
      navigate('/call', { state: dialog });
    } catch (err) {
      setError(err.message || 'Не удалось создать диалог');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-shell">
      <Header active="dialogs" />
      <div className="page create-dialog-page">
        <div className="create-dialog-page__top">
          <button
            type="button"
            className="icon-btn"
            onClick={() => navigate(-1)}
            aria-label="Назад"
          >
            ←
          </button>
          <h1>Создание диалога</h1>
        </div>

        <div className="create-dialog-page__sliders">
          <RangeSlider
            label="Обозначьте теплоту клиента"
            value={warmth}
            onChange={setWarmth}
          />
          <RangeSlider
            label="Обозначьте вежливость клиента"
            value={politeness}
            onChange={setPoliteness}
            max={10}
            valueSuffix=""
          />
        </div>

        {error && <p className="error-text">{error}</p>}

        <div className="create-dialog-page__actions">
          <GradientButton
            className="gradient-btn--wide"
            disabled={loading}
            onClick={() => startDialog(warmth, politeness)}
          >
            {loading ? 'Создаём…' : 'Начать диалог'}
          </GradientButton>
          <GradientButton
            className="gradient-btn--wide create-dialog-page__random"
            disabled={loading}
            onClick={() => {
              const w = Math.floor(Math.random() * 101);
              const p = Math.floor(Math.random() * 11);
              setWarmth(w);
              setPoliteness(p);
              startDialog(w, p);
            }}
          >
            Начать со случайными
            <br />
            настройками
          </GradientButton>
        </div>
      </div>
    </div>
  );
}
