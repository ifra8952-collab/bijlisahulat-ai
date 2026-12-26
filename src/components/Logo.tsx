interface LogoProps {
  size?: number;
  className?: string;
}

/**
 * Simple geometric logo combining a house silhouette and an electricity bolt
 * for BijliSahulat AI.
 */
export function Logo({ size = 36, className = '' }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="11" fill="#059669" />
      <path
        d="M9.5 19.2L20 10.5L30.5 19.2V28.5C30.5 29.8807 29.3807 31 28 31H12C10.6193 31 9.5 29.8807 9.5 28.5V19.2Z"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinejoin="round"
        fill="#047857"
      />
      <path
        d="M21.4 15.8L16.3 22.8H20.1L18.6 28.1L23.7 21.1H19.9L21.4 15.8Z"
        fill="#ECFDF5"
        stroke="#FFFFFF"
        strokeWidth="0.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}
