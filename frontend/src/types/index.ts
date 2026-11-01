export interface User {
  id: string;
  email: string;
  username: string;
  full_name: string;
  is_active: boolean;
  preferences: TravelPreferences;
}

export interface TravelPreferences {
  travel_style: string[];
  pace: string;
  budget_tier: string;
  interests: string[];
  dietary_restrictions: string[];
  accessibility_needs: string[];
  preferred_transport: string[];
  currency: string;
}

export interface LocationRef {
  name: string;
  display_name?: string;
  lat: number;
  lng: number;
  country?: string;
  osm_id?: string;
}

export interface MustVisitConstraint {
  name: string;
  lat?: number;
  lng?: number;
  priority: number;
  notes?: string;
}

export interface Trip {
  id: string;
  owner_id: string;
  owner_name?: string;
  title: string;
  description?: string;
  status: 'draft' | 'upcoming' | 'active' | 'completed' | 'archived';
  origin: LocationRef;
  destinations: LocationRef[];
  start_date: string;
  end_date: string;
  duration_days: number;
  travelers_count: number;
  adults_count: number;
  children_count: number;
  total_budget: number;
  currency: string;
  accommodation_type: string;
  travel_style: string[];
  interests: string[];
  preferred_transport: string[];
  pace: string;
  dietary_requirements: string[];
  accessibility_needs: string[];
  must_visit_places: MustVisitConstraint[];
  excluded_places: string[];
  invitation_token?: string;
  current_itinerary_id?: string;
  created_at: string;
  updated_at: string;
}

export interface ProvenanceRecord {
  source_provider: string;
  source_name?: string;
  source_url?: string;
  retrieval_timestamp: string;
  verification_status: 'verified' | 'retrieved' | 'estimated' | 'user_provided' | 'unavailable';
  confidence: number;
  known_limitations?: string;
}

export interface ItineraryActivity {
  id: string;
  place_id?: string;
  title: string;
  category: string;
  location: { lat: number; lng: number };
  address?: string;
  start_time: string;
  end_time: string;
  duration_minutes: number;
  cost_amount: number;
  cost_currency: string;
  price_status: 'verified' | 'retrieved' | 'estimated' | 'user_provided' | 'unavailable';
  is_mandatory: boolean;
  is_must_visit?: boolean;
  sequence_order?: number;
  slot?: string;
  place?: { id?: string; name: string; category?: string; lat?: number; lng?: number };
  is_weather_sensitive: boolean;
  indoor_alternative_available: boolean;
  source_url?: string;
  notes?: string;
  provenance?: ProvenanceRecord;
}

export interface RouteLeg {
  origin_name: string;
  destination_name: string;
  mode: string;
  distance_meters: number;
  duration_seconds: number;
  geometry?: string;
  provenance?: ProvenanceRecord;
}

export interface DayPlan {
  day_number: number;
  date: string;
  theme?: string;
  weather_summary?: string;
  temperature_high_c?: number;
  temperature_low_c?: number;
  precipitation_chance_pct?: number;
  weather?: {
    summary?: string;
    temperature_c?: number;
    high_temp?: number;
    low_temp?: number;
    precipitation_probability?: number;
    is_historical_average?: boolean;
  };
  activities: ItineraryActivity[];
  legs: RouteLeg[];
  route_legs?: any[];
  estimated_day_cost: number;
  total_travel_time_seconds: number;
  total_travel_distance_meters: number;
  total_distance_meters?: number;
}

export interface ValidationFinding {
  severity: 'critical' | 'warning' | 'info';
  rule_code: string;
  code?: string;
  message: string;
  day_number?: number;
  activity_id?: string;
  details?: Record<string, any>;
}

export interface AccommodationOption {
  name: string;
  category: string;
  estimated_nightly_rate: number;
  total_estimated_cost: number;
  currency: string;
  address: string;
  lat: number;
  lng: number;
  booking_search_url: string;
  provenance_note: string;
}

export interface TransportOption {
  mode: string;
  estimated_daily_cost: number;
  total_estimated_cost: number;
  currency: string;
  summary: string;
  booking_or_info_url: string;
}

export interface Itinerary {
  id: string;
  trip_id: string;
  version: number;
  title: string;
  summary: string;
  total_cost: number;
  currency: string;
  days: DayPlan[];
  accommodation_options?: AccommodationOption[];
  transport_options?: TransportOption[];
  validation_findings: ValidationFinding[];
  is_feasible: boolean;
  created_at: string;
  updated_at: string;
}

export interface CategoryEstimate {
  category: string;
  amount: number;
  per_person: number;
  per_day: number;
  price_status: string;
  is_fixed: boolean;
  description?: string;
}

export interface BudgetAnalysis {
  trip_id: string;
  total_budget: number;
  total_estimated_cost: number;
  cost_per_person: number;
  cost_per_day: number;
  remaining_budget: number;
  utilization_percentage: number;
  currency: string;
  categories: Record<string, CategoryEstimate>;
  potential_savings: number;
  actual_spending_total: number;
  actual_remaining_budget: number;
  over_budget: boolean;
}

export interface Expense {
  id: string;
  trip_id: string;
  user_id: string;
  user_name?: string;
  category: string;
  amount: number;
  currency: string;
  date: string;
  title: string;
  notes?: string;
  created_at: string;
}

export interface GroupMember {
  id: string;
  trip_id: string;
  user_id: string;
  username: string;
  email: string;
  full_name: string;
  role: 'owner' | 'editor' | 'viewer';
  joined_at: string;
}

export interface ActivityVoteSummary {
  activity_id: string;
  upvotes: number;
  downvotes: number;
  score: number;
  user_voted?: number;
}

export interface TripComment {
  id: string;
  trip_id: string;
  user_id: string;
  user_name: string;
  content: string;
  day_number?: number;
  activity_id?: string;
  created_at: string;
}

export interface AgentEvent {
  id: string;
  run_id: string;
  agent_type: string;
  status: 'pending' | 'running' | 'completed' | 'partially_completed' | 'failed' | 'skipped';
  message: string;
  data_sources: string[];
  duration_ms: number;
  timestamp: string;
}

export interface AgentRun {
  id: string;
  trip_id: string;
  workflow_stage: string;
  status: 'pending' | 'running' | 'completed' | 'partially_completed' | 'failed' | 'skipped';
  started_at: string;
  completed_at?: string;
  events: AgentEvent[];
  findings: ValidationFinding[];
  retry_count: number;
  is_feasible: boolean;
}

export interface PackingItem {
  id: string;
  name: string;
  category: 'clothing' | 'weather_gear' | 'toiletries_health' | 'documents_tech' | 'specialty';
  is_packed: boolean;
  is_essential: boolean;
  recommended_qty: number;
  notes?: string;
  reason?: string;
}

export interface PackingListResponse {
  trip_id: string;
  destination: string;
  season_or_weather: string;
  total_items: number;
  packed_items: number;
  categories: Record<string, PackingItem[]>;
  custom_tips: string[];
  created_at: string;
  updated_at: string;
}

export interface CulturalEtiquetteRule {
  category: string;
  title: string;
  description: string;
  is_strict: boolean;
  tip?: string;
}

export interface CulinaryHighlight {
  name: string;
  type: string;
  description: string;
  recommended_locality?: string;
  dietary: string;
  safety_tip?: string;
}

export interface TransitGuidance {
  mode: string;
  tip: string;
  payment_method: string;
  safety_note?: string;
}

export interface UsefulPhrase {
  phrase: string;
  meaning: string;
  pronunciation?: string;
  usage?: string;
}

export interface HeritageGuideResponse {
  trip_id: string;
  destination: string;
  overview: string;
  etiquette_rules: CulturalEtiquetteRule[];
  culinary_highlights: CulinaryHighlight[];
  transit_guidance: TransitGuidance[];
  useful_phrases: UsefulPhrase[];
  emergency_contacts: Record<string, string>;
  created_at: string;
}

export interface MemberBalance {
  user_id: string;
  user_name: string;
  total_paid: number;
  total_owed: number;
  net_balance: number;
}

export interface DebtSettlement {
  from_user_id: string;
  from_user_name: string;
  to_user_id: string;
  to_user_name: string;
  amount: number;
  currency: string;
  upi_payee_vpa?: string;
  upi_link?: string;
  is_settled: boolean;
  settled_at?: string;
}

export interface GroupSplitLedger {
  trip_id: string;
  currency: string;
  total_group_spending: number;
  member_balances: Record<string, MemberBalance>;
  settlements: DebtSettlement[];
  computed_at: string;
}

export interface DaySafetyAdvisory {
  day_number: number;
  date: string;
  heat_index_c: number;
  uv_level: string;
  peak_uv_window: string;
  recommended_outdoor_windows: string[];
  indoor_recommendation?: string;
  precipitation_risk: string;
  hydration_liters: number;
  advisory_notes: string[];
}

export interface TripWeatherAdvisoryResponse {
  trip_id: string;
  destination: string;
  season_summary: string;
  comfort_score: number;
  days_advisories: DaySafetyAdvisory[];
  general_recommendations: string[];
  created_at: string;
}


export interface EmergencyHelpline {
  service: string;
  number: string;
  coverage: string;
  description: string;
}

export interface VoucherStop {
  day_number: number;
  start_time: string;
  end_time: string;
  title: string;
  category: string;
  cost_inr: number;
  location_name: string;
  notes?: string;
}

export interface TravelVoucherData {
  voucher_code: string;
  trip_id: string;
  title: string;
  origin: string;
  destinations: string[];
  start_date: string;
  end_date: string;
  duration_days: number;
  travelers_count: number;
  total_budget_inr: number;
  total_planned_cost_inr: number;
  stops: VoucherStop[];
  emergency_helplines: EmergencyHelpline[];
  heat_safety_advisory?: string;
  cultural_etiquette_highlights: string[];
  plain_text_whatsapp_summary: string;
}
