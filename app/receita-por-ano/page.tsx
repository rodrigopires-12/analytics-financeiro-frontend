import { Suspense } from "react";
import Link from "next/link";
import { ReceitaDepartamentoFilter } from "../components/ReceitaDepartamentoFilter";
import { ReceitaEmpresaFilter } from "../components/ReceitaEmpresaFilter";
import { ReceitaPeriodFilter } from "../components/ReceitaPeriodFilter";
import type { DepartamentosListFilter, ReceitaQueryFilter } from "@/lib/api";
import {
  fetchAgregadosAno,
  fetchDepartamentos,
  fetchEmpresas,
  parseDeptSearchParam,
} from "@/lib/api";
import { formatBRL } from "@/lib/format";

type PageProps = {
  searchParams: Promise<{
    de?: string;
    ate?: string;
    periodo?: string;
    empresa?: string;
    dept?: string | string[];
  }>;
};

function buildApiFilter(sp: {
  de?: string;
  ate?: string;
  periodo?: string;
  empresa?: string;
  dept?: string | string[];
}): ReceitaQueryFilter {
  const f: ReceitaQueryFilter = {};
  if (sp.periodo !== "todos" && sp.de?.trim() && sp.ate?.trim()) {
    f.data_emissao_de = sp.de.trim();
    f.data_emissao_ate = sp.ate.trim();
  }
  if (sp.empresa?.trim()) {
    f.empresa_nome = sp.empresa.trim();
  }
  const depts = parseDeptSearchParam(sp.dept);
  if (depts?.length) {
    f.codigo_departamento = depts;
  }
  return f;
}

function filterForDepartamentosList(f: ReceitaQueryFilter): DepartamentosListFilter {
  const out: DepartamentosListFilter = {};
  if (f.data_emissao_de) out.data_emissao_de = f.data_emissao_de;
  if (f.data_emissao_ate) out.data_emissao_ate = f.data_emissao_ate;
  if (f.empresa_nome) out.empresa_nome = f.empresa_nome;
  return out;
}

export default async function ReceitaPorAnoPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const apiFilter = buildApiFilter(sp);
  const deptListFilter = filterForDepartamentosList(apiFilter);

  let error: string | null = null;
  let porAno = null;
  let empresas: string[] = [];
  let departamentos = null;

  try {
    [departamentos, empresas, porAno] = await Promise.all([
      fetchDepartamentos(deptListFilter),
      fetchEmpresas({
        data_emissao_de: apiFilter.data_emissao_de,
        data_emissao_ate: apiFilter.data_emissao_ate,
        codigo_departamento: apiFilter.codigo_departamento,
      }),
      fetchAgregadosAno(apiFilter),
    ]);
  } catch (e) {
    error = e instanceof Error ? e.message : "Falha ao carregar a API.";
  }

  if (error || !porAno || departamentos === null) {
    return (
      <div className="min-h-full bg-zinc-50 px-6 py-16 dark:bg-zinc-950">
        <div className="mx-auto max-w-2xl rounded-2xl border border-amber-200 bg-amber-50 p-8 dark:border-amber-900 dark:bg-amber-950/40">
          <h1 className="text-xl font-semibold text-amber-950 dark:text-amber-100">
            API indisponível
          </h1>
          <p className="mt-2 text-amber-900/80 dark:text-amber-200/80">
            {error ?? "Não foi possível carregar os dados."}
          </p>
          <p className="mt-4 text-sm text-amber-800 dark:text-amber-300">
            Suba o backend na porta 8000 e confira{" "}
            <code className="font-mono">API_URL</code> /{" "}
            <code className="font-mono">NEXT_PUBLIC_API_URL</code>.
          </p>
        </div>
      </div>
    );
  }

  let totalCentavos = 0;
  let totalLinhas = 0;
  for (const row of porAno) {
    totalCentavos += Math.round(Number.parseFloat(row.valor_total) * 100);
    totalLinhas += row.quantidade;
  }
  const totalValor = totalCentavos / 100;

  return (
    <div className="min-h-full bg-zinc-50 dark:bg-zinc-950">
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto max-w-6xl px-6 py-8">
          <p className="text-sm font-medium uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
            Analytics financeiro
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Receita realizada por ano
          </h1>
          <p className="mt-1 max-w-2xl text-zinc-600 dark:text-zinc-400">
            Totais por ano civil a partir do mart de receita realizada (mesma
            base da extração: soma de <span className="font-medium">valor</span>{" "}
            por <span className="font-medium">data de emissão</span>).
          </p>
          <nav className="mt-4 flex flex-wrap gap-4 text-sm font-medium">
            <Link
              href="/"
              className="text-emerald-700 underline-offset-4 hover:underline dark:text-emerald-400"
            >
              Visão geral de receita
            </Link>
            <span className="text-zinc-400 dark:text-zinc-600" aria-hidden>
              |
            </span>
            <span className="text-zinc-900 dark:text-zinc-100">
              Por ano (esta página)
            </span>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-10 px-6 py-10">
        <div className="grid gap-6 lg:grid-cols-2">
          <Suspense
            fallback={
              <div className="h-24 animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
            }
          >
            <ReceitaPeriodFilter />
          </Suspense>
          <Suspense
            fallback={
              <div className="h-24 animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
            }
          >
            <ReceitaEmpresaFilter empresas={empresas} />
          </Suspense>
        </div>

        <Suspense
          fallback={
            <div className="h-40 animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
          }
        >
          <ReceitaDepartamentoFilter departamentos={departamentos} />
        </Suspense>

        <section className="rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <div className="border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              Receita por ano
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              {porAno.length} ano(s) no recorte — {totalLinhas} linha(s) no
              total.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Ano</th>
                  <th className="px-4 py-3 font-medium text-right">
                    Receita realizada
                  </th>
                  <th className="px-4 py-3 font-medium text-right">Linhas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {porAno.map((row) => (
                  <tr
                    key={row.ano}
                    className="text-zinc-800 dark:text-zinc-200"
                  >
                    <td className="px-4 py-3 tabular-nums font-medium text-zinc-900 dark:text-zinc-100">
                      {row.ano}
                    </td>
                    <td className="px-4 py-3 text-right font-medium tabular-nums">
                      {formatBRL(row.valor_total)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-zinc-600 dark:text-zinc-400">
                      {row.quantidade}
                    </td>
                  </tr>
                ))}
              </tbody>
              {porAno.length > 0 && (
                <tfoot className="border-t-2 border-zinc-200 bg-zinc-50 font-semibold dark:border-zinc-700 dark:bg-zinc-900/50">
                  <tr className="text-zinc-900 dark:text-zinc-100">
                    <td className="px-4 py-3">Total</td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {formatBRL(totalValor)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {totalLinhas}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
