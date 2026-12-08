import { useEffect, useMemo, useState } from 'react';
import { CalendarPlus, FileText, Pencil, Search, Trash2 } from 'lucide-react';
import { deleteQuote, executeQuote, setQuoteStatus } from '../api/quotes';
import { list } from '../api/resources';
import StatusBadge from '../components/ui/StatusBadge';
import { useNav } from '../nav';
import type { Quote, QuoteStatus } from '../types';
import { dateRo, daysUntil, pct, ron, statusLabel } from '../utils/formatters';

const filters: { id: 'toate' | QuoteStatus; label: string }[] = [
  { id: 'toate', label: 'Toate' },
  { id: 'ciorna', label: 'Ciorne' },
  { id: 'trimisa', label: 'Trimise' },
  { id: 'acceptata', label: 'Acceptate' },
  { id: 'programata', label: 'Programate' },
  { id: 'respinsa', label: 'Respinse' },
];

const today = () => new Date().toISOString().slice(0, 10);

export default function OffersPage() {
  const { navigate } = useNav();
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'toate' | QuoteStatus>('toate');
  const [search, setSearch] = useState('');
  const [executing, setExecuting] = useState<Quote | null>(null);
  const [message, setMessage] = useState('');

  const load = () => list<Quote>('/quotes').then(setQuotes).catch((error) => setMessage(error instanceof Error ? error.message : 'Ofertele nu au putut fi încărcate.')).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const visible = useMemo(() => quotes.filter((quote) => (filter === 'toate' || quote.status === filter) && `${quote.number} ${quote.title} ${quote.client_name}`.toLowerCase().includes(search.toLowerCase())), [quotes, filter, search]);
  const counts = useMemo(() => Object.fromEntries(filters.map((f) => [f.id, f.id === 'toate' ? quotes.length : quotes.filter((q) => q.status === f.id).length])), [quotes]);
  const openValue = quotes.filter((q) => q.status === 'trimisa').reduce((sum, q) => sum + Number(q.offer_without_vat), 0);
  const wonValue = quotes.filter((q) => q.status === 'acceptata' || q.status === 'programata').reduce((sum, q) => sum + Number(q.offer_without_vat), 0);

  async function changeStatus(quote: Quote, status: QuoteStatus) {
    try { await setQuoteStatus(quote.id, status); setMessage(`Oferta ${quote.number} este acum: ${statusLabel[status].toLowerCase()}.`); load(); }
    catch (error) { alert(error instanceof Error ? error.message : 'Starea nu a putut fi schimbată.'); }
  }

  async function remove(quote: Quote) {
    if (!window.confirm(`Ștergi definitiv oferta ${quote.number} („${quote.title}”)? Operația nu poate fi anulată.`)) return;
    try { await deleteQuote(quote.id); setMessage(`Oferta ${quote.number} a fost ștearsă.`); load(); }
    catch (error) { alert(error instanceof Error ? error.message : 'Oferta nu a putut fi ștearsă.'); }
  }

  return (
    <div className="grid gap-6">
      <section className="grid gap-4 sm:grid-cols-3">
        <Summary label="Oferte salvate" value={String(quotes.length)} sub={`${counts.ciorna || 0} ciorne · ${counts.trimisa || 0} trimise`} />
        <Summary label="În așteptarea clientului" value={ron(openValue)} sub="oferte trimise, fără TVA" />
        <Summary label="Câștigate" value={ron(wonValue)} sub="acceptate și programate, fără TVA" />
      </section>

      <section className="card grid gap-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex min-h-[44px] min-w-[240px] flex-1 items-center gap-2 rounded-xl border border-[#D5DFDA] bg-[#FAFCFB] px-3">
            <Search size={18} className="text-muted" />
            <input aria-label="Caută ofertă" className="min-w-0 flex-1 bg-transparent text-sm outline-none" placeholder="Caută după număr, titlu sau client" value={search} onChange={(e) => setSearch(e.target.value)} />
          </label>
          <button className="btn-primary" onClick={() => navigate({ page: 'calculator' })}>+ Ofertă nouă</button>
        </div>
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => <button key={f.id} onClick={() => setFilter(f.id)} className={`min-h-[40px] rounded-full px-4 text-sm font-bold ${filter === f.id ? 'bg-ink text-white' : 'border border-[#D5DFDA] text-[#4A5B54]'}`}>{f.label} · {counts[f.id] || 0}</button>)}
        </div>
        {message && <div className="rounded-xl bg-mint p-3 text-sm font-semibold text-[#0B5F43]">{message}</div>}
      </section>

      {loading && <div className="card p-5 text-sm text-muted">Se încarcă ofertele...</div>}
      {!loading && visible.length === 0 && <div className="card grid justify-items-start gap-3 p-6"><b>Nicio ofertă aici.</b><span className="text-sm text-muted">Ofertele salvate din calculator apar în această listă.</span><button className="btn-primary" onClick={() => navigate({ page: 'calculator' })}>Creează o ofertă</button></div>}

      <div className="grid gap-4">
        {visible.map((quote) => {
          const validDays = daysUntil(quote.valid_until);
          const expired = validDays !== null && validDays < 0 && (quote.status === 'ciorna' || quote.status === 'trimisa');
          return <article key={quote.id} className="card grid gap-4 p-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
            <div className="grid gap-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[0.06em] text-muted">{quote.number || `Oferta ${quote.id}`} <StatusBadge status={quote.status} />{expired && <span className="badge border-red-300 bg-red-50 text-red-700">Expirată</span>}</div>
              <button className="text-left text-lg font-extrabold tracking-tight hover:text-cyanx" onClick={() => navigate({ page: 'calculator', id: quote.id })}>{quote.title}</button>
              <div className="text-sm text-muted">
                {quote.client_id ? <button className="font-semibold text-[#0B6B4B] hover:underline" onClick={() => navigate({ page: 'clients', id: quote.client_id })}>{quote.client_name || 'Client'}</button> : null}
                {' · '}creată {dateRo(quote.created_at)} · valabilă până la {dateRo(quote.valid_until)}
              </div>
              <div className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-sm"><span><b className="text-base">{ron(quote.offer_without_vat)}</b> fără TVA</span><span className="text-muted">{ron(quote.total_client)} cu TVA</span><span className="text-muted">marjă netă {pct(quote.real_net_margin)}</span></div>
            </div>
            <div className="flex flex-wrap gap-2 lg:justify-end">
              <button className="btn-ghost" onClick={() => navigate({ page: 'offers', id: quote.id, sub: 'document' })}><FileText size={16} /> Oferta pentru client</button>
              {quote.status !== 'programata' && <button className="btn-ghost" onClick={() => navigate({ page: 'calculator', id: quote.id })}><Pencil size={16} /> Editează</button>}
              {quote.status === 'ciorna' && <button className="btn-ghost" onClick={() => changeStatus(quote, 'trimisa')}>Marchează trimisă</button>}
              {(quote.status === 'trimisa' || quote.status === 'ciorna') && <><button className="btn-ghost" onClick={() => changeStatus(quote, 'acceptata')}>Acceptată</button><button className="btn-ghost" onClick={() => changeStatus(quote, 'respinsa')}>Respinsă</button></>}
              {quote.status === 'respinsa' && <button className="btn-ghost" onClick={() => changeStatus(quote, 'trimisa')}>Redeschide</button>}
              {quote.status === 'acceptata' && <button className="btn-primary" onClick={() => setExecuting(quote)}><CalendarPlus size={16} /> Execută oferta</button>}
              {quote.status === 'programata' && <button className="btn-ghost" onClick={() => navigate({ page: 'services' })}><CalendarPlus size={16} /> Vezi în calendar</button>}
              <button className="btn-ghost text-red-700" onClick={() => remove(quote)} aria-label={`Șterge oferta ${quote.number}`} title="Șterge"><Trash2 size={16} /></button>
            </div>
          </article>;
        })}
      </div>

      {executing && <ExecuteDialog quote={executing} onClose={() => setExecuting(null)} onDone={(text) => { setExecuting(null); setMessage(text); load(); }} />}
    </div>
  );
}

function Summary({ label, value, sub }: { label: string; value: string; sub: string }) {
  return <div className="rounded-2xl border border-line bg-white p-5"><div className="text-sm font-semibold text-muted">{label}</div><div className="mt-2 text-[28px] font-extrabold tracking-tight">{value}</div><div className="mt-1 text-sm text-muted">{sub}</div></div>;
}

function ExecuteDialog({ quote, onClose, onDone }: { quote: Quote; onClose: () => void; onDone: (message: string) => void }) {
  const [day, setDay] = useState(today());
  const [start, setStart] = useState('08:00');
  const [end, setEnd] = useState('16:00');
  const [instructions, setInstructions] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    if (end <= start) return setError('Ora de final trebuie să fie după ora de început.');
    setBusy(true);
    try {
      await executeQuote(quote.id, { scheduled_start: `${day}T${start}:00`, scheduled_end: `${day}T${end}:00`, instructions: instructions || undefined });
      onDone(`Oferta ${quote.number} a fost programată ca lucrare pe ${dateRo(day)}, ${start}–${end}. O găsești în Calendar lucrări.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lucrarea nu a putut fi programată.');
    } finally {
      setBusy(false);
    }
  }

  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-3 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="execute-title">
    <form onSubmit={submit} className="grid w-full max-w-lg gap-4 rounded-2xl bg-white p-6 shadow-xl">
      <div><h2 id="execute-title" className="text-xl font-extrabold tracking-tight">Execută oferta</h2><p className="mt-1 text-sm text-muted">{quote.number} · {quote.title}. Se creează o lucrare în calendar, iar oferta devine „Programată”.</p></div>
      <label className="text-sm font-semibold text-[#4A5B54]">Data lucrării<input className="input mt-1.5" type="date" required value={day} onChange={(e) => setDay(e.target.value)} /></label>
      <div className="grid grid-cols-2 gap-3">
        <label className="text-sm font-semibold text-[#4A5B54]">Ora de început<input className="input mt-1.5" type="time" required value={start} onChange={(e) => setStart(e.target.value)} /></label>
        <label className="text-sm font-semibold text-[#4A5B54]">Ora de final<input className="input mt-1.5" type="time" required value={end} onChange={(e) => setEnd(e.target.value)} /></label>
      </div>
      <label className="text-sm font-semibold text-[#4A5B54]">Instrucțiuni pentru echipă (opțional)<textarea className="input mt-1.5 min-h-[90px]" value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="ex. acces pe la recepție, cheia la administrator" /></label>
      {error && <div className="rounded-xl border border-red-300 bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</div>}
      <div className="flex flex-wrap justify-end gap-2"><button type="button" className="btn-ghost" onClick={onClose}>Renunță</button><button className="btn-primary" disabled={busy}>{busy ? 'Se programează...' : 'Programează lucrarea'}</button></div>
    </form>
  </div>;
}
