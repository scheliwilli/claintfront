import './GradientButton.css';

export default function GradientButton({
  children,
  type = 'button',
  className = '',
  variant = 'primary',
  disabled = false,
  onClick,
}) {
  return (
    <button
      type={type}
      className={`gradient-btn gradient-btn--${variant} ${className}`.trim()}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
