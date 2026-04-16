"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  formatRangeLabel,
  matchPreset,
  presetRange,
  rangeMesAtual,
  toISODateLocal,
  type PeriodPresetId,
} from "@/lib/period";

const PRESETS: Array<{ id: Exclude<PeriodPresetId, "custom">; label: string }> =
  [
    { id: "todos", label: "Todo o período" },
    { id: "mes-atual", label: "Mês atual" },
    { id: "tri-atual", label: "Trimestre atual" },
    { id: "ano-atual", label: "Ano atual" },
    { id: "mes-passado", label: "Mês passado" },
  ];

function replaceQuery(
  pathname: string,
  router: ReturnType<typeof useRouter>,
  searchParams: URLSearchParams,
  de: string | undefined,
  ate: string | undefined,
  mode: "range" | "todos",
) {
  const p = new URLSearchParams(searchParams.toString());
  p.delete("de");
  p.delete("ate");
  p.delete("periodo");

  if (mode === "todos") {
    p.set("periodo", "todos");
  } else if (de && ate) {
    p.set("de", de);
    p.set("ate", ate);
  }

  const q = p.toString();
  router.replace(q ? `${pathname}?${q}` : pathname, { scroll: false });
}

export function ReceitaPeriodFilter() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const periodoTodos = searchParams.get("periodo") === "todos";
  const de = periodoTodos ? undefined : (searchParams.get("de") ?? undefined);
  const ate = periodoTodos ? undefined : (searchParams.get("ate") ?? undefined);
  const activeFromUrl = matchPreset(de, ate, { periodoTodos });

  const [customExpanded, setCustomExpanded] = useState(
    () => activeFromUrl === "custom",
  );
  const [customDe, setCustomDe] = useState(de ?? "");
  const [customAte, setCustomAte] = useState(ate ?? "");

  useEffect(() => {
    if (activeFromUrl === "custom") {
      setCustomExpanded(true);
      setCustomDe(de ?? "");
      setCustomAte(ate ?? "");
    }
  }, [activeFromUrl, de, ate]);

  const rangeLabel = useMemo(
    () => formatRangeLabel(de, ate, { periodoTodos }),
    [ate, de, periodoTodos],
  );

  const personalizadoAtivo =
    activeFromUrl === "custom" || customExpanded;

  const applyPreset = useCallback(
    (id: Exclude<PeriodPresetId, "custom">) => {
      setCustomExpanded(false);
      const cur = new URLSearchParams(searchParams.toString());
      if (id === "todos") {
        replaceQuery(pathname, router, cur, undefined, undefined, "todos");
        return;
      }
      const r = presetRange(id);
      replaceQuery(pathname, router, cur, r.de, r.ate, "range");
    },
    [pathname, router, searchParams],
  );

  const openPersonalizado = useCallback(() => {
    setCustomExpanded(true);
    const today = new Date();
    const fallback = rangeMesAtual(today);
    setCustomDe(de ?? fallback.de);
    setCustomAte(ate ?? toISODateLocal(today));
  }, [ate, de]);

  const applyCustom = useCallback(() => {
    if (!customDe || !customAte || customDe > customAte) return;
    const cur = new URLSearchParams(searchParams.toString());
    replaceQuery(pathname, router, cur, customDe, customAte, "range");
    setCustomExpanded(false);
  }, [customAte, customDe, pathname, router, searchParams]);

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
          Período (data de emissão)
        </p>
        <p className="text-sm text-zinc-700 dark:text-zinc-300">{rangeLabel}</p>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {PRESETS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            onClick={() => applyPreset(id)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              activeFromUrl === id && !customExpanded
                ? "bg-emerald-600 text-white dark:bg-emerald-500"
                : "bg-zinc-100 text-zinc-800 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
            }`}
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          onClick={openPersonalizado}
          className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
            personalizadoAtivo
              ? "bg-emerald-600 text-white dark:bg-emerald-500"
              : "bg-zinc-100 text-zinc-800 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
          }`}
        >
          Personalizado
        </button>
      </div>

      {customExpanded && (
        <div className="mt-4 flex flex-col gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-900/40 sm:flex-row sm:flex-wrap sm:items-end">
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-zinc-600 dark:text-zinc-400">
              Início
            </span>
            <input
              type="date"
              value={customDe}
              onChange={(e) => setCustomDe(e.target.value)}
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-zinc-600 dark:text-zinc-400">
              Fim
            </span>
            <input
              type="date"
              value={customAte}
              onChange={(e) => setCustomAte(e.target.value)}
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </label>
          <button
            type="button"
            onClick={applyCustom}
            disabled={!customDe || !customAte || customDe > customAte}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
          >
            Aplicar período
          </button>
        </div>
      )}
    </div>
  );
}
