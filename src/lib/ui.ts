/** Shared visual primitives. Neutral base (white, ink, grays); color only
 * signals a state. Shapes: pill for buttons and selectors, 12 for fields,
 * 16-20 for cards and images, 24 for sheets. Fields are all 44px tall. */
export const inputClass = "min-h-11 w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-base text-gray-900 placeholder:text-gray-400 transition-[border-color,box-shadow] focus:border-gray-900 focus:outline-none focus:ring-4 focus:ring-gray-900/10 disabled:bg-gray-100 disabled:text-gray-500";
export const compactInputClass = "min-h-11 rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-gray-900 focus:outline-none focus:ring-4 focus:ring-gray-900/10";
export const labelClass = "mb-1.5 block text-sm font-medium text-gray-600";

/** "primary": the one action a screen is about, a solid ink pill (it flips to
 * a light pill in dark mode). "secondary": a gray pill for everything else
 * that still needs to be a button. "ink" is kept as an alias of primary. */
export function buttonClass(
  size: "default" | "compact" = "default",
  className = "",
  variant: "primary" | "secondary" | "ink" = "primary",
) {
  const tone =
    variant === "secondary"
      ? "bg-gray-100 text-gray-900 hover:bg-gray-200"
      : "bg-gray-900 text-white hover:bg-gray-800";
  const box = size === "compact" ? "min-h-11 px-4 py-2" : "min-h-12 px-6 py-3";
  return `inline-flex ${box} items-center justify-center gap-2 rounded-full ${tone} text-sm font-semibold transition-[transform,background-color] duration-200 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 disabled:opacity-50 ${className}`.trim();
}

/** Segmented selector: a gray pill track, the active option white with a
 * barely visible shadow. Use for 2-4 mutually exclusive options. */
export const segmentedTrackClass = "flex shrink-0 gap-1 rounded-full bg-gray-100 p-1";
export function segmentedItemClass(active: boolean, className = "") {
  return `min-h-9 flex-1 rounded-full px-3 py-1.5 text-sm transition-[background-color,color] duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900/20 ${
    active ? "bg-white font-semibold text-gray-900 shadow-[0_1px_2px_rgb(0_0_0/0.08)]" : "font-medium text-gray-600 hover:text-gray-900"
  } ${className}`.trim();
}

/** A tappable card: separated by a thin border only, no shadow stack. */
export const cardClass = "rounded-2xl border border-gray-200 bg-white transition-colors duration-200 hover:border-gray-300";
