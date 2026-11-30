import { useEffect, useMemo, useState } from 'react'
import {
  Building2,
  CheckCircle2,
  Clock,
  Globe,
  ShieldCheck,
  Users,
  Save,
  RefreshCw,
} from 'lucide-react'
import { vendorsApi, type VendorProfile } from '../../../core/api/vendors'
import '../vendors.css'

type Props = {
  organizationId: string
  organizationName: string
  role: string
}

const arrayFields = [
  'respondent_types',
  'audience_segments',
  'industry_specialties',
  'countries',
  'regions',
  'cities',
  'languages',
  'recruitment_methods',
  'survey_modes',
  'supported_quota_dimensions',
  'quality_control_methods',
  'integrations',
] as const

type ArrayField = typeof arrayFields[number]

const fieldLabels: Record<ArrayField, string> = {
  respondent_types: 'Respondent types',
  audience_segments: 'Audience segments',
  industry_specialties: 'Industry specialties',
  countries: 'Countries',
  regions: 'Regions / states',
  cities: 'Cities',
  languages: 'Languages',
  recruitment_methods: 'Recruitment methods',
  survey_modes: 'Survey modes',
  supported_quota_dimensions: 'Supported quota dimensions',
  quality_control_methods: 'Quality control methods',
  integrations: 'Technology integrations',
}

const initialProfile: Partial<VendorProfile> = {
  company_description: '',
  website: '',
  contact_name: '',
  contact_email: '',
  contact_phone: '',
  declared_audience_size: 0,
  currently_available_capacity: 0,
  max_daily_completes: 0,
  typical_delivery_days: null,
  respondent_types: [],
  audience_segments: [],
  industry_specialties: [],
  countries: [],
  regions: [],
  cities: [],
  languages: [],
  recruitment_methods: [],
  survey_modes: [],
  supported_quota_dimensions: [],
  quality_control_methods: [],
  integrations: [],
}

function splitValues(value: string): string[] {
  return value
    .split(/[,;\n]/)
    .map(item => item.trim())
    .filter(Boolean)
}

function listValue(values?: string[]): string {
  return (values || []).join(', ')
}

function statusLabel(status?: string) {
  switch (status) {
    case 'verified':
      return 'Verified'
    case 'pending':
      return 'Verification pending'
    case 'rejected':
      return 'Verification rejected'
    default:
      return 'Not verified'
  }
}

export function VendorWorkspace({
  organizationId,
  organizationName,
  role,
}: Props) {
  const canEdit = ['owner', 'admin', 'manager'].includes(role.toLowerCase())

  const [profile, setProfile] = useState<Partial<VendorProfile>>(initialProfile)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [accuracyConfirmed, setAccuracyConfirmed] = useState(false)

  const loadProfile = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await vendorsApi.profile(organizationId)
      setProfile(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load vendor profile')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProfile()
  }, [organizationId])

  const completion = useMemo(() => {
    const checks = [
      Boolean(profile.legal_company_name?.trim()),
      Boolean(profile.company_type?.trim()),
      Boolean(profile.headquarters_address?.trim()),
      Boolean(profile.company_description?.trim()),
      Boolean(profile.website?.trim()),
      Boolean(profile.contact_name?.trim()),
      Boolean(profile.contact_email?.trim()),
      Boolean(profile.contact_phone?.trim()),
      Number(profile.declared_audience_size) > 0,
      Boolean(profile.respondent_types?.length),
      Boolean(profile.countries?.length),
      Boolean(profile.languages?.length),
      Boolean(profile.recruitment_methods?.length),
      Boolean(profile.survey_modes?.length),
      Boolean(profile.quality_control_methods?.length),
    ]

    return Math.round((checks.filter(Boolean).length / checks.length) * 100)
  }, [profile])

  const updateField = (field: string, value: string | number | null) => {
    setProfile(prev => ({ ...prev, [field]: value }))
  }

  const updateArrayField = (field: ArrayField, value: string) => {
    setProfile(prev => ({
      ...prev,
      [field]: splitValues(value),
    }))
  }

  const saveProfile = async () => {
    if (!canEdit) return

    setSaving(true)
    setError('')
    setNotice('')

    try {
      const payload = { ...profile }

      delete payload.id
      delete payload.organization_id
      delete payload.verification_status
      delete payload.verified_audience_size
      delete payload.verified_at
      delete payload.verification_notes
      delete payload.created_at
      delete payload.updated_at

      const updated = await vendorsApi.updateProfile(
        organizationId,
        payload
      )

      setProfile(updated)
      setNotice('Vendor profile saved successfully.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save profile')
    } finally {
      setSaving(false)
    }
  }

  const submitVerification = async () => {
    if (!canEdit) return

    setSubmitting(true)
    setError('')
    setNotice('')

    try {
      await vendorsApi.submitVerification(organizationId, accuracyConfirmed)
      await loadProfile()
      setNotice('Profile submitted for verification.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification submission failed')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <section className="vendor-workspace">
        <div className="vendor-loading">
          <RefreshCw size={18} className="vendor-spin" />
          Loading vendor workspace…
        </div>
      </section>
    )
  }

  return (
    <section className="vendor-workspace">
      <div className="vendor-heading">
        <div>
          <div className="eyebrow">VENDOR WORKSPACE</div>
          <h2>{organizationName}</h2>
          <p>
            Configure your research panel, recruitment capabilities and
            verification profile.
          </p>
        </div>
        <div className={`vendor-verification-badge ${profile.verification_status || 'unverified'}`}>
          <ShieldCheck size={16} />
          {statusLabel(profile.verification_status)}
        </div>
      </div>

      {error && <div className="error-box">{error}</div>}
      {notice && <div className="success-box">{notice}</div>}

      <div className="vendor-metrics">
        <article className="vendor-metric">
          <div className="vendor-metric-icon"><Users size={18} /></div>
          <span>Declared audience</span>
          <strong>{Number(profile.declared_audience_size || 0).toLocaleString()}</strong>
          <small>Respondents in your panel</small>
        </article>

        <article className="vendor-metric">
          <div className="vendor-metric-icon"><CheckCircle2 size={18} /></div>
          <span>Available capacity</span>
          <strong>{Number(profile.currently_available_capacity || 0).toLocaleString()}</strong>
          <small>Currently available</small>
        </article>

        <article className="vendor-metric">
          <div className="vendor-metric-icon"><Clock size={18} /></div>
          <span>Daily completes</span>
          <strong>{Number(profile.max_daily_completes || 0).toLocaleString()}</strong>
          <small>Maximum per day</small>
        </article>

        <article className="vendor-metric">
          <div className="vendor-metric-icon"><ShieldCheck size={18} /></div>
          <span>Profile completion</span>
          <strong>{completion}%</strong>
          <div className="vendor-progress">
            <div style={{ width: `${completion}%` }} />
          </div>
        </article>
      </div>

      {/* Company Identity */}
      <div className="vendor-section">
        <div className="vendor-section-title">
          <div className="vendor-section-icon">
            <Building2 size={18} />
          </div>
          <div>
            <h3>Company identity</h3>
            <p>
              Official business identity and registration details.
            </p>
          </div>
        </div>

        <div className="vendor-form-grid">
          <label>
            Company display name
            <input
              value={organizationName}
              disabled
              title="Managed through your organization settings"
            />
            <small>
              This is your organization's display name.
            </small>
          </label>

          <label>
            Legal company name
            <input
              disabled={!canEdit}
              value={profile.legal_company_name || ''}
              onChange={e =>
                updateField('legal_company_name', e.target.value)
              }
              placeholder="Registered legal company name"
            />
          </label>

          <label>
            Company type
            <select
              disabled={!canEdit}
              value={profile.company_type || ''}
              onChange={e =>
                updateField('company_type', e.target.value)
              }
            >
              <option value="">Select company type</option>
              <option value="Private Limited">Private Limited</option>
              <option value="Public Limited">Public Limited</option>
              <option value="LLP">Limited Liability Partnership (LLP)</option>
              <option value="Partnership">Partnership</option>
              <option value="Proprietorship">Sole Proprietorship</option>
              <option value="Non-Profit">Non-Profit / NGO</option>
              <option value="Other">Other</option>
            </select>
          </label>

          <label>
            Year founded
            <input
              type="number"
              min="1800"
              max={new Date().getFullYear()}
              disabled={!canEdit}
              value={profile.year_founded ?? ''}
              onChange={e =>
                updateField(
                  'year_founded',
                  e.target.value === '' ? null : Number(e.target.value)
                )
              }
              placeholder="e.g. 2018"
            />
          </label>

          <label>
            Employee size
            <select
              disabled={!canEdit}
              value={profile.employee_size || ''}
              onChange={e =>
                updateField('employee_size', e.target.value)
              }
            >
              <option value="">Select employee size</option>
              <option value="1-10">1–10 employees</option>
              <option value="11-50">11–50 employees</option>
              <option value="51-200">51–200 employees</option>
              <option value="201-500">201–500 employees</option>
              <option value="501-1000">501–1,000 employees</option>
              <option value="1000+">1,000+ employees</option>
            </select>
          </label>

          <label className="vendor-full">
            Headquarters address
            <textarea
              rows={3}
              disabled={!canEdit}
              value={profile.headquarters_address || ''}
              onChange={e =>
                updateField('headquarters_address', e.target.value)
              }
              placeholder="Building, street, city, state, country, postal code"
            />
          </label>

          <label>
            Registration type
            <select
              disabled={!canEdit}
              value={profile.registration_type || ''}
              onChange={e =>
                updateField('registration_type', e.target.value)
              }
            >
              <option value="">Select registration type</option>
              <option value="CIN">CIN</option>
              <option value="LLPIN">LLPIN</option>
              <option value="GSTIN">GSTIN</option>
              <option value="PAN">PAN</option>
              <option value="Udyam">Udyam Registration</option>
              <option value="Other">Other</option>
            </select>
          </label>

          <label>
            Registration number
            <input
              disabled={!canEdit}
              value={profile.registration_number || ''}
              onChange={e =>
                updateField('registration_number', e.target.value)
              }
              placeholder="Registration / identification number"
            />
          </label>
        </div>
      </div>

      <div className="vendor-section">
        <div className="vendor-section-title">
          <div className="vendor-section-icon"><Building2 size={18} /></div>
          <div>
            <h3>Company profile</h3>
            <p>Business information and primary contact details.</p>
          </div>
        </div>

        <div className="vendor-form-grid">
          <label className="vendor-full">
            Company description
            <textarea
              rows={4}
              disabled={!canEdit}
              value={profile.company_description || ''}
              onChange={e => updateField('company_description', e.target.value)}
              placeholder="Describe your company, panel and research capabilities."
            />
          </label>

          <label>
            Website
            <input
              disabled={!canEdit}
              value={profile.website || ''}
              onChange={e => updateField('website', e.target.value)}
              placeholder="https://yourcompany.com"
            />
          </label>

          <label>
            Contact person
            <input
              disabled={!canEdit}
              value={profile.contact_name || ''}
              onChange={e => updateField('contact_name', e.target.value)}
              placeholder="Full name"
            />
          </label>

          <label>
            Contact email
            <input
              type="email"
              disabled={!canEdit}
              value={profile.contact_email || ''}
              onChange={e => updateField('contact_email', e.target.value)}
              placeholder="contact@company.com"
            />
          </label>

          <label>
            Contact phone
            <input
              disabled={!canEdit}
              value={profile.contact_phone || ''}
              onChange={e => updateField('contact_phone', e.target.value)}
              placeholder="+91..."
            />
          </label>
        </div>
      </div>

      <div className="vendor-section">
        <div className="vendor-section-title">
          <div className="vendor-section-icon"><Users size={18} /></div>
          <div>
            <h3>Audience & capacity</h3>
            <p>Define the panel size and your current delivery capacity.</p>
          </div>
        </div>

        <div className="vendor-form-grid">
          <label>
            Declared audience size
            <input
              type="number"
              min="0"
              disabled={!canEdit}
              value={profile.declared_audience_size || 0}
              onChange={e => updateField('declared_audience_size', Number(e.target.value))}
            />
          </label>

          <label>
            Available capacity
            <input
              type="number"
              min="0"
              disabled={!canEdit}
              value={profile.currently_available_capacity || 0}
              onChange={e => updateField('currently_available_capacity', Number(e.target.value))}
            />
          </label>

          <label>
            Maximum daily completes
            <input
              type="number"
              min="0"
              disabled={!canEdit}
              value={profile.max_daily_completes || 0}
              onChange={e => updateField('max_daily_completes', Number(e.target.value))}
            />
          </label>

          <label>
            Typical delivery days
            <input
              type="number"
              min="1"
              disabled={!canEdit}
              value={profile.typical_delivery_days ?? ''}
              onChange={e => updateField(
                'typical_delivery_days',
                e.target.value === '' ? null : Number(e.target.value)
              )}
              placeholder="Number of days"
            />
          </label>
        </div>
      </div>

      <div className="vendor-section">
        <div className="vendor-section-title">
          <div className="vendor-section-icon"><Users size={18} /></div>
          <div>
            <h3>Audience & targeting</h3>
            <p>Use comma-separated values. You can enter multiple values.</p>
          </div>
        </div>

        <div className="vendor-form-grid">
          {([
            'respondent_types',
            'audience_segments',
            'industry_specialties',
          ] as ArrayField[]).map(field => (
            <label className="vendor-full" key={field}>
              {fieldLabels[field]}
              <textarea
                rows={2}
                disabled={!canEdit}
                value={listValue(profile[field])}
                onChange={e => updateArrayField(field, e.target.value)}
                placeholder="Enter values separated by commas"
              />
            </label>
          ))}
        </div>
      </div>

      <div className="vendor-section">
        <div className="vendor-section-title">
          <div className="vendor-section-icon"><Globe size={18} /></div>
          <div>
            <h3>Geography & languages</h3>
            <p>Define where you can recruit and which languages you support.</p>
          </div>
        </div>

        <div className="vendor-form-grid">
          {([
            'countries',
            'regions',
            'cities',
            'languages',
          ] as ArrayField[]).map(field => (
            <label key={field}>
              {fieldLabels[field]}
              <textarea
                rows={2}
                disabled={!canEdit}
                value={listValue(profile[field])}
                onChange={e => updateArrayField(field, e.target.value)}
                placeholder="Enter values separated by commas"
              />
            </label>
          ))}
        </div>
      </div>

      <div className="vendor-section">
        <div className="vendor-section-title">
          <div className="vendor-section-icon"><Building2 size={18} /></div>
          <div>
            <h3>Recruitment & capabilities</h3>
            <p>Describe your recruitment channels and research methods.</p>
          </div>
        </div>

        <div className="vendor-form-grid">
          {([
            'recruitment_methods',
            'survey_modes',
            'supported_quota_dimensions',
          ] as ArrayField[]).map(field => (
            <label className="vendor-full" key={field}>
              {fieldLabels[field]}
              <textarea
                rows={2}
                disabled={!canEdit}
                value={listValue(profile[field])}
                onChange={e => updateArrayField(field, e.target.value)}
                placeholder="Enter values separated by commas"
              />
            </label>
          ))}
        </div>
      </div>

      <div className="vendor-section">
        <div className="vendor-section-title">
          <div className="vendor-section-icon"><ShieldCheck size={18} /></div>
          <div>
            <h3>Quality & technology</h3>
            <p>Document your quality assurance and integrations.</p>
          </div>
        </div>

        <div className="vendor-form-grid">
          {([
            'quality_control_methods',
            'integrations',
          ] as ArrayField[]).map(field => (
            <label className="vendor-full" key={field}>
              {fieldLabels[field]}
              <textarea
                rows={3}
                disabled={!canEdit}
                value={listValue(profile[field])}
                onChange={e => updateArrayField(field, e.target.value)}
                placeholder="Enter values separated by commas"
              />
            </label>
          ))}
        </div>
      </div>

      <div className="vendor-section vendor-verification-section">
        <div className="vendor-section-title">
          <div className="vendor-section-icon"><ShieldCheck size={18} /></div>
          <div>
            <h3>Vendor verification</h3>
            <p>Submit your profile for platform verification.</p>
          </div>
        </div>

        <div className="vendor-verification-content">
          <div>
            <strong>{statusLabel(profile.verification_status)}</strong>
            <p>
              {profile.verification_status === 'verified'
                ? 'Your vendor profile has been verified by Opinion Bunch.'
                : profile.verification_status === 'pending'
                  ? 'Your profile has been submitted and is awaiting review.'
                  : profile.verification_status === 'rejected'
                    ? 'Your profile requires updates before it can be verified.'
                    : 'Complete the required profile information and submit it for verification.'}
            </p>
            {profile.verified_at && (
              <small>
                Verified on {new Date(profile.verified_at).toLocaleDateString()}
              </small>
            )}
          </div>

          <label className="vendor-accuracy-confirmation">
            <input
              type="checkbox"
              checked={accuracyConfirmed}
              onChange={e => setAccuracyConfirmed(e.target.checked)}
              disabled={!canEdit || submitting}
            />
            <span>
              I confirm that the information provided in this vendor profile
              is accurate and complete.
            </span>
          </label>

          <div className="vendor-verification-actions">
            {canEdit && profile.verification_status !== 'pending' &&
              profile.verification_status !== 'verified' && (
                <button
                  className="primary"
                  onClick={submitVerification}
                  disabled={submitting || completion < 75 || !accuracyConfirmed}
                  title={
                    !accuracyConfirmed
                      ? 'Confirm that your profile information is accurate'
                      : completion < 75
                        ? 'Complete your profile first'
                        : ''
                  }
                >
                  {submitting ? 'Submitting…' : 'Submit for verification'}
                </button>
              )}
          </div>
        </div>
      </div>

      {canEdit && (
        <div className="vendor-save-bar">
          <span>
            {completion}% profile completed
          </span>
          <button className="primary" onClick={saveProfile} disabled={saving}>
            <Save size={16} />
            {saving ? 'Saving…' : 'Save vendor profile'}
          </button>
        </div>
      )}

      {!canEdit && (
        <div className="vendor-readonly-note">
          You have read-only access to this vendor profile.
        </div>
      )}
    </section>
  )
}