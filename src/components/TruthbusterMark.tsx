// The Truthbuster "Magnifier" mark — a magnifying glass framing an anomaly
// spike. `currentColor` drives the lens + handle; `accent` drives the spike.
// See the brand handoff for colorways and geometry.

export function TruthbusterMark({
  size = 24,
  accent = '#5EEAD4',
  ...props
}: { size?: number; accent?: string } & React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      fill="none"
      role="img"
      aria-label="Truthbuster"
      {...props}
    >
      <circle cx="42" cy="42" r="27" stroke="currentColor" strokeWidth="8" />
      <line
        x1="61"
        y1="61"
        x2="85"
        y2="85"
        stroke="currentColor"
        strokeWidth="11"
        strokeLinecap="round"
      />
      <polyline
        points="27,46 36,46 42,28 47,56 53,46 58,46"
        fill="none"
        stroke={accent}
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
