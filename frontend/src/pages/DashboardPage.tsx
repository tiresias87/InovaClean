import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { AlertTriangle, ArrowRight, BarChart3, CalendarDays, CalendarPlus, Car, CheckCircle2, ChevronRight, Clock3, FileText, Plus, UserPlus } from 'lucide-react';
import { api } from '../api/client';
import ClientForm from '../components/ClientForm';
import StatusBadge from '../components/ui/StatusBadge';
import { useNav } from '../nav';
import { loadUser } from '../store/authStore';
import type { Client, Quote, ServiceJob, Vehicle } from '../types';
import { bucharestDateHeading, dashboardGreeting, fleetOverview, jobsForDay, jobTime, offersInProgress, reminderDate } from '../utils/dashboard';
import { reminderLabel, toneClasses } from '../utils/fleet';
import { ron, whenText } from '../utils/formatters';

type Summary = {
  total_clients: number;
  active_opportunities: number;
  orders_month: number;
  revenue_month: number | string;
  activities: { user: string; description: string }[];
  sales_by_agent: { agent: string; total: number | string }[];
};
type DashboardData = {
  summary: Summary | null;
  jobs: ServiceJob[] | null;
  quotes: Quote[] | null;
  clients: Client[] | null;
  vehicles: Vehicle[] | null;
};

// Fiecare secțiune rămâne utilizabilă chiar dacă o altă cerere eșuează.
const read = <T,>(path: string) => api<T>(path).catch(() => null);

export default function DashboardPage() {
  const user = loadUser()!;
  const isAdmin = user.role === 'admin';
  const canView = isAdmin || user.role === 'agent';
  const { navigate } = useNav();
  const [data, setData] = useState<DashboardData | null>(null);
  const [refresh, setRefresh] = useState(0);
  const [newClient, setNewClient] = useState(false);

  useEffect(() => {
    if (!canView) return;
    let cancelled = false;
    setData(null);
    Promise.all([
      read<Summary>('/dashboard/manager'), read<ServiceJob[]>('/services'),
      read<Quote[]>('/quotes'), read<Client[]>('/clients'),
      isAdmin ? read<Vehicle[]>('/fleet/vehicles') : Promise.resolve(null),
    ]).then(([summary, jobs, quotes, clients, vehicles]) => {
      if (!cancelled) setData({ summary, jobs, quotes, clients, vehicles });
    });
    return () => { cancelled = true; };
  }, [canView, isAdmin, refresh]);

  if (!canView) return <div className="card p-5">Nu ai acces la panoul principal.</div>;

  const now = new Date();
  const firstName = user.full_name.trim().split(/\s+/)[0];
  const jobs = data?.jobs ? jobsForDay(data.jobs, now) : null;
  const quotes = data?.quotes ? offersInProgress(data.quotes) : null;
  const waiting = quotes?.filter((quote) => quote.status === 'trimisa');
  const fleet = data?.vehicles ? fleetOverview(data.vehicles, now) : null;
  const clientNames = new Map(data?.clients?.map((client) => [client.id, client.company_name]));
  const hasError = Boolean(data && (!data.summary || !data.jobs || !data.quotes || !data.clients || (isAdmin && !data.vehicles)));
  const unavailable = data ? 'Date indisponibile.' : 'Se încarcă...';
  const sectionState = (message: string) => <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">{message}</p>;

  return (
    <div className="grid min-w-0 gap-3 text-slate-900 sm:gap-5">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-[26px] font-extrabold leading-tight tracking-tight sm:text-4xl">{dashboardGreeting(now)}{firstName ? `, ${firstName}` : ''}!</h1>
          <p className="mt-1 text-sm font-medium text-slate-500 first-letter:uppercase sm:text-base">{bucharestDateHeading(now)} · Suceava</p>
        </div>
        <button className="btn-primary shrink-0 sm:self-center" onClick={() => navigate({ page: 'calculator' })}><Plus size={20} /> Ofertă nouă</button>
      </section>

      {hasError && <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
        Unele informații nu au putut fi încărcate.
        <button onClick={() => setRefresh((value) => value + 1)} className="min-h-11 rounded-lg bg-white px-3 font-bold text-amber-900">Încearcă din nou</button>
      </div>}

      <section aria-label="Situația de astăzi" className={`grid min-w-0 gap-2 sm:gap-4 ${isAdmin ? 'grid-cols-3' : 'grid-cols-2'}`}>
        <Metric label="Lucrări astăzi" value={jobs?.length} note="Programul zilei" icon={<CalendarDays size={23} />} onClick={isAdmin ? () => navigate({ page: 'services' }) : undefined} />
        <Metric label="Oferte în așteptare" value={waiting?.length} note={quotes ? `${quotes.length} oferte în lucru` : 'Răspuns de la client'} icon={<FileText size={23} />} onClick={() => navigate({ page: 'offers' })} />
        {isAdmin && <Metric label="Termene urgente" value={fleet?.urgent} note={fleet ? `${fleet.upcoming} în curând` : 'Flotă și documente'} icon={<AlertTriangle size={23} />} warning={Boolean(fleet?.urgent || fleet?.upcoming)} onClick={() => navigate({ page: 'fleet' })} />}
      </section>

      <section className="card grid gap-2 p-2 sm:flex sm:items-center sm:justify-between sm:gap-4 sm:p-4">
        <h2 className="sr-only text-sm font-extrabold sm:not-sr-only sm:text-base">Acțiuni rapide</h2>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:justify-end">
          <button className="btn-ghost min-w-0 border-emerald-200 px-2 text-xs text-cyanx sm:px-4 sm:text-sm" onClick={() => setNewClient(true)}><UserPlus size={17} className="shrink-0" /> Client nou</button>
          {isAdmin && <button className="btn-ghost min-w-0 border-emerald-200 px-2 text-xs text-cyanx sm:px-4 sm:text-sm" onClick={() => navigate({ page: 'services', sub: 'nou' })}><CalendarPlus size={17} className="shrink-0" /> Lucrare nouă</button>}
          <button className="btn-ghost hidden border-emerald-200 text-cyanx sm:inline-flex" onClick={() => navigate({ page: 'calculator' })}><FileText size={17} /> Ofertă nouă</button>
        </div>
      </section>

      <div className={`grid min-w-0 items-start gap-4 sm:gap-5 lg:grid-cols-2 ${isAdmin ? 'xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1.05fr)_minmax(0,1fr)]' : ''}`}>
        <section className="card min-w-0 p-4">
          <SectionHeading icon={<CalendarDays size={20} />} title="Programul de astăzi" onClick={isAdmin ? () => navigate({ page: 'services' }) : undefined} />
          <div className="divide-y divide-slate-100">
            {jobs?.slice(0, 5).map((job) => {
              const clientName = clientNames.get(job.client_id);
              return <div key={job.id} className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 py-2 last:pb-0 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-start sm:gap-x-3 sm:py-3">
                <div className="rounded-lg bg-slate-100 px-2 py-1.5 text-center text-xs font-extrabold tabular-nums text-slate-700"><div>{jobTime(job.scheduled_start)}</div><div className="mt-0.5 font-semibold text-slate-500">{jobTime(job.scheduled_end)}</div></div>
                <div className="min-w-0"><div className="break-words text-xs font-extrabold sm:text-sm">{clientName || job.title}</div>{clientName && <p className="truncate text-xs text-slate-500 sm:whitespace-normal" title={job.title}>{job.title}</p>}</div><div className="shrink-0 sm:col-start-2"><StatusBadge status={job.status} /></div>
              </div>;
            })}
          </div>
          {!jobs ? sectionState(unavailable) : jobs.length === 0 && sectionState('Nu ai lucrări programate astăzi.')}
          {isAdmin && <SectionLink onClick={() => navigate({ page: 'services' })}>{jobs && jobs.length > 5 ? `Vezi toate cele ${jobs.length} lucrări` : 'Deschide calendarul'}</SectionLink>}
        </section>

        <section className="card order-3 min-w-0 p-4 lg:order-none">
          <SectionHeading icon={<FileText size={20} />} title="Oferte în lucru" onClick={() => navigate({ page: 'offers' })} />
          <div className="divide-y divide-slate-100">
            {quotes?.slice(0, 5).map((quote) => <button key={quote.id} onClick={() => navigate({ page: 'calculator', id: quote.id })} className="grid w-full min-w-0 gap-2 py-3 text-left hover:text-cyanx">
              <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1"><span className="break-all text-sm font-extrabold">{quote.number || quote.title}</span><b className="text-sm tabular-nums">{ron(quote.total_client)}</b></div>
              <div className="flex flex-wrap items-center justify-between gap-2"><span className="min-w-0 break-words text-xs text-slate-500">{quote.client_name || quote.title}</span><StatusBadge status={quote.status} /></div>
            </button>)}
          </div>
          {!quotes ? sectionState(unavailable) : quotes.length === 0 && sectionState('Nu există oferte în lucru.')}
          <SectionLink onClick={() => navigate({ page: 'offers' })}>Vezi toate ofertele</SectionLink>
        </section>

        {isAdmin && <section className="card order-2 min-w-0 p-4 lg:order-none">
          <SectionHeading icon={<Car size={20} />} title="Diagnoza flotei" onClick={() => navigate({ page: 'fleet' })} />
          {!fleet ? sectionState(unavailable) : fleet.cards.length === 0 ? sectionState('Nu ai mașini adăugate în flotă.') : <div className="grid gap-3">
            {fleet.cards.slice(0, 2).map(({ vehicle, reminders }, index) => <article key={vehicle.id} className={index ? 'border-t border-slate-100 pt-3' : ''}>
              <button onClick={() => navigate({ page: 'fleet', id: vehicle.id })} className={`flex w-full min-w-0 items-center gap-3 text-left hover:text-cyanx ${index === 0 ? 'xl:flex-col xl:items-stretch' : ''}`}>
                <div className={`flex h-16 w-24 shrink-0 items-center justify-center rounded-xl bg-slate-50 ${index === 0 ? 'xl:h-28 xl:w-full' : ''}`}>
                  {vehicle.photo_thumb || vehicle.photo_url ? <img src={vehicle.photo_thumb || vehicle.photo_url!} alt="" className="max-h-full max-w-full object-contain" /> : <Car size={36} className="text-slate-400" />}
                </div>
                <div className="min-w-0"><div className="break-words text-sm font-extrabold">{vehicle.name}</div><div className="text-xs font-medium text-slate-500">{vehicle.license_plate}</div></div>
                <ChevronRight className="ml-auto shrink-0 text-slate-400 xl:hidden" size={17} />
              </button>
              <div className="mt-2 grid gap-2">
                {reminders.slice(0, 2).map(({ reminder, days, tone }) => <button key={reminder.id} onClick={() => navigate({ page: 'fleet', id: vehicle.id })} className={`flex w-full min-w-0 items-center gap-2 rounded-lg px-2.5 py-2 text-left ${toneClasses[tone].bg} ${toneClasses[tone].fg}`}>
                  {tone === 'green' ? <CheckCircle2 size={17} className="shrink-0" /> : <AlertTriangle size={17} className="shrink-0" />}
                  <span className="min-w-0 flex-1 break-words text-xs font-extrabold">{reminderLabel(reminder)}</span><span className="shrink-0 text-right text-[11px] font-semibold"><span className="block">{whenText(days)}</span><span className="block font-normal">{reminderDate(reminder.due_date)}</span></span>
                </button>)}
                {reminders.length === 0 && <p className="text-xs text-slate-500">Niciun termen deschis. Verifică documentele mașinii.</p>}
              </div>
            </article>)}
          </div>}
          <SectionLink onClick={() => navigate({ page: 'fleet' })}>{fleet && fleet.cards.length > 2 ? `Vezi toate cele ${fleet.cards.length} mașini` : 'Deschide flota'}</SectionLink>
        </section>}
      </div>

      <section className="card p-4 sm:p-5">
        <SectionHeading icon={<BarChart3 size={20} />} title="Situația firmei" />
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          <SmallMetric label="Clienți" value={data?.summary?.total_clients} />
          <SmallMetric label="Oportunități active" value={data?.summary?.active_opportunities} />
          <SmallMetric label="Comenzi luna aceasta" value={data?.summary?.orders_month} />
          <SmallMetric label="Valoarea comenzilor din lună" value={data?.summary ? ron(data.summary.revenue_month) : undefined} />
        </div>
      </section>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card p-4 sm:p-5">
          <SectionHeading icon={<Clock3 size={20} />} title="Activitate recentă" />
          {data?.summary ? data.summary.activities.length > 0 ? <div className="divide-y divide-slate-100">{data.summary.activities.map((activity, index) => <div key={index} className="py-2 text-sm"><b>{activity.user}</b><div className="break-words text-slate-600">{activity.description}</div></div>)}</div> : sectionState('Nu există activitate recentă.') : sectionState(unavailable)}
        </section>
        <section className="card p-4 sm:p-5">
          <SectionHeading icon={<BarChart3 size={20} />} title="Vânzări pe agent" />
          {data?.summary ? data.summary.sales_by_agent.length > 0 ? <div className="divide-y divide-slate-100">{data.summary.sales_by_agent.map((sale) => <div key={sale.agent} className="flex flex-wrap justify-between gap-2 py-2 text-sm"><span>{sale.agent}</span><b>{ron(sale.total)}</b></div>)}</div> : sectionState('Nu există vânzări înregistrate.') : sectionState(unavailable)}
        </section>
      </div>
      {newClient && <ClientForm onClose={() => setNewClient(false)} onSaved={(client) => { setNewClient(false); navigate({ page: 'clients', id: client.id }); }} />}
    </div>
  );
}

function Metric({ label, value, note, icon, warning = false, onClick }: { label: string; value?: number; note: string; icon: ReactNode; warning?: boolean; onClick?: () => void }) {
  const content = <><span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 ${warning ? 'bg-orange-100 text-orange-700' : 'bg-emerald-50 text-cyanx'}`}>{icon}</span><span className="min-w-0 flex-1"><span className="block text-[11px] font-bold leading-tight text-slate-700 sm:text-sm">{label}</span><span className="mt-1 block text-2xl font-extrabold tabular-nums leading-none sm:text-4xl">{value ?? '—'}</span><span className="mt-1.5 hidden text-xs font-medium text-slate-500 sm:block">{note}</span></span></>;
  const classes = `card flex min-w-0 flex-col items-start gap-1.5 p-2.5 text-left sm:flex-row sm:items-center sm:gap-3 sm:p-4 ${warning ? 'border-orange-200' : ''}`;
  return onClick ? <button className={`${classes} hover:border-emerald-300`} onClick={onClick}>{content}</button> : <div className={classes}>{content}</div>;
}

function SmallMetric({ label, value }: { label: string; value?: number | string }) {
  return <div className="min-w-0 rounded-xl bg-slate-50 p-3"><div className="text-xs font-semibold text-slate-500">{label}</div><div className="mt-1 break-words text-lg font-extrabold tabular-nums sm:text-xl">{value ?? '—'}</div></div>;
}

function SectionHeading({ icon, title, onClick }: { icon: ReactNode; title: string; onClick?: () => void }) {
  return <div className="mb-3 flex min-w-0 items-center gap-2 border-b border-slate-100 pb-3"><span className="shrink-0 text-cyanx">{icon}</span><h2 className="min-w-0 flex-1 text-base font-extrabold tracking-tight">{title}</h2>{onClick && <button aria-label={`Deschide ${title.toLowerCase()}`} onClick={onClick} className="rounded-md p-1 text-slate-500 hover:bg-mint hover:text-cyanx"><ChevronRight size={18} /></button>}</div>;
}

function SectionLink({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return <button onClick={onClick} className="mt-3 flex min-h-11 w-full items-center justify-between gap-2 rounded-lg border-t border-slate-100 pt-2 text-left text-sm font-bold text-cyanx hover:bg-emerald-50">{children}<ArrowRight size={16} className="shrink-0" /></button>;
}
