"use client";

import { useTranslations } from "next-intl";
import { useId, useMemo, useState } from "react";
import { fieldBase } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export type AreaOption = {
  id: number;
  name_ta: string;
  name_en: string;
  lat?: number | null;
  lng?: number | null;
};

/** Searchable area picker (Tamil + English), accessible listbox pattern. */
export function AreaCombobox({
  id,
  areas,
  value,
  onChange,
  invalid,
  describedBy,
}: {
  id: string;
  areas: AreaOption[];
  value: number | undefined;
  onChange: (id: number) => void;
  invalid?: boolean;
  describedBy?: string;
}) {
  const t = useTranslations("form");
  const listId = useId();
  const selected = areas.find((a) => a.id === value);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return areas;
    return areas.filter(
      (a) => a.name_en.toLowerCase().includes(q) || a.name_ta.includes(query.trim()),
    );
  }, [areas, query]);

  function choose(a: AreaOption) {
    onChange(a.id);
    setQuery("");
    setOpen(false);
  }

  return (
    <div className="relative">
      <input
        id={id}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={
          open && filtered[active] ? `${listId}-${filtered[active].id}` : undefined
        }
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        autoComplete="off"
        placeholder={selected ? `${selected.name_ta} · ${selected.name_en}` : t("areaSearch")}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
          setActive(0);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
            setActive((i) => Math.min(i + 1, filtered.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((i) => Math.max(i - 1, 0));
          } else if (e.key === "Enter" && open && filtered[active]) {
            e.preventDefault();
            choose(filtered[active]);
          } else if (e.key === "Escape") {
            setOpen(false);
          }
        }}
        className={cn(fieldBase, "h-12", selected && "placeholder:text-ink")}
      />
      {selected ? (
        <p className="mt-1 text-sm font-semibold text-leaf-green" aria-live="polite">
          {t("areaSelected", { area: `${selected.name_ta} · ${selected.name_en}` })}
        </p>
      ) : null}
      {open ? (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-20 mt-1 max-h-72 w-full overflow-y-auto rounded-input border-2 border-ink bg-white py-1 shadow-warm"
        >
          {filtered.length === 0 ? (
            <li className="px-4 py-3 text-muted-foreground">{t("areaNone")}</li>
          ) : (
            filtered.map((a, i) => (
              <li
                key={a.id}
                id={`${listId}-${a.id}`}
                role="option"
                aria-selected={a.id === value}
                onMouseDown={(e) => {
                  e.preventDefault();
                  choose(a);
                }}
                onMouseEnter={() => setActive(i)}
                className={cn(
                  "flex min-h-12 cursor-pointer items-center justify-between gap-3 px-4",
                  i === active && "bg-yellow-soft",
                  a.id === value && "font-semibold",
                )}
              >
                <span>{a.name_ta}</span>
                <span className="text-sm text-muted-foreground">{a.name_en}</span>
              </li>
            ))
          )}
        </ul>
      ) : null}
    </div>
  );
}
