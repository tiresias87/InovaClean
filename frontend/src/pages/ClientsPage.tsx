import { useEffect, useMemo, useState } from 'react';
import { Mail, Pencil, Phone, Search } from 'lucide-react';
import { list } from '../api/resources';
import ClientForm from '../components/ClientForm';
import StatusBadge from '../components/ui/StatusBadge';
import { useNav } from '../nav';
import type { Client } from '../types';

export default function ClientsPage() {
  const { navigate } = useNav();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'activ' | 'inactiv' | 'toti'>('activ');
  const [editing, setEditing] = useState<Client | null | undefined>(undefined);

  const load = () => list<Client>('/clients').then(setClients).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const visible = useMemo(() => clients.filter((client) => (filter === 'toti' || client.status === filter)
    && `${client.company_name} ${client.cui ?? ''} ${client.contact_person ?? ''} ${client.phone ?? ''} ${client.email ?? ''}`.toLowerCase().includes(search.toLowerCase())), [clients, filter, search]);

  return (
    <div className="grid gap-6">
      <section className="card grid gap-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex min-h-[44px] min-w-[240px] flex-1 items-center gap-2 rounded-xl border border-[#D5DFDA] bg-[#FAFCFB] px-3">
            <Search size={18} className="text-muted" />
            <input aria-label="Caută client" className="min-w-0 flex-1 bg-transparent text-sm outline-none" placeholder="Caută după nume, CUI, telefon sau e-mail" value={search} onChange={(e) => setSearch(e.target.value)} />
          </label>
          <button className="btn-primary" onClick={() => setEditing(null)}>+ Client nou</button>
        </div>
        <div className="flex flex-wrap gap-2">
          {([['activ', 'Activi'], ['inactiv', 'Inactivi'], ['toti', 'Toți']] as const).map(([id, label]) => <button key={id} onClick={() => setFilter(id)} className={`min-h-[40px] rounded-full px-4 text-sm font-bold ${filter === id ? 'bg-ink text-white' : 'border border-[#D5DFDA] text-[#4A5B54]'}`}>{label} · {id === 'toti' ? clients.length : clients.filter((c) => c.status === id).length}</button>)}
        </div>
      </section>

      {loading && <div className="card p-5 text-sm text-muted">Se încarcă clienții...</div>}
      {!loading && visible.length === 0 && <div className="card grid justify-items-start gap-3 p-6"><b>Niciun client găsit.</b><button className="btn-primary" onClick={() => setEditing(null)}>Adaugă primul client</button></div>}

      <div className="grid gap-3 md:grid-cols-2">
        {visible.map((client) => (
          <article key={client.id} className="card grid gap-3 p-5">
            <div className="flex items-start justify-between gap-3">
              <button className="flex min-w-0 items-center gap-3 text-left" onClick={() => navigate({ page: 'clients', id: client.id })}>
                <span className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-mint text-sm font-extrabold text-[#0B5F43]">{client.company_name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase()}</span>
                <span className="min-w-0"><span className="block truncate text-base font-extrabold hover:text-cyanx">{client.company_name}</span><span className="block text-sm text-muted">{[client.cui && `CUI ${client.cui}`, client.contact_person].filter(Boolean).join(' · ') || 'Fără date de contact'}</span></span>
              </button>
              <StatusBadge status={client.status} />
            </div>
            <div className="flex flex-wrap gap-2">
              <button className="btn-primary" onClick={() => navigate({ page: 'clients', id: client.id })}>Fișa clientului</button>
              {client.phone && <a className="btn-ghost" href={`tel:${client.phone}`}><Phone size={16} /> Sună</a>}
              {client.email && <a className="btn-ghost" href={`mailto:${client.email}`}><Mail size={16} /> E-mail</a>}
              <button className="btn-ghost" onClick={() => setEditing(client)} aria-label={`Editează ${client.company_name}`}><Pencil size={16} /> Editează</button>
            </div>
          </article>
        ))}
      </div>

      {editing !== undefined && <ClientForm client={editing} onClose={() => setEditing(undefined)} onSaved={(saved) => { setEditing(undefined); if (editing) load(); else navigate({ page: 'clients', id: saved.id }); }} />}
    </div>
  );
}
