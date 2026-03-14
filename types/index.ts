export type IncidentType = 'injury' | 'near-miss' | 'property-damage' | 'environmental'
export type IncidentSeverity = 'minor' | 'moderate' | 'serious' | 'fatal'
export type IncidentStatus = 'reported' | 'investigating' | 'investigated' | 'closed'

export interface Profile {
  id: string
  email: string
  full_name: string | null
  plan: 'free' | 'pro' | 'enterprise'
  created_at: string
}

export interface Worksite {
  id: string
  owner_id: string
  name: string
  slug: string
  address: string | null
  city: string | null
  state: string | null
  industry: string | null
  annual_hours_worked: number
  is_active: boolean
  created_at: string
}

export interface Incident {
  id: string
  worksite_id: string
  reported_by_name: string | null
  incident_date: string
  incident_time: string | null
  location_on_site: string | null
  type: IncidentType
  severity: IncidentSeverity
  description: string
  status: IncidentStatus
  is_recordable: boolean | null
  created_at: string
  worksite?: Worksite
  investigation?: Investigation
  photos?: IncidentPhoto[]
}

export interface Investigation {
  id: string
  incident_id: string
  investigator_id: string | null
  root_cause: string | null
  corrective_actions: string | null
  notes: string | null
  recordability_determination: RecordabilityAnswers | null
  is_recordable: boolean | null
  recordability_reasoning: string | null
  investigated_at: string | null
  created_at: string
}

export interface RecordabilityAnswers {
  resulted_in_death: boolean | null
  days_away_from_work: boolean | null
  restricted_duty: boolean | null
  medical_treatment_beyond_first_aid: boolean | null
  loss_of_consciousness: boolean | null
  significant_injury_diagnosed: boolean | null
}

export interface IncidentPhoto {
  id: string
  incident_id: string
  storage_path: string
  url: string | null
  uploaded_at: string
}

export interface DashboardMetrics {
  total_incidents: number
  open_incidents: number
  near_misses: number
  recordable_incidents: number
  trir: number
  near_miss_ratio: number
}
