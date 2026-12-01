"use client";

import { useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { deviceZone } from "@/lib/timezone";
import type { ZoneOption } from "@/lib/timezone-options";
import { inputClass } from "../../_components/ui";

const noSubscribe = () => () => {};
const MAX_RESULTS = 60;

const describe = (o: ZoneOption) => (o.country ? `${o.country} — ${o.city}` : o.city);

/** Best matches first: country, then city, starting with what was typed. Every typed word must match somewhere. */
function filter(options: ZoneOption[], query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return options;
  const q = words.join(" ");
  const score = (o: ZoneOption) =>
    o.country.toLowerCase().startsWith(q) ? 0 : o.city.toLowerCase().startsWith(q) ? 1 : o.search.includes(q) ? 2 : 3;
  return options
    .filter((o) => words.every((w) => o.search.includes(w)))
    .map((o) => ({ o, s: score(o) }))
    .sort((a, b) => a.s - b.s)
    .map((x) => x.o);
}

/**
 * Searchable time zone picker for a staff member: type a country, city or zone name.
 * With no saved zone (adding someone) it starts on this browser's zone; the server can't know that,
 * so the first paint shows `fallback` until the browser fills it in.
 */
export default function TimezoneSelect({ options, initial, fallback }: {
  options: ZoneOption[];
  /** The saved zone, or null to suggest the browser's. */
  initial: string | null;
  fallback: string;
}) {
  const detected = useSyncExternalStore(noSubscribe, deviceZone, () => null);
  const [chosen, setChosen] = useState(initial);
  const value = chosen ?? detected ?? fallback;
  const selected = options.find((o) => o.zone === value) ?? { zone: value, country: "", city: value, offset: "", search: value.toLowerCase() };

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);
  const id = useId();
  const results = useMemo(() => filter(options, query).slice(0, MAX_RESULTS), [options, query]);

  const pick = (o: ZoneOption) => {
    setChosen(o.zone);
    setOpen(false);
    setQuery("");
  };
  const move = (to: number) => {
    const next = Math.max(0, Math.min(results.length - 1, to));
    setActive(next);
    listRef.current?.children[next]?.scrollIntoView({ block: "nearest" });
  };

  return (
    <div className="space-y-1.5">
      <label htmlFor={`${id}-search`} className="block text-sm font-medium text-slate-700">Time zone</label>
      <input type="hidden" name="timezone" value={value} />
      <div className="relative">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          id={`${id}-search`}
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-activedescendant={open && results[active] ? `${id}-${active}` : undefined}
          autoComplete="off"
          value={open ? query : `${describe(selected)}${selected.offset ? ` (${selected.offset})` : ""}`}
          placeholder="Search a country, city or time zone"
          onFocus={(e) => {
            setOpen(true);
            setQuery("");
            setActive(0);
            e.target.select();
          }}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              move(active + 1);
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              move(active - 1);
            } else if (e.key === "Enter" && open) {
              e.preventDefault(); // pick, don't submit the form
              if (results[active]) pick(results[active]);
            } else if (e.key === "Escape") {
              setOpen(false);
              setQuery("");
            }
          }}
          className={`${inputClass} pl-9 pr-9`}
        />
        <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
        {open && (
          <ul
            ref={listRef}
            id={`${id}-list`}
            role="listbox"
            className="absolute z-20 mt-1 max-h-72 w-full overflow-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
          >
            {results.length === 0 && <li className="px-3 py-2 text-sm text-slate-500">No match. Try a country or a city name.</li>}
            {results.map((o, i) => (
              <li
                key={o.zone}
                id={`${id}-${i}`}
                role="option"
                aria-selected={o.zone === value}
                onMouseDown={(e) => {
                  e.preventDefault(); // keep focus so the blur handler doesn't close the list first
                  pick(o);
                }}
                onMouseEnter={() => setActive(i)}
                className={`flex cursor-pointer items-center justify-between gap-3 px-3 py-2 text-sm ${i === active ? "bg-slate-100" : ""}`}
              >
                <span className="min-w-0">
                  <span className="font-medium text-slate-900">{o.country || o.city}</span>
                  {o.country && <span className="text-slate-600"> — {o.city}</span>}
                  <span className="block truncate text-xs text-slate-400">{o.zone}</span>
                </span>
                <span className="flex shrink-0 items-center gap-2 text-xs text-slate-500">
                  {o.offset}
                  {o.zone === value && <Check size={14} className="text-[#2B6F6F]" />}
                </span>
              </li>
            ))}
            {results.length === MAX_RESULTS && <li className="px-3 py-2 text-xs text-slate-400">Showing the first {MAX_RESULTS}. Type more to narrow it down.</li>}
          </ul>
        )}
      </div>
      <p className="text-xs text-slate-500">
        {initial
          ? "Their weekly hours and days off are in this time zone. Changing it keeps the same clock hours in the new zone."
          : "Pre-filled from this browser. Their weekly hours and days off will be in this time zone."}
      </p>
    </div>
  );
}
