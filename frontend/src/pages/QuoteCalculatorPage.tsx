import { useEffect, useMemo, useState } from 'react';
import { Calculator, Eraser, Gauge, Play, Plus, Printer, Save, Sparkles, Trash2 } from 'lucide-react';
import { calculateQuote, saveQuote } from '../api/quotes';
import { list } from '../api/resources';
import StatusBadge from '../components/ui/StatusBadge';
import type { Client, QuoteResult } from '../types';
import { pct, ron } from '../utils/formatters';
import {
  buildScenarios,
  calculatePreview,
  defaultQuoteInput,
  demoQuoteInput,
  emptyLine,
  inclusionOptions,
  jobHints,
  jobTypes,
  lineTotal,
  parseConsoleCommand,
  toApiInput,
  type QuoteInput,
  type QuoteLine,
} from '../utils/pricing';

type InclusionKey = typeof inclusionOptions[number][0];
type NumericField = keyof QuoteInput;

const groups: { title: string; hint?: string; fields: { field: NumericField; label: string; step?: number }[] }[] = [
  {
    title: '2 - Echipa si ocupare zi',
    hint: 'Ocuparea zilei imparte costurile fixe zilnice. 2 lucrari/zi = 50%, 3 lucrari = 33%.',
    fields: [
      { field: 'nr_oameni', label: 'Nr. oameni', step: 1 },
      { field: 'zile_calendaristice', label: 'Zile calendaristice', step: .5 },
      { field: 'ocupare_zi_percent', label: 'Ocupare zi %', step: 5 },
      { field: 'cost_om_pe_zi', label: 'Cost om / zi completa', step: 10 },
      { field: 'coef_noapte', label: 'Coeficient noapte / urgenta', step: .05 },
    ],
  },
  {
    title: '3 - Consumabile, drum, extra',
    fields: [
      { field: 'consumabile_directe', label: 'Consumabile directe', step: 10 },
      { field: 'subcontractori', label: 'Subcontractori / extra', step: 10 },
      { field: 'km', label: 'Km total', step: 1 },
      { field: 'consum_l_100km', label: 'Consum L / 100 km', step: .1 },
      { field: 'pret_motorina', label: 'Motorina lei / L', step: .1 },
      { field: 'parcari_taxe_cazare', label: 'Parcari / taxe / cazare', step: 10 },
      { field: 'alte_costuri_directe', label: 'Alte costuri directe', step: 10 },
    ],
  },
  {
    title: '4 - Costuri fixe lunare si amortizare',
    fields: [
      { field: 'chirie_depozit', label: 'Chirie depozit cu TVA', step: 100 },
      { field: 'leasing', label: 'Leasing cu TVA', step: 100 },
      { field: 'chirie_excenter', label: 'Chirie excenter cu TVA', step: 100 },
      { field: 'alte_fixe', label: 'Alte fixe lunare cu TVA', step: 100 },
      { field: 'zile_facturabile_luna', label: 'Zile facturabile / luna', step: 1 },
      { field: 'valoare_echipamente', label: 'Valoare echipamente', step: 500 },
      { field: 'ani_amortizare', label: 'Amortizare ani', step: 1 },
      { field: 'zile_utilizare_an', label: 'Zile utilizare / an', step: 10 },
      { field: 'cost_variabil_echipament_zi', label: 'Cost variabil echipament / zi', step: 5 },
    ],
  },
  {
    title: '5 - Taxe, risc si pierderi ascunse',
    fields: [
      { field: 'tva_percent', label: 'TVA %', step: 1 },
      { field: 'cota_micro_percent', label: 'Micro %', step: .5 },
      { field: 'cota_profit_percent', label: 'Profit %', step: 1 },
      { field: 'cota_dividende_percent', label: 'Dividende %', step: 1 },
      { field: 'rezerva_neprevazute_percent', label: 'Rezerva neprevazute %', step: 1 },
      { field: 'revizite_timp_mort_percent', label: 'Revizite / timp mort %', step: 1 },
      { field: 'risc_incasare_percent', label: 'Risc incasare % din pret', step: .5 },
      { field: 'admin_comisioane_percent', label: 'Admin + comisioane %', step: .5 },
    ],
  },
];

const costRows: { label: string; key: keyof QuoteResult | 'transport_extra' }[] = [
  { label: 'Manopera', key: 'labor_cost' },
  { label: 'Consumabile + echipament', key: 'total_consumables' },
  { label: 'Transport + extra', key: 'transport_extra' },
  { label: 'Overhead alocat', key: 'allocated_overhead' },
  { label: 'Amortizare', key: 'allocated_depreciation' },
  { label: 'Risc + revizite', key: 'risk_cost' },
  { label: 'Variabil din pret', key: 'variable_cost' },
];

const help = [
  'Comenzi disponibile:',
  'completare - completare demo automata',
  'calcul nou / reset - goleste lucrarea',
  'recomandat - aplica pretul recomandat',
  'benchmark - aplica pretul cantitate x benchmark',
  'pret 6000, profit 30, oameni 3, zile 2, ocupare 50',
  'lucrare - adauga un rand nou de lucrare (nume, cantitate, pret/unitate)',
  'km 120, echipament 30000, ani 3, tva 21',
  'micro / impozit profit - schimba regimul fiscal',
];

function numberValue(input: QuoteInput, field: NumericField) {
  const value = input[field];
  return typeof value === 'number' ? value : 0;
}

export default function QuoteCalculatorPage() {
  const [input, setInput] = useState<QuoteInput>(defaultQuoteInput);
  const [clients, setClients] = useState<Client[]>([]);
  const [clientId, setClientId] = useState('');
  const [jobType, setJobType] = useState('');
  const [title, setTitle] = useState('Oferta servicii InovaClean');
  const [inclusions, setInclusions] = useState<Record<InclusionKey, boolean>>({ floors: true, windows: true, furniture: false, sanitary: false, kitchen: false, debris: false });
  const preview = useMemo(() => calculatePreview(input), [input]);
  const [result, setResult] = useState<QuoteResult>(preview);
  const [consoleInput, setConsoleInput] = useState('');
  const [consoleLines, setConsoleLines] = useState<string[]>(['Motor financiar activ - InovaClean Pricing Console v2.0', 'Tasteaza "help" pentru comenzi disponibile.']);
  const scenarios = useMemo(() => buildScenarios(input, result), [input, result]);

  useEffect(() => { list<Client>('/clients').then(setClients); }, []);
  useEffect(() => {
    if (preview.offer_without_vat <= 0) {
      setResult(preview);
      return;
    }
    const timer = setTimeout(() => calculateQuote(toApiInput(input)).then(setResult).catch(() => setResult(preview)), 350);
    return () => clearTimeout(timer);
  }, [input, preview]);

  function log(message: string | string[]) {
    setConsoleLines((lines) => [...lines.slice(-16), ...(Array.isArray(message) ? message : [message])]);
  }

  function patch(values: Partial<QuoteInput>) {
    setInput((current) => ({ ...current, ...values }));
  }

  // Lucrari adaugate manual: orice modificare face ca pretul ofertei sa urmeze totalul lucrarilor.
  // Un pret pus de mana dupa aceea apare pe oferta tiparita ca "Ajustare pret".
  function setLines(lines: QuoteLine[]) {
    patch({ lucrari: lines, manual_offer_override: false });
  }

  function addLine() {
    setLines([...input.lucrari, emptyLine()]);
  }

  function updateLine(index: number, values: Partial<QuoteLine>) {
    setLines(input.lucrari.map((line, i) => (i === index ? { ...line, ...values } : line)));
  }

  function removeLine(index: number) {
    setLines(input.lucrari.filter((_, i) => i !== index));
  }

  function applyBenchmark() {
    const price = Math.round(preview.benchmark_total);
    patch({ oferta_fara_tva: price, manual_offer_override: true });
    log(`Benchmark aplicat -> ${ron(price)}`);
  }

  function applyRecommended() {
    if (!result.recommended_price) return log('Pretul recomandat nu poate fi calculat pentru combinatia curenta.');
    patch({ oferta_fara_tva: Math.round(result.recommended_price), manual_offer_override: true });
    log(`Recomandat aplicat -> ${ron(result.recommended_price)}`);
  }

  function reset() {
    setInput(defaultQuoteInput);
    log('Calcul nou - campurile lucrarii au fost resetate.');
  }

  function runConsole(raw = consoleInput) {
    if (!raw.trim()) return;
    log(`> ${raw}`);
    const command = parseConsoleCommand(raw);
    if (command.type === 'help') log(help);
    else if (command.type === 'add_line') { addLine(); log('Rand nou de lucrare adaugat.'); }
    else if (command.type === 'demo') { setInput(demoQuoteInput); log('Completare demo aplicata.'); }
    else if (command.type === 'reset') reset();
    else if (command.type === 'recommended') applyRecommended();
    else if (command.type === 'benchmark') applyBenchmark();
    else if (command.type === 'test') log(['Teste rapide:', `Benchmark: ${ron(preview.benchmark_total)}`, `Transport: ${ron(result.transport_cost)}`, `Status marja: ${result.margin_status}`]);
    else if (command.type === 'tax_regime') { patch({ regim_fiscal: command.value }); log(`Regim schimbat -> ${command.value}`); }
    else if (command.type === 'set') { patch({ [command.field]: command.value, ...(command.field === 'oferta_fara_tva' ? { manual_offer_override: true } : {}) }); log(`${command.field} -> ${command.value}`); }
    else if (command.type === 'unknown') log(`Comanda necunoscuta: "${command.raw}". Tasteaza "help".`);
    setConsoleInput('');
  }

  async function save() {
    if (!clientId) return alert('Selecteaza clientul pentru oferta.');
    if (preview.offer_without_vat <= 0) return alert('Pretul ofertei trebuie sa fie mai mare decat 0.');
    const incluziuni = showInclusions ? inclusionOptions.filter(([key]) => inclusions[key]).map(([key]) => key) : [];
    try {
      await saveQuote({ client_id: Number(clientId), title, service_type: jobType || 'custom', calculation: { ...toApiInput(input), incluziuni } });
      log('Oferta salvata in CRM.');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'eroare necunoscuta';
      log(`Oferta NU a fost salvata: ${message}`);
      alert(`Oferta nu a fost salvata: ${message}`);
    }
  }

  const totalBreakdown = costRows.reduce((sum, row) => sum + (row.key === 'transport_extra' ? result.transport_cost + result.extra_cost : Number(result[row.key])), 0);
  const selectedJob = jobType && jobType !== 'custom' ? jobTypes.find(([key]) => key === jobType)?.[1] || 'Lucrare personalizata' : 'Lucrare personalizata';
  const showInclusions = jobType === 'retail';
  const hasLines = input.lucrari.length > 0;
  const priceAdjustment = Math.round((preview.offer_without_vat - preview.lines_total) * 100) / 100;
  const clientName = clients.find((client) => String(client.id) === clientId)?.company_name;
  const today = new Date().toLocaleDateString('ro-RO', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className="pricing-console grid gap-4 xl:grid-cols-[minmax(0,1.08fr)_minmax(380px,.92fr)]">
      <div className="grid content-start gap-4">
        <section className="card p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold uppercase text-cyanx">Innova Clean Pricing Console</div>
              <h2 className="mt-1 text-lg font-bold">Motor financiar pentru ofertare</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <button className="btn-primary" onClick={applyRecommended}><Sparkles size={16} /> Aplica recomandat</button>
              <button className="btn-ghost" onClick={applyBenchmark}><Gauge size={16} /> Benchmark</button>
              <button className="btn-ghost" onClick={reset}><Eraser size={16} /> Calcul nou</button>
              <button className="btn-ghost" onClick={() => window.print()}><Printer size={16} /> Print / PDF</button>
            </div>
          </div>
        </section>

        <section className="card p-4">
          <h3 className="mb-3 text-sm font-semibold uppercase text-cyanx">1 - Lucrare si oferta</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs text-slate-400 sm:col-span-2">Tip lucrare<select className="input mt-1" value={jobType} onChange={(e) => setJobType(e.target.value)}>{jobTypes.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
            {jobHints[jobType] && <div className="rounded-lg border border-cyanx/20 bg-cyanx/10 p-3 text-xs text-cyanx sm:col-span-2">{jobHints[jobType]}</div>}
            {showInclusions && <div className="grid gap-2 sm:col-span-2 sm:grid-cols-3">{inclusionOptions.map(([key, label]) => <label className="flex items-center gap-2 text-xs" key={key}><input type="checkbox" checked={inclusions[key]} onChange={(e) => setInclusions({ ...inclusions, [key]: e.target.checked })} /> {label}</label>)}</div>}
            <LinesEditor lines={input.lucrari} total={preview.lines_total} onAdd={addLine} onUpdate={updateLine} onRemove={removeLine} />
            {hasLines
              ? <p className="text-xs text-slate-400 sm:col-span-2">Benchmark-ul se calculeaza din lucrarile de mai sus. Cantitatea si pretul / unitate de mai jos nu se mai folosesc.</p>
              : <>
                <NumericField label="Cantitate / unitati" field="cantitate" input={input} patch={patch} />
                <NumericField label="Pret benchmark / unitate" field="pret_benchmark_per_unitate" input={input} patch={patch} step={.5} />
              </>}
            <NumericField label="Pret oferta fara TVA" field="oferta_fara_tva" input={input} patch={(values) => patch({ ...values, manual_offer_override: true })} />
            <label className="text-xs text-slate-400">Marja oferta calculata<input className="input mt-1" readOnly value={pct(result.real_net_margin)} /></label>
            <NumericField label="Marja neta dorita %" field="marja_dorita_percent" input={input} patch={patch} />
          </div>
        </section>

        {groups.map((group) => <section className="card p-4" key={group.title}>
          <h3 className="mb-2 text-sm font-semibold uppercase text-cyanx">{group.title}</h3>
          {group.hint && <p className="mb-3 text-xs text-slate-400">{group.hint}</p>}
          {group.title.startsWith('5') && <div className="mb-3 grid gap-2 sm:grid-cols-2">
            <label className="text-xs text-slate-400">Regim firma<select className="input mt-1" value={input.regim_fiscal} onChange={(e) => patch({ regim_fiscal: e.target.value })}><option value="none">Fara impozit firma</option><option value="micro">Micro - venit</option><option value="profit">Impozit pe profit</option></select></label>
            <div className="flex flex-wrap items-center gap-4 pt-5 text-xs"><label><input type="checkbox" checked={input.platitor_tva} onChange={(e) => patch({ platitor_tva: e.target.checked })} /> Platitor TVA</label><label><input type="checkbox" checked={input.aplica_dividende} onChange={(e) => patch({ aplica_dividende: e.target.checked })} /> Cash dupa dividende</label></div>
          </div>}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{group.fields.map((item) => <NumericField key={item.field} {...item} input={input} patch={patch} />)}</div>
        </section>)}
      </div>

      <aside className="grid content-start gap-4">
        <section className="card grid gap-3 p-4">
          <div className="grid gap-2 sm:grid-cols-2">
            <select className="input" value={clientId} onChange={(e) => setClientId(e.target.value)}><option value="">Client pentru salvare</option>{clients.map((client) => <option key={client.id} value={client.id}>{client.company_name}</option>)}</select>
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <button className="btn-primary" onClick={save}><Save size={16} /> Salveaza oferta</button>
        </section>

        <section className="grid gap-3 sm:grid-cols-2">
          <Kpi label="Oferta fara TVA" value={ron(result.offer_without_vat)} sub={`TVA ${ron(result.vat_value)} | Total ${ron(result.total_client)}`} />
          <Kpi label="Cost intern" value={ron(result.internal_cost)} sub={`Overhead ${ron(result.allocated_overhead)} | Amortizare ${ron(result.allocated_depreciation)}`} />
          <Kpi label="Profit net" value={ron(result.net_profit)} sub={`Operational ${ron(result.operational_profit)} | Taxa ${ron(result.company_tax)}`} status={result.margin_status} />
          <Kpi label="Marja neta" value={pct(result.real_net_margin)} sub={`Cash dividende ${ron(result.cash_after_dividends)}`} status={result.margin_status} />
        </section>

        <section className="card p-4">
          <div className="mb-3 flex items-center justify-between"><h3 className="font-semibold">Breakdown costuri</h3><StatusBadge status={result.margin_status} /></div>
          <div className="grid gap-3">{costRows.map((row) => {
            const value = row.key === 'transport_extra' ? result.transport_cost + result.extra_cost : Number(result[row.key]);
            return <div key={row.key} className="grid grid-cols-[130px_1fr_86px] items-center gap-2 text-xs"><span className="truncate text-slate-400">{row.label}</span><div className="h-2 overflow-hidden rounded-full bg-white/[.06]"><div className="h-full rounded-full bg-cyanx transition-all" style={{ width: `${totalBreakdown ? Math.min(100, value / totalBreakdown * 100) : 0}%` }} /></div><b className="text-right">{ron(value)}</b></div>;
          })}</div>
        </section>

        <section>
          <h3 className="mb-2 text-xs font-semibold uppercase text-slate-400">Scenarii pret</h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">{scenarios.map((scenario) => <button key={scenario.id} className="card p-3 text-left transition hover:border-cyanx" onClick={() => patch({ oferta_fara_tva: Math.round(scenario.price), manual_offer_override: true })}><div className="text-[10px] uppercase text-slate-400">{scenario.label}</div><b className="mt-1 block text-sm text-cyanx">{ron(scenario.price)}</b><span className="text-xs text-slate-400">{pct(scenario.margin)}</span></button>)}</div>
        </section>

        <section className="overflow-hidden rounded-lg border border-cyanx/30 bg-black/45">
          <div className="flex items-center gap-2 border-b border-cyanx/20 bg-cyanx/10 px-3 py-2 text-xs text-cyanx"><Calculator size={14} /> innova-clean ~ motor financiar v2.0</div>
          <div className="h-44 overflow-auto p-3 font-mono text-xs leading-6 text-greenx">{consoleLines.map((line, index) => <div key={`${line}-${index}`}>{line}</div>)}</div>
          <div className="flex border-t border-cyanx/20"><input className="min-w-0 flex-1 bg-transparent px-3 py-2 font-mono text-xs outline-none" placeholder="help, completare, recomandat..." value={consoleInput} onChange={(e) => setConsoleInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') runConsole(); }} /><button className="px-3 text-cyanx" onClick={() => runConsole()} title="Ruleaza"><Play size={16} /></button></div>
        </section>

        {result.warnings.map((warning) => <div key={warning} className="rounded-lg border border-yellow-300/30 bg-yellow-300/10 p-3 text-sm text-yellow-100">{warning}</div>)}
      </aside>

      <section className="print-offer hidden">
        <h1>InovaClean</h1>
        <div className="print-meta"><span>Oferta de pret</span><span>{today}</span></div>
        {clientName && <p className="print-client">Catre: <b>{clientName}</b></p>}
        <h2>{title}</h2>
        <p>{selectedJob}</p>
        {hasLines && <table className="print-lines">
          <thead><tr><th>Lucrare</th><th>Cantitate</th><th>Pret / unitate</th><th>Total fara TVA</th></tr></thead>
          <tbody>
            {input.lucrari.map((line, index) => <tr key={index}><td>{line.nume.trim() || `Lucrare ${index + 1}`}</td><td>{qty(line.cantitate)} {line.unitate || 'mp'}</td><td>{lei(line.pret_unitar)}</td><td>{lei(lineTotal(line))}</td></tr>)}
            {priceAdjustment !== 0 && <tr><td colSpan={3}>Ajustare pret</td><td>{lei(priceAdjustment)}</td></tr>}
          </tbody>
        </table>}
        {showInclusions && <ul>{inclusionOptions.filter(([key]) => inclusions[key]).map(([key, label]) => <li key={key}>{label}</li>)}</ul>}
        <div className="print-total"><span>Oferta fara TVA</span><b>{lei(result.offer_without_vat)}</b></div>
        <div className="print-total"><span>TVA ({input.platitor_tva ? `${input.tva_percent}%` : 'neplatitor'})</span><b>{lei(result.vat_value)}</b></div>
        <div className="print-total strong"><span>Total client</span><b>{lei(result.total_client)}</b></div>
      </section>
    </div>
  );
}

const qty = (value: number) => new Intl.NumberFormat('ro-RO', { maximumFractionDigits: 2 }).format(value || 0);
const lei = (value: number) => new Intl.NumberFormat('ro-RO', { style: 'currency', currency: 'RON', minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(value || 0);

function LinesEditor({ lines, total, onAdd, onUpdate, onRemove }: { lines: QuoteLine[]; total: number; onAdd: () => void; onUpdate: (index: number, values: Partial<QuoteLine>) => void; onRemove: (index: number) => void }) {
  return <div className="grid gap-2 sm:col-span-2">
    <div className="flex items-center justify-between">
      <span className="text-xs font-semibold uppercase text-slate-400">Lucrari adaugate manual</span>
      <button type="button" className="btn-ghost" onClick={onAdd}><Plus size={16} /> Adauga lucrare</button>
    </div>
    {lines.length === 0 && <p className="text-xs text-slate-500">Nicio lucrare adaugata. Folosesti cantitatea si pretul benchmark de mai jos, sau adaugi lucrari cu nume, cantitate si pret.</p>}
    {lines.map((line, index) => <div key={index} className="grid grid-cols-2 items-end gap-2 rounded-lg border border-white/10 p-2 sm:grid-cols-[minmax(0,2fr)_90px_70px_100px_100px_auto]">
      <label className="col-span-2 text-xs text-slate-400 sm:col-span-1">Lucrare<input className="input mt-1" placeholder="ex. Pardoseli hala" value={line.nume} onChange={(e) => onUpdate(index, { nume: e.target.value })} /></label>
      <label className="text-xs text-slate-400">Cantitate<input className="input mt-1" type="number" min="0" step="1" value={line.cantitate} onChange={(e) => onUpdate(index, { cantitate: Number(e.target.value) })} /></label>
      <label className="text-xs text-slate-400">Unitate<input className="input mt-1" list="quote-units" value={line.unitate} onChange={(e) => onUpdate(index, { unitate: e.target.value })} /></label>
      <label className="text-xs text-slate-400">Pret / unitate<input className="input mt-1" type="number" min="0" step=".5" value={line.pret_unitar} onChange={(e) => onUpdate(index, { pret_unitar: Number(e.target.value) })} /></label>
      <div className="text-xs text-slate-400">Total<div className="mt-1 py-2 font-semibold text-white">{lei(lineTotal(line))}</div></div>
      <button type="button" className="btn-ghost justify-self-end" title="Sterge lucrarea" onClick={() => onRemove(index)}><Trash2 size={16} /></button>
    </div>)}
    <datalist id="quote-units"><option value="mp" /><option value="ml" /><option value="buc" /><option value="ore" /><option value="lucrare" /></datalist>
    {lines.length > 0 && <div className="flex justify-between text-sm"><span className="text-slate-400">Total lucrari fara TVA</span><b className="text-cyanx">{lei(total)}</b></div>}
  </div>;
}

function NumericField({ label, field, input, patch, step = 1 }: { label: string; field: NumericField; input: QuoteInput; patch: (values: Partial<QuoteInput>) => void; step?: number }) {
  return <label className="text-xs text-slate-400">{label}<input className="input mt-1" type="number" min="0" step={step} value={numberValue(input, field)} onChange={(e) => patch({ [field]: Number(e.target.value) })} /></label>;
}

function Kpi({ label, value, sub, status }: { label: string; value: string; sub: string; status?: string }) {
  return <div className={`card border-t-2 p-4 ${status === 'verde' ? 'border-t-greenx' : status === 'rosu' ? 'border-t-red-400' : 'border-t-cyanx'}`}><div className="text-[10px] font-semibold uppercase text-slate-400">{label}</div><div className="my-2 text-xl font-bold text-white">{value}</div><div className="text-xs text-slate-400">{sub}</div></div>;
}
