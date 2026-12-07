import Image from "next/image";
import Link from "next/link";
import { PlaceKindIcon } from "@/components/KindIcon";

/** One type of place on Découvrir: a photo from a venue of that type, its
 * name and how many venues it has. */
export function CategoryTile({
  href,
  label,
  count,
  imageUrl,
  eager = false,
}: {
  href: string;
  label: string;
  count: number;
  imageUrl: string | null;
  eager?: boolean;
}) {
  return (
    <Link
      href={href}
      className="group relative isolate flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-2xl bg-gray-100 p-3 focus:outline-none focus-visible:ring-4 focus-visible:ring-gray-900/20"
    >
      {imageUrl ? (
        <>
          <Image
            src={imageUrl}
            alt=""
            fill
            sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw"
            loading={eager ? "eager" : "lazy"}
            className="-z-10 object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
        </>
      ) : (
        <span aria-hidden="true" className="absolute top-3 left-3 text-gray-500 [&_svg]:h-6 [&_svg]:w-6">
          <PlaceKindIcon />
        </span>
      )}
      <span className={`text-base font-semibold leading-tight ${imageUrl ? "text-white" : "text-gray-900"}`}>{label}</span>
      <span className={`text-xs ${imageUrl ? "text-white/80" : "text-gray-500"}`}>
        {count} {count > 1 ? "lieux" : "lieu"}
      </span>
    </Link>
  );
}
