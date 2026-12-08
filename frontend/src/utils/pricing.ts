import type { QuoteResult } from '../types';

export type QuoteLine = {
  nume: string;
  cantitate: number;
  unitate: string;
  pret_unitar: number;
};

export type QuoteInput = typeof defaultQuoteInput;

export const emptyLine = (): QuoteLine => ({ nume: '', cantitate: 0, unitate: 'mp', pret_unitar: 0 });

export const lineTotal = (line: QuoteLine) => line.cantitate * line.pret_unitar;

export const linesTotal = (lines: QuoteLine[]) => lines.reduce((sum, line) => sum + lineTotal(line), 0);

export const defaultQuoteInput = {
  cantitate: 0,
  pret_benchmark_per_unitate: 0,
  lucrari: [] as QuoteLine[],
  incluziuni: [] as string[],
  oferta_fara_tva: 0,
  manual_offer_override: false,
  zile_calendaristice: 0,
  ocupare_zi_percent: 0,
  nr_oameni: 0,
  cost_om_pe_zi: 0,
  coef_noapte: 1,
  cost_variabil_echipament_zi: 0,
  consumabile_directe: 0,
  km: 0,
  consum_l_100km: 0,
  pret_motorina: 0,
  parcari_taxe_cazare: 0,
  subcontractori: 0,
  alte_costuri_directe: 0,
  chirie_depozit: 2500,
  leasing: 3600,
  chirie_excenter: 1000,
  alte_fixe: 0,
  platitor_tva: true,
  tva_percent: 21,
  zile_facturabile_luna: 20,
  valoare_echipamente: 20000,
  ani_amortizare: 3,
  zile_utilizare_an: 240,
  rezerva_neprevazute_percent: 12,
  revizite_timp_mort_percent: 5,
  admin_comisioane_percent: 3,
  risc_incasare_percent: 2,
  regim_fiscal: 'profit',
  cota_micro_percent: 1,
  cota_profit_percent: 16,
  marja_dorita_percent: 25,
  aplica_dividende: true,
  cota_dividende_percent: 16,
};

export const demoQuoteInput: QuoteInput = {
  ...defaultQuoteInput,
  cantitate: 100,
  pret_benchmark_per_unitate: 10,
  oferta_fara_tva: 1000,
  manual_offer_override: true,
  zile_calendaristice: 1,
  ocupare_zi_percent: 50,
  nr_oameni: 2,
  cost_om_pe_zi: 300,
  consumabile_directe: 80,
  km: 60,
  consum_l_100km: 9,
  pret_motorina: 10.4,
};

export const jobTypes = [
  ['', 'Selecteaza'],
  ['geamuri', 'Spalare geamuri / vitrine'],
  ['constructor', 'Curatenie dupa constructor / pardoseli'],
  ['casa', 'Curatenie generala casa'],
  ['solar', 'Panouri solare'],
  ['fatade', 'Fatade / soft wash / exterior'],
  ['pavaje', 'Spalare pavaje'],
  ['retail', 'Retail / magazin - curatenie generala'],
  ['contract', 'Contract lunar spatiu comercial'],
  ['custom', 'Custom / lucrare speciala'],
] as const;

export const jobHints: Record<string, string> = {
  geamuri: 'Benchmark: aproximativ 10 lei/mp. Pentru 2 lucrari/zi foloseste ocupare 50%.',
  constructor: 'Benchmark: 4 lei/mp pentru pardoseli. Ajusteaza dupa gradul de murdarie.',
  casa: 'Benchmark casa: aproximativ 3.500 lei.',
  solar: 'Benchmark: aproximativ 500 lei/casa.',
  fatade: 'Benchmark minim urmarit: 3.000 lei/lucrare.',
  pavaje: 'Benchmark: minim 8 lei/mp si minim 100 mp.',
  retail: 'Benchmark discutat: 2.850 lei + TVA pe magazin.',
};

export const inclusionOptions = [
  ['floors', 'Pardoseli'],
  ['windows', 'Geamuri'],
  ['furniture', 'Mobilier'],
  ['sanitary', 'Grup sanitar'],
  ['kitchen', 'Bucatarie'],
  ['debris', 'Debarasare resturi'],
] as const;

const money = (value: number) => Math.round(value * 100) / 100;
const rate = (value: number) => value / 100;

function recommended(internal: number, variableRate: number, regime: string, micro: number, profit: number, margin: number) {
  let numerator = internal;
  let denominator = 1 - variableRate - margin;
  if (regime === 'micro') denominator = 1 - variableRate - micro - margin;
  if (regime === 'profit') {
    denominator = (1 - profit) * (1 - variableRate) - margin;
    numerator = (1 - profit) * internal;
  }
  return denominator <= 0 ? 0 : money(numerator / denominator);
}

function marginAtPrice(input: QuoteInput, result: QuoteResult, price: number) {
  const variableCost = price * (input.admin_comisioane_percent + input.risc_incasare_percent) / 100;
  const operational = price - result.internal_cost - variableCost;
  const tax = input.regim_fiscal === 'micro'
    ? price * input.cota_micro_percent / 100
    : input.regim_fiscal === 'profit'
      ? Math.max(operational, 0) * input.cota_profit_percent / 100
      : 0;
  return price > 0 ? (operational - tax) / price : 0;
}

export function buildScenarios(input: QuoteInput, result: QuoteResult) {
  const variableRate = rate(input.admin_comisioane_percent + input.risc_incasare_percent);
  const micro = rate(input.cota_micro_percent);
  const profit = rate(input.cota_profit_percent);
  const priceFor = (margin: number) => recommended(result.internal_cost, variableRate, input.regim_fiscal, micro, profit, margin);
  const benchmark = Math.round(result.benchmark_total);
  return [
    { id: 'break_even', label: 'Break-even', price: result.break_even_price, margin: 0 },
    { id: 'minimum', label: 'Minim 20%', price: priceFor(.2), margin: .2 },
    { id: 'target', label: 'Tinta', price: result.recommended_price, margin: rate(input.marja_dorita_percent) },
    { id: 'strong', label: 'Puternic 30%', price: priceFor(.3), margin: .3 },
    { id: 'benchmark', label: 'Benchmark', price: benchmark, margin: marginAtPrice(input, result, benchmark) },
  ];
}

export type ConsoleCommand =
  | { type: 'help' | 'demo' | 'reset' | 'recommended' | 'benchmark' | 'test' | 'add_line' }
  | { type: 'tax_regime'; value: 'micro' | 'profit' }
  | { type: 'set'; field: keyof QuoteInput; value: number }
  | { type: 'unknown'; raw: string };

export function parseConsoleCommand(raw: string): ConsoleCommand {
  const command = raw.trim().toLowerCase();
  const actions: Record<string, ConsoleCommand> = {
    help: { type: 'help' },
    completare: { type: 'demo' },
    'calcul nou': { type: 'reset' },
    reset: { type: 'reset' },
    recomandat: { type: 'recommended' },
    benchmark: { type: 'benchmark' },
    test: { type: 'test' },
    lucrare: { type: 'add_line' },
    micro: { type: 'tax_regime', value: 'micro' },
    'impozit profit': { type: 'tax_regime', value: 'profit' },
  };
  if (actions[command]) return actions[command];
  const [key, rawValue] = command.split(/\s+/);
  const value = Number(rawValue);
  const fields: Record<string, keyof QuoteInput> = {
    pret: 'oferta_fara_tva',
    profit: 'marja_dorita_percent',
    oameni: 'nr_oameni',
    zile: 'zile_calendaristice',
    ocupare: 'ocupare_zi_percent',
    km: 'km',
    echipament: 'valoare_echipamente',
    ani: 'ani_amortizare',
    tva: 'tva_percent',
  };
  if (fields[key] && Number.isFinite(value)) return { type: 'set', field: fields[key], value };
  return { type: 'unknown', raw };
}

export function calculatePreview(input: typeof defaultQuoteInput): QuoteResult {
  const lines = input.lucrari.length ? linesTotal(input.lucrari) : 0;
  const benchmark = input.lucrari.length ? lines : input.cantitate * input.pret_benchmark_per_unitate;
  const offer = input.manual_offer_override ? input.oferta_fara_tva : Math.round(benchmark);
  const equivalent = input.zile_calendaristice * input.ocupare_zi_percent / 100;
  const labor = input.nr_oameni * input.cost_om_pe_zi * equivalent * Math.max(input.coef_noapte, 1);
  const variableEquipment = input.cost_variabil_echipament_zi * equivalent;
  const consumables = input.consumabile_directe + variableEquipment;
  const transport = (input.km * input.consum_l_100km / 100) * input.pret_motorina + input.parcari_taxe_cazare;
  const extra = input.subcontractori + input.alte_costuri_directe;
  const grossFixed = input.chirie_depozit + input.leasing + input.chirie_excenter + input.alte_fixe;
  const netFixed = input.platitor_tva ? grossFixed / (1 + rate(input.tva_percent)) : grossFixed;
  const dailyOverhead = netFixed / input.zile_facturabile_luna;
  const allocatedOverhead = dailyOverhead * equivalent;
  const dailyDepreciation = input.valoare_echipamente / input.ani_amortizare / input.zile_utilizare_an;
  const allocatedDepreciation = dailyDepreciation * equivalent;
  const baseCost = labor + consumables + transport + extra + allocatedOverhead + allocatedDepreciation;
  const riskCost = baseCost * rate(input.rezerva_neprevazute_percent + input.revizite_timp_mort_percent);
  const internal = baseCost + riskCost;
  const variableRate = rate(input.admin_comisioane_percent + input.risc_incasare_percent);
  const variableCost = offer * variableRate;
  const micro = rate(input.cota_micro_percent);
  const profit = rate(input.cota_profit_percent);
  const target = rate(input.marja_dorita_percent);
  const operational = offer - internal - variableCost;
  const tax = input.regim_fiscal === 'micro' ? offer * micro : input.regim_fiscal === 'profit' ? Math.max(operational, 0) * profit : 0;
  const net = operational - tax;
  const margin = offer > 0 ? net / offer : 0;
  const vat = input.platitor_tva ? offer * rate(input.tva_percent) : 0;
  const recommendedPrice = recommended(internal, variableRate, input.regim_fiscal, micro, profit, target);
  return {
    benchmark_total: money(benchmark),
    lines_total: money(lines),
    offer_without_vat: money(offer),
    equivalent_days: money(equivalent),
    labor_cost: money(labor),
    variable_equipment_cost: money(variableEquipment),
    total_consumables: money(consumables),
    transport_cost: money(transport),
    extra_cost: money(extra),
    gross_fixed_costs: money(grossFixed),
    net_fixed_costs: money(netFixed),
    daily_overhead: money(dailyOverhead),
    allocated_overhead: money(allocatedOverhead),
    daily_depreciation: money(dailyDepreciation),
    allocated_depreciation: money(allocatedDepreciation),
    base_cost: money(baseCost),
    risk_cost: money(riskCost),
    internal_cost: money(internal),
    variable_rate: money(variableRate),
    variable_cost: money(variableCost),
    recommended_price: recommendedPrice,
    break_even_price: recommended(internal, variableRate, input.regim_fiscal, micro, profit, 0),
    operational_profit: money(operational),
    company_tax: money(tax),
    net_profit: money(net),
    real_net_margin: Math.round(margin * 10000) / 10000,
    vat_value: money(vat),
    total_client: money(offer + vat),
    cash_after_dividends: money(input.aplica_dividende && net > 0 ? net * (1 - rate(input.cota_dividende_percent)) : net),
    margin_status: margin >= target ? 'verde' : margin > 0 ? 'galben' : 'rosu',
    warnings: recommendedPrice <= 0 && internal > 0
      ? ['Combinatia de taxe, costuri variabile si marja este imposibil de atins matematic.']
      : [],
  };
}

export function toApiInput(input: QuoteInput) {
  return {
    ...input,
    lucrari: input.lucrari.map((line, index) => ({ ...line, nume: line.nume.trim() || `Lucrare ${index + 1}`, unitate: line.unitate.trim() || 'mp' })),
  };
}
