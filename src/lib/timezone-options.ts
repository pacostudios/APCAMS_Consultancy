import "server-only";
import { getTimezone } from "countries-and-timezones";
import { normalizeZone, zoneCity, zoneOffset } from "./timezone";

export type ZoneOption = {
  zone: string;
  /** "India", or "" for zones that belong to no country (UTC). */
  country: string;
  city: string;
  /** "GMT+5:30" right now. */
  offset: string;
  /** Lower-case text the picker searches: country names and codes, city, zone name. */
  search: string;
};

const regionName = new Intl.DisplayNames(["en"], { type: "region" });

/** Extra words people type for some countries. */
const ALSO_KNOWN_AS: Record<string, string> = {
  US: "usa america united states",
  GB: "uk britain great britain england scotland wales",
  AE: "uae emirates dubai",
  NZ: "aotearoa",
  KR: "korea south korea",
  KP: "north korea",
  NL: "holland",
  CZ: "czech republic",
  RU: "russia",
  CN: "china prc",
  TW: "taiwan",
};

/** Country codes a zone is used in, following old names to the current one. */
function countriesOf(zone: string): string[] {
  const tz = getTimezone(zone);
  if (tz?.countries.length) return tz.countries;
  const target = tz?.aliasOf ? getTimezone(tz.aliasOf) : null;
  return target?.countries ?? [];
}

/** Every zone, with its country, for the staff time zone picker. Sorted by country, then city. */
export function timeZoneOptions(at = new Date()): ZoneOption[] {
  const zones = new Set<string>(["UTC"]);
  for (const z of Intl.supportedValuesOf("timeZone")) {
    const n = normalizeZone(z);
    if (n) zones.add(n);
  }
  return [...zones]
    .map((zone) => {
      const codes = countriesOf(zone);
      const names = codes.map((c) => regionName.of(c) ?? c);
      const city = zone.includes("/") ? zoneCity(zone) : zone;
      return {
        zone,
        country: names[0] ?? "",
        city,
        offset: zoneOffset(at, zone),
        search: [...names, ...codes, ...codes.map((c) => ALSO_KNOWN_AS[c] ?? ""), city, zone.replace(/[/_]/g, " ")].join(" ").toLowerCase(),
      };
    })
    .sort((a, b) => (a.country || "~").localeCompare(b.country || "~") || a.city.localeCompare(b.city));
}
