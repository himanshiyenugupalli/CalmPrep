export function Logo({ className = "h-5 w-5" }: { className?: string }) {
  // Calm lotus + spark: rounded petals around a soft center, signaling calm + clarity.
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M16 4c2.6 3.4 2.6 7.6 0 11-2.6-3.4-2.6-7.6 0-11Z"
        fill="currentColor"
        opacity="0.95"
      />
      <path
        d="M6 12c4 .2 7.2 2.7 8.4 6.6C10.3 19.4 6.8 17 6 12Z"
        fill="currentColor"
        opacity="0.75"
      />
      <path
        d="M26 12c-4 .2-7.2 2.7-8.4 6.6 4.1.8 7.6-1.6 8.4-6.6Z"
        fill="currentColor"
        opacity="0.75"
      />
      <circle cx="16" cy="22" r="3.2" fill="currentColor" />
    </svg>
  );
}

export function LogoMark({ size = "h-9 w-9" }: { size?: string }) {
  return (
    <div className={`relative grid ${size} place-items-center rounded-2xl bg-primary text-primary-foreground shadow-soft`}>
      <Logo className="h-5 w-5" />
      <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-accent ring-2 ring-background" />
    </div>
  );
}
