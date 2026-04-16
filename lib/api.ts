import type {
  AgregadoAno,
  AgregadoDepartamento,
  AgregadoMes,
  DepartamentoOpcao,
  ReceitaLista,
  ResumoReceita,
} from "./types";

export type ReceitaQueryFilter = {
  data_emissao_de?: string;
  data_emissao_ate?: string;
  empresa_nome?: string;
  /** Códigos de departamento incluídos; omitir ou vazio = todos. */
  codigo_departamento?: string[];
};

function baseUrl(): string {
  return (
    process.env.API_URL ??
    process.env.NEXT_PUBLIC_API_URL ??
    "http://127.0.0.1:8000"
  );
}

export function parseDeptSearchParam(
  dept: string | string[] | undefined,
): string[] | undefined {
  if (dept === undefined) return undefined;
  const arr = Array.isArray(dept) ? dept : [dept];
  const out = arr.map((s) => s.trim()).filter(Boolean);
  return out.length ? out : undefined;
}

function appendReceitaFilters(
  p: URLSearchParams,
  filter?: ReceitaQueryFilter,
): void {
  if (filter?.data_emissao_de) p.set("data_emissao_de", filter.data_emissao_de);
  if (filter?.data_emissao_ate) p.set("data_emissao_ate", filter.data_emissao_ate);
  if (filter?.empresa_nome) p.set("empresa_nome", filter.empresa_nome);
  if (filter?.codigo_departamento?.length) {
    for (const c of filter.codigo_departamento) {
      p.append("codigo_departamento", c);
    }
  }
}

function buildQuery(filter?: ReceitaQueryFilter): string {
  const p = new URLSearchParams();
  appendReceitaFilters(p, filter);
  const s = p.toString();
  return s ? `?${s}` : "";
}

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${baseUrl()}${path}`, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`${path}: ${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}

export type DepartamentosListFilter = Pick<
  ReceitaQueryFilter,
  "data_emissao_de" | "data_emissao_ate" | "empresa_nome"
>;

export async function fetchDepartamentos(
  filter?: DepartamentosListFilter,
): Promise<DepartamentoOpcao[]> {
  const p = new URLSearchParams();
  if (filter?.data_emissao_de) p.set("data_emissao_de", filter.data_emissao_de);
  if (filter?.data_emissao_ate) p.set("data_emissao_ate", filter.data_emissao_ate);
  if (filter?.empresa_nome) p.set("empresa_nome", filter.empresa_nome);
  const q = p.toString();
  return getJson<DepartamentoOpcao[]>(
    `/api/receita/departamentos${q ? `?${q}` : ""}`,
  );
}

export async function fetchEmpresas(
  filter?: Pick<
    ReceitaQueryFilter,
    "data_emissao_de" | "data_emissao_ate" | "codigo_departamento"
  >,
): Promise<string[]> {
  const p = new URLSearchParams();
  if (filter?.data_emissao_de) p.set("data_emissao_de", filter.data_emissao_de);
  if (filter?.data_emissao_ate) p.set("data_emissao_ate", filter.data_emissao_ate);
  if (filter?.codigo_departamento?.length) {
    for (const c of filter.codigo_departamento) {
      p.append("codigo_departamento", c);
    }
  }
  const q = p.toString();
  return getJson<string[]>(`/api/receita/empresas${q ? `?${q}` : ""}`);
}

export async function fetchResumo(
  filter?: ReceitaQueryFilter,
): Promise<ResumoReceita> {
  return getJson<ResumoReceita>(`/api/receita/resumo${buildQuery(filter)}`);
}

export async function fetchAgregadosDepartamento(
  filter?: ReceitaQueryFilter,
): Promise<AgregadoDepartamento[]> {
  return getJson<AgregadoDepartamento[]>(
    `/api/receita/agregados/departamento${buildQuery(filter)}`,
  );
}

export async function fetchAgregadosMes(
  filter?: ReceitaQueryFilter,
): Promise<AgregadoMes[]> {
  return getJson<AgregadoMes[]>(
    `/api/receita/agregados/mes${buildQuery(filter)}`,
  );
}

export async function fetchAgregadosAno(
  filter?: ReceitaQueryFilter,
): Promise<AgregadoAno[]> {
  return getJson<AgregadoAno[]>(
    `/api/receita/agregados/ano${buildQuery(filter)}`,
  );
}

export async function fetchReceitaLista(
  filter?: ReceitaQueryFilter,
): Promise<ReceitaLista> {
  const p = new URLSearchParams();
  p.set("limit", "200");
  appendReceitaFilters(p, filter);
  return getJson<ReceitaLista>(`/api/receita?${p.toString()}`);
}

/** @deprecated use ReceitaQueryFilter */
export type ReceitaDateFilter = ReceitaQueryFilter;
