interface BrandMarkProps {
  className?: string;
  size?: number | string;
}

export function BrandMark({ className = "", size }: BrandMarkProps) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} fill="none" aria-hidden="true" className={className}>
      <rect x="2" y="2" width="28" height="28" rx="6" stroke="var(--ink)" strokeWidth="2" />
      <path
        d="M16 7.5L22.5 10.2V15.8C22.5 19.9 19.7 23.4 16 24.7C12.3 23.4 9.5 19.9 9.5 15.8V10.2L16 7.5Z"
        stroke="var(--ink)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M13 16L15.1 18.1L19.2 14"
        stroke="var(--ink)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="7.5" r="2.6" fill="var(--mint)" />
    </svg>
  );
}
