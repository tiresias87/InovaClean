// Etichete in limba romana pentru valorile tehnice venite de la server.

export const roleLabel: Record<string, string> = {
  admin: 'Administrator',
  manager: 'Manager',
  agent: 'Agent vânzări',
  team_lead: 'Șef de echipă',
  employee: 'Angajat',
};

export const roles = Object.keys(roleLabel);

export const pricingSettingLabel: Record<string, string> = {
  default_vat_rate: 'Cota TVA (%)',
  default_unexpected_risk_percent: 'Rezervă pentru neprevăzute (%)',
  default_revisit_dead_time_percent: 'Revizite / timp mort (%)',
  default_admin_commission_percent: 'Administrativ + comisioane (%)',
  default_collection_risk_percent: 'Risc de încasare (%)',
  default_micro_tax_percent: 'Impozit microîntreprindere (%)',
  default_profit_tax_percent: 'Impozit pe profit (%)',
  default_dividend_tax_percent: 'Impozit pe dividende (%)',
  default_target_margin_percent: 'Marjă netă țintă (%)',
};
