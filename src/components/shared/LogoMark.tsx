/**
 * Brand mark recreated as SVG from the logo in the design reference:
 * red heart with a heartbeat line, cradled by a black caring hand.
 * Replace with the client's original logo file via Admin > Settings > Logo when available.
 */
export function LogoMark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 120 96" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true}>
      {title ? <title>{title}</title> : null}
      <defs>
        <linearGradient id="lm-heart" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#EF1726" />
          <stop offset="1" stopColor="#A9000D" />
        </linearGradient>
      </defs>
      <path
        d="M62 58C62 58 30 40 30 21.5C30 12.4 37 6 45.2 6C52 6 57.4 10 62 16.2C66.6 10 72 6 78.8 6C87 6 94 12.4 94 21.5C94 40 62 58 62 58Z"
        fill="url(#lm-heart)"
      />
      <path
        d="M34 27H50L54.5 18L60 36L65 23L68.5 29H90"
        fill="none"
        stroke="#fff"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4 74C12 70 20 63 27 60C34 57 40 59 46 63L58 70C63 73 70 72 78 68L104 55C109 52.5 114 55 112.5 59.5C111.5 62.4 108 64 104.5 66L82 80C72 86 62 88 50 87L30 85C22 84.5 16 87 10 91L4 74Z"
        fill="#101010"
      />
      <path
        d="M50 71.5C56 74 62 75 69 72.5"
        fill="none"
        stroke="#fff"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.55"
      />
    </svg>
  );
}
