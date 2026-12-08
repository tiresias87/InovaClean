export const ron = (value: number | string | undefined) =>
  new Intl.NumberFormat('ro-RO', { style: 'currency', currency: 'RON', maximumFractionDigits: 0 }).format(Number(value || 0));

export const pct = (value: number | string | undefined) => `${(Number(value || 0) * 100).toFixed(1)}%`;

export const statusLabel: Record<string, string> = {
  verde: 'Marjă bună',
  galben: 'Sub țintă',
  rosu: 'Pierdere',
  activ: 'Activ',
  inactiv: 'Inactiv',
  noua: 'Noua',
  in_discutie: 'In discutie',
  ofertata: 'Ofertata',
  castigata: 'Castigata',
  pierduta: 'Pierduta',
  preluata: 'Preluata',
  in_pregatire: 'In pregatire',
  in_livrare: 'In livrare',
  livrata: 'Livrata',
  facturata: 'Facturata',
  planificata: 'Planificata',
  in_curs: 'In curs',
  finalizata: 'Finalizata',
  anulata: 'Anulata',
  in_service: 'In service',
  pending: 'In asteptare',
  approved: 'Aprobata',
  rejected: 'Respinsa',
};
