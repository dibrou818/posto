// The Posto house, tilted 7°, in the 512-unit icon grid. Drawn from the
// source in brand/logos-v8 + brand/logo-final (old blue P-pin logo kept in
// brand/ancien-logo).
const HOUSE_PATH =
  "M387.2 385.0L401.1 380.9L413.0 372.5L418.6 365.8L422.1 359.5L426.0 345.6L425.9 335.4L412.7 227.9L411.0 220.7L407.4 212.7L402.3 205.5L397.0 200.4L264.9 99.4L254.2 94.6L242.6 92.7L229.5 94.4L218.7 98.9L211.6 104.2L206.6 109.5L106.7 235.0L102.6 241.1L99.5 247.8L97.2 257.8L97.3 268.1L110.5 375.6L112.7 384.0L116.5 391.9L122.7 399.9L129.4 405.5L138.4 410.2L146.8 412.6L157.0 413.1L168.2 411.6L177.8 408.3L185.2 403.8L191.6 397.9L196.8 390.8L200.5 382.9L202.7 373.0L202.8 364.2L194.7 296.5L196.1 286.8L200.6 278.1L208.5 270.8L218.5 266.8L295.0 257.4L304.5 258.5L312.5 262.2L319.1 268.0L323.7 275.5L325.8 283.1L334.1 349.6L336.5 358.0L341.4 366.9L350.4 376.4L361.8 382.8L374.5 385.7Z";

// Red vertical gradient of the app icon: a touch lighter at the top.
const TILE_BACKGROUND = "linear-gradient(180deg, #FF5753 0%, #F2343A 100%)";

/** The house alone, single color (currentColor). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="92 88 338 330" fill="currentColor" aria-hidden="true" className={className}>
      <path d={HOUSE_PATH} />
    </svg>
  );
}

/** The app icon: white house on the red gradient tile (iOS corner radius). */
export function LogoBubble({ size = 32 }: { size?: number }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, background: TILE_BACKGROUND }}
      className="inline-block shrink-0 rounded-[22.6%]"
    >
      <svg viewBox="0 0 512 512" fill="#FFFFFF" className="block h-full w-full">
        <path d={HOUSE_PATH} />
      </svg>
    </span>
  );
}

/** The logo as used inside the app: the icon followed by the lowercase
 * "posto" wordmark. */
export function Logo({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoBubble size={size} />
      <span
        style={{ fontSize: size * 0.75 }}
        className="font-[family-name:var(--font-display)] font-extrabold leading-none tracking-[-0.05em] text-gray-900"
      >
        posto
      </span>
    </span>
  );
}
