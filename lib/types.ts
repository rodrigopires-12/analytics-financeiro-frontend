/** Contrato da API FastAPI (JSON serializa Decimal como string). */

export type ReceitaLinha = {
  numero_nota_fiscal_servico: string;
  numero_contrato_os: string;
  data_emissao: string;
  codigo_departamento: string;
  nome_departamento: string;
  nome_cliente: string;
  razao_social_cliente: string;
  empresa_nome: string;
  valor: string;
};

export type ReceitaLista = {
  items: ReceitaLinha[];
  total: number;
};

export type ResumoReceita = {
  total_valor: string;
  quantidade_notas: number;
  ticket_medio: string;
};

export type AgregadoDepartamento = {
  codigo_departamento: string;
  nome_departamento: string;
  valor_total: string;
  quantidade: number;
};

export type AgregadoMes = {
  ano_mes: string;
  valor_total: string;
  quantidade: number;
};

export type AgregadoAno = {
  ano: number;
  valor_total: string;
  quantidade: number;
};

export type DepartamentoOpcao = {
  codigo_departamento: string;
  nome_departamento: string;
};
