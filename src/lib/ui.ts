/** Shared visual primitives: dark Posto identity, quiet surfaces, touch-sized controls.
 * Radius scale: 12 for controls (inputs, buttons), 16 for cards, 24 for sheets. */
export const inputClass = "min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-base text-gray-900 placeholder:text-gray-500 transition-[border-color,box-shadow] focus:border-gray-900 focus:outline-none focus:ring-4 focus:ring-gray-900/10 disabled:bg-gray-100 disabled:text-gray-500";
export const compactInputClass = "min-h-11 rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-gray-900 focus:outline-none focus:ring-4 focus:ring-gray-900/10";
export const labelClass = "mb-1.5 block text-sm font-medium text-gray-700";
/** "primary" is the brand red: one per screen, for the action the screen is
 * about. "ink" is for the other solid buttons (header sign-up…), so red keeps
 * pointing at one thing. Ink flips to a light button in dark mode. */
export function buttonClass(size: "default" | "compact" = "default", className = "", variant: "primary" | "ink" = "primary") {
  const tone = variant === "ink" ? "bg-gray-900 text-white hover:bg-gray-800" : "bg-brand text-on-accent hover:bg-brand-hover";
  return `inline-flex min-h-12 items-center justify-center gap-2 rounded-xl ${tone} text-sm font-medium transition-[transform,background-color] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 disabled:opacity-50 ${size === "compact" ? "min-h-11 px-3 py-2" : "px-5 py-3"} ${className}`.trim();
}
export const cardClass = "rounded-2xl border border-gray-200 bg-white shadow-[var(--shadow-card)] transition-[border-color,box-shadow] hover:border-gray-300 hover:shadow-[var(--shadow-float)]";
