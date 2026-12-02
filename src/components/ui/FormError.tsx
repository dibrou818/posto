/** An error message that never relies on color alone: an alert icon plus the
 * text, announced to screen readers. Red is also Posto's brand color, so the
 * icon is what makes an error read as an error. */
export function FormError({
  children,
  boxed = false,
  className = "",
}: {
  children: React.ReactNode;
  /** A tinted box, for errors that sum up a whole form (login, signup). */
  boxed?: boolean;
  className?: string;
}) {
  return (
    <p
      role="alert"
      className={`flex items-start gap-2 text-sm text-red-700 ${boxed ? "rounded-xl bg-red-50 p-3" : ""} ${className}`.trim()}
    >
      <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0">
        <path
          fillRule="evenodd"
          d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm0-12a.9.9 0 0 1 .9.9v4a.9.9 0 1 1-1.8 0v-4A.9.9 0 0 1 10 6Zm0 8.6a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"
        />
      </svg>
      <span>{children}</span>
    </p>
  );
}
