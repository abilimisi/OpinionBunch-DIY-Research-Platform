export type User = { id: number; email: string; username: string; first_name: string; last_name: string; email_verified: boolean }
export type Organization = { id: string; name: string; slug: string; org_type: 'client'|'vendor'|'internal'; is_active: boolean; created_at: string }
export type Membership = { id: string; organization: Organization; role: string; status: string; joined_at: string }
export type OrgMember = { id: number|string; user_id: number; email: string; first_name: string; last_name: string; role: string; status: string; joined_at: string }
export type Invitation = { id: string; organization: string; organization_name: string; email: string; role: string; status: string; invited_by_email: string; expires_at: string; accepted_at: string|null; created_at: string }


export type ResearchRequest = { id:string; organization:string; organization_name:string; title:string; objective:string; methodology:string; target_audience:string; geography:string; sample_size:number; incidence_rate:number; loi_minutes:number; timeline:string; budget_range:string; additional_requirements:string; status:string; created_at:string; updated_at:string }
