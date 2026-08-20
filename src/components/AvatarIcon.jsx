export default function AvatarIcon({ size = 120, className = '' }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="60" cy="60" r="58" stroke="rgba(255,255,255,0.55)" strokeWidth="1.5" />
      <ellipse cx="28" cy="48" rx="16" ry="20" stroke="#fff" strokeWidth="2.2" />
      <ellipse cx="92" cy="48" rx="16" ry="20" stroke="#fff" strokeWidth="2.2" />
      <circle cx="60" cy="62" r="28" stroke="#fff" strokeWidth="2.2" />
      <circle cx="50" cy="58" r="3.2" fill="#fff" />
      <circle cx="70" cy="58" r="3.2" fill="#fff" />
      <path
        d="M52 70c4.5 4 11.5 4 16 0"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M44 42c4-10 12-16 16-16s12 6 16 16"
        stroke="#fff"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
