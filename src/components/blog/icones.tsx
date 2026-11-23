export const svg = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

export function IconeOeil() {
  return (
    <svg {...svg}>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
export function IconePublier() {
  return (
    <svg {...svg}>
      <path d="M12 19V5M5 12l7-7 7 7" />
    </svg>
  );
}
export function IconeDepublier() {
  return (
    <svg {...svg}>
      <path d="M12 5v14M19 12l-7 7-7-7" />
    </svg>
  );
}
export function IconeDupliquer() {
  return (
    <svg {...svg}>
      <rect x="8" y="8" width="13" height="13" rx="2" />
      <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
    </svg>
  );
}
export function IconeCorbeille() {
  return (
    <svg {...svg}>
      <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    </svg>
  );
}
