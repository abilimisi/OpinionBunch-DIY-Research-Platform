import { request } from './http'

export type VendorProfile = {
  id: string
  organization_id: string
  // Company identity
  legal_company_name: string
  company_type: string
  year_founded: number | null
  employee_size: string
  headquarters_address: string
  registration_type: string
  registration_number: string

  company_description: string
  website: string
  contact_name: string
  contact_email: string
  contact_phone: string

  declared_audience_size: number
  currently_available_capacity: number
  max_daily_completes: number
  typical_delivery_days: number | null

  respondent_types: string[]
  audience_segments: string[]
  industry_specialties: string[]

  countries: string[]
  regions: string[]
  cities: string[]
  languages: string[]

  recruitment_methods: string[]
  survey_modes: string[]
  supported_quota_dimensions: string[]

  quality_control_methods: string[]
  integrations: string[]

  verification_status: 'unverified' | 'pending' | 'verified' | 'rejected'
  verified_audience_size: number | null
  verified_at: string | null
  verification_notes: string

  created_at: string
  updated_at: string
}

export type VendorProfileUpdate = Omit<
  VendorProfile,
  | 'id'
  | 'organization_id'
  | 'verification_status'
  | 'verified_audience_size'
  | 'verified_at'
  | 'verification_notes'
  | 'created_at'
  | 'updated_at'
>

export type VendorVerificationSubmit = {
  confirm_information_accuracy: boolean
}

export const vendorsApi = {
  profile: (organizationId: string) =>
    request<VendorProfile>(
      `/organizations/${organizationId}/vendor-profile/`,
      {},
      true
    ),

  updateProfile: (
    organizationId: string,
    body: Partial<VendorProfileUpdate>
  ) =>
    request<VendorProfile>(
      `/organizations/${organizationId}/vendor-profile/`,
      {
        method: 'PATCH',
        body: JSON.stringify(body),
      },
      true
    ),

  submitVerification: (
    organizationId: string,
    confirmInformationAccuracy: boolean
  ) =>
    request<{
      message: string
      verification_status: 'pending'
      submitted_at: string
    }>(
      `/organizations/${organizationId}/vendor-profile/submit-verification/`,
      {
        method: 'POST',
        body: JSON.stringify({
          confirm_information_accuracy: confirmInformationAccuracy,
        }),
      },
      true
    ),
}