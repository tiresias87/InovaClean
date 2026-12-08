export const ron = (value: number | string | undefined) =>
  new Intl.NumberFormat('ro-RO', { style: 'currency', currency: 'RON', maximumFractionDigits: 0 }).format(Number(value || 0));

export const pct = (value: number | string | undefined) => `${(Number(value || 0) * 100).toFixed(1)}%`;

export const statusLabel: Record<string, string> = {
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
