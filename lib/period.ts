/** Presets de período usando calendário local (navegador/servidor). */

export type PeriodPresetId =
  | "todos"
  | "mes-atual"
  | "tri-atual"
  | "ano-atual"
  | "mes-passado"
  | "custom";

export type DateRange = { de: string; ate: string };

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/** yyyy-MM-dd a partir de Date em horário local. */
export function toISODateLocal(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function rangeMesAtual(now: Date = new Date()): DateRange {
  const de = new Date(now.getFullYear(), now.getMonth(), 1);
  const ate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return { de: toISODateLocal(de), ate: toISODateLocal(ate) };
}

/** Trimestre civil (jan–mar, abr–jun, etc.). */
export function rangeTrimestreAtual(now: Date = new Date()): DateRange {
  const q = Math.floor(now.getMonth() / 3);
  const startMonth = q * 3;
  const de = new Date(now.getFullYear(), startMonth, 1);
  const ate = new Date(now.getFullYear(), startMonth + 3, 0);
  return { de: toISODateLocal(de), ate: toISODateLocal(ate) };
}

export function rangeMesPassado(now: Date = new Date()): DateRange {
  const de = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const ate = new Date(now.getFullYear(), now.getMonth(), 0);
  return { de: toISODateLocal(de), ate: toISODateLocal(ate) };
}

/** Ano civil corrente (1 jan — 31 dez). */
export function rangeAnoAtual(now: Date = new Date()): DateRange {
  const y = now.getFullYear();
  const de = new Date(y, 0, 1);
  const ate = new Date(y, 11, 31);
  return { de: toISODateLocal(de), ate: toISODateLocal(ate) };
}

export function presetRange(
  id: Exclude<PeriodPresetId, "todos" | "custom">,
  now?: Date,
): DateRange {
  switch (id) {
    case "mes-atual":
      return rangeMesAtual(now);
    case "tri-atual":
      return rangeTrimestreAtual(now);
    case "ano-atual":
      return rangeAnoAtual(now);
    case "mes-passado":
      return rangeMesPassado(now);
    default:
      return rangeMesAtual(now);
  }
}

/** `periodo=todos` na URL força “todo o período” sem datas. */
export function matchPreset(
  de?: string,
  ate?: string,
  opts?: { periodoTodos?: boolean },
): PeriodPresetId {
  if (opts?.periodoTodos) return "todos";
  if (!de?.trim() || !ate?.trim()) return "todos";
  const now = new Date();
  const checks: Array<{ id: Exclude<PeriodPresetId, "custom">; r: DateRange }> =
    [
      { id: "mes-atual", r: rangeMesAtual(now) },
      { id: "tri-atual", r: rangeTrimestreAtual(now) },
      { id: "ano-atual", r: rangeAnoAtual(now) },
      { id: "mes-passado", r: rangeMesPassado(now) },
    ];
  for (const { id, r } of checks) {
    if (r.de === de && r.ate === ate) return id;
  }
  return "custom";
}

export function formatRangeLabel(
  de?: string,
  ate?: string,
  opts?: { periodoTodos?: boolean },
): string {
  if (opts?.periodoTodos) return "Todo o período";
  if (!de || !ate) return "Todo o período";
  const [yd, md, dd] = de.split("-");
  const [ya, ma, da] = ate.split("-");
  if (!yd || !md || !dd || !ya || !ma || !da) return `${de} — ${ate}`;
  return `${dd}/${md}/${yd} — ${da}/${ma}/${ya}`;
}
