import { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { create, update } from '../api/resources';
import type { Vehicle } from '../types';
import { resizeImage, vehicleGallery } from '../utils/fleet';

type Form = {
  name: string; brand: string; model: string; license_plate: string; year: string; current_km: string;
  itp_expiry_date: string; insurance_expiry_date: string; rovinieta_expiry_date: string; service_expiry_date: string;
  notes: string; photo_url: string; photo_thumb: string; status: string;
};

const fromVehicle = (v?: Vehicle | null): Form => ({
  name: v?.name ?? '', brand: v?.brand ?? '', model: v?.model ?? '', license_plate: v?.license_plate ?? '',
  year: v?.year ? String(v.year) : '', current_km: v ? String(v.current_km ?? 0) : '',
  itp_expiry_date: v?.itp_expiry_date ?? '', insurance_expiry_date: v?.insurance_expiry_date ?? '',
  rovinieta_expiry_date: v?.rovinieta_expiry_date ?? '', service_expiry_date: v?.service_expiry_date ?? '',
  notes: v?.notes ?? '', photo_url: v?.photo_url ?? vehicleGallery[0].src, photo_thumb: v?.photo_thumb ?? '', status: v?.status ?? 'activ',
});

export default function VehicleForm({ vehicle, onClose, onSaved }: { vehicle?: Vehicle | null; onClose: () => void; onSaved: (vehicle: Vehicle) => void }) {
  const [form, setForm] = useState<Form>(() => fromVehicle(vehicle));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);
  const set = (values: Partial<Form>) => setForm((current) => ({ ...current, ...values }));
  const isUpload = form.photo_url.startsWith('data:');

  async function choosePhoto(file?: File) {
    if (!file) return;
    try { set({ photo_url: await resizeImage(file), photo_thumb: await resizeImage(file, 240) }); }
    catch (err) { setError(err instanceof Error ? err.message : 'Poza nu a putut fi încărcată.'); }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const body = {
      name: form.name.trim() || `${form.brand} ${form.model}`.trim() || form.license_plate,
      brand: form.brand.trim() || null, model: form.model.trim() || null, license_plate: form.license_plate,
      year: form.year ? Number(form.year) : null, current_km: Number(form.current_km) || 0,
      itp_expiry_date: form.itp_expiry_date || null, insurance_expiry_date: form.insurance_expiry_date || null,
      rovinieta_expiry_date: form.rovinieta_expiry_date || null, service_expiry_date: form.service_expiry_date || null,
      notes: form.notes.trim() || null, photo_url: form.photo_url || null, photo_thumb: isUpload ? form.photo_thumb || null : null, status: form.status,
    };
    try {
      const saved = vehicle ? await update<Vehicle>(`/fleet/vehicles/${vehicle.id}`, body) : await create<Vehicle>('/fleet/vehicles', body);
      onSaved(saved);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Mașina nu a putut fi salvată.');
    } finally {
      setBusy(false);
    }
  }

  const text = (key: keyof Form, label: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) =>
    <label className="text-sm font-semibold text-[#4A5B54]">{label}<input className="input mt-1.5" value={form[key]} onChange={(e) => set({ [key]: e.target.value } as Partial<Form>)} {...extra} /></label>;

  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-3 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="vehicle-form-title">
    <form onSubmit={submit} className="grid max-h-[94vh] w-full max-w-3xl gap-5 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
      <h2 id="vehicle-form-title" className="text-xl font-extrabold tracking-tight">{vehicle ? 'Editează mașina' : 'Adaugă mașină în flotă'}</h2>

      <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_260px]">
        <div className="grid content-start gap-3">
          <div className="grid gap-3 sm:grid-cols-2">
            {text('brand', 'Marcă', { placeholder: 'ex. Volkswagen' })}
            {text('model', 'Model', { placeholder: 'ex. Caddy' })}
            {text('license_plate', 'Nr. de înmatriculare', { required: true, placeholder: 'ex. SV 21 INV', className: 'input mt-1.5 uppercase' })}
            {text('name', 'Denumire în aplicație (opțional)', { placeholder: 'ex. Duba echipa 1' })}
            {text('year', 'An fabricație', { type: 'number', min: 1980, max: 2100 })}
            {text('current_km', 'Kilometraj actual', { type: 'number', min: 0 })}
          </div>
          <div className="text-sm font-bold">Documente – data de expirare</div>
          <div className="grid gap-3 sm:grid-cols-2">
            {text('itp_expiry_date', 'ITP', { type: 'date' })}
            {text('insurance_expiry_date', 'RCA', { type: 'date' })}
            {text('rovinieta_expiry_date', 'Rovinietă', { type: 'date' })}
            {text('service_expiry_date', 'Următoarea revizie', { type: 'date' })}
          </div>
          <label className="text-sm font-semibold text-[#4A5B54]">Stare<select className="input mt-1.5" value={form.status} onChange={(e) => set({ status: e.target.value })}><option value="activ">Activă</option><option value="in_service">În service</option><option value="inactiv">Scoasă din uz</option></select></label>
          <label className="text-sm font-semibold text-[#4A5B54]">Note<textarea className="input mt-1.5 min-h-[70px]" value={form.notes} onChange={(e) => set({ notes: e.target.value })} /></label>
        </div>

        <div className="grid content-start gap-3">
          <div className="text-sm font-bold">Poza mașinii</div>
          <div className="flex h-36 items-center justify-center rounded-xl bg-[#E7F5EE] p-3">{form.photo_url ? <img src={form.photo_url} alt="Poza aleasă" className="max-h-full max-w-full object-contain" /> : <span className="text-sm text-muted">Fără poză</span>}</div>
          <div className="grid grid-cols-2 gap-2">
            {vehicleGallery.map((photo) => <button type="button" key={photo.src} onClick={() => set({ photo_url: photo.src })} aria-pressed={form.photo_url === photo.src} className={`flex h-20 flex-col items-center justify-center gap-1 rounded-xl border p-2 text-[11px] font-bold ${form.photo_url === photo.src ? 'border-2 border-cyanx bg-[#F1FAF5]' : 'border-line'}`}><img src={photo.src} alt="" className="h-10 w-full object-contain" />{photo.label}</button>)}
            <button type="button" onClick={() => fileInput.current?.click()} aria-pressed={isUpload} className={`flex h-20 flex-col items-center justify-center gap-1 rounded-xl border border-dashed p-2 text-[11px] font-bold text-[#4A5B54] ${isUpload ? 'border-2 border-cyanx bg-[#F1FAF5]' : 'border-[#9FB3AA]'}`}><Upload size={18} />{isUpload ? 'Poza ta' : 'Încarcă poză'}</button>
          </div>
          <input ref={fileInput} type="file" accept="image/*" className="hidden" onChange={(e) => choosePhoto(e.target.files?.[0])} />
          <p className="text-xs text-muted">De pe telefon poți face direct o poză. O poză cu fundal transparent (PNG) arată cel mai bine.</p>
        </div>
      </div>

      {error && <div className="rounded-xl border border-red-300 bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</div>}
      <div className="flex flex-wrap justify-end gap-2"><button type="button" className="btn-ghost" onClick={onClose}>Renunță</button><button className="btn-primary" disabled={busy}>{busy ? 'Se salvează...' : vehicle ? 'Salvează modificările' : 'Salvează mașina'}</button></div>
    </form>
  </div>;
}
