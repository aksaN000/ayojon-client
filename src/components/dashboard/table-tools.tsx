"use client";

import { ArrowDown, ArrowUp, ArrowUpDown, Download, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { TableHead } from "@/components/ui/table";
import { authedFetch } from "@/lib/use-api";
import { cn } from "@/lib/utils";

export type Sort = { key: string; dir: "asc" | "desc" } | null;

export function useSort(onChange?: () => void) {
  const [sort, setSort] = useState<Sort>(null);
  const toggle = (key: string, first: "asc" | "desc" = "asc") => {
    setSort((current) => {
      if (!current || current.key !== key) return { key, dir: first };
      if (current.dir === first) return { key, dir: first === "asc" ? "desc" : "asc" };
      return null;
    });
    onChange?.();
  };
  return { sort, toggle };
}

export function sortParams(sort: Sort, params: URLSearchParams) {
  if (sort) {
    params.set("sort", sort.key);
    params.set("dir", sort.dir);
  }
  return params;
}

export function sortRows<T>(rows: T[], sort: Sort, value: (row: T, key: string) => string | number) {
  if (!sort) return rows;
  const sign = sort.dir === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const x = value(a, sort.key);
    const y = value(b, sort.key);
    return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y))) * sign;
  });
}

export function SortHead({
  label,
  column,
  sort,
  onSort,
  first = "asc",
  className,
}: {
  label: string;
  column: string;
  sort: Sort;
  onSort: (key: string, first?: "asc" | "desc") => void;
  first?: "asc" | "desc";
  className?: string;
}) {
  const active = sort?.key === column;
  const Icon = !active ? ArrowUpDown : sort.dir === "asc" ? ArrowUp : ArrowDown;
  return (
    <TableHead className={className} aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}>
      <button
        type="button"
        onClick={() => onSort(column, first)}
        className={cn("inline-flex items-center gap-1.5 hover:text-foreground", active ? "text-foreground" : "text-muted-foreground", className?.includes("text-right") && "flex-row-reverse")}
      >
        {label}
        <Icon className="size-3.5" aria-hidden />
      </button>
    </TableHead>
  );
}

export function downloadCsv(filename: string, header: string[], rows: (string | number | null | undefined)[][]) {
  const escape = (value: string | number | null | undefined) => {
    const text = value === null || value === undefined ? "" : String(value);
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  const csv = [header, ...rows].map((row) => row.map(escape).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

type Page<T> = { items: T[]; pages: number };

export async function fetchAllPages<T>(path: string, limit: number) {
  const rows: T[] = [];
  for (let page = 1; page <= 50; page++) {
    const join = path.includes("?") ? "&" : "?";
    const data = await authedFetch<Page<T>>(`${path}${join}page=${page}&limit=${limit}`);
    rows.push(...data.items);
    if (page >= data.pages) break;
  }
  return rows;
}

export function TableSummary({
  page,
  limit,
  total,
  noun,
  onExport,
}: {
  page: number;
  limit: number;
  total: number;
  noun: string;
  onExport?: () => Promise<void> | void;
}) {
  const [exporting, setExporting] = useState(false);
  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(total, page * limit);
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
      <p aria-live="polite">
        Showing <span className="font-medium text-foreground">{from}</span> to <span className="font-medium text-foreground">{to}</span> of{" "}
        <span className="font-medium text-foreground">{total.toLocaleString("en-IN")}</span> {noun}
      </p>
      {onExport && total > 0 && (
        <button
          type="button"
          disabled={exporting}
          onClick={async () => {
            setExporting(true);
            try {
              await onExport();
            } catch (error) {
              toast.error((error as Error).message);
            } finally {
              setExporting(false);
            }
          }}
          className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-foreground transition hover:bg-muted disabled:opacity-60"
        >
          {exporting ? <Loader2 className="size-3.5 animate-spin" /> : <Download className="size-3.5" />} Export CSV
        </button>
      )}
    </div>
  );
}
