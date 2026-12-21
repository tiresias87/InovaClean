export type Role = 'admin' | 'manager' | 'agent' | 'team_lead' | 'employee';

export interface User {
  id: number;
  full_name: string;
  email: string;
  role: Role;
  is_active: boolean;
}

export interface Location {
  id: number;
  client_id: number;
  name: string;
  address: string;
  city?: string;
  county?: string;
  is_primary: boolean;
}

export interface AnafCompanyData {
  cui: string;
  company_name: string;
  verified_on: string;
  billing_address?: string | null;
  city?: string | null;
  county?: string | null;
  postal_code?: string | null;
  country?: string | null;
  registered_address?: string | null;
  registered_city?: string | null;
  registered_county?: string | null;
  registered_postal_code?: string | null;
  registered_country?: string | null;
  phone?: string | null;
  fax?: string | null;
  registration_number?: string | null;
  caen_code?: string | null;
  registration_status?: string | null;
  registration_date?: string | null;
  authorization_act?: string | null;
  legal_form?: string | null;
  ownership_form?: string | null;
  organisation_form?: string | null;
  fiscal_authority?: string | null;
  iban?: string | null;
  vat_registered?: boolean | null;
  vat_on_collection?: boolean | null;
  inactive?: boolean | null;
  inactive_since?: string | null;
  reactivated_on?: string | null;
  deregistered_on?: string | null;
  split_vat?: boolean | null;
  e_invoice?: boolean | null;
  e_invoice_since?: string | null;
}

export interface AnafLookupResult {
  company: AnafCompanyData | null;
  existing_client: Client | null;
}

export interface Client {
  id: number;
  company_name: string;
  cui?: string;
  billing_address?: string;
  contact_person?: string;
  phone?: string;
  email?: string;
  status: string;
  assigned_agent_id?: number;
  anaf_data?: AnafCompanyData | null;
  locations: Location[];
}

export interface Opportunity {
  id: number;
  client_id: number;
  location_id?: number;
  assigned_agent_id?: number;
  title: string;
  description?: string;
  value_estimate: number;
  status: string;
  next_follow_up_date?: string;
}

export interface Product {
  id: number;
  name: string;
  code: string;
  standard_price: number;
  stock_quantity: number;
  unit: string;
}

export interface OrderItem {
  product_id: number;
  quantity: number;
  unit_price: number;
  line_total: number;
}

export interface Order {
  id: number;
  client_id: number;
  location_id?: number;
  created_by_id: number;
  status: string;
  total_value: number;
  notes?: string;
  items: OrderItem[];
}

export interface ServiceJob {
  id: number;
  client_id: number;
  location_id?: number;
  assigned_team_id?: number;
  title: string;
  service_type?: string;
  scheduled_start: string;
  scheduled_end: string;
  status: string;
  notes?: string;
  employee_assignments: ServiceAssignment[];
}

export interface ServiceAssignment {
  id: number;
  employee_id: number;
  assigned_by_id: number;
  employee: Pick<User, 'id' | 'full_name' | 'email'>;
}

export interface ServiceAssignmentRequest {
  id: number;
  service_job_id: number;
  employee_id: number;
  reason: string;
  status: string;
  reviewed_by_id?: number;
  reviewed_at?: string;
  employee: Pick<User, 'id' | 'full_name' | 'email'>;
}

export interface VehicleReminder {
  id: number;
  vehicle_id: number;
  type: 'itp' | 'asigurare' | 'rovinieta' | 'revizie' | 'alta';
  title?: string | null;
  due_date: string;
  due_km?: number | null;
  amount?: number | string | null;
  repeat?: string | null;
  notify_days_before: number;
  is_completed: boolean;
  notes?: string | null;
}

export interface Vehicle {
  id: number;
  name: string;
  license_plate: string;
  brand?: string | null;
  model?: string | null;
  year?: number | null;
  current_km: number;
  itp_expiry_date?: string | null;
  insurance_expiry_date?: string | null;
  rovinieta_expiry_date?: string | null;
  service_expiry_date?: string | null;
  notes?: string | null;
  photo_url?: string | null;
  photo_thumb?: string | null;
  status: string;
  reminders: VehicleReminder[];
}

export interface QuoteResult {
  benchmark_total: number;
  lines_total: number;
  offer_without_vat: number;
  equivalent_days: number;
  labor_cost: number;
  variable_equipment_cost: number;
  total_consumables: number;
  transport_cost: number;
  extra_cost: number;
  gross_fixed_costs: number;
  net_fixed_costs: number;
  daily_overhead: number;
  allocated_overhead: number;
  daily_depreciation: number;
  allocated_depreciation: number;
  base_cost: number;
  risk_cost: number;
  internal_cost: number;
  variable_rate: number;
  variable_cost: number;
  recommended_price: number;
  break_even_price: number;
  operational_profit: number;
  company_tax: number;
  net_profit: number;
  real_net_margin: number;
  vat_value: number;
  total_client: number;
  cash_after_dividends: number;
  margin_status: string;
  warnings: string[];
}

export type QuoteStatus = 'ciorna' | 'trimisa' | 'acceptata' | 'respinsa' | 'programata';

export interface Quote {
  id: number;
  client_id: number;
  client_name?: string | null;
  location_id?: number | null;
  title: string;
  service_type?: string | null;
  status: QuoteStatus;
  number?: string | null;
  valid_until?: string | null;
  notes?: string | null;
  service_job_id?: number | null;
  offer_without_vat: number | string;
  total_client: number | string;
  internal_cost: number | string;
  net_profit: number | string;
  real_net_margin: number | string;
  margin_status: string;
  input_data: Record<string, unknown>;
  result_data: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}
