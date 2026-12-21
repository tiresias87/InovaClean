import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Car, Check, Gauge, Pencil, Trash2 } from 'lucide-react';
import { create, get, remove, update } from '../api/resources';
import VehicleForm from '../components/VehicleForm';
import { useNav } from '../nav';
import type { Vehicle, VehicleReminder } from '../types';
import { dateRo, daysUntil, ron, whenText } from '../utils/formatters';
import { documentFields, isDocumentReminder, reminderLabel, toneClasses, toneFor } from '../utils/fleet';

// Catalogul de termene: tipul tehnic (pentru server) + denumirea afișată.
const catalog: { group: string; items: { label: string; type: VehicleReminder['type']; title?: string; km?: boolean; amount?: boolean; repeat?: string }[] }[] = [
  { group: 'Documente', items: [
    { label: 'CASCO', type: 'asigurare', title: 'CASCO', repeat: 'anual' },
    { label: 'Trusă medicală', type: 'alta', title: 'Trusă medicală' },
    { label: 'Extinctor', type: 'alta', title: 'Extinctor – verificare', repeat: 'anual' },
  ] },
  { group: 'Întreținere', items: [
    { label: 'Schimb ulei', type: 'revizie', title: 'Schimb ulei', km: true },
    { label: 'Distribuție', type: 'revizie', title: 'Distribuție', km: true },
    { label: 'Anvelope sezoniere', type: 'alta', title: 'Schimb anvelope', repeat: 'anual' },
    { label: 'Plăcuțe frână', type: 'revizie', title: 'Plăcuțe frână', km: true },
    { label: 'Igienizare clima', type: 'alta', title: 'Igienizare clima', repeat: 'anual' },
  ] },
  { group: 'Plăți și taxe', items: [
    { label: 'Impozit auto', type: 'alta', title: 'Impozit auto', amount: true, repeat: 'anual' },
    { label: 'Rată leasing', type: 'alta', title: 'Rată leasing', amount: true, repeat: 'lunar' },
    { label: 'Abonament GPS', type: 'alta', title: 'Abonament GPS', amount: true, repeat: 'anual' },
    { label: 'Alt termen', type: 'alta', title: '' },
  ] },
];

const repeatText: Record<string, string> = { lunar: 'se repetă lunar', anual: 'se repetă anual', '2ani': 'se repetă la 2 ani' };

export default function VehicleDetailPage({ vehicleId }: { vehicleId: number }) {
  const { navigate } = useNav();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState('');

  const load = () => get<Vehicle>(`/fleet/vehicles/${vehicleId}`).then(setVehicle).catch((err) => setError(err instanceof Error ? err.message : 'Mașina nu a putut fi încărcată.'));
  useEffect(() => { load(); }, [vehicleId]);

  const groups = useMemo(() => {
    if (!vehicle) return [];
    const open = vehicle.reminders.filter((r) => !r.is_completed).map((r) => ({ r, days: daysUntil(r.due_date) ?? 9999 })).sort((a, b) => a.days - b.days);
    return [
      { title: 'Expirat', color: 'text-red-700', items: open.filter((x) => x.days < 0) },
      { title: 'În următoarele 30 de zile', color: 'text-amber-800', items: open.filter((x) => x.days >= 0 && x.days <= 30) },
      { title: 'În 1–4 luni', color: 'text-[#4A5B54]', items: open.filter((x) => x.days > 30 && x.days <= 120) },
      { title: 'Mai târziu', color: 'text-[#4A5B54]', items: open.filter((x) => x.days > 120) },
    ].filter((group) => group.items.length);
  }, [vehicle]);

  if (error) return <div className="grid gap-4"><button className="btn-ghost justify-self-start" onClick={() => navigate({ page: 'fleet' })}><ArrowLeft size={16} /> Flotă</button><div className="card p-6 text-sm font-semibold text-red-700">{error}</div></div>;
  if (!vehicle) return <div className="card p-6 text-sm text-muted">Se încarcă fișa mașinii...</div>;

  const done = vehicle.reminders.filter((r) => r.is_completed).sort((a, b) => b.due_date.localeCompare(a.due_date)).slice(0, 8);
  const expired = vehicle.reminders.filter((r) => !r.is_completed && (daysUntil(r.due_date) ?? 1) < 0).length;

  async function renew(reminder: VehicleReminder) {
    const doc = documentFields.find((d) => d.type === reminder.type);
    if (!doc) return;
    const answer = window.prompt(`Noua dată de expirare pentru ${doc.label} (zz.ll.aaaa):`, '');
    if (!answer) return;
    const match = answer.trim().match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);
    if (!match) return alert('Scrie data ca zz.ll.aaaa, de exemplu 15.03.2027.');
    const iso = `${match[3]}-${match[2].padStart(2, '0')}-${match[1].padStart(2, '0')}`;
    await update(`/fleet/vehicles/${vehicle!.id}`, { [doc.field]: iso });
    setMessage(`${doc.label} actualizat: expiră pe ${dateRo(iso)}.`);
    load();
  }

  async function complete(reminder: VehicleReminder) {
    await update(`/fleet/vehicles/${vehicle!.id}/reminders/${reminder.id}`, { is_completed: true });
    setMessage(`${reminderLabel(reminder)} marcat ca rezolvat${reminder.repeat ? '; următorul termen a fost adăugat automat' : ''}.`);
    load();
  }

  async function removeReminder(reminder: VehicleReminder) {
    if (!window.confirm(`Ștergi termenul „${reminderLabel(reminder)}”?`)) return;
    if (isDocumentReminder(reminder)) {
      const doc = documentFields.find((d) => d.type === reminder.type);
      if (doc) await update(`/fleet/vehicles/${vehicle!.id}`, { [doc.field]: null });
    } else {
      await remove(`/fleet/vehicles/${vehicle!.id}/reminders/${reminder.id}`);
    }
    load();
  }

  async function updateKm() {
    const answer = window.prompt('Kilometrajul actual:', String(vehicle!.current_km || ''));
    if (!answer) return;
    const km = Number(answer.replace(/\D/g, ''));
    if (!km) return alert('Scrie doar cifre, de exemplu 187450.');
    await update(`/fleet/vehicles/${vehicle!.id}`, { current_km: km });
    setMessage('Kilometrajul a fost actualizat.');
    load();
  }

  async function deleteVehicle() {
    if (!window.confirm(`Ștergi definitiv mașina ${vehicle!.license_plate}, cu toate termenele ei? Operația nu poate fi anulată.`)) return;
    await remove(`/fleet/vehicles/${vehicle!.id}`);
    navigate({ page: 'fleet' });
  }

  const title = vehicle.brand ? `${vehicle.brand} ${vehicle.model ?? ''}` : vehicle.name;

  return (
    <div className="grid gap-6">
      <button className="btn-ghost justify-self-start" onClick={() => navigate({ page: 'fleet' })}><ArrowLeft size={16} /> Flotă</button>

      <section className="flex flex-wrap overflow-hidden rounded-2xl border border-line bg-white">
        <div className={`flex min-h-[220px] flex-[1_1_300px] items-center justify-center p-6 ${expired ? 'bg-[#FDECEA]' : 'bg-[#E7F5EE]'}`}>
          {vehicle.photo_url ? <img src={vehicle.photo_url} alt={title} className="max-h-48 max-w-full object-contain" /> : <Car size={72} className="text-muted" />}
        </div>
        <div className="grid flex-[2_1_420px] content-start gap-4 p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight">{title}</h2>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="rounded-md border-[1.5px] border-ink px-2 py-0.5 text-sm font-extrabold tracking-wider">{vehicle.license_plate}</span>
                {expired > 0 && <span className="badge border-red-300 bg-red-50 text-red-700">{expired} {expired === 1 ? 'termen expirat' : 'termene expirate'}</span>}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button className="btn-primary" onClick={() => setAdding(true)}>+ Adaugă termen</button>
              <button className="btn-ghost" onClick={updateKm}><Gauge size={16} /> Actualizează km</button>
              <button className="btn-ghost" onClick={() => setEditing(true)}><Pencil size={16} /> Editează</button>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-canvas p-3"><div className="text-xs font-semibold text-muted">Kilometraj</div><div className="mt-1 text-lg font-extrabold">{new Intl.NumberFormat('ro-RO').format(vehicle.current_km || 0)} km</div></div>
            <div className="rounded-xl bg-canvas p-3"><div className="text-xs font-semibold text-muted">An fabricație</div><div className="mt-1 text-lg font-extrabold">{vehicle.year || '—'}</div></div>
            <div className="rounded-xl bg-canvas p-3"><div className="text-xs font-semibold text-muted">Termene urmărite</div><div className="mt-1 text-lg font-extrabold">{vehicle.reminders.filter((r) => !r.is_completed).length}</div></div>
          </div>
          {vehicle.notes && <p className="text-sm text-[#4A5B54]">{vehicle.notes}</p>}
        </div>
      </section>

      {message && <div className="rounded-xl bg-mint p-3 text-sm font-semibold text-[#0B5F43]">{message}</div>}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(300px,1fr)]">
        <section className="card grid gap-1 p-6">
          <h3 className="text-lg font-extrabold">Termene și alerte</h3>
          {groups.length === 0 && <p className="text-sm text-muted">Niciun termen. Completează datele documentelor din „Editează” sau adaugă un termen.</p>}
          {groups.map((group) => <div key={group.title}>
            <div className={`mb-1 mt-4 text-xs font-extrabold uppercase tracking-[0.08em] ${group.color}`}>{group.title}</div>
            {group.items.map(({ r, days }) => {
              const tone = toneClasses[toneFor(days, r.notify_days_before)];
              return <div key={r.id} className="grid gap-2 border-t border-line py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                <div className="min-w-0">
                  <div className="font-extrabold">{reminderLabel(r)}</div>
                  <div className="text-sm text-muted">{[dateRo(r.due_date), r.due_km ? `sau la ${new Intl.NumberFormat('ro-RO').format(r.due_km)} km` : null, r.amount ? ron(r.amount) : null, r.repeat ? repeatText[r.repeat] : null, `anunț cu ${r.notify_days_before} zile înainte`].filter(Boolean).join(' · ')}</div>
                  {r.notes && <div className="mt-1 text-sm text-[#4A5B54]">{r.notes}</div>}
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  <span className={`text-sm font-extrabold ${tone.fg}`}>{whenText(days)}</span>
                  {isDocumentReminder(r) ? <button className="btn-ghost" onClick={() => renew(r)}>Reînnoit</button> : <button className="btn-ghost" onClick={() => complete(r)}><Check size={16} /> Rezolvat</button>}
                  <button className="btn-ghost text-red-700" onClick={() => removeReminder(r)} aria-label={`Șterge ${reminderLabel(r)}`} title="Șterge"><Trash2 size={16} /></button>
                </div>
              </div>;
            })}
          </div>)}
        </section>

        <aside className="grid content-start gap-6">
          <section className="card grid gap-2 p-6">
            <h3 className="text-lg font-extrabold">Istoric</h3>
            {done.length === 0 && <p className="text-sm text-muted">Termenele rezolvate apar aici.</p>}
            {done.map((r) => <div key={r.id} className="flex justify-between gap-3 border-t border-line py-2 text-sm"><span>{reminderLabel(r)}</span><span className="text-muted">{dateRo(r.due_date)}</span></div>)}
          </section>
          <section className="card grid gap-3 p-6">
            <h3 className="text-lg font-extrabold">Administrare</h3>
            <button className="btn-ghost text-red-700" onClick={deleteVehicle}><Trash2 size={16} /> Șterge mașina</button>
          </section>
        </aside>
      </div>

      {editing && <VehicleForm vehicle={vehicle} onClose={() => setEditing(false)} onSaved={() => { setEditing(false); setMessage('Datele mașinii au fost salvate.'); load(); }} />}
      {adding && <ReminderForm vehicle={vehicle} onClose={() => setAdding(false)} onSaved={(label) => { setAdding(false); setMessage(`Termenul „${label}” a fost adăugat.`); load(); }} />}
    </div>
  );
}

function ReminderForm({ vehicle, onClose, onSaved }: { vehicle: Vehicle; onClose: () => void; onSaved: (label: string) => void }) {
  const [picked, setPicked] = useState(catalog[1].items[0]);
  const [title, setTitle] = useState(picked.title || '');
  const [dueDate, setDueDate] = useState('');
  const [dueKm, setDueKm] = useState('');
  const [amount, setAmount] = useState('');
  const [repeat, setRepeat] = useState(picked.repeat || '');
  const [notify, setNotify] = useState(30);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function pick(item: typeof picked) {
    setPicked(item);
    setTitle(item.title || '');
    setRepeat(item.repeat || '');
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!title.trim()) return setError('Scrie denumirea termenului.');
    setBusy(true);
    setError('');
    try {
      await create(`/fleet/vehicles/${vehicle.id}/reminders`, {
        type: picked.type, title: title.trim(), due_date: dueDate, notify_days_before: notify,
        due_km: dueKm ? Number(dueKm) : null, amount: amount ? Number(amount) : null, repeat: repeat || null, notes: notes.trim() || null,
      });
      onSaved(title.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Termenul nu a putut fi salvat.');
    } finally {
      setBusy(false);
    }
  }

  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-3 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="reminder-title">
    <form onSubmit={submit} className="grid max-h-[94vh] w-full max-w-2xl gap-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
      <div><h2 id="reminder-title" className="text-xl font-extrabold tracking-tight">Adaugă termen</h2><p className="text-sm text-muted">{vehicle.brand} {vehicle.model} · {vehicle.license_plate}. ITP, RCA, rovinieta și revizia se completează din „Editează”.</p></div>
      {catalog.map((group) => <div key={group.group}>
        <div className="mb-2 text-xs font-extrabold uppercase tracking-[0.08em] text-muted">{group.group}</div>
        <div className="flex flex-wrap gap-2">{group.items.map((item) => <button type="button" key={item.label} onClick={() => pick(item)} aria-pressed={picked === item} className={`min-h-[40px] rounded-full px-4 text-sm font-bold ${picked === item ? 'border-2 border-cyanx bg-mint text-[#0B5F43]' : 'border border-[#D5DFDA] text-ink'}`}>{item.label}</button>)}</div>
      </div>)}
      <div className="grid gap-3 rounded-xl bg-canvas p-4 sm:grid-cols-2">
        <label className="text-sm font-semibold text-[#4A5B54] sm:col-span-2">Denumire<input className="input mt-1.5" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="ex. Verificare instalație GPL" /></label>
        <label className="text-sm font-semibold text-[#4A5B54]">{picked.km ? 'La data' : 'Data'}<input className="input mt-1.5" type="date" required value={dueDate} onChange={(e) => setDueDate(e.target.value)} /></label>
        {picked.km && <label className="text-sm font-semibold text-[#4A5B54]">sau la km<input className="input mt-1.5" type="number" min={0} value={dueKm} onChange={(e) => setDueKm(e.target.value)} placeholder={String((vehicle.current_km || 0) + 10000)} /></label>}
        {picked.amount && <label className="text-sm font-semibold text-[#4A5B54]">Sumă (lei)<input className="input mt-1.5" type="number" min={0} step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} /></label>}
        <label className="text-sm font-semibold text-[#4A5B54]">Se repetă<select className="input mt-1.5" value={repeat} onChange={(e) => setRepeat(e.target.value)}><option value="">O singură dată</option><option value="lunar">Lunar</option><option value="anual">Anual</option><option value="2ani">La 2 ani</option></select></label>
        <label className="text-sm font-semibold text-[#4A5B54]">Anunță-mă cu<select className="input mt-1.5" value={notify} onChange={(e) => setNotify(Number(e.target.value))}><option value={30}>30 de zile înainte</option><option value={14}>14 zile înainte</option><option value={7}>7 zile înainte</option><option value={1}>o zi înainte</option></select></label>
        <label className="text-sm font-semibold text-[#4A5B54] sm:col-span-2">Note (opțional)<input className="input mt-1.5" value={notes} onChange={(e) => setNotes(e.target.value)} /></label>
      </div>
      {error && <div className="rounded-xl border border-red-300 bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</div>}
      <div className="flex flex-wrap justify-end gap-2"><button type="button" className="btn-ghost" onClick={onClose}>Renunță</button><button className="btn-primary" disabled={busy}>{busy ? 'Se salvează...' : 'Salvează termenul'}</button></div>
    </form>
  </div>;
}
