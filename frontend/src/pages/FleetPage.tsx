import { useEffect, useState } from 'react';
import { create, list } from '../api/resources';
import StatusBadge from '../components/ui/StatusBadge';
import type { Vehicle } from '../types';

const vehicleFields: { key: 'name' | 'license_plate' | 'brand' | 'model' | 'current_km' | 'itp_expiry_date'; label: string; type: string; placeholder?: string }[] = [
  { key: 'name', label: 'Denumire', type: 'text', placeholder: 'ex. Duba echipa 1' },
  { key: 'license_plate', label: 'Nr. de înmatriculare', type: 'text', placeholder: 'ex. SV 21 INV' },
  { key: 'brand', label: 'Marcă', type: 'text', placeholder: 'ex. Volkswagen' },
  { key: 'model', label: 'Model', type: 'text', placeholder: 'ex. Caddy' },
  { key: 'current_km', label: 'Kilometraj actual', type: 'number' },
  { key: 'itp_expiry_date', label: 'ITP expiră pe', type: 'date' },
];

function reminderColor(date?: string) {
  if (!date) return 'text-muted';
  const days = (new Date(date).getTime() - Date.now()) / 86400000;
  if (days <= 7) return 'text-red-700';
  if (days <= 30) return 'text-amber-800';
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
        {vehicleFields.map((field) => <label key={field.key} className="text-sm font-semibold text-[#4A5B54]">{field.label}<input className="input mt-1.5" type={field.type} placeholder={field.placeholder} value={form[field.key]} onChange={(e) => setForm({ ...form, [field.key]: field.key === 'current_km' ? Number(e.target.value) : e.target.value })} /></label>)}
        <button className="btn-primary mt-2">Adaugă vehiculul</button>
      </form>
      <div className="grid gap-3 md:grid-cols-2">
        {vehicles.map((v) => <div key={v.id} className="card p-4"><div className="flex justify-between"><b>{v.name}</b><StatusBadge status={v.status} /></div><div className="text-cyanx">{v.license_plate}</div><div className="mt-3 grid gap-1 text-sm"><span className={reminderColor(v.itp_expiry_date)}>ITP: {v.itp_expiry_date || '-'}</span><span className={reminderColor(v.insurance_expiry_date)}>Asigurare: {v.insurance_expiry_date || '-'}</span><span className={reminderColor(v.rovinieta_expiry_date)}>Rovinietă: {v.rovinieta_expiry_date || '-'}</span></div></div>)}
      </div>
    </div>
  );
}

