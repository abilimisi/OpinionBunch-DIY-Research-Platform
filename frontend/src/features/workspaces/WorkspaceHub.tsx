import { Building2, BriefcaseBusiness, Users, Plus, ArrowRight } from 'lucide-react'
import type { Membership } from '../../core/api/types'
import './workspace-hub.css'

type WorkspaceHubProps = {
  memberships: Membership[]
  onOpenWorkspace: (membership: Membership) => void
  onCreateOrganization: () => void
}

export function WorkspaceHub({
  memberships,
  onOpenWorkspace,
  onCreateOrganization,
}: WorkspaceHubProps) {
  const clientWorkspaces = memberships.filter(
    membership => membership.organization.org_type === 'client'
  )

  const vendorWorkspaces = memberships.filter(
    membership => membership.organization.org_type === 'vendor'
  )

  const renderWorkspaceCard = (membership: Membership) => {
    const organization = membership.organization

    return (
      <button
        key={organization.id}
        className={`workspace-card workspace-card-${organization.org_type}`}
        onClick={() => onOpenWorkspace(membership)}
      >
        <div className="workspace-card-top">
          <div className={`workspace-icon ${organization.org_type}`}>
            {organization.org_type === 'client'
              ? <BriefcaseBusiness size={21} />
              : <Users size={21} />}
          </div>

          <span className={`workspace-type-badge ${organization.org_type}`}>
            {organization.org_type}
          </span>
        </div>

        <div className="workspace-card-content">
          <h3>{organization.name}</h3>
          <p>
            {organization.org_type === 'client'
              ? 'Research projects, requirements and vendors'
              : 'Audience panels, capabilities and research operations'}
          </p>
        </div>

        <div className="workspace-card-footer">
          <span>{membership.role}</span>

          <span className="workspace-open">
            Open workspace <ArrowRight size={15} />
          </span>
        </div>
      </button>
    )
  }

  return (
    <main className="workspace-hub">
      <header className="workspace-hub-header">
        <div>
          <span className="workspace-eyebrow">YOUR WORKSPACE</span>
          <h1>Welcome back</h1>
          <p>Choose an organization to continue your work.</p>
        </div>

        <button
          className="workspace-create-button"
          onClick={onCreateOrganization}
        >
          <Plus size={17} />
          Create organization
        </button>
      </header>

      <section className="workspace-group">
        <div className="workspace-group-heading">
          <div className="workspace-group-icon client">
            <BriefcaseBusiness size={19} />
          </div>

          <div>
            <h2>Client workspaces</h2>
            <p>Manage research projects and find research partners.</p>
          </div>

          <span className="workspace-count">
            {clientWorkspaces.length}
          </span>
        </div>

        {clientWorkspaces.length > 0 ? (
          <div className="workspace-grid">
            {clientWorkspaces.map(renderWorkspaceCard)}
          </div>
        ) : (
          <div className="workspace-empty">
            <Building2 size={22} />
            <h3>No client workspace yet</h3>
            <p>Create a client organization to start conducting research.</p>
          </div>
        )}
      </section>

      <section className="workspace-group">
        <div className="workspace-group-heading">
          <div className="workspace-group-icon vendor">
            <Users size={19} />
          </div>

          <div>
            <h2>Vendor workspaces</h2>
            <p>Manage your audience, capabilities and research operations.</p>
          </div>

          <span className="workspace-count">
            {vendorWorkspaces.length}
          </span>
        </div>

        {vendorWorkspaces.length > 0 ? (
          <div className="workspace-grid">
            {vendorWorkspaces.map(renderWorkspaceCard)}
          </div>
        ) : (
          <div className="workspace-empty">
            <Users size={22} />
            <h3>No vendor workspace yet</h3>
            <p>Create a vendor organization to offer research services.</p>
          </div>
        )}
      </section>
    </main>
  )
}