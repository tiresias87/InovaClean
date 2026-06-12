import { useEffect, useState } from 'react';
import { create, list } from '../api/resources';
import StatusBadge from '../components/ui/StatusBadge';
import type { Vehicle } from '../types';

function reminderColor(date?: string) {
  if (!date) return 'text-slate-400';
  const days = (new Date(date).getTime() - Date.now()) / 86400000;
  if (days <= 7) return 'text-red-200';
  if (days <= 30) return 'text-yellow-200';
  return 'text-greenx';
}

export default function FleetPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [form, setForm] = useState({ name: '', license_plate: '', brand: '', model: '', current_km: 0, itp_expiry_date: '' });
  const load = () => list<Vehicle>('/fleet/vehicles').then(setVehicles);
  useEffect(() => { load(); }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await create('/fleet/vehicles', form);
    load();
  }
  return (
    <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
      <form onSubmit={submit} className="card grid content-start gap-2 p-4">
        {Object.entries(form).map(([key, value]) => <input key={key} className="input" type={key.includes('date') ? 'date' : typeof value === 'number' ? 'number' : 'text'} placeholder={key.replaceAll('_', ' ')} value={value} onChange={(e) => setForm({ ...form, [key]: key === 'current_km' ? Number(e.target.value) : e.target.value })} />)}
        <button className="btn-primary">Adauga vehicul</button>
      </form>
      <div className="grid gap-3 md:grid-cols-2">
        {vehicles.map((v) => <div key={v.id} className="card p-4"><div className="flex justify-between"><b>{v.name}</b><StatusBadge status={v.status} /></div><div className="text-cyanx">{v.license_plate}</div><div className="mt-3 grid gap-1 text-sm"><span className={reminderColor(v.itp_expiry_date)}>ITP: {v.itp_expiry_date || '-'}</span><span className={reminderColor(v.insurance_expiry_date)}>Asigurare: {v.insurance_expiry_date || '-'}</span><span className={reminderColor(v.rovinieta_expiry_date)}>Rovinieta: {v.rovinieta_expiry_date || '-'}</span></div></div>)}
      </div>
    </div>
  );
}

