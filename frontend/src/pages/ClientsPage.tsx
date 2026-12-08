import { useEffect, useState } from 'react';
import { create, list, update } from '../api/resources';
import StatusBadge from '../components/ui/StatusBadge';
import type { Client } from '../types';

const clientFields: { key: 'company_name' | 'cui' | 'phone' | 'email' | 'contact_person' | 'billing_address'; label: string; type?: string; placeholder?: string }[] = [
  { key: 'company_name', label: 'Nume companie', placeholder: 'ex. Nova Office SRL' },
  { key: 'cui', label: 'CUI', placeholder: 'ex. RO12345678' },
  { key: 'contact_person', label: 'Persoană de contact' },
  { key: 'phone', label: 'Telefon', type: 'tel' },
  { key: 'email', label: 'E-mail', type: 'email' },
  { key: 'billing_address', label: 'Adresă de facturare' },
];

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [form, setForm] = useState({ company_name: '', cui: '', phone: '', email: '', contact_person: '', billing_address: '' });
  const load = () => list<Client>('/clients').then(setClients);
  useEffect(() => { load(); }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await create('/clients', { ...form, locations: [{ name: 'Sediu principal', address: form.billing_address || 'Adresă de completat', is_primary: true }] });
    setForm({ company_name: '', cui: '', phone: '', email: '', contact_person: '', billing_address: '' });
    load();
  }
  return (
    <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
      <form onSubmit={submit} className="card p-4">
        <h2 className="mb-3 font-semibold">Client nou</h2>
        <div className="grid gap-3">{clientFields.map((field) => <label key={field.key} className="text-sm font-semibold text-[#4A5B54]">{field.label}<input className="input mt-1.5" type={field.type || 'text'} placeholder={field.placeholder} required={field.key === 'company_name'} value={form[field.key]} onChange={(e) => setForm({ ...form, [field.key]: e.target.value })} /></label>)}</div>
        <button className="btn-primary mt-4 w-full">Salvează clientul</button>
      </form>
      <div className="card overflow-hidden">
        {clients.map((client) => (
          <div key={client.id} className="border-b border-line p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div><div className="font-semibold text-ink">{client.company_name}</div><div className="text-sm text-muted">{client.cui} · {client.phone} · {client.email}</div></div>
              <StatusBadge status={client.status} />
            </div>
            <div className="mt-3 flex gap-2">
              <button className="btn-ghost" onClick={() => update(`/clients/${client.id}`, { status: client.status === 'activ' ? 'inactiv' : 'activ' }).then(load)}>Schimbă statusul</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

