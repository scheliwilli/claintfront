import './Accordion.css';

export default function Accordion({ title, open, onToggle, children }) {
  return (
    <div className={`accordion ${open ? 'accordion--open' : ''}`}>
      <button type="button" className="accordion__header" onClick={onToggle}>
        <span>{title}</span>
        <span className="accordion__chevron" aria-hidden="true">
          {open ? '˄' : '˅'}
        </span>
      </button>
      {open && <div className="accordion__body">{children}</div>}
    </div>
  );
}
