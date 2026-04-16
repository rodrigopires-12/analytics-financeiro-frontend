import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ReceitaCharts } from "./components/ReceitaCharts";
import { ReceitaDepartamentoFilter } from "./components/ReceitaDepartamentoFilter";
import { ReceitaEmpresaFilter } from "./components/ReceitaEmpresaFilter";
import { ReceitaPeriodFilter } from "./components/ReceitaPeriodFilter";
import type { DepartamentosListFilter, ReceitaQueryFilter } from "@/lib/api";
import {
  fetchAgregadosDepartamento,
  fetchAgregadosMes,
  fetchDepartamentos,
  fetchEmpresas,
  fetchReceitaLista,
  fetchResumo,
  parseDeptSearchParam,
} from "@/lib/api";
import { formatBRL, formatDateBR } from "@/lib/format";
import { rangeMesAtual } from "@/lib/period";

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

function appendDeptParams(
  p: URLSearchParams,
  dept?: string | string[],
): void {
  const codes = parseDeptSearchParam(dept);
  if (!codes?.length) return;
  for (const c of codes) {
    p.append("dept", c);
  }
}

export default async function Home({ searchParams }: PageProps) {
  const sp = await searchParams;
  if (
    sp.periodo !== "todos" &&
    (!sp.de?.trim() || !sp.ate?.trim())
  ) {
    const r = rangeMesAtual(new Date());
    const p = new URLSearchParams();
    p.set("de", r.de);
    p.set("ate", r.ate);
    if (sp.empresa?.trim()) p.set("empresa", sp.empresa.trim());
    appendDeptParams(p, sp.dept);
    redirect(`/?${p.toString()}`);
  }

  const apiFilter = buildApiFilter(sp);
  const deptListFilter = filterForDepartamentosList(apiFilter);

  let error: string | null = null;
  let resumo = null;
  let dept = null;
  let mes = null;
  let lista = null;
  let empresas: string[] = [];
  let departamentos = null;

  try {
    [departamentos, empresas, resumo, dept, mes, lista] = await Promise.all([
      fetchDepartamentos(deptListFilter),
      fetchEmpresas({
        data_emissao_de: apiFilter.data_emissao_de,
        data_emissao_ate: apiFilter.data_emissao_ate,
        codigo_departamento: apiFilter.codigo_departamento,
      }),
      fetchResumo(apiFilter),
      fetchAgregadosDepartamento(apiFilter),
      fetchAgregadosMes(apiFilter),
      fetchReceitaLista(apiFilter),
    ]);
  } catch (e) {
    error = e instanceof Error ? e.message : "Falha ao carregar a API.";
  }

  if (error || !resumo || !dept || !mes || !lista || !departamentos) {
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
            Suba o backend:{" "}
            <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-amber-950 dark:bg-amber-900/50 dark:text-amber-100">
              cd backend &amp;&amp; .venv/bin/uvicorn app.main:app --reload --port
              8000
            </code>
          </p>
          <p className="mt-2 text-sm text-amber-800 dark:text-amber-300">
            URL base (opcional):{" "}
            <code className="font-mono">API_URL</code> ou{" "}
            <code className="font-mono">NEXT_PUBLIC_API_URL</code>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-zinc-50 dark:bg-zinc-950">
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-6 py-8">
          <p className="text-sm font-medium uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
            Analytics financeiro
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Receita
          </h1>
          <p className="max-w-2xl text-zinc-600 dark:text-zinc-400">
            Visão consolidada por data de emissão e empresa. Use os filtros
            abaixo para recortar o período e a razão social da empresa no mart.
          </p>
          <nav className="mt-4 flex flex-wrap gap-4 text-sm font-medium">
            <span className="text-zinc-900 dark:text-zinc-100">
              Visão geral (esta página)
            </span>
            <span className="text-zinc-400 dark:text-zinc-600" aria-hidden>
              |
            </span>
            <Link
              href="/receita-por-ano"
              className="text-emerald-700 underline-offset-4 hover:underline dark:text-emerald-400"
            >
              Receita realizada por ano
            </Link>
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

        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
              Total de receita
            </p>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
              {formatBRL(resumo.total_valor)}
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
              Notas / linhas
            </p>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
              {resumo.quantidade_notas}
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
              Ticket médio
            </p>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
              {formatBRL(resumo.ticket_medio)}
            </p>
          </div>
        </section>

        <ReceitaCharts porDepartamento={dept} porMes={mes} />

        <section className="rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <div className="border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              Detalhe das notas
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              {lista.total} registro(s) — colunas alinhadas ao modelo de tabela.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400">
                <tr>
                  <th className="px-4 py-3 font-medium">NFSe</th>
                  <th className="px-4 py-3 font-medium">Contrato/OS</th>
                  <th className="px-4 py-3 font-medium">Emissão</th>
                  <th className="px-4 py-3 font-medium">Empresa</th>
                  <th className="px-4 py-3 font-medium">Departamento</th>
                  <th className="px-4 py-3 font-medium">Cliente</th>
                  <th className="px-4 py-3 font-medium text-right">Valor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {lista.items.map((row, index) => (
                  <tr
                    key={`receita-${index}-${row.numero_nota_fiscal_servico}-${row.numero_contrato_os}-${row.data_emissao}-${row.valor}-${row.codigo_departamento}-${row.empresa_nome}`}
                    className="text-zinc-800 dark:text-zinc-200"
                  >
                    <td className="px-4 py-3 font-mono text-xs">
                      {row.numero_nota_fiscal_servico}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">
                      {row.numero_contrato_os}
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      {formatDateBR(row.data_emissao)}
                    </td>
                    <td className="px-4 py-3 font-medium text-zinc-900 dark:text-zinc-100">
                      {row.empresa_nome}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-medium">{row.nome_departamento}</span>
                      <span className="ml-1 text-zinc-500 dark:text-zinc-500">
                        ({row.codigo_departamento})
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div>{row.nome_cliente}</div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400">
                        {row.razao_social_cliente}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-medium tabular-nums">
                      {formatBRL(row.valor)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
