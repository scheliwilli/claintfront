import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getUserDialogs } from '../api/dialogs';
import Header from '../components/Header';
import './DialogsPage.css';

export default function DialogsPage() {
  const navigate = useNavigate();
  const [dialogs, setDialogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await getUserDialogs();
        if (!cancelled) setDialogs(list);
      } catch (err) {
        if (!cancelled) setError(err.message || 'Не удалось загрузить диалоги');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="app-shell">
      <Header active="dialogs" />
      <div className="page dialogs-page">
        <div className="dialogs-page__title-row">
          <h1>Диалоги</h1>
          <button
            type="button"
            className="dialogs-page__add"
            onClick={() => navigate('/create-dialog')}
            aria-label="Новый диалог"
          >
            +
          </button>
        </div>

        {loading && <p className="dialogs-page__empty">Загрузка…</p>}
        {error && <p className="error-text">{error}</p>}

        <div className="dialogs-page__list">
          {dialogs.map((dialog) => (
            <button
              key={dialog.dialogId}
              type="button"
              className="dialog-card"
              onClick={() => navigate(`/report/${dialog.dialogId}`, { state: { report: dialog } })}
            >
              <span className="dialog-card__name">
                {dialog.clientName}
                {dialog.clientAge ? `, ${dialog.clientAge}` : ''}
              </span>
              <span className="dialog-card__meta">{dialog.checklistPercentage}%</span>
            </button>
          ))}
        </div>

        {!loading && !error && dialogs.length === 0 && (
          <p className="dialogs-page__empty">Пока нет диалогов — создайте первый.</p>
        )}
      </div>
    </div>
  );
}
