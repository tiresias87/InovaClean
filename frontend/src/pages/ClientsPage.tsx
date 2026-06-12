import { useEffect, useState } from 'react';
import { create, list, update } from '../api/resources';
import StatusBadge from '../components/ui/StatusBadge';
import type { Client } from '../types';

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [form, setForm] = useState({ company_name: '', cui: '', phone: '', email: '', contact_person: '', billing_address: '' });
  const load = () => list<Client>('/clients').then(setClients);
  useEffect(() => { load(); }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await create('/clients', { ...form, locations: [{ name: 'Sediu principal', address: form.billing_address || 'Adresa de completat', is_primary: true }] });
    setForm({ company_name: '', cui: '', phone: '', email: '', contact_person: '', billing_address: '' });
    load();
  }
  return (
    <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
      <form onSubmit={submit} className="card p-4">
        <h2 className="mb-3 font-semibold">Client nou</h2>
        {Object.entries(form).map(([key, value]) => <input key={key} className="input mb-2" placeholder={key.replaceAll('_', ' ')} value={value} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />)}
        <button className="btn-primary w-full">Salveaza client</button>
      </form>
      <div className="card overflow-hidden">
        {clients.map((client) => (
          <div key={client.id} className="border-b border-line p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div><div className="font-semibold text-white">{client.company_name}</div><div className="text-sm text-slate-400">{client.cui} · {client.phone} · {client.email}</div></div>
              <StatusBadge status={client.status} />
            </div>
            <div className="mt-3 flex gap-2">
              <button className="btn-ghost" onClick={() => update(`/clients/${client.id}`, { status: client.status === 'activ' ? 'inactiv' : 'activ' }).then(load)}>Schimba status</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

