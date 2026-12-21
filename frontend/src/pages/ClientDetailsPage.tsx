import { useEffect, useState } from 'react';
import { ArrowLeft, FileText, Mail, MapPin, Pencil, Phone, Trash2 } from 'lucide-react';
import { create, get, remove, update } from '../api/resources';
import ClientForm from '../components/ClientForm';
import AnafDetails from '../components/AnafDetails';
import StatusBadge from '../components/ui/StatusBadge';
import { useNav } from '../nav';
import type { Client } from '../types';
import { dateRo, pct, ron } from '../utils/formatters';

type Summary = {
  quotes: { id: number; number: string | null; title: string; status: string; offer_without_vat: number; total_client: number; real_net_margin: number; created_at: string; valid_until: string | null }[];
  jobs: { id: number; title: string; status: string; scheduled_start: string; scheduled_end: string }[];
  totals: { quotes: number; won_value: number; open_value: number; average_margin: number | null; jobs_done: number; next_job: string | null };
};

const time = (value: string) => new Date(value).toLocaleString('ro-RO', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export default function ClientDetailsPage({ clientId }: { clientId: number }) {
  const { navigate } = useNav();
  const [client, setClient] = useState<Client | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState('');
  const [newLocation, setNewLocation] = useState({ name: '', address: '', city: '' });

  const load = () => Promise.all([get<Client>(`/clients/${clientId}`), get<Summary>(`/clients/${clientId}/summary`)])
    .then(([c, s]) => { setClient(c); setSummary(s); })
    .catch((err) => setError(err instanceof Error ? err.message : 'Clientul nu a putut fi încărcat.'));
  useEffect(() => { load(); }, [clientId]);

  if (error) return <div className="grid gap-4"><button className="btn-ghost justify-self-start" onClick={() => navigate({ page: 'clients' })}><ArrowLeft size={16} /> Clienți</button><div className="card p-6 text-sm font-semibold text-red-700">{error}</div></div>;
  if (!client || !summary) return <div className="card p-6 text-sm text-muted">Se încarcă fișa clientului...</div>;

  async function toggleActive() {
    await update(`/clients/${clientId}`, { status: client!.status === 'activ' ? 'inactiv' : 'activ' });
    setMessage(client!.status === 'activ' ? 'Clientul a fost dezactivat.' : 'Clientul a fost reactivat.');
    load();
  }

  async function deleteForever() {
    if (!window.confirm(`Ștergi definitiv clientul „${client!.company_name}”? Operația nu poate fi anulată.`)) return;
    try {
      await remove(`/clients/${clientId}?permanent=true`);
      navigate({ page: 'clients' });
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Clientul nu a putut fi șters.');
    }
  }

  async function addLocation(event: React.FormEvent) {
    event.preventDefault();
    try {
      await create(`/clients/${clientId}/locations`, { ...newLocation, city: newLocation.city || null, is_primary: client!.locations.length === 0 });
      setNewLocation({ name: '', address: '', city: '' });
      load();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Locația nu a putut fi adăugată.');
    }
  }

  const t = summary.totals;
  const initials = client.company_name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

  return (
    <div className="grid gap-6">
      <button className="btn-ghost justify-self-start" onClick={() => navigate({ page: 'clients' })}><ArrowLeft size={16} /> Clienți</button>

      <section className="card grid gap-5 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 flex-none items-center justify-center rounded-2xl bg-forest text-lg font-extrabold text-white">{initials}</div>
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight">{client.company_name}</h2>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted">{client.cui && <span>CUI {client.cui}</span>}<StatusBadge status={client.status} /></div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {client.phone && <a className="btn-ghost" href={`tel:${client.phone}`}><Phone size={16} /> Sună</a>}
            {client.email && <a className="btn-ghost" href={`mailto:${client.email}`}><Mail size={16} /> E-mail</a>}
            <button className="btn-ghost" onClick={() => setEditing(true)}><Pencil size={16} /> Editează</button>
            <button className="btn-primary" onClick={() => navigate({ page: 'calculator' })}><FileText size={16} /> Ofertă nouă</button>
          </div>
        </div>
        {message && <div className="rounded-xl bg-mint p-3 text-sm font-semibold text-[#0B5F43]">{message}</div>}
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label="Oferte" value={String(t.quotes)} sub={`${ron(t.open_value)} în așteptare`} />
          <Stat label="Valoare câștigată" value={ron(t.won_value)} sub="oferte acceptate, fără TVA" />
          <Stat label="Marjă medie" value={t.average_margin === null ? '—' : pct(t.average_margin)} sub="la ofertele câștigate" />
          <Stat label="Următoarea lucrare" value={t.next_job ? dateRo(t.next_job) : '—'} sub={`${t.jobs_done} lucrări finalizate`} />
        </div>
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,1fr)]">
        <div className="grid content-start gap-6">
          <section className="card grid gap-2 p-6">
            <h3 className="text-lg font-extrabold">Oferte</h3>
            {summary.quotes.length === 0 && <p className="text-sm text-muted">Clientul nu are încă oferte.</p>}
            {summary.quotes.map((q) => <div key={q.id} className="grid gap-2 border-t border-line py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase text-muted">{q.number} <StatusBadge status={q.status} /></div>
                <button className="mt-1 text-left font-bold hover:text-cyanx" onClick={() => navigate({ page: 'calculator', id: q.id })}>{q.title}</button>
                <div className="text-sm text-muted">{dateRo(q.created_at)} · {ron(q.offer_without_vat)} fără TVA · marjă {pct(q.real_net_margin)}</div>
              </div>
              <button className="btn-ghost" onClick={() => navigate({ page: 'offers', id: q.id, sub: 'document' })}><FileText size={16} /> Oferta</button>
            </div>)}
          </section>

          <section className="card grid gap-2 p-6">
            <h3 className="text-lg font-extrabold">Lucrări</h3>
            {summary.jobs.length === 0 && <p className="text-sm text-muted">Nicio lucrare programată. O ofertă acceptată se poate executa din pagina Oferte.</p>}
            {summary.jobs.map((job) => <div key={job.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-line py-3"><div><div className="font-bold">{job.title}</div><div className="text-sm text-muted">{time(job.scheduled_start)}</div></div><StatusBadge status={job.status} /></div>)}
          </section>
        </div>

        <aside className="grid content-start gap-6">
          <section className="card grid gap-3 p-6">
            <h3 className="text-lg font-extrabold">Contact</h3>
            <dl className="grid gap-2 text-sm">
              <Row label="Persoană de contact" value={client.contact_person} />
              <Row label="Telefon" value={client.phone} />
              <Row label="E-mail" value={client.email} />
              <Row label="Adresă de facturare" value={client.billing_address} />
            </dl>
          </section>

          {client.anaf_data && <AnafDetails data={client.anaf_data} />}

          <section className="card grid gap-3 p-6">
            <h3 className="text-lg font-extrabold">Locații</h3>
            {client.locations.map((location) => <div key={location.id} className="rounded-xl border border-line p-3">
              <div className="flex items-center justify-between gap-2"><b className="flex items-center gap-2 text-sm"><MapPin size={15} /> {location.name}</b>{location.is_primary && <span className="badge border-cyanx/40 bg-mint text-[#0B5F43]">Principală</span>}</div>
              <div className="mt-1 text-sm text-muted">{[location.address, location.city].filter(Boolean).join(', ')}</div>
            </div>)}
            <form onSubmit={addLocation} className="grid gap-2 rounded-xl bg-canvas p-3">
              <div className="text-sm font-bold">Adaugă locație</div>
              <label className="text-sm font-semibold text-[#4A5B54]">Denumire<input className="input mt-1" required placeholder="ex. Depozit Est" value={newLocation.name} onChange={(e) => setNewLocation({ ...newLocation, name: e.target.value })} /></label>
              <label className="text-sm font-semibold text-[#4A5B54]">Adresă<input className="input mt-1" required value={newLocation.address} onChange={(e) => setNewLocation({ ...newLocation, address: e.target.value })} /></label>
              <label className="text-sm font-semibold text-[#4A5B54]">Oraș<input className="input mt-1" value={newLocation.city} onChange={(e) => setNewLocation({ ...newLocation, city: e.target.value })} /></label>
              <button className="btn-ghost">Salvează locația</button>
            </form>
          </section>

          <section className="card grid gap-3 p-6">
            <h3 className="text-lg font-extrabold">Administrare</h3>
            <button className="btn-ghost" onClick={toggleActive}>{client.status === 'activ' ? 'Dezactivează clientul' : 'Reactivează clientul'}</button>
            <button className="btn-ghost text-red-700" onClick={deleteForever}><Trash2 size={16} /> Șterge definitiv</button>
            <p className="text-xs text-muted">Ștergerea definitivă e permisă doar pentru clienții fără oferte, lucrări sau comenzi. Ceilalți se dezactivează, ca istoricul să rămână.</p>
          </section>
        </aside>
      </div>

      {editing && <ClientForm client={client} onClose={() => setEditing(false)} onSaved={() => { setEditing(false); setMessage('Datele clientului au fost salvate.'); load(); }} />}
    </div>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub: string }) {
  return <div className="rounded-xl bg-canvas p-4"><div className="text-xs font-semibold text-muted">{label}</div><div className="mt-1 text-xl font-extrabold">{value}</div><div className="mt-0.5 text-xs text-muted">{sub}</div></div>;
}

function Row({ label, value }: { label: string; value?: string | null }) {
  return <div className="flex justify-between gap-3 border-b border-line pb-2 last:border-0"><dt className="text-muted">{label}</dt><dd className="text-right font-semibold">{value || '—'}</dd></div>;
}
