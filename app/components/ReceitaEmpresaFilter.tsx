"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

type Props = {
  empresas: string[];
};

export function ReceitaEmpresaFilter({ empresas }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const current = searchParams.get("empresa") ?? "";

  const setEmpresa = useCallback(
    (value: string) => {
      const p = new URLSearchParams(searchParams.toString());
      if (value) p.set("empresa", value);
      else p.delete("empresa");
      const q = p.toString();
      router.replace(q ? `${pathname}?${q}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  if (empresas.length === 0) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <label className="flex flex-col gap-2">
        <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
          Empresa
        </span>
        <select
          value={current}
          onChange={(e) => setEmpresa(e.target.value)}
          className="max-w-md rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-100"
        >
          <option value="">Todas as empresas</option>
          {empresas.map((nome) => (
            <option key={nome} value={nome}>
              {nome}
            </option>
          ))}
        </select>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Lista conforme o período selecionado (data de emissão).
        </p>
      </label>
    </div>
  );
}
