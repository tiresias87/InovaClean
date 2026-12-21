import type { Vehicle, VehicleReminder } from '../types';
import { daysUntil } from './formatters';

// Pozele din galeria aplicatiei (public/vehicule). Se pot adauga oricand altele.
export const vehicleGallery = [
  { src: '/vehicule/vw-caddy.webp', label: 'VW Caddy' },
  { src: '/vehicule/ford-tourneo-custom.webp', label: 'Ford Tourneo Custom' },
  { src: '/vehicule/vw-crosspolo.webp', label: 'VW CrossPolo' },
];

export const documentFields = [
  { field: 'itp_expiry_date', type: 'itp', label: 'ITP' },
  { field: 'insurance_expiry_date', type: 'asigurare', label: 'RCA' },
  { field: 'rovinieta_expiry_date', type: 'rovinieta', label: 'Rovinietă' },
  { field: 'service_expiry_date', type: 'revizie', label: 'Revizie' },
] as const;

const typeLabels: Record<string, string> = { itp: 'ITP', asigurare: 'RCA', rovinieta: 'Rovinietă', revizie: 'Revizie', alta: 'Alt termen' };

export const reminderLabel = (reminder: Pick<VehicleReminder, 'type' | 'title'>) => reminder.title || typeLabels[reminder.type] || reminder.type;

/** Termen legat de o dată de pe fișa mașinii (ITP, RCA, rovinietă, revizie): se reînnoiește schimbând data. */
export const isDocumentReminder = (reminder: VehicleReminder) => !reminder.title && reminder.type !== 'alta';

export type Tone = 'red' | 'amber' | 'green' | 'none';

export function toneFor(days: number | null, notifyDays = 30): Tone {
  if (days === null) return 'none';
  if (days < 0) return 'red';
  if (days <= Math.min(7, notifyDays)) return 'red';
  if (days <= notifyDays) return 'amber';
  return 'green';
}

export const toneClasses: Record<Tone, { bg: string; fg: string; badge: string; tint: string }> = {
  red: { bg: 'bg-red-50', fg: 'text-red-700', badge: 'border-red-300 bg-red-50 text-red-700', tint: 'bg-[#FDECEA]' },
  amber: { bg: 'bg-amber-50', fg: 'text-amber-800', badge: 'border-amber-300 bg-amber-50 text-amber-800', tint: 'bg-[#FEF6E4]' },
  green: { bg: 'bg-canvas', fg: 'text-ink', badge: 'border-greenx/40 bg-greenx/10 text-greenx', tint: 'bg-[#E7F5EE]' },
  none: { bg: 'bg-canvas', fg: 'text-muted', badge: 'border-line bg-canvas text-muted', tint: 'bg-canvas' },
};

/** Cel mai apropiat termen deschis al mașinii. */
export function nextReminder(vehicle: Vehicle) {
  return vehicle.reminders
    .filter((reminder) => !reminder.is_completed)
    .map((reminder) => ({ reminder, days: daysUntil(reminder.due_date) ?? 9999 }))
    .sort((a, b) => a.days - b.days)[0];
}

/** Micșorează poza aleasă de pe telefon (max 900 px), ca să încapă ușor în baza de date. */
export function resizeImage(file: File, maxSize = 900): Promise<string> {
  // Poza mare are max. 900 px; miniatura pentru lista flotei se cere cu maxSize = 240.
  const quality = maxSize <= 300 ? 0.7 : 0.8;
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Poza nu a putut fi citită.'));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error('Fișierul ales nu este o poză.'));
      image.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        const context = canvas.getContext('2d');
        if (!context) return reject(new Error('Poza nu a putut fi procesată.'));
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const webp = canvas.toDataURL('image/webp', quality);
        resolve(webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', quality));
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
