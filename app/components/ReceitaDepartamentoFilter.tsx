"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import type { DepartamentoOpcao } from "@/lib/types";

type Props = {
  departamentos: DepartamentoOpcao[];
};

export function ReceitaDepartamentoFilter({ departamentos }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const allCodes = useMemo(
    () => departamentos.map((d) => d.codigo_departamento),
    [departamentos],
  );

  const urlDepts = useMemo(
    () =>
      searchParams
        .getAll("dept")
        .map((s) => s.trim())
        .filter(Boolean),
    [searchParams],
  );

  const implicitAll = urlDepts.length === 0;

  const pushParams = useCallback(
    (next: URLSearchParams) => {
      const q = next.toString();
      router.replace(q ? `${pathname}?${q}` : pathname, { scroll: false });
    },
    [pathname, router],
  );

  const setDeptParams = useCallback(
    (codes: string[]) => {
      const p = new URLSearchParams(searchParams.toString());
      p.delete("dept");
      if (
        codes.length > 0 &&
        codes.length === allCodes.length &&
        allCodes.every((c) => codes.includes(c))
      ) {
        pushParams(p);
        return;
      }
      if (codes.length === 0) {
        pushParams(p);
        return;
      }
      for (const c of codes) {
        p.append("dept", c);
      }
      pushParams(p);
    },
    [allCodes, pushParams, searchParams],
  );

  const toggle = useCallback(
    (code: string, checked: boolean) => {
      if (allCodes.length === 0) return;

      if (checked) {
        if (implicitAll) return;
        const next = [...new Set([...urlDepts, code])];
        setDeptParams(next);
        return;
      }

      let next: string[];
      if (implicitAll) {
        next = allCodes.filter((c) => c !== code);
      } else {
        next = urlDepts.filter((c) => c !== code);
      }

      if (next.length === 0 || next.length === allCodes.length) {
        const p = new URLSearchParams(searchParams.toString());
        p.delete("dept");
        pushParams(p);
        return;
      }
      setDeptParams(next);
    },
    [
      allCodes,
      implicitAll,
      pushParams,
      searchParams,
      setDeptParams,
      urlDepts,
    ],
  );

  const selecionarTodos = useCallback(() => {
    const p = new URLSearchParams(searchParams.toString());
    p.delete("dept");
    pushParams(p);
  }, [pushParams, searchParams]);

  if (departamentos.length === 0) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
            Departamentos
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Desmarque para excluir do recorte. Sem parâmetros na URL = todos
            incluídos.
          </p>
        </div>
        {!implicitAll && (
          <button
            type="button"
            onClick={selecionarTodos}
            className="mt-2 shrink-0 rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800 sm:mt-0"
          >
            Selecionar todos
          </button>
        )}
      </div>

      <ul className="mt-4 max-h-56 space-y-2 overflow-y-auto pr-1">
        {departamentos.map((d) => {
          const checked = implicitAll || urlDepts.includes(d.codigo_departamento);
          const id = `dept-${d.codigo_departamento}`;
          return (
            <li key={d.codigo_departamento}>
              <label
                htmlFor={id}
                className="flex cursor-pointer items-start gap-3 rounded-lg px-2 py-1.5 hover:bg-zinc-50 dark:hover:bg-zinc-900/60"
              >
                <input
                  id={id}
                  type="checkbox"
                  checked={checked}
                  onChange={(e) =>
                    toggle(d.codigo_departamento, e.target.checked)
                  }
                  className="mt-1 h-4 w-4 rounded border-zinc-300 text-emerald-600 focus:ring-emerald-500 dark:border-zinc-600 dark:bg-zinc-950"
                />
                <span className="min-w-0 flex-1 text-sm text-zinc-800 dark:text-zinc-200">
                  <span className="font-medium">{d.nome_departamento}</span>
                  <span className="ml-2 font-mono text-xs text-zinc-500 dark:text-zinc-500">
                    {d.codigo_departamento}
                  </span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
