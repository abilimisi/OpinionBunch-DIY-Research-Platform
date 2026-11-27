export type ResearchBriefFields = {
  title: string | null
  objective: string | null
  methodology: string | null
  target_audience: string | null
  geography: string | null
  sample_size: number | null
  incidence_rate: number | null
  loi_minutes: number | null
  timeline: string | null
  budget_range: string | null
  additional_requirements: string | null
}

export type ResearchBriefSection = {
  heading: string
  content: string
}

export type GeneratedResearchBrief = {
  title: string
  executive_summary: string
  sections: ResearchBriefSection[]
  client_confirmed_details: string[]
  proposed_items: string[]
  information_gaps: string[]
}

export type AssistantMessage = {
  role: 'user' | 'assistant'
  content: string
}

export type ResearchAssistantResponse = {
  session_id: string
  assistant_message: string
  extracted_fields: ResearchBriefFields
  missing_fields: string[]
  clarification_questions: string[]
  ready_for_review: boolean
}

export type ResearchAssistantStartResponse =
  ResearchAssistantResponse

export type ResearchAssistantMessageResponse =
  ResearchAssistantResponse

export type ResearchAssistantGenerateResponse = {
  session_id: string
  generated_brief: GeneratedResearchBrief
  brief_status: 'generated' | 'approved' | 'not_generated'
  brief_generated_at: string | null
  extracted_fields: ResearchBriefFields
  missing_fields: string[]
  clarification_questions: string[]
  ready_for_review: boolean
}

export type ResearchAssistantApproveResponse = {
  session_id: string
  generated_brief: GeneratedResearchBrief
  brief_status: 'approved'
  brief_approved_at: string | null
  approved: boolean
  message: string
}

export type ResearchAssistantSessionState = {
  session_id: string | null
  messages: AssistantMessage[]
  extracted_fields: ResearchBriefFields | null
  missing_fields: string[]
  clarification_questions: string[]
  ready_for_review: boolean
  generated_brief: GeneratedResearchBrief | null
  brief_status: 'not_generated' | 'generated' | 'approved'
  brief_generated_at: string | null
}

export interface SavedResearchSession {
  session_id: string;
  organization_id: string;
  title: string;
  brief_status: 'not_generated' | 'generated' | 'approved';
  ready_for_review: boolean;
  brief_generated_at: string | null;
  updated_at: string;
  created_at: string;
}

export interface SavedResearchSessionsResponse {
  organization_id: string;
  sessions: SavedResearchSession[];
  count: number;
}

export interface RetrievedResearchSession {
  session_id: string
  organization_id: string
  conversation: AssistantMessage[]
  extracted_fields: ResearchBriefFields
  missing_fields: string[]
  clarification_questions: string[]
  ready_for_review: boolean
  generated_brief: GeneratedResearchBrief | null
  brief_status: 'not_generated' | 'generated' | 'approved'
  brief_generated_at: string | null
  brief_approved_at: string | null
}