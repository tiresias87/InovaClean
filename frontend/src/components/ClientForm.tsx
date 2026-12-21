import { useState } from 'react';
import { create, update } from '../api/resources';
import type { Client } from '../types';

type Fields = { company_name: string; cui: string; contact_person: string; phone: string; email: string; billing_address: string };

const fields: { key: keyof Fields; label: string; type?: string; placeholder?: string }[] = [
  { key: 'company_name', label: 'Nume companie', placeholder: 'ex. Nova Office SRL' },
  { key: 'cui', label: 'CUI', placeholder: 'ex. RO12345678' },
  { key: 'contact_person', label: 'Persoană de contact' },
  { key: 'phone', label: 'Telefon', type: 'tel' },
  { key: 'email', label: 'E-mail', type: 'email' },
  { key: 'billing_address', label: 'Adresă de facturare' },
];

const empty: Fields = { company_name: '', cui: '', contact_person: '', phone: '', email: '', billing_address: '' };

export default function ClientForm({ client, onClose, onSaved }: { client?: Client | null; onClose: () => void; onSaved: (client: Client) => void }) {
  const [form, setForm] = useState<Fields>(() => client ? {
    company_name: client.company_name, cui: client.cui || '', contact_person: client.contact_person || '',
    phone: client.phone || '', email: client.email || '', billing_address: client.billing_address || '',
  } : empty);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    // Campurile goale se trimit ca "nimic", ca serverul sa nu verifice un e-mail gol.
    const body = Object.fromEntries((Object.entries(form) as [string, string][]).map(([key, value]) => [key, value.trim() || null]));
    try {
      const saved = client
        ? await update<Client>(`/clients/${client.id}`, body)
        : await create<Client>('/clients', { ...body, locations: [{ name: 'Sediu principal', address: form.billing_address.trim() || 'Adresă de completat', is_primary: true }] });
      onSaved(saved);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Clientul nu a putut fi salvat.');
    } finally {
      setBusy(false);
    }
  }

  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-3 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="client-form-title">
    <form onSubmit={submit} className="grid max-h-[92vh] w-full max-w-lg gap-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
      <h2 id="client-form-title" className="text-xl font-extrabold tracking-tight">{client ? 'Editează clientul' : 'Client nou'}</h2>
      <div className="grid gap-3">
        {fields.map((field) => <label key={field.key} className="text-sm font-semibold text-[#4A5B54]">{field.label}<input className="input mt-1.5" type={field.type || 'text'} placeholder={field.placeholder} required={field.key === 'company_name'} value={form[field.key]} onChange={(e) => setForm({ ...form, [field.key]: e.target.value })} /></label>)}
      </div>
      {error && <div className="rounded-xl border border-red-300 bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</div>}
      <div className="flex flex-wrap justify-end gap-2"><button type="button" className="btn-ghost" onClick={onClose}>Renunță</button><button className="btn-primary" disabled={busy}>{busy ? 'Se salvează...' : client ? 'Salvează modificările' : 'Salvează clientul'}</button></div>
    </form>
  </div>;
}
