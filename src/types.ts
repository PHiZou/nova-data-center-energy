export interface Facility {
  id: string;
  operator: string;
  name: string;
  campus: string;
  lat: number;
  lng: number;
  county: string;
  capacity_mw: number;
  status: 'operational' | 'under_construction' | 'planned';
  year_opened: number;
  cooling_type: string;
  water_source: string;
}

export interface DemandDataPoint {
  year: number;
  data_center_demand_mw: number;
  other_virginia_demand_mw: number;
  total_virginia_demand_mw: number;
  dc_share_pct: number;
  facilities_connected_ytd: number;
  mw_connected_ytd: number;
  avg_request_size_mw: number;
  connection_queue_gw: number;
  avg_wait_years: number;
  projected?: boolean;
}

export interface EnergyMixItem {
  year: number;
  source: string;
  label: string;
  generation_gwh: number;
  share_pct: number;
  co2_tons: number;
  trend: string;
  color: string;
}

export interface WaterDataPoint {
  month: string;
  dc_water_mgd: number;
  dc_water_peak_mgd: number;
  potomac_flow_mgd: number;
  dc_share_consumptive_pct: number;
  temperature_avg_f: number;
}

export interface FinancialDataPoint {
  fiscal_year: number;
  county: string;
  dc_personal_property_tax: number;
  dc_total_revenue: number;
  dc_share_general_fund_pct: number;
  residential_tax_rate: number;
  cost_per_dollar_revenue: number;
  general_fund_total: number;
}

export interface QueueItem {
  id: string;
  name: string;
  operator: string;
  county: string;
  requested_mw: number;
  approved_mw: number;
  status: 'approved' | 'pending' | 'constrained' | 'paused';
  request_date: string;
  expected_connection: string;
  wait_years: number;
}

export interface Company {
  operator: string;
  facilities_count: number;
  total_capacity_mw: number;
  loudoun_mw: number;
  prince_william_mw: number;
  fairfax_mw: number;
  other_mw: number;
  color: string;
  pipeline_mw: number;
}

export interface AppData {
  facilities: Facility[];
  demand: DemandDataPoint[];
  energyMix: EnergyMixItem[];
  water: WaterDataPoint[];
  financial: FinancialDataPoint[];
  queue: QueueItem[];
  companies: Company[];
  topology: unknown;
}
