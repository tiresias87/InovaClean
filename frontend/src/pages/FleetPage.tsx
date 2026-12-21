import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Car, Pencil } from 'lucide-react';
import { get, list } from '../api/resources';
import VehicleForm from '../components/VehicleForm';
import { useNav } from '../nav';
import type { Vehicle } from '../types';
import { dateRo, daysUntil, whenText } from '../utils/formatters';
import { documentFields, nextReminder, reminderLabel, toneClasses, toneFor } from '../utils/fleet';

const statusText: Record<string, string> = { activ: 'Activă', in_service: 'În service', inactiv: 'Scoasă din uz' };

export default function FleetPage() {
  const { navigate } = useNav();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Vehicle | null | undefined>(undefined);

  const load = () => list<Vehicle>('/fleet/vehicles').then(setVehicles).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  // Toate termenele deschise care cer atentie: expirate sau in perioada de anuntare.
  const alerts = useMemo(() => vehicles.flatMap((vehicle) => vehicle.reminders
    .filter((reminder) => !reminder.is_completed)
    .map((reminder) => ({ vehicle, reminder, days: daysUntil(reminder.due_date) ?? 9999 }))
    .filter(({ reminder, days }) => days <= reminder.notify_days_before))
    .sort((a, b) => a.days - b.days), [vehicles]);

  return (
    <div className="grid gap-6">
      <section className="card grid gap-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight">{alerts.length ? `${alerts.length} ${alerts.length === 1 ? 'termen cere' : 'termene cer'} atenție` : 'Toate documentele sunt în regulă'}</h2>
            <p className="text-sm text-muted">{vehicles.length} {vehicles.length === 1 ? 'mașină' : 'mașini'} în flotă</p>
          </div>
          <button className="btn-primary" onClick={() => setEditing(null)}>+ Adaugă mașină</button>
        </div>
        {alerts.map(({ vehicle, reminder, days }) => {
          const tone = toneClasses[toneFor(days, reminder.notify_days_before)];
          return <button key={reminder.id} onClick={() => navigate({ page: 'fleet', id: vehicle.id })} className={`flex flex-wrap items-center justify-between gap-2 rounded-xl px-4 py-3 text-left ${tone.bg}`}>
            <span className="flex items-center gap-3"><AlertTriangle size={18} className={tone.fg} /><span><b>{reminderLabel(reminder)}</b> · {vehicle.brand ? `${vehicle.brand} ${vehicle.model ?? ''}` : vehicle.name} <span className="text-muted">{vehicle.license_plate}</span></span></span>
            <span className={`text-sm font-extrabold ${tone.fg}`}>{whenText(days)} · {dateRo(reminder.due_date)}</span>
          </button>;
        })}
      </section>

      {loading && <div className="card p-5 text-sm text-muted">Se încarcă flota...</div>}
      {!loading && vehicles.length === 0 && <div className="card grid justify-items-start gap-3 p-6"><b>Nicio mașină în flotă.</b><button className="btn-primary" onClick={() => setEditing(null)}>Adaugă prima mașină</button></div>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {vehicles.map((vehicle) => {
          const next = nextReminder(vehicle);
          const tone = toneFor(next ? next.days : null, next?.reminder.notify_days_before);
          const classes = toneClasses[tone];
          return <article key={vehicle.id} className="overflow-hidden rounded-2xl border border-line bg-white">
            <button className={`relative flex h-44 w-full items-center justify-center p-5 ${classes.tint}`} onClick={() => navigate({ page: 'fleet', id: vehicle.id })} aria-label={`Fișa mașinii ${vehicle.license_plate}`}>
              {vehicle.photo_url ? <img src={vehicle.photo_url} alt="" className="max-h-full max-w-full object-contain" /> : <Car size={64} className="text-muted" />}
              <span className={`badge absolute right-3 top-3 ${classes.badge}`}>{tone === 'red' ? 'URGENT' : tone === 'amber' ? 'ÎN CURÂND' : tone === 'green' ? 'ÎN REGULĂ' : 'FĂRĂ TERMENE'}</span>
              {vehicle.status !== 'activ' && <span className="badge absolute left-3 top-3 border-line bg-white text-muted">{statusText[vehicle.status]}</span>}
            </button>
            <div className="grid gap-3 p-4">
              <div className="flex items-baseline justify-between gap-2">
                <div className="min-w-0 truncate text-base font-extrabold">{vehicle.brand ? `${vehicle.brand} ${vehicle.model ?? ''}` : vehicle.name}</div>
                <div className="whitespace-nowrap rounded-md border-[1.5px] border-ink px-1.5 py-0.5 text-xs font-extrabold tracking-wider">{vehicle.license_plate}</div>
              </div>
              {next && <div className={`text-sm font-bold ${classes.fg}`}>{reminderLabel(next.reminder)}: {whenText(next.days)}</div>}
              <div className="grid grid-cols-2 gap-2 text-xs">
                {documentFields.map((doc) => {
                  const value = vehicle[doc.field];
                  const days = daysUntil(value);
                  const t = toneClasses[toneFor(days)];
                  return <div key={doc.field} className={`rounded-lg p-2 ${value ? t.bg : 'bg-canvas'}`}><div className="font-semibold text-[#4A5B54]">{doc.label}</div><div className={`mt-0.5 font-extrabold ${value ? t.fg : 'text-muted'}`}>{value ? dateRo(value) : 'necompletat'}</div></div>;
                })}
              </div>
              <div className="flex flex-wrap gap-2">
                <button className="btn-primary flex-1" onClick={() => navigate({ page: 'fleet', id: vehicle.id })}>Fișa mașinii</button>
                <button className="btn-ghost" onClick={() => get<Vehicle>(`/fleet/vehicles/${vehicle.id}`).then(setEditing).catch((err) => alert(err instanceof Error ? err.message : 'Mașina nu a putut fi deschisă.'))} aria-label={`Editează ${vehicle.license_plate}`}><Pencil size={16} /></button>
              </div>
            </div>
          </article>;
        })}
      </div>

      {editing !== undefined && <VehicleForm vehicle={editing} onClose={() => setEditing(undefined)} onSaved={(saved) => { setEditing(undefined); if (editing) load(); else navigate({ page: 'fleet', id: saved.id }); }} />}
    </div>
  );
}
