import { CheckCircle2 } from 'lucide-react';
import type { AnafCompanyData } from '../types';

const yesNo = (value?: boolean | null) => value === true ? 'Da' : value === false ? 'Nu' : 'Necunoscut';
const formatDate = (date: string) => date.split('-').reverse().join('.');

export default function AnafDetails({ data }: { data: AnafCompanyData }) {
  const rows: [string, string | null | undefined][] = [
    ['Denumire oficială', data.company_name], ['CUI ANAF', data.cui],
    ['Domiciliu fiscal', data.billing_address], ['Localitate', data.city], ['Județ', data.county],
    ['Cod poștal', data.postal_code], ['Țară', data.country], ['Sediu social', data.registered_address],
    ['Telefon fiscal', data.phone], ['Fax', data.fax], ['Nr. Registrul Comerțului', data.registration_number],
    ['Cod CAEN', data.caen_code], ['Stare societate', data.registration_status], ['Data înregistrării', data.registration_date],
    ['Act autorizare', data.authorization_act], ['Formă juridică', data.legal_form], ['Formă organizare', data.organisation_form],
    ['Formă proprietate', data.ownership_form], ['Organ fiscal', data.fiscal_authority], ['IBAN publicat', data.iban],
    ['TVA la încasare', yesNo(data.vat_on_collection)], ['TVA defalcată', yesNo(data.split_vat)],
    ['Inactiv fiscal', yesNo(data.inactive)], ['Data inactivării', data.inactive_since], ['Data reactivării', data.reactivated_on],
    ['Data radierii', data.deregistered_on], ['Înscriere RO e-Factura', data.e_invoice_since],
  ];
  return <section className="min-w-0 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 text-sm">
    <div className="flex items-center gap-2 font-extrabold text-[#0B5F43]"><CheckCircle2 size={18} className="shrink-0" /> Date publice ANAF</div>
    <p className="mt-1 text-xs text-muted">Verificate la {formatDate(data.verified_on)}.</p>
    <div className="mt-3 flex flex-wrap gap-2">
      <span className="badge bg-white text-ink">Plătitor TVA · {yesNo(data.vat_registered)}</span>
      <span className="badge bg-white text-ink">RO e-Factura · {yesNo(data.e_invoice)}</span>
    </div>
    {data.inactive && <p className="mt-2 rounded-lg bg-red-50 p-2 text-sm font-bold text-red-700" role="alert">Contribuabil inactiv fiscal conform ANAF.</p>}
    <details className="mt-3 rounded-lg bg-white p-3">
      <summary className="cursor-pointer font-semibold text-cyanx">Vezi detaliile fiscale</summary>
      <dl className="mt-3 grid gap-2 sm:grid-cols-2">
        {rows.filter(([, value]) => value).map(([label, value]) => <div key={label} className="min-w-0"><dt className="text-xs text-muted">{label}</dt><dd className="break-words font-medium">{value}</dd></div>)}
      </dl>
    </details>
  </section>;
}
