import { useEffect, useMemo, useRef, useState } from 'react';
import { Calculator, Eraser, FileText, Gauge, Play, Plus, Printer, Save, Sparkles, Trash2 } from 'lucide-react';
import { calculateQuote, saveQuote, updateQuote } from '../api/quotes';
import { get } from '../api/resources';
import { useNav } from '../nav';
import { list } from '../api/resources';
import StatusBadge from '../components/ui/StatusBadge';
import ClientForm from '../components/ClientForm';
import { loadUser } from '../store/authStore';
import type { Client, Quote, QuoteResult } from '../types';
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
    title: '2 - Echipă și ocupare zi',
    hint: 'Ocuparea zilei împarte costurile fixe zilnice: 2 lucrări pe zi = 50%, 3 lucrări = 33%.',
    fields: [
      { field: 'nr_oameni', label: 'Nr. oameni', step: 1 },
      { field: 'zile_calendaristice', label: 'Zile calendaristice', step: .5 },
      { field: 'ocupare_zi_percent', label: 'Ocupare zi %', step: 5 },
      { field: 'cost_om_pe_zi', label: 'Cost om / zi completă', step: 10 },
      { field: 'coef_noapte', label: 'Coeficient noapte / urgență', step: .05 },
    ],
  },
  {
    title: '3 - Consumabile, drum, extra',
    fields: [
      { field: 'consumabile_directe', label: 'Consumabile directe', step: 10 },
      { field: 'subcontractori', label: 'Subcontractori / extra', step: 10 },
      { field: 'km', label: 'Km total', step: 1 },
      { field: 'consum_l_100km', label: 'Consum L / 100 km', step: .1 },
      { field: 'pret_motorina', label: 'Motorină lei / L', step: .1 },
      { field: 'parcari_taxe_cazare', label: 'Parcări / taxe / cazare', step: 10 },
      { field: 'alte_costuri_directe', label: 'Alte costuri directe', step: 10 },
    ],
  },
  {
    title: '4 - Costuri fixe lunare și amortizare',
    fields: [
      { field: 'chirie_depozit', label: 'Chirie depozit cu TVA', step: 100 },
      { field: 'leasing', label: 'Leasing cu TVA', step: 100 },
      { field: 'chirie_excenter', label: 'Chirie excenter cu TVA', step: 100 },
      { field: 'alte_fixe', label: 'Alte fixe lunare cu TVA', step: 100 },
      { field: 'zile_facturabile_luna', label: 'Zile facturabile / lună', step: 1 },
      { field: 'valoare_echipamente', label: 'Valoare echipamente', step: 500 },
      { field: 'ani_amortizare', label: 'Amortizare ani', step: 1 },
      { field: 'zile_utilizare_an', label: 'Zile utilizare / an', step: 10 },
      { field: 'cost_variabil_echipament_zi', label: 'Cost variabil echipament / zi', step: 5 },
    ],
  },
  {
    title: '5 - Taxe, risc și pierderi ascunse',
    fields: [
      { field: 'tva_percent', label: 'TVA %', step: 1 },
      { field: 'cota_micro_percent', label: 'Micro %', step: .5 },
      { field: 'cota_profit_percent', label: 'Profit %', step: 1 },
      { field: 'cota_dividende_percent', label: 'Dividende %', step: 1 },
      { field: 'rezerva_neprevazute_percent', label: 'Rezervă neprevăzute %', step: 1 },
      { field: 'revizite_timp_mort_percent', label: 'Revizite / timp mort %', step: 1 },
      { field: 'risc_incasare_percent', label: 'Risc încasare % din preț', step: .5 },
      { field: 'admin_comisioane_percent', label: 'Administrativ + comisioane %', step: .5 },
    ],
  },
];

const costRows: { label: string; key: keyof QuoteResult | 'transport_extra' }[] = [
  { label: 'Manoperă', key: 'labor_cost' },
  { label: 'Consumabile', key: 'total_consumables' },
  { label: 'Transport + extra', key: 'transport_extra' },
  { label: 'Costuri fixe', key: 'allocated_overhead' },
  { label: 'Amortizare', key: 'allocated_depreciation' },
  { label: 'Risc + revizite', key: 'risk_cost' },
  { label: 'Comisioane', key: 'variable_cost' },
];

const breakdownColors = ['#0F3D2E', '#1E8A63', '#5CC49A', '#2F6F59', '#A7DFC6', '#7A8F86', '#D6EFE3'];

const help = [
  'Comenzi disponibile:',
  'completare – completare demo automată',
  'calcul nou / reset – golește lucrarea',
  'recomandat – aplică prețul recomandat',
  'benchmark – aplică prețul de piață (cantitate × preț)',
  'pret 6000, profit 30, oameni 3, zile 2, ocupare 50',
  'lucrare – adaugă un rând nou de lucrare',
  'km 120, echipament 30000, ani 3, tva 21',
  'micro / impozit profit – schimbă regimul fiscal',
];

function numberValue(input: QuoteInput, field: NumericField) {
  const value = input[field];
  return typeof value === 'number' ? value : 0;
}

// Datele salvate vin de la server cu sumele ca text ("100.00"); le aducem la forma calculatorului.
function inputFromSaved(data: Record<string, unknown>): QuoteInput {
  const next: Record<string, unknown> = { ...defaultQuoteInput };
  for (const [key, fallback] of Object.entries(defaultQuoteInput)) {
    const value = data[key];
    if (value === undefined || value === null) continue;
    if (typeof fallback === 'number') next[key] = Number(value) || 0;
    else if (typeof fallback === 'boolean') next[key] = Boolean(value);
    else if (key === 'lucrari' && Array.isArray(value)) next[key] = value.map((line) => ({ nume: String(line.nume ?? ''), cantitate: Number(line.cantitate) || 0, unitate: String(line.unitate ?? 'mp'), pret_unitar: Number(line.pret_unitar) || 0 }));
    else if (key === 'incluziuni' && Array.isArray(value)) next[key] = value.map(String);
    else next[key] = value;
  }
  return next as QuoteInput;
}

export default function QuoteCalculatorPage({ quoteId, justSaved = false }: { quoteId?: number; justSaved?: boolean }) {
  const { navigate } = useNav();
  const mounted = useRef(true);
  useEffect(() => () => { mounted.current = false; }, []);
  const [editing, setEditing] = useState<Quote | null>(null);
  const [saved, setSaved] = useState<Quote | null>(null);
  const [saving, setSaving] = useState(false);
  const [input, setInput] = useState<QuoteInput>(defaultQuoteInput);
  const [clients, setClients] = useState<Client[]>([]);
  const [clientId, setClientId] = useState('');
  const [showClientForm, setShowClientForm] = useState(false);
  const role = loadUser()?.role;
  const canCreateClient = role === 'admin' || role === 'agent';
  const [jobType, setJobType] = useState('');
  const [title, setTitle] = useState('Ofertă servicii Innova Clean');
  const [inclusions, setInclusions] = useState<Record<InclusionKey, boolean>>({ floors: true, windows: true, furniture: false, sanitary: false, kitchen: false, debris: false });
  const preview = useMemo(() => calculatePreview(input), [input]);
  const [result, setResult] = useState<QuoteResult>(preview);
  const [consoleInput, setConsoleInput] = useState('');
  const [consoleLines, setConsoleLines] = useState<string[]>(['Motor financiar activ – Innova Clean', 'Tastează "help" pentru comenzile disponibile.']);
  const scenarios = useMemo(() => buildScenarios(input, result), [input, result]);

  useEffect(() => {
    if (!canCreateClient) return;
    let cancelled = false;
    list<Client>('/clients').then((items) => {
      if (!cancelled) setClients((current) => [...items, ...current.filter((client) => !items.some((item) => item.id === client.id))]);
    }).catch((error) => { if (!cancelled) log(`Clienții nu au putut fi încărcați: ${error instanceof Error ? error.message : 'eroare necunoscută'}`); });
    return () => { cancelled = true; };
  }, [canCreateClient]);
  useEffect(() => {
    if (!quoteId) return;
    get<Quote>(`/quotes/${quoteId}`).then((quote) => {
      const loaded = inputFromSaved(quote.input_data);
      setEditing(quote);
      if (justSaved) setSaved(quote);
      setInput(loaded);
      setTitle(quote.title);
      setClientId(String(quote.client_id));
      setJobType(quote.service_type || '');
      // Lista "Lucrarea include" se reface exact cum a fost salvata (si cand a fost goala).
      const chosen = new Set(loaded.incluziuni);
      setInclusions((current) => Object.fromEntries(Object.keys(current).map((key) => [key, chosen.has(key)])) as Record<InclusionKey, boolean>);
    }).catch((error) => log(`Oferta nu a putut fi deschisă: ${error instanceof Error ? error.message : ''}`));
  }, [quoteId]);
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
    log(`Preț de piață aplicat: ${ron(price)}`);
  }

  function applyRecommended() {
    if (!result.recommended_price) return log('Prețul recomandat nu poate fi calculat pentru combinația curentă.');
    patch({ oferta_fara_tva: Math.round(result.recommended_price), manual_offer_override: true });
    log(`Preț recomandat aplicat: ${ron(result.recommended_price)}`);
  }

  function reset() {
    if (editing) { navigate({ page: 'calculator' }); return; }
    setInput(defaultQuoteInput);
    log('Calcul nou – câmpurile lucrării au fost golite.');
  }

  function runConsole(raw = consoleInput) {
    if (!raw.trim()) return;
    log(`> ${raw}`);
    const command = parseConsoleCommand(raw);
    if (command.type === 'help') log(help);
    else if (command.type === 'add_line') { addLine(); log('Rând nou de lucrare adăugat.'); }
    else if (command.type === 'demo') { setInput(demoQuoteInput); log('Completare demo aplicată.'); }
    else if (command.type === 'reset') reset();
    else if (command.type === 'recommended') applyRecommended();
    else if (command.type === 'benchmark') applyBenchmark();
    else if (command.type === 'test') log(['Teste rapide:', `Preț de piață: ${ron(preview.benchmark_total)}`, `Transport: ${ron(result.transport_cost)}`, `Status marja: ${result.margin_status}`]);
    else if (command.type === 'tax_regime') { patch({ regim_fiscal: command.value }); log(`Regim fiscal schimbat: ${command.value}`); }
    else if (command.type === 'set') { patch({ [command.field]: command.value, ...(command.field === 'oferta_fara_tva' ? { manual_offer_override: true } : {}) }); log(`${command.field} -> ${command.value}`); }
    else if (command.type === 'unknown') log(`Comandă necunoscută: "${command.raw}". Tastează "help".`);
    setConsoleInput('');
  }

  async function save() {
    if (!clientId) return alert('Alege clientul pentru ofertă.');
    if (preview.offer_without_vat <= 0) return alert('Prețul ofertei trebuie să fie mai mare decât 0.');
    const incluziuni = showInclusions ? inclusionOptions.filter(([key]) => inclusions[key]).map(([key]) => key) : [];
    if (editing && ['trimisa', 'acceptata', 'respinsa'].includes(editing.status) && !confirm('Oferta a fost deja trimisă clientului. Dacă ai schimbat prețul sau lucrările, oferta revine la „Ciornă” și trebuie retrimisă. Salvezi?')) return;
    const body = { client_id: Number(clientId), title, service_type: jobType || 'custom', calculation: { ...toApiInput(input), incluziuni } };
    setSaving(true);
    try {
      const quote = editing ? await updateQuote(editing.id, body) : await saveQuote(body);
      setSaved(quote);
      setEditing(quote);
      log(`Oferta ${quote.number || ''} a fost salvată.`);
      // O oferta noua primeste propria adresa; calculatorul se redeschide pe ea, ca "Calcul nou"
      // sa porneasca apoi de la zero si sa nu scrie peste oferta salvata.
      if (!quoteId && mounted.current) navigate({ page: 'calculator', id: quote.id, sub: 'salvat' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'eroare necunoscută';
      log(`Oferta NU a fost salvată: ${message}`);
      alert(`Oferta nu a fost salvată: ${message}`);
    } finally {
      setSaving(false);
    }
  }

  const totalBreakdown = costRows.reduce((sum, row) => sum + (row.key === 'transport_extra' ? result.transport_cost + result.extra_cost : Number(result[row.key])), 0);
  const selectedJob = jobType && jobType !== 'custom' ? jobTypes.find(([key]) => key === jobType)?.[1] || 'Lucrare personalizata' : 'Lucrare personalizata';
  // Ca in consola originala: lista "Ce include lucrarea" apare la lucrarile complexe.
  const showInclusions = ['constructor', 'casa', 'retail', 'contract', 'custom'].includes(jobType);
  const hasLines = input.lucrari.length > 0;
  // Ajustarea apare doar cand pretul a fost pus de mana; rotunjirea la leu intreg nu e un discount.
  const priceAdjustment = input.manual_offer_override ? Math.round((preview.offer_without_vat - preview.lines_total) * 100) / 100 : 0;
  const clientName = clients.find((client) => String(client.id) === clientId)?.company_name;
  const today = new Date().toLocaleDateString('ro-RO', { day: 'numeric', month: 'long', year: 'numeric' });

  const target = input.marja_dorita_percent / 100;
  const marginShare = Math.max(0, Math.min(1, result.real_net_margin / 0.4));
  const targetShare = Math.max(0, Math.min(1, target / 0.4));
  const marginText = result.real_net_margin < 0 ? 'Pierdere: prețul e sub cost' : result.real_net_margin >= target ? `Peste ținta de ${input.marja_dorita_percent}%` : `Sub ținta de ${input.marja_dorita_percent}%`;
  const breakdown = costRows.map((row, index) => ({
    label: row.label,
    value: row.key === 'transport_extra' ? result.transport_cost + result.extra_cost : Number(result[row.key]),
    color: breakdownColors[index % breakdownColors.length],
  }));

  return (
    <div className="pricing-console grid gap-6">
      {showClientForm && <ClientForm onClose={() => setShowClientForm(false)} onSaved={(client) => {
        setClients((current) => [client, ...current.filter((item) => item.id !== client.id)]);
        setClientId(String(client.id));
        setShowClientForm(false);
      }} />}
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[0.08em] text-cyanx">{editing ? <>Ofertă {editing.number} <StatusBadge status={editing.status} /></> : 'Ofertă nouă'}</div>
          <label className="sr-only" htmlFor="quote-title">Titlul ofertei</label>
          <input id="quote-title" className="mt-1 w-full max-w-2xl rounded-xl border border-transparent bg-transparent px-0 text-[28px] font-extrabold tracking-tight text-ink outline-none hover:border-line focus:border-cyanx focus:bg-white focus:px-3" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn-ghost" onClick={reset}><Eraser size={16} /> Calcul nou</button>
          <button className="btn-ghost" onClick={() => window.print()}><Printer size={16} /> Print / PDF</button>
          {editing && <button className="btn-ghost" onClick={() => navigate({ page: 'offers', id: editing.id, sub: 'document' })}><FileText size={16} /> Oferta pentru client</button>}
          <button className="btn-primary" onClick={save} disabled={saving || editing?.status === 'programata'}><Save size={16} /> {saving ? 'Se salvează...' : editing ? 'Salvează modificările' : 'Salvează oferta'}</button>
        </div>
      </section>

      {editing?.status === 'programata' && <div className="rounded-xl border border-line bg-white p-4 text-sm font-semibold text-[#4A5B54]">Oferta e deja programată ca lucrare, deci nu mai poate fi modificată. Poți face o copie: schimbă titlul, apoi apasă „Calcul nou” și salvează.</div>}
      {saved && <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cyanx/40 bg-mint p-4 text-sm font-semibold text-[#0B5F43]">
        <span>Oferta {saved.number} a fost salvată.</span>
        <span className="flex flex-wrap gap-2"><button className="btn-ghost" onClick={() => navigate({ page: 'offers', id: saved.id, sub: 'document' })}><FileText size={16} /> Generează oferta de preț</button><button className="btn-ghost" onClick={() => navigate({ page: 'offers' })}>Toate ofertele</button></span>
      </div>}

      <section aria-label="Indicatori" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Preț ofertă fără TVA" value={ron(result.offer_without_vat)} sub={`Total client ${ron(result.total_client)} cu TVA`} />
        <Kpi label="Cost intern" value={ron(result.internal_cost)} sub={`Costuri fixe ${ron(result.allocated_overhead)} · amortizare ${ron(result.allocated_depreciation)}`} />
        <Kpi label="Profit net" value={ron(result.net_profit)} sub={`Impozit firmă ${ron(result.company_tax)}`} tone={result.offer_without_vat <= 0 ? undefined : result.net_profit > 0 ? 'good' : 'bad'} />
        <div className="rounded-2xl bg-forest p-5 text-white">
          <div className="text-sm font-semibold text-[#B9E5D0]">Marjă netă</div>
          <div className="mt-2 text-[30px] font-extrabold tracking-tight">{pct(result.real_net_margin)}</div>
          <div className="relative mt-3 h-2 rounded-full bg-white/20">
            <div className={`h-full rounded-full ${result.margin_status === 'rosu' ? 'bg-red-300' : result.margin_status === 'galben' ? 'bg-amber-300' : 'bg-[#6EE7B7]'}`} style={{ width: `${marginShare * 100}%` }} />
            <div className="absolute -top-1 h-4 w-0.5 bg-white" style={{ left: `${targetShare * 100}%` }} title={`Ținta ${input.marja_dorita_percent}%`} />
          </div>
          <div className="mt-2 text-sm text-[#B9E5D0]">{marginText}</div>
        </div>
      </section>

      {result.warnings.map((warning) => <div key={warning} className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm font-semibold text-amber-900">{warning}</div>)}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(340px,1fr)]">
        <div className="grid content-start gap-6">
          <section className="card grid gap-5 p-6">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="min-w-0 grid gap-2">
                <label className="text-sm font-semibold text-[#4A5B54]">Client<select aria-label="Client" className="input mt-1.5" value={clientId} onChange={(e) => setClientId(e.target.value)}><option value="">Alege clientul</option>{clients.map((client) => <option key={client.id} value={client.id}>{client.company_name}</option>)}</select></label>
                {canCreateClient && <button type="button" className="btn-ghost justify-start text-cyanx" disabled={editing?.status === 'programata'} onClick={() => setShowClientForm(true)}><Plus size={16} /> Client nou / caută după CUI</button>}
              </div>
              <label className="text-sm font-semibold text-[#4A5B54]">Tip lucrare<select className="input mt-1.5" value={jobType} onChange={(e) => setJobType(e.target.value)}>{jobTypes.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
            </div>
            {jobHints[jobType] && <div className="rounded-xl bg-mint p-3 text-sm font-medium text-[#0B5F43]">{jobHints[jobType]}</div>}
            {showInclusions && <div className="flex flex-wrap gap-2">{inclusionOptions.map(([key, label]) => <label className={`flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border px-3 text-sm font-semibold ${inclusions[key] ? 'border-cyanx bg-mint text-[#0B5F43]' : 'border-[#D5DFDA] text-[#4A5B54]'}`} key={key}><input type="checkbox" className="accent-[#0B7A55]" checked={inclusions[key]} onChange={(e) => setInclusions({ ...inclusions, [key]: e.target.checked })} /> {label}</label>)}</div>}
            <LinesEditor lines={input.lucrari} total={preview.lines_total} onAdd={addLine} onUpdate={updateLine} onRemove={removeLine} />
            {!hasLines && <div className="grid gap-3 sm:grid-cols-2">
              <NumericField label="Cantitate / unități" field="cantitate" input={input} patch={patch} />
              <NumericField label="Preț de piață / unitate" field="pret_benchmark_per_unitate" input={input} patch={patch} step={.5} />
            </div>}
            <div className="grid gap-3 rounded-xl bg-canvas p-4 sm:grid-cols-3">
              <label className="text-sm font-semibold text-[#4A5B54]">Preț ofertă fără TVA<input className="input mt-1.5" type="number" min="0" step={1} value={input.manual_offer_override ? input.oferta_fara_tva : Math.round(preview.offer_without_vat)} onChange={(e) => patch({ oferta_fara_tva: Number(e.target.value), manual_offer_override: true })} /><span className="mt-1 block text-xs font-medium text-muted">{input.manual_offer_override ? 'Preț pus de mână' : hasLines ? 'Calculat din lucrări' : 'Calculat din prețul de piață'}</span></label>
              <NumericField label="Marjă netă dorită %" field="marja_dorita_percent" input={input} patch={patch} />
              <div className="flex flex-col justify-end gap-2">
                <button className="btn-ghost" onClick={applyRecommended}><Sparkles size={16} /> Aplică recomandat</button>
              </div>
            </div>
            {hasLines && priceAdjustment !== 0 && <p className="text-sm text-muted">Prețul pus de mână diferă de totalul lucrărilor cu {ron(priceAdjustment)}; pe oferta tipărită apare ca „Ajustare preț”.</p>}
          </section>

          {groups.map((group, index) => <details key={group.title} className="card group p-6" open={index < 2}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-xl font-extrabold tracking-tight text-ink">
              {group.title.replace(/^\d+ - /, '')}
              <span className="text-sm font-semibold text-muted group-open:hidden">Arată</span>
            </summary>
            {group.hint && <p className="mt-2 text-sm text-muted">{group.hint}</p>}
            {group.title.startsWith('5') && <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-semibold text-[#4A5B54]">Regim firmă<select className="input mt-1.5" value={input.regim_fiscal} onChange={(e) => patch({ regim_fiscal: e.target.value })}><option value="none">Fără impozit firmă</option><option value="micro">Micro – venit</option><option value="profit">Impozit pe profit</option></select></label>
              <div className="flex flex-wrap items-center gap-5 pt-6 text-sm font-semibold"><label className="flex items-center gap-2"><input type="checkbox" className="h-5 w-5 accent-[#0B7A55]" checked={input.platitor_tva} onChange={(e) => patch({ platitor_tva: e.target.checked })} /> Plătitor TVA</label><label className="flex items-center gap-2"><input type="checkbox" className="h-5 w-5 accent-[#0B7A55]" checked={input.aplica_dividende} onChange={(e) => patch({ aplica_dividende: e.target.checked })} /> Cash după dividende</label></div>
            </div>}
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{group.fields.map((item) => <NumericField key={item.field} {...item} input={input} patch={patch} />)}</div>
          </details>)}
        </div>

        <aside className="grid content-start gap-6">
          <section className="card grid gap-3 p-6" aria-label="Scenarii preț">
            <h2 className="text-xl font-extrabold tracking-tight">Scenarii de preț</h2>
            {scenarios.map((scenario) => {
              const active = scenario.id === 'target';
              return <button key={scenario.id} className={`flex min-h-[52px] items-center justify-between rounded-xl px-4 text-left text-[15px] transition hover:border-cyanx ${active ? 'border-2 border-cyanx bg-[#F1FAF5]' : 'border border-line bg-white'}`} onClick={() => patch({ oferta_fara_tva: Math.round(scenario.price), manual_offer_override: true })}>
                <span className={active ? 'font-bold' : 'font-semibold'}>{active ? 'Țintă recomandată' : scenario.label}</span>
                <span><b>{ron(scenario.price)}</b> <span className={active ? 'text-cyanx' : 'text-muted'}>· {pct(scenario.margin)}</span></span>
              </button>;
            })}
            <button className="btn-ghost" onClick={applyBenchmark}><Gauge size={16} /> Folosește prețul de piață</button>
          </section>

          <section className="card grid gap-4 p-6" aria-label="Structura costului">
            <div className="flex items-center justify-between gap-3"><h2 className="text-xl font-extrabold tracking-tight">Unde se duc banii</h2>{result.offer_without_vat > 0 && <StatusBadge status={result.margin_status} />}</div>
            <div className="flex h-3.5 gap-0.5 overflow-hidden rounded-lg bg-canvas">
              {breakdown.map((row) => <div key={row.label} title={`${row.label}: ${ron(row.value)}`} style={{ width: `${totalBreakdown ? row.value / totalBreakdown * 100 : 0}%`, background: row.color }} />)}
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
              {breakdown.map((row) => <div key={row.label} className="flex items-center justify-between gap-2"><span className="flex min-w-0 items-center gap-2 text-[#4A5B54]"><span className="h-2.5 w-2.5 flex-none rounded-sm" style={{ background: row.color }} /><span className="truncate">{row.label}</span></span><b>{ron(row.value)}</b></div>)}
            </div>
          </section>

          <details className="overflow-hidden rounded-2xl border border-line bg-white">
            <summary className="flex min-h-[48px] cursor-pointer items-center gap-2 px-4 text-sm font-bold text-[#4A5B54]"><Calculator size={16} /> Consolă rapidă (comenzi text)</summary>
            <div className="h-44 overflow-auto border-t border-line bg-canvas p-3 font-mono text-xs leading-6 text-[#0B5F43]">{consoleLines.map((line, index) => <div key={`${line}-${index}`}>{line}</div>)}</div>
            <div className="flex border-t border-line"><input aria-label="Comandă" className="min-w-0 flex-1 bg-transparent px-3 py-3 font-mono text-xs outline-none" placeholder="help, completare, recomandat..." value={consoleInput} onChange={(e) => setConsoleInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') runConsole(); }} /><button className="px-4 text-cyanx" onClick={() => runConsole()} title="Rulează" aria-label="Rulează"><Play size={16} /></button></div>
          </details>
        </aside>
      </div>

      <section className="print-offer hidden">
        <img src="/innova-clean-logo.png" alt="Innova Clean" style={{ height: 48 }} />
        <div className="print-meta"><span>Ofertă de preț</span><span>{today}</span></div>
        {clientName && <p className="print-client">Către: <b>{clientName}</b></p>}
        <h2>{title}</h2>
        <p>{selectedJob}</p>
        {hasLines && <table className="print-lines">
          <thead><tr><th>Lucrare</th><th>Cantitate</th><th>Preț / unitate</th><th>Total fără TVA</th></tr></thead>
          <tbody>
            {input.lucrari.map((line, index) => <tr key={index}><td>{line.nume.trim() || `Lucrare ${index + 1}`}</td><td>{qty(line.cantitate)} {line.unitate || 'mp'}</td><td>{lei(line.pret_unitar)}</td><td>{lei(lineTotal(line))}</td></tr>)}
            {priceAdjustment !== 0 && <tr><td colSpan={3}>Ajustare preț</td><td>{lei(priceAdjustment)}</td></tr>}
          </tbody>
        </table>}
        {showInclusions && <ul>{inclusionOptions.filter(([key]) => inclusions[key]).map(([key, label]) => <li key={key}>{label}</li>)}</ul>}
        <div className="print-total"><span>Ofertă fără TVA</span><b>{lei(result.offer_without_vat)}</b></div>
        <div className="print-total"><span>TVA ({input.platitor_tva ? `${input.tva_percent}%` : 'neplătitor'})</span><b>{lei(result.vat_value)}</b></div>
        <div className="print-total strong"><span>Total client</span><b>{lei(result.total_client)}</b></div>
      </section>
    </div>
  );
}

const qty = (value: number) => new Intl.NumberFormat('ro-RO', { maximumFractionDigits: 2 }).format(value || 0);
const lei = (value: number) => new Intl.NumberFormat('ro-RO', { style: 'currency', currency: 'RON', minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(value || 0);

function LinesEditor({ lines, total, onAdd, onUpdate, onRemove }: { lines: QuoteLine[]; total: number; onAdd: () => void; onUpdate: (index: number, values: Partial<QuoteLine>) => void; onRemove: (index: number) => void }) {
  const cell = 'w-full rounded-lg border border-transparent bg-transparent px-2 py-2 text-[15px] text-ink outline-none hover:border-line focus:border-cyanx focus:bg-white';
  return <div className="grid gap-3">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-xl font-extrabold tracking-tight">Lucrări incluse</h2>
      <button type="button" className="btn border border-dashed border-cyanx bg-[#F1FAF5] text-[#0B6B4B] hover:bg-mint" onClick={onAdd}><Plus size={16} /> Adaugă lucrare</button>
    </div>
    {lines.length === 0 && <p className="rounded-xl bg-canvas p-4 text-sm text-muted">Nicio lucrare adăugată. Folosește cantitatea și prețul de piață de mai jos sau adaugă lucrări cu nume, cantitate și preț.</p>}
    {lines.length > 0 && <div className="overflow-x-auto">
      <div className="min-w-[560px]">
        <div className="grid grid-cols-[minmax(0,2.4fr)_minmax(0,1fr)_minmax(0,.8fr)_minmax(0,1fr)_minmax(0,1fr)_44px] gap-2 border-b border-line px-1 pb-2 text-xs font-bold uppercase tracking-[0.06em] text-muted">
          <div>Lucrare</div><div>Cantitate</div><div>Unitate</div><div>Preț / unitate</div><div className="text-right">Total</div><div />
        </div>
        {lines.map((line, index) => <div key={index} className="grid grid-cols-[minmax(0,2.4fr)_minmax(0,1fr)_minmax(0,.8fr)_minmax(0,1fr)_minmax(0,1fr)_44px] items-center gap-2 border-b border-line px-1 py-1.5">
          <input aria-label="Lucrare" className={`${cell} font-bold`} placeholder="ex. Pardoseli hală" value={line.nume} onChange={(e) => onUpdate(index, { nume: e.target.value })} />
          <input aria-label="Cantitate" className={cell} type="number" min="0" step="1" value={line.cantitate} onChange={(e) => onUpdate(index, { cantitate: Number(e.target.value) })} />
          <input aria-label="Unitate" className={cell} list="quote-units" value={line.unitate} onChange={(e) => onUpdate(index, { unitate: e.target.value })} />
          <input aria-label="Preț pe unitate" className={cell} type="number" min="0" step=".5" value={line.pret_unitar} onChange={(e) => onUpdate(index, { pret_unitar: Number(e.target.value) })} />
          <div className="px-2 text-right text-[15px] font-bold">{lei(lineTotal(line))}</div>
          <button type="button" className="flex h-11 w-11 items-center justify-center rounded-lg text-muted hover:bg-red-50 hover:text-red-700" title="Șterge lucrarea" aria-label="Șterge lucrarea" onClick={() => onRemove(index)}><Trash2 size={16} /></button>
        </div>)}
        <div className="flex justify-between px-1 pt-4 text-base font-extrabold"><span>Total lucrări fără TVA</span><span className="text-[#0B6B4B]">{lei(total)}</span></div>
      </div>
    </div>}
    <datalist id="quote-units"><option value="mp" /><option value="ml" /><option value="buc" /><option value="ore" /><option value="lucrare" /></datalist>
  </div>;
}

function NumericField({ label, field, input, patch, step = 1 }: { label: string; field: NumericField; input: QuoteInput; patch: (values: Partial<QuoteInput>) => void; step?: number }) {
  return <label className="text-sm font-semibold text-[#4A5B54]">{label}<input className="input mt-1.5" type="number" min="0" step={step} value={numberValue(input, field)} onChange={(e) => patch({ [field]: Number(e.target.value) })} /></label>;
}

function Kpi({ label, value, sub, tone }: { label: string; value: string; sub: string; tone?: 'good' | 'bad' }) {
  return <div className="rounded-2xl border border-line bg-white p-5"><div className="text-sm font-semibold text-muted">{label}</div><div className={`mt-2 text-[30px] font-extrabold tracking-tight ${tone === 'good' ? 'text-[#0B6B4B]' : tone === 'bad' ? 'text-red-700' : 'text-ink'}`}>{value}</div><div className="mt-1 text-sm text-muted">{sub}</div></div>;
}
