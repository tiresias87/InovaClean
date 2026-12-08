export const ron = (value: number | string | undefined) =>
  new Intl.NumberFormat('ro-RO', { style: 'currency', currency: 'RON', maximumFractionDigits: 0 }).format(Number(value || 0));

export const pct = (value: number | string | undefined) => `${(Number(value || 0) * 100).toFixed(1)}%`;

export const statusLabel: Record<string, string> = {
  ciorna: 'Ciornă',
  trimisa: 'Trimisă',
  acceptata: 'Acceptată',
  respinsa: 'Respinsă',
  programata: 'Programată',
  verde: 'Marjă bună',
  galben: 'Sub țintă',
  rosu: 'Pierdere',
  activ: 'Activ',
  inactiv: 'Inactiv',
  noua: 'Nouă',
  in_discutie: 'În discuție',
  ofertata: 'Ofertată',
  castigata: 'Câștigată',
  pierduta: 'Pierdută',
  preluata: 'Preluata',
  in_pregatire: 'În pregătire',
  in_livrare: 'În livrare',
  livrata: 'Livrată',
  facturata: 'Facturată',
  planificata: 'Planificată',
  in_curs: 'În curs',
  finalizata: 'Finalizată',
  anulata: 'Anulată',
  in_service: 'În service',
  pending: 'În așteptare',
  approved: 'Aprobată',
  rejected: 'Respinsa',
};

export const dateRo = (value?: string | null) => (value ? new Date(value).toLocaleDateString('ro-RO', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—');

export const daysUntil = (value?: string | null) => {
  if (!value) return null;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const target = new Date(value); target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86400000);
};

export const whenText = (days: number | null) => {
  if (days === null) return '';
  if (days < 0) return `expirat de ${-days} ${-days === 1 ? 'zi' : 'zile'}`;
  if (days === 0) return 'azi';
  if (days === 1) return 'mâine';
  return `în ${days} zile`;
};
