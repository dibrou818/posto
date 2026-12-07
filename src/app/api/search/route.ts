import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { nominatimSearch, addressPlaceName } from "@/lib/nominatim";
import { matchesSearchText } from "@/lib/searchText";

// Fuzzy (trigram) matches below this are dropped unless the words really
// match: "bière" scores 0.56 against "Billard" on shared letters alone,
// while a typo like "biliard" scores 0.68.
const FUZZY_KEEP_SIMILARITY = 0.6;
const MAX_RESULTS = 8;
const DESCRIPTION_MATCHES = 5;

type ResultRow = {
  result_type: string;
  id: string;
  place_id: string;
  title: string;
  subtitle: string | null;
  cover_photo_url: string | null;
  lat: number;
  lng: number;
  similarity: number;
};

/** Places and upcoming events whose description mentions the query: the
 * fuzzy search only looks at names and titles, so "bière" missed a bar
 * that serves "bières artisanales". */
async function searchDescriptions(
  supabase: Awaited<ReturnType<typeof createClient>>,
  query: string,
): Promise<ResultRow[]> {
  // Characters with a meaning in PostgREST filters or LIKE patterns.
  const safe = query.replace(/[%_,()*\\]/g, " ").trim();
  if (safe.length < 2) return [];
  const pattern = `%${safe}%`;
  const [places, events] = await Promise.all([
    supabase
      .from("places")
      .select("id, name, address, cover_photo_url, lat, lng")
      .ilike("description", pattern)
      .limit(DESCRIPTION_MATCHES),
    supabase
      .from("events")
      .select("id, title, cover_photo_url, place_id, places(name, lat, lng)")
      .ilike("description", pattern)
      .gte("start_datetime", new Date().toISOString())
      .order("start_datetime")
      .limit(DESCRIPTION_MATCHES),
  ]);
  const rows: ResultRow[] = [];
  for (const p of places.data ?? []) {
    rows.push({
      result_type: "place",
      id: p.id,
      place_id: p.id,
      title: p.name,
      subtitle: p.address,
      cover_photo_url: p.cover_photo_url,
      lat: p.lat,
      lng: p.lng,
      similarity: 0,
    });
  }
  for (const e of events.data ?? []) {
    const place = Array.isArray(e.places) ? e.places[0] : e.places;
    if (!place) continue;
    rows.push({
      result_type: "event",
      id: e.id,
      place_id: e.place_id,
      title: e.title,
      subtitle: place.name,
      cover_photo_url: e.cover_photo_url,
      lat: place.lat,
      lng: place.lng,
      similarity: 0,
    });
  }
  return rows;
}

export type CitySearchResult = {
  label: string;
  subtitle: string | null;
  lat: number;
  lng: number;
  /** How close to fly in when this result is picked — cities want a wide
   * view of the whole town, a street address wants to land right on it.
   * Omitted for cities; FullScreenMap falls back to its own city zoom. */
  zoom?: number;
};

// Close enough to read individual street names/building outlines on the
// vector basemap without being so tight the pin ends up hidden under the
// search bar itself.
const ADDRESS_ZOOM = 17;

/** Searches French cities/towns/villages by name via OpenStreetMap's free
 * Nominatim geocoder. Never throws — a geocoding hiccup shouldn't break the
 * rest of the search. */
async function searchCities(query: string): Promise<CitySearchResult[]> {
  const data = await nominatimSearch({
    q: query,
    format: "json",
    featureType: "settlement",
    countrycodes: "fr",
    addressdetails: "1",
    limit: "4",
  });
  if (data === null) return [];

  const cities = data.map((item) => {
    const label = addressPlaceName(item.address) ?? item.display_name.split(",")[0];
    const subtitle = [item.address?.state, item.address?.country].filter(Boolean).join(", ") || null;
    return { label, subtitle, lat: parseFloat(item.lat), lng: parseFloat(item.lon) };
  });

  // Nominatim can return several entries for the same city (different OSM
  // relations at different admin levels) — keep the first (best-ranked) one.
  const seen = new Set<string>();
  return cities.filter((city) => {
    if (seen.has(city.label)) return false;
    seen.add(city.label);
    return true;
  });
}

/** Searches full street addresses (not just settlements) via Nominatim,
 * unrestricted beyond France — "3 boulevard de la Moselle", "rue Massena",
 * etc. Only keeps results Nominatim actually resolved to a road (filters
 * out the bare city/admin-area matches searchCities already covers, so the
 * two buckets don't just duplicate each other for an ambiguous query). */
async function searchAddresses(query: string): Promise<CitySearchResult[]> {
  const data = await nominatimSearch({
    q: query,
    format: "json",
    countrycodes: "fr",
    addressdetails: "1",
    limit: "5",
  });
  if (data === null) return [];

  return data
    .filter((item) => item.address?.road)
    .map((item) => {
      const { house_number, road, postcode } = item.address!;
      const label = house_number ? `${house_number} ${road}` : road!;
      const cityName = addressPlaceName(item.address);
      const subtitle = [postcode, cityName].filter(Boolean).join(" ") || null;
      return { label, subtitle, lat: parseFloat(item.lat), lng: parseFloat(item.lon), zoom: ADDRESS_ZOOM };
    });
}

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";

  if (q.length < 2) {
    return NextResponse.json({ tags: [], results: [], cities: [], addresses: [] });
  }

  // The home page's search (no map to jump to there) opts out of city/
  // address results with `?locations=0` — skipped here, not just hidden
  // client-side, so that search doesn't cost two Nominatim geocoding calls
  // per keystroke-debounced query for results it's never going to show.
  const includeLocations = request.nextUrl.searchParams.get("locations") !== "0";

  // Optional — omitted whenever the caller has no location yet (denied
  // geolocation, hasn't picked a city). search_all's own user_lat/user_lng
  // default to null in that case, which is exactly the old, location-blind
  // ranking, so nothing else here needs to branch on this.
  const userLat = parseFloat(request.nextUrl.searchParams.get("lat") ?? "");
  const userLng = parseFloat(request.nextUrl.searchParams.get("lng") ?? "");
  const hasUserLocation = Number.isFinite(userLat) && Number.isFinite(userLng);

  const supabase = await createClient();

  const [tagsRes, resultsRes, cities, addresses, descriptionMatches] = await Promise.all([
    supabase.rpc("search_tags", { search_query: q }),
    supabase.rpc("search_all", {
      search_query: q,
      ...(hasUserLocation ? { user_lat: userLat, user_lng: userLng } : {}),
    }),
    includeLocations ? searchCities(q) : Promise.resolve([]),
    includeLocations ? searchAddresses(q) : Promise.resolve([]),
    searchDescriptions(supabase, q),
  ]);

  if (tagsRes.error) {
    // Log the real Postgres/Supabase error server-side only — surfacing it
    // to the client would leak internal schema/function details.
    console.error("search_tags RPC failed:", tagsRes.error);
    return NextResponse.json({ error: "Une erreur est survenue, réessaie." }, { status: 500 });
  }
  if (resultsRes.error) {
    console.error("search_all RPC failed:", resultsRes.error);
    return NextResponse.json({ error: "Une erreur est survenue, réessaie." }, { status: 500 });
  }

  const tags = (tagsRes.data ?? []).filter(
    (tag) => matchesSearchText(tag.label, q) || tag.similarity >= FUZZY_KEEP_SIMILARITY,
  );
  const named = (resultsRes.data ?? []).filter(
    (r) => matchesSearchText(`${r.title} ${r.subtitle ?? ""}`, q) || r.similarity >= FUZZY_KEEP_SIMILARITY,
  );
  const seen = new Set(named.map((r) => `${r.result_type}-${r.id}`));
  const results: ResultRow[] = [...named];
  for (const row of descriptionMatches) {
    const key = `${row.result_type}-${row.id}`;
    if (!seen.has(key)) {
      seen.add(key);
      results.push(row);
    }
  }

  return NextResponse.json({
    tags,
    results: results.slice(0, MAX_RESULTS),
    cities,
    addresses,
  });
}
