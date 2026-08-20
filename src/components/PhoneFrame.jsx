import './PhoneFrame.css';

function HangupIcon() {
  return (
    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6.6 10.8c1.4 2.8 3.8 5.2 6.6 6.6l2.2-2.2c.3-.3.7-.4 1.1-.2 1.2.4 2.5.6 3.8.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C12.2 21 3 11.8 3 1c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.6.6 3.8.1.4 0 .8-.2 1.1L6.6 10.8z"
        fill="#fff"
        transform="rotate(135 12 12)"
      />
    </svg>
  );
}

export default function PhoneFrame({ clientName, onHangup, speaking = false }) {
  return (
    <div className="phone-frame">
      <div className="phone-frame__notch" />
      <div className="phone-frame__screen">
        <div className="phone-frame__name">{clientName || 'Клиент'}</div>
        <div className={`phone-frame__avatar ${speaking ? 'phone-frame__avatar--pulse' : ''}`} />
        <button
          type="button"
          className="phone-frame__hangup"
          onClick={onHangup}
          aria-label="Сбросить вызов"
          title="Сбросить вызов"
        >
          <HangupIcon />
        </button>
      </div>
    </div>
  );
}
