import './PillInput.css';

export default function PillInput({
  type = 'text',
  value,
  onChange,
  placeholder,
  autoComplete,
  name,
  required = false,
  readOnly = false,
}) {
  return (
    <input
      className="pill-input"
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      autoComplete={autoComplete}
      required={required}
      readOnly={readOnly}
    />
  );
}
