import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Accordion from '../components/Accordion';
import GradientButton from '../components/GradientButton';
import Header from '../components/Header';
import './ReportPage.css';

function splitText(text) {
  if (!text) return '—';
  return text;
}

export default function ReportPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const report = location.state?.report;

  const [open, setOpen] = useState({
    summary: true,
    strengths: true,
    mistakes: false,
    advices: false,
  });

  useEffect(() => {
    if (!report) {
      navigate('/dialogs', { replace: true });
    }
  }, [report, navigate]);

  const title = useMemo(() => {
    if (!report) return 'Диалог';
    const age = report.clientAge ? `, ${report.clientAge}` : '';
    return `Диалог с клиентом ${report.clientName || ''}${age}`.trim();
  }, [report]);

  if (!report) return null;

  const toggle = (key) => setOpen((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className="app-shell">
      <Header active="dialogs" />
      <div className="page report-page">
        <h1 className="report-page__title">{title}</h1>

        <div className="report-page__layout">
          <GradientButton
            variant="ghost"
            className="report-page__side"
            onClick={() => navigate('/dialogs')}
          >
            Диалоги
          </GradientButton>

          <div className="report-page__content">
            <div className="report-page__percent">
              Процент выполнения чек-листа: {report.checklistPercentage ?? 0} %
            </div>

            <Accordion title="Итог" open={open.summary} onToggle={() => toggle('summary')}>
              {splitText(report.summary)}
            </Accordion>
            <Accordion
              title="Сильные стороны"
              open={open.strengths}
              onToggle={() => toggle('strengths')}
            >
              {splitText(report.strengths)}
            </Accordion>
            <Accordion title="Ошибки" open={open.mistakes} onToggle={() => toggle('mistakes')}>
              {splitText(report.mistakes)}
            </Accordion>
            <Accordion title="Советы" open={open.advices} onToggle={() => toggle('advices')}>
              {splitText(report.advices)}
            </Accordion>
          </div>
        </div>
      </div>
    </div>
  );
}
