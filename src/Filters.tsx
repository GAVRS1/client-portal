import { Search, X } from "lucide-react";
import type { Data } from "./order.ts";
export type FiltersProps = {
  data: Data;
  filter: number;
  query: string;
  setFilter: (i: number) => void;
  setQuery: (s: string) => void;
};
export function Filters({
  data,
  filter,
  query,
  setFilter,
  setQuery,
}: FiltersProps) {
  const { rows, count, filterLabel } = data;
  return (
    <div className="actions flex gap-3">
      <div className="tabs flex">
        {["Все", "Подобрано", filterLabel].map((s, i) => (
          <button
            key={i}
            aria-pressed={i === filter}
            onClick={() => setFilter(i)}
          >
            {s} <b>{[rows.length, count, rows.length - count][i]}</b>
          </button>
        ))}
      </div>
      <div className="search flex items-center gap-2">
        <Search size={17} />
        <input
          aria-label="Поиск по товарам"
          placeholder="Поиск по товарам"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && (
          <button aria-label="Очистить" onClick={() => setQuery("")}>
            <X size={15} />
          </button>
        )}
      </div>
    </div>
  );
}
