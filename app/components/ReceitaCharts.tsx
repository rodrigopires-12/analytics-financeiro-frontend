"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { AgregadoDepartamento, AgregadoMes } from "@/lib/types";
import { formatBRL } from "@/lib/format";

/** Altura fixa evita width/height -1 do ResponsiveContainer em grid/flex. */
const CHART_HEIGHT_PX = 288;

type Props = {
  porDepartamento: AgregadoDepartamento[];
  porMes: AgregadoMes[];
};

function TooltipBRL({ active, payload, label }: {
  active?: boolean;
  payload?: Array<{ value?: number; name?: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  const row = payload[0];
  const v = row?.value;
  if (v === undefined) return null;
  return (
    <div className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm shadow-md dark:border-zinc-700 dark:bg-zinc-900">
      <p className="font-medium text-zinc-900 dark:text-zinc-100">{label}</p>
      <p className="text-emerald-700 dark:text-emerald-400">
        {formatBRL(v)}
      </p>
    </div>
  );
}

export function ReceitaCharts({ porDepartamento, porMes }: Props) {
  const deptData = porDepartamento.map((d) => ({
    nome: d.nome_departamento,
    valor: Number.parseFloat(d.valor_total),
  }));
  const mesData = porMes.map((m) => ({
    mes: m.ano_mes,
    valor: Number.parseFloat(m.valor_total),
  }));

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          Receita por departamento
        </h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Soma de valor por nome_departamento (dados mockados).
        </p>
        <div className="mt-6 w-full min-h-72 min-w-0">
          <ResponsiveContainer width="100%" height={CHART_HEIGHT_PX} minWidth={0}>
            <BarChart
              data={deptData}
              layout="vertical"
              margin={{ left: 8, right: 16 }}
            >
              <CartesianGrid strokeDasharray="3 3" className="stroke-zinc-200 dark:stroke-zinc-800" />
              <XAxis
                type="number"
                tickFormatter={(v) =>
                  new Intl.NumberFormat("pt-BR", {
                    notation: "compact",
                    compactDisplay: "short",
                  }).format(v)
                }
                className="text-xs fill-zinc-500"
              />
              <YAxis
                type="category"
                dataKey="nome"
                width={120}
                className="text-xs fill-zinc-600 dark:fill-zinc-400"
              />
              <Tooltip content={<TooltipBRL />} />
              <Bar
                dataKey="valor"
                name="Valor"
                fill="rgb(16 185 129)"
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          Receita por mês
        </h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Série temporal (ano-mês) a partir de data_emissao.
        </p>
        <div className="mt-6 w-full min-h-72 min-w-0">
          <ResponsiveContainer width="100%" height={CHART_HEIGHT_PX} minWidth={0}>
            <BarChart data={mesData} margin={{ left: 8, right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-zinc-200 dark:stroke-zinc-800" />
              <XAxis dataKey="mes" className="text-xs fill-zinc-500" />
              <YAxis
                tickFormatter={(v) =>
                  new Intl.NumberFormat("pt-BR", {
                    notation: "compact",
                    compactDisplay: "short",
                  }).format(v)
                }
                className="text-xs fill-zinc-500"
              />
              <Tooltip content={<TooltipBRL />} />
              <Bar
                dataKey="valor"
                name="Valor"
                fill="rgb(59 130 246)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
