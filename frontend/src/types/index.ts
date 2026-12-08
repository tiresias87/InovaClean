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

export interface Vehicle {
  id: number;
  name: string;
  license_plate: string;
  brand?: string;
  model?: string;
  current_km: number;
  itp_expiry_date?: string;
  insurance_expiry_date?: string;
  rovinieta_expiry_date?: string;
  service_expiry_date?: string;
  status: string;
  reminders: { id: number; type: string; due_date: string; is_completed: boolean }[];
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
