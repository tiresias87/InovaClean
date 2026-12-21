import { useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { api } from '../api/client';
import { create, update } from '../api/resources';
import AnafDetails from './AnafDetails';
import type { AnafCompanyData, AnafLookupResult, Client } from '../types';

type Fields = { company_name: string; cui: string; contact_person: string; phone: string; email: string; billing_address: string };

const fields: { key: Exclude<keyof Fields, 'cui'>; label: string; type?: string; placeholder?: string }[] = [
  { key: 'company_name', label: 'Nume companie', placeholder: 'ex. Nova Office SRL' },
  { key: 'billing_address', label: 'Adresă de facturare' },
  { key: 'contact_person', label: 'Persoană de contact' },
  { key: 'phone', label: 'Telefon', type: 'tel' },
  { key: 'email', label: 'E-mail', type: 'email' },
];

const empty: Fields = { company_name: '', cui: '', contact_person: '', phone: '', email: '', billing_address: '' };

function normalizeCui(value: string) {
  const digits = value.replace(/\s+/g, '').toUpperCase().replace(/^RO/, '');
  return /^[0-9]{1,10}$/.test(digits) && Number(digits) > 0 ? String(Number(digits)) : null;
}

export default function ClientForm({ client, onClose, onSaved }: { client?: Client | null; onClose: () => void; onSaved: (client: Client) => void }) {
  const [form, setForm] = useState<Fields>(() => client ? {
    company_name: client.company_name, cui: client.cui || '', contact_person: client.contact_person || '',
    phone: client.phone || '', email: client.email || '', billing_address: client.billing_address || '',
  } : empty);
  const [anafData, setAnafData] = useState<AnafCompanyData | null>(client?.anaf_data ?? null);
  const [existingClient, setExistingClient] = useState<Client | null>(null);
  const [lookupBusy, setLookupBusy] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const lookup = useRef<AbortController | null>(null);
  useEffect(() => () => lookup.current?.abort(), []);

  function changeCui(value: string) {
    lookup.current?.abort();
    lookup.current = null;
    setLookupBusy(false);
    setLookupError('');
    setExistingClient(null);
    if (normalizeCui(value) !== anafData?.cui) setAnafData(null);
    setForm((current) => ({ ...current, cui: value }));
  }

  async function searchAnaf() {
    if (lookupBusy || busy) return;
    const cui = normalizeCui(form.cui);
    if (!cui) {
      setLookupError('Introdu un CUI valid, cu maximum 10 cifre. Prefixul RO este opțional.');
      return;
    }
    const controller = new AbortController();
    lookup.current = controller;
    setLookupBusy(true);
    setLookupError('');
    setExistingClient(null);
    try {
      const result = await api<AnafLookupResult>(`/clients/anaf/${cui}${client ? '?refresh=true' : ''}`, { signal: controller.signal });
      if (controller.signal.aborted) return;
      if (result.existing_client && result.existing_client.id !== client?.id) {
        setExistingClient(result.existing_client);
        return;
      }
      if (!result.company) throw new Error('ANAF nu a returnat date pentru acest CUI.');
      const company = result.company;
      setAnafData(company);
      setForm((current) => ({ ...current,
        cui: `${company.vat_registered ? 'RO' : ''}${company.cui}`,
        company_name: company.company_name,
        billing_address: company.billing_address || current.billing_address,
        phone: company.phone || current.phone,
      }));
    } catch (err) {
      if (!controller.signal.aborted) setLookupError(err instanceof Error ? err.message : 'Căutarea în ANAF nu a reușit.');
    } finally {
      if (lookup.current === controller) {
        lookup.current = null;
        setLookupBusy(false);
      }
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy || lookupBusy || existingClient) return;
    setBusy(true);
    setError('');
    // Câmpurile goale rămân opționale. Datele ANAF sunt păstrate doar pentru CUI-ul verificat.
    const body = { ...Object.fromEntries((Object.entries(form) as [string, string][]).map(([key, value]) => [key, value.trim() || null])), anaf_data: anafData };
    // Locația principală preia localitatea și județul când adresa este cea precompletată de ANAF.
    const verifiedAddress = anafData?.billing_address && form.billing_address.trim() === anafData.billing_address;
    try {
      const saved = client
        ? await update<Client>(`/clients/${client.id}`, body)
        : await create<Client>('/clients', { ...body, locations: [{ name: 'Sediu principal', address: form.billing_address.trim() || 'Adresă de completat', city: verifiedAddress ? anafData?.city : null, county: verifiedAddress ? anafData?.county : null, is_primary: true }] });
      onSaved(saved);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Clientul nu a putut fi salvat.');
    } finally {
      setBusy(false);
    }
  }

  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-3 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="client-form-title">
    <form onSubmit={submit} className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
      <h2 id="client-form-title" className="shrink-0 px-4 pt-4 pb-3 text-xl font-extrabold tracking-tight sm:px-6 sm:pt-6">{client ? 'Editează clientul' : 'Client nou'}</h2>
      <div className="grid min-h-0 flex-1 gap-4 overflow-y-auto overscroll-contain px-4 pb-4 sm:px-6">
        <section className="grid gap-2 rounded-xl border border-line bg-canvas p-3">
        <label className="text-sm font-bold text-[#4A5B54]" htmlFor="client-cui">CUI</label>
        <div className="flex flex-wrap gap-2 sm:flex-nowrap">
          <input id="client-cui" className="input min-w-0 flex-1" placeholder="ex. RO12345678" autoCapitalize="characters" maxLength={24} value={form.cui} disabled={busy} onChange={(e) => changeCui(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); searchAnaf(); } }} />
          <button type="button" className="btn-primary w-full sm:w-auto" disabled={lookupBusy || busy} onClick={searchAnaf}><Search size={16} />{lookupBusy ? 'Se caută...' : 'Caută în ANAF'}</button>
        </div>
        <p className="text-xs text-muted">Introdu CUI-ul pentru completarea datelor publice. Poți continua și manual.</p>
        {lookupError && <p role="alert" className="rounded-lg bg-red-50 p-2 text-sm text-red-700">{lookupError}</p>}
        {existingClient && <div className="grid gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900" role="status">
          <b>Clientul există deja în CRM.</b><span>{existingClient.company_name} · {existingClient.cui}</span>
          {!client && <button className="btn-primary justify-self-start" type="button" onClick={() => onSaved(existingClient)}>Folosește acest client</button>}
          {client && <span>Verifică CUI-ul introdus înainte de salvare.</span>}
        </div>}
      </section>
      {anafData && <AnafDetails data={anafData} />}
      <div className="grid gap-3">
        {fields.map((field) => <label key={field.key} className="text-sm font-semibold text-[#4A5B54]">{field.label}<input className="input mt-1.5" type={field.type || 'text'} placeholder={field.placeholder} required={field.key === 'company_name'} disabled={busy || (lookupBusy && ['company_name', 'billing_address', 'phone'].includes(field.key))} value={form[field.key]} onChange={(e) => setForm((current) => ({ ...current, [field.key]: e.target.value }))} /></label>)}
      </div>
        {anafData && <p className="text-xs text-muted">Persoana de contact și e-mailul se completează manual. Poți corecta orice câmp înainte de salvare.</p>}
      </div>
      {error && <div role="alert" className="mx-4 rounded-xl border border-red-300 bg-red-50 p-3 text-sm font-semibold text-red-700 sm:mx-6">{error}</div>}
      <div className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-line bg-white px-4 py-3 sm:px-6"><button type="button" className="btn-ghost" onClick={onClose}>Renunță</button><button className="btn-primary" disabled={busy || lookupBusy || !!existingClient}>{busy ? 'Se salvează...' : client ? 'Salvează modificările' : 'Salvează clientul'}</button></div>
    </form>
  </div>;
}
