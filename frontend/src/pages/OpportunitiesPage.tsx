import { useEffect, useState } from 'react';
import { create, list, update } from '../api/resources';
import StatusBadge from '../components/ui/StatusBadge';
import { ron } from '../utils/formatters';
import type { Client, Opportunity } from '../types';

const statuses = ['noua', 'in_discutie', 'ofertata', 'castigata', 'pierduta'];

export default function OpportunitiesPage() {
  const [items, setItems] = useState<Opportunity[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [form, setForm] = useState({ client_id: '', title: '', value_estimate: 0, status: 'noua' });
  const load = () => { list<Opportunity>('/opportunities').then(setItems); list<Client>('/clients').then(setClients); };
  useEffect(() => { load(); }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await create('/opportunities', { ...form, client_id: Number(form.client_id), value_estimate: Number(form.value_estimate) });
    setForm({ client_id: '', title: '', value_estimate: 0, status: 'noua' });
    load();
  }
  return (
    <div className="grid gap-4">
      <form onSubmit={submit} className="card grid gap-2 p-4 sm:grid-cols-4">
        <select className="input" value={form.client_id} onChange={(e) => setForm({ ...form, client_id: e.target.value })} required><option value="">Client</option>{clients.map((c) => <option key={c.id} value={c.id}>{c.company_name}</option>)}</select>
        <input className="input" placeholder="Titlu oportunitate" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        <input className="input" type="number" placeholder="Valoare estimata" value={form.value_estimate} onChange={(e) => setForm({ ...form, value_estimate: Number(e.target.value) })} />
        <button className="btn-primary">Creeaza</button>
      </form>
      <div className="grid gap-3 lg:grid-cols-5">
        {statuses.map((status) => (
          <section key={status} className="card min-h-72 p-3">
            <div className="mb-3"><StatusBadge status={status} /></div>
            <div className="space-y-2">
              {items.filter((item) => item.status === status).map((item) => (
                <div key={item.id} className="rounded-lg bg-black/25 p-3">
                  <div className="font-semibold">{item.title}</div>
                  <div className="text-sm text-slate-400">{ron(item.value_estimate)}</div>
                  <select className="input mt-2" value={item.status} onChange={(e) => update(`/opportunities/${item.id}`, { status: e.target.value }).then(load)}>{statuses.map((s) => <option key={s}>{s}</option>)}</select>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

