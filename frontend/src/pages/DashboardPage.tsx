import { useEffect, useState } from 'react';
import { BarChart3, CalendarDays, Car, Package, Users } from 'lucide-react';
import { api } from '../api/client';
import StatCard from '../components/ui/StatCard';
import { ron } from '../utils/formatters';

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');
  useEffect(() => { api('/dashboard/manager').then(setData).catch((err) => setError(err instanceof Error ? err.message : 'Panoul nu poate fi încărcat')); }, []);
  if (error) return <div className="card border-red-400/30 p-5 text-red-700">{error}</div>;
  if (!data) return <div className="card p-5">Se încarcă panoul...</div>;
  return (
    <div className="grid gap-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Clienți" value={data.total_clients} icon={<Users size={18} />} />
        <StatCard label="Oportunități active" value={data.active_opportunities} icon={<BarChart3 size={18} />} />
        <StatCard label="Comenzi luna aceasta" value={data.orders_month} icon={<Package size={18} />} />
        <StatCard label="Venit luna aceasta" value={ron(data.revenue_month)} icon={<BarChart3 size={18} />} />
        <StatCard label="Servicii azi" value={data.services_today} icon={<CalendarDays size={18} />} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card p-4">
          <h2 className="mb-3 font-semibold text-ink">Activitate recentă</h2>
          <div className="space-y-3">{data.activities.map((a: any, index: number) => <div key={index} className="rounded-lg bg-canvas p-3 text-sm"><b>{a.user}</b><div className="text-slate-700">{a.description}</div></div>)}</div>
        </section>
        <section className="card p-4">
          <h2 className="mb-3 flex items-center gap-2 font-semibold text-ink"><Car size={18} /> Vânzări pe agent</h2>
          <div className="space-y-3">{data.sales_by_agent.map((a: any) => <div key={a.agent} className="flex justify-between rounded-lg bg-canvas p-3 text-sm"><span>{a.agent}</span><b>{ron(a.total)}</b></div>)}</div>
        </section>
      </div>
    </div>
  );
}
