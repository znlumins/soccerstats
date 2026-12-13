type Props = { className?: string };

const dasar = "h-5 w-5";

export function IkonBeranda({ className = dasar }: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden>
      <path d="M3 10.5 12 3l9 7.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5.5 9.5V20h13V9.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9.5 20v-5.5h5V20" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IkonSkuad({ className = dasar }: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden>
      <path d="M8.5 3.5 12 6l3.5-2.5L20 6v4l-2 .8V20H6V10.8L4 10V6l4.5-2.5Z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9.5 14h5" strokeLinecap="round" />
    </svg>
  );
}

export function IkonJadwal({ className = dasar }: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M3.5 9.5h17M8 3.5V6M16 3.5V6" strokeLinecap="round" />
      <path d="M8 13.5h2.5M8 17h2.5M13.5 13.5H16M13.5 17H16" strokeLinecap="round" />
    </svg>
  );
}

export function IkonAbsensi({ className = dasar }: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
      <path d="m8 12.3 2.6 2.6L16 9.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IkonBola({ className = dasar }: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m12 7.5 3.2 2.3-1.2 3.7h-4l-1.2-3.7L12 7.5Z" strokeLinejoin="round" />
      <path d="M12 3.5v4M20.2 9.8l-5 0M16.2 19l-2.2-5.5M7.8 19l2.2-5.5M3.8 9.8l5 0" strokeLinecap="round" />
    </svg>
  );
}

export function IkonPlus({ className = "h-4 w-4" }: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden>
      <path d="M12 5v14M5 12h14" strokeLinecap="round" />
    </svg>
  );
}

export function IkonPanah({ className = "h-4 w-4" }: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden>
      <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IkonKembali({ className = "h-4 w-4" }: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden>
      <path d="M15 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IkonStatistik({ className = dasar }: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden>
      <path d="M4 20h16" strokeLinecap="round" />
      <rect x="6" y="12" width="3" height="5" rx="1" />
      <rect x="11" y="8" width="3" height="9" rx="1" />
      <rect x="16" y="4.5" width="3" height="12.5" rx="1" />
    </svg>
  );
}

export function IkonKlasemen({ className = dasar }: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
      <path d="M3.5 9.5h17M3.5 14.5h17M9 9.5v10" strokeLinecap="round" />
    </svg>
  );
}

export function IkonKabar({ className = dasar }: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden>
      <path d="M4 10v4a1 1 0 0 0 1 1h2.5l5 3.5v-13L7.5 9H5a1 1 0 0 0-1 1Z" strokeLinejoin="round" />
      <path d="M16 9.5a3.5 3.5 0 0 1 0 5" strokeLinecap="round" />
    </svg>
  );
}

export function IkonGaleri({ className = dasar }: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
      <circle cx="9" cy="10" r="1.6" />
      <path d="m4.5 17 4.8-4.5 3.4 3.2 2.6-2.4 4.2 4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IkonInfo({ className = dasar }: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5.5M12 7.8v.2" strokeLinecap="round" />
    </svg>
  );
}

export function IkonMenu({ className = dasar }: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.6" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6" />
    </svg>
  );
}

export function IkonSidebar({ className = "h-5 w-5" }: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
      <path d="M9.5 4.5v15" strokeLinecap="round" />
      <path d="M15.5 9.5 13 12l2.5 2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IkonSalin({ className = "h-4 w-4" }: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden>
      <rect x="9" y="9" width="11" height="11" rx="2.5" />
      <path d="M15 5.5A2.5 2.5 0 0 0 12.5 3H6.5A2.5 2.5 0 0 0 4 5.5v6A2.5 2.5 0 0 0 6.5 14" strokeLinecap="round" />
    </svg>
  );
}

export function IkonWhatsApp({ className = "h-4 w-4" }: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden>
      <path
        d="M20.5 11.6a8.4 8.4 0 0 1-12.4 7.4L3.5 20.5l1.6-4.5A8.4 8.4 0 1 1 20.5 11.6Z"
        strokeLinejoin="round"
      />
      <path
        d="M9 8.2h1.1l.8 1.9-.9.7a5.2 5.2 0 0 0 2.7 2.7l.7-.9 1.9.8v1.1c0 .8-.6 1.4-1.4 1.4a7.4 7.4 0 0 1-7.3-7.3c0-.8.6-1.4 1.4-1.4Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IkonTelepon({ className = "h-4 w-4" }: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden>
      <path
        d="M6.6 3.5h2.2l1.5 3.6-1.7 1.3a10.5 10.5 0 0 0 5.3 5.3l1.3-1.7 3.6 1.5v2.2c0 1.5-1.2 2.7-2.7 2.7A14.3 14.3 0 0 1 3.9 6.2c0-1.5 1.2-2.7 2.7-2.7Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
