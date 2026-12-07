import { formatOpenStatus, openStatusTone, type OpenStatus } from "@/lib/opening-hours";
import { STATUS_DOT } from "@/components/OpenStatusLabel";

function describe(status: OpenStatus): string {
  const short = formatOpenStatus(status);
  const lower = `${short.charAt(0).toLowerCase()}${short.slice(1)}`;
  // "Ouvert jusqu'à 2 h" already says it all; "Ferme dans 20 min" and
  // "Ouvre à 17 h" get the current state in front.
  if (status.open) return short.startsWith("Ouvert") ? short : `Ouvert · ${lower}`;
  return short === "Fermé" ? "Fermé" : `Fermé · ${lower}`;
}

const BOX = {
  open: "bg-green-50 text-green-800",
  soon: "bg-amber-50 text-amber-900",
  closed: "bg-gray-100 text-gray-700",
  unknown: "bg-gray-100 text-gray-700",
} as const;

/** The place's live open/closed state, deliberately the loudest thing under
 * the title: a visitor deciding whether to go now needs this before
 * anything else. Same dot and tones as OpenStatusLabel, on a tinted box. */
export function OpenStatusBadge({ status }: { status: OpenStatus }) {
  const tone = openStatusTone(status);
  return (
    <p className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap tabular-nums ${BOX[tone]}`}>
      <span className={`h-2 w-2 shrink-0 rounded-full ${STATUS_DOT[tone]}`} aria-hidden="true" />
      {describe(status)}
    </p>
  );
}
