import { useEffect, useState } from 'react';
import { ArrowLeft, Download, Pencil, Printer, Send } from 'lucide-react';
import { setQuoteStatus, updateQuote } from '../api/quotes';
import { get } from '../api/resources';
import StatusBadge from '../components/ui/StatusBadge';
import { useNav } from '../nav';
import type { Client, Quote } from '../types';
import { dateRo } from '../utils/formatters';
import { inclusionOptions, jobTypes } from '../utils/pricing';

type Line = { nume: string; cantitate: number; unitate: string; pret_unitar: number };

const lei = (value: number) => new Intl.NumberFormat('ro-RO', { style: 'currency', currency: 'RON', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value || 0);
const qty = (value: number) => new Intl.NumberFormat('ro-RO', { maximumFractionDigits: 2 }).format(value || 0);

// Generatorul de PDF se incarca doar cand e nevoie (de pe cdnjs), ca aplicatia sa ramana usoara.
const PDF_LIBRARY = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
// Amprenta exacta a fisierului: browserul refuza o versiune modificata a bibliotecii.
const PDF_LIBRARY_SRI = 'sha384-Yv5O+t3uE3hunW8uyrbpPW3iw6/5/Y7HitWJBLgqfMoA36NogMmy+8wWZMpn3HWc';
type Html2Pdf = () => { set: (options: object) => { from: (element: HTMLElement) => { save: () => Promise<void> } } };

function loadPdfLibrary(): Promise<Html2Pdf> {
  const existing = (window as unknown as { html2pdf?: Html2Pdf }).html2pdf;
  if (existing) return Promise.resolve(existing);
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = PDF_LIBRARY;
    script.integrity = PDF_LIBRARY_SRI;
    script.crossOrigin = 'anonymous';
    script.referrerPolicy = 'no-referrer';
    script.onload = () => {
      const loaded = (window as unknown as { html2pdf?: Html2Pdf }).html2pdf;
      if (loaded) resolve(loaded); else reject(new Error('Generatorul de PDF nu s-a încărcat.'));
    };
    script.onerror = () => reject(new Error('Generatorul de PDF nu s-a putut descărca. Verifică internetul sau folosește „Tipărește”.'));
    document.head.appendChild(script);
  });
}

function defaultTerms(validUntil?: string | null) {
  return [
    'Prețurile includ manopera, materialele de curățenie și transportul echipei.',
    `Oferta este valabilă până la ${dateRo(validUntil)}.`,
    'Data și ora lucrării se stabilesc de comun acord, după acceptarea ofertei.',
  ].join('\n');
}

export default function OfferDocumentPage({ quoteId }: { quoteId: number }) {
  const { navigate } = useNav();
  const [quote, setQuote] = useState<Quote | null>(null);
  const [client, setClient] = useState<Client | null>(null);
  const [terms, setTerms] = useState('');
  const [validUntil, setValidUntil] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [making, setMaking] = useState(false);

  useEffect(() => {
    get<Quote>(`/quotes/${quoteId}`).then((q) => {
      setQuote(q);
      setTerms(q.notes || defaultTerms(q.valid_until));
      setValidUntil(q.valid_until || '');
      return get<Client>(`/clients/${q.client_id}`).then(setClient).catch(() => setClient(null));
    }).catch((err) => setError(err instanceof Error ? err.message : 'Oferta nu a putut fi încărcată.'));
  }, [quoteId]);

  if (error) return <div className="card p-6 text-sm font-semibold text-red-700">{error}</div>;
  if (!quote) return <div className="card p-6 text-sm text-muted">Se pregătește oferta...</div>;

  const data = quote.input_data as Record<string, unknown>;
  const result = quote.result_data as Record<string, unknown>;
  const lines = (Array.isArray(data.lucrari) ? data.lucrari : []) as Line[];
  const offer = Number(result.offer_without_vat ?? quote.offer_without_vat);
  const vat = Number(result.vat_value ?? 0);
  const total = Number(result.total_client ?? quote.total_client);
  const vatPayer = data.platitor_tva !== false;
  const vatRate = Number(data.tva_percent ?? 21);
  const linesSum = lines.reduce((sum, line) => sum + Number(line.cantitate) * Number(line.pret_unitar), 0);
  // Doar un pret pus de mana apare ca ajustare / discount; rotunjirea la leu intreg nu.
  const adjustment = lines.length && data.manual_offer_override === true ? Math.round((offer - linesSum) * 100) / 100 : 0;
  const jobLabel = jobTypes.find(([key]) => key === quote.service_type)?.[1];
  const inclusions = Array.isArray(data.incluziuni) ? inclusionOptions.filter(([key]) => (data.incluziuni as string[]).includes(key)).map(([, label]) => label) : [];
  const primary = client?.locations?.find((location) => location.is_primary) || client?.locations?.[0];

  // Data din conditii urmeaza data de valabilitate aleasa, ca documentul sa nu aiba doua date diferite.
  function changeValidUntil(value: string) {
    setValidUntil(value);
    if (value) setTerms((current) => current.replace(/(Oferta este valabilă până la )[^\n]*/, `$1${dateRo(value)}.`));
  }

  async function saveTexts() {
    try {
      const updated = await updateQuote(quote!.id, { notes: terms, valid_until: validUntil || null });
      setQuote(updated);
      setNote('Textul ofertei a fost salvat.');
    } catch (err) {
      setNote(err instanceof Error ? err.message : 'Nu s-a putut salva.');
    }
  }

  async function downloadPdf() {
    const source = document.querySelector<HTMLElement>('.offer-doc');
    if (!source) return;
    setMaking(true);
    setNote('');
    try {
      const html2pdf = await loadPdfLibrary();
      // Copie curata a documentului: fara butoane si campuri de editare, cu textul conditiilor.
      const copy = source.cloneNode(true) as HTMLElement;
      copy.querySelectorAll('.no-print').forEach((element) => element.remove());
      copy.querySelectorAll<HTMLElement>('.print-only').forEach((element) => { element.style.display = 'block'; });
      copy.style.border = '0';
      copy.style.maxWidth = '760px';
      copy.style.padding = '0';
      const holder = document.createElement('div');
      holder.style.cssText = 'position:fixed;left:-10000px;top:0;width:760px;background:#fff';
      holder.appendChild(copy);
      document.body.appendChild(holder);
      try {
        await html2pdf().set({
          margin: [12, 12, 14, 12],
          filename: `Oferta ${quote!.number || quote!.id}.pdf`,
          image: { type: 'jpeg', quality: 0.95 },
          html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff' },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
          pagebreak: { mode: ['css', 'legacy'] },
        }).from(copy).save();
      } finally {
        holder.remove();
      }
      setNote(`PDF-ul „Oferta ${quote!.number}” a fost descărcat.`);
    } catch (err) {
      setNote(err instanceof Error ? err.message : 'PDF-ul nu a putut fi generat.');
    } finally {
      setMaking(false);
    }
  }

  async function markSent() {
    try {
      setQuote(await setQuoteStatus(quote!.id, 'trimisa'));
      setNote('Oferta a fost marcată ca trimisă clientului.');
    } catch (err) {
      setNote(err instanceof Error ? err.message : 'Starea nu a putut fi schimbată.');
    }
  }

  return (
    <div className="grid gap-5">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <button className="btn-ghost" onClick={() => navigate({ page: 'offers' })}><ArrowLeft size={16} /> Toate ofertele</button>
        <div className="flex flex-wrap gap-2">
          {quote.status !== 'programata' && <button className="btn-ghost" onClick={() => navigate({ page: 'calculator', id: quote.id })}><Pencil size={16} /> Modifică calculul</button>}
          {quote.status === 'ciorna' && <button className="btn-ghost" onClick={markSent}><Send size={16} /> Marchează trimisă</button>}
          <button className="btn-ghost" onClick={() => window.print()}><Printer size={16} /> Tipărește</button>
          <button className="btn-primary" onClick={downloadPdf} disabled={making}><Download size={16} /> {making ? 'Se generează PDF...' : 'Descarcă PDF'}</button>
        </div>
      </div>
      {note && <div className="no-print rounded-xl bg-mint p-3 text-sm font-semibold text-[#0B5F43]">{note}</div>}

      <article className="offer-doc mx-auto w-full max-w-[820px] rounded-2xl border border-line bg-white p-6 text-ink sm:p-10">
        <header className="flex flex-wrap items-start justify-between gap-6 border-b-2 border-[#12A875] pb-6">
          <div>
            <img src="/innova-clean-logo.png" alt="Innova Clean" className="h-12 w-auto" />
            <div className="mt-2 text-sm text-muted">Servicii profesionale de curățenie</div>
          </div>
          <div className="text-right">
            <div className="text-xs font-bold uppercase tracking-[0.1em] text-muted">Ofertă de preț</div>
            <div className="mt-1 text-xl font-extrabold">{quote.number}</div>
            <div className="mt-1 text-sm text-muted">din {dateRo(quote.created_at)}</div>
            <div className="no-print mt-2 flex justify-end"><StatusBadge status={quote.status} /></div>
          </div>
        </header>

        <section className="mt-6 grid gap-6 sm:grid-cols-2">
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.1em] text-muted">Către</div>
            <div className="mt-1 text-lg font-extrabold">{client?.company_name || quote.client_name}</div>
            <div className="mt-1 grid gap-0.5 text-sm text-[#4A5B54]">
              {client?.cui && <span>CUI {client.cui}</span>}
              {(client?.billing_address || primary?.address) && <span>{client?.billing_address || primary?.address}</span>}
              {client?.contact_person && <span>În atenția: {client.contact_person}</span>}
            </div>
          </div>
          <div className="sm:text-right">
            <div className="text-xs font-bold uppercase tracking-[0.1em] text-muted">Valabilă până la</div>
            <div className="mt-1 text-lg font-extrabold">{dateRo(validUntil || quote.valid_until)}</div>
            <label className="no-print mt-2 inline-flex items-center gap-2 text-sm font-semibold text-[#4A5B54]">Schimbă data<input className="input w-auto" type="date" value={validUntil} onChange={(e) => changeValidUntil(e.target.value)} /></label>
          </div>
        </section>

        <section className="mt-8">
          <h1 className="text-2xl font-extrabold tracking-tight">{quote.title}</h1>
          {jobLabel && <p className="mt-1 text-sm text-muted">{jobLabel}</p>}
        </section>

        <table className="mt-6 w-full border-collapse text-sm">
          <thead>
            <tr className="border-b-2 border-ink text-left text-xs uppercase tracking-[0.06em] text-muted">
              <th className="py-2 pr-2">Serviciu</th><th className="py-2 pr-2 text-right">Cantitate</th><th className="py-2 pr-2 text-right">Preț / unitate</th><th className="py-2 text-right">Valoare</th>
            </tr>
          </thead>
          <tbody>
            {lines.length > 0 ? lines.map((line, index) => <tr key={index} className="border-b border-line">
              <td className="py-3 pr-2 font-semibold">{line.nume || `Lucrare ${index + 1}`}</td>
              <td className="py-3 pr-2 text-right">{qty(Number(line.cantitate))} {line.unitate || 'mp'}</td>
              <td className="py-3 pr-2 text-right">{lei(Number(line.pret_unitar))}</td>
              <td className="py-3 text-right font-semibold">{lei(Number(line.cantitate) * Number(line.pret_unitar))}</td>
            </tr>) : <tr className="border-b border-line"><td className="py-3 pr-2 font-semibold" colSpan={3}>{jobLabel || quote.title}</td><td className="py-3 text-right font-semibold">{lei(offer)}</td></tr>}
            {adjustment !== 0 && <tr className="border-b border-line"><td className="py-3 pr-2" colSpan={3}>{adjustment < 0 ? 'Discount' : 'Ajustare preț'}</td><td className="py-3 text-right font-semibold">{lei(adjustment)}</td></tr>}
          </tbody>
        </table>

        {inclusions.length > 0 && <div className="mt-6"><div className="text-xs font-bold uppercase tracking-[0.1em] text-muted">Lucrarea include</div><ul className="mt-2 grid list-disc gap-1 pl-5 text-sm sm:grid-cols-2">{inclusions.map((item) => <li key={item}>{item}</li>)}</ul></div>}

        <section className="ml-auto mt-8 grid max-w-sm gap-2 text-sm">
          <div className="flex justify-between"><span>Total fără TVA</span><b>{lei(offer)}</b></div>
          <div className="flex justify-between"><span>TVA {vatPayer ? `${vatRate}%` : '(neplătitor de TVA)'}</span><b>{lei(vat)}</b></div>
          <div className="flex justify-between border-t-2 border-[#12A875] pt-3 text-lg font-extrabold text-[#0B6B4B]"><span>Total de plată</span><span>{lei(total)}</span></div>
        </section>

        <section className="mt-8 border-t border-line pt-5">
          <div className="text-xs font-bold uppercase tracking-[0.1em] text-muted">Condiții</div>
          <textarea aria-label="Condițiile ofertei" className="no-print input mt-2 min-h-[110px]" value={terms} onChange={(e) => setTerms(e.target.value)} />
          <div className="print-only mt-2 whitespace-pre-line text-sm">{terms}</div>
          <button className="no-print btn-ghost mt-2" onClick={saveTexts}>Salvează textul și data</button>
        </section>

        <footer className="mt-10 grid gap-1 text-sm text-[#4A5B54]">
          <span>Cu stimă,</span>
          <b className="text-ink">Innova Clean</b>
        </footer>
      </article>
    </div>
  );
}
