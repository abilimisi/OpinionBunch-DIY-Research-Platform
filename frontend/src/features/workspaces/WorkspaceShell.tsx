import { useState } from 'react';
import {
  ArrowLeft,
  LayoutDashboard,
  Search,
  FolderKanban,
  Users,
  FileText,
  Building2,
  Settings,
  ShieldCheck,
  PanelsTopLeft,
  Target,
  BriefcaseBusiness,
} from 'lucide-react';
import type { Membership } from '../../services/api';
import './workspace-shell.css';
import { ClientOverview } from './ClientOverview';
import { ResearchRequests } from '../research/components/ResearchRequests';
import type { ResearchRequest } from '../../services/api';
import { ResearchRequestDetail } from '../research/components/ResearchRequestDetail';
import type { AIResearchBriefDetail } from '../research/components/ResearchRequestDetail';
import { VendorWorkspace } from '../vendors/components/VendorWorkspace';

interface WorkspaceShellProps {
  membership: Membership;
  onBackToHub: () => void;
}

export function WorkspaceShell({
  membership,
  onBackToHub,
}: WorkspaceShellProps) {
  const organization = membership.organization;
  const isClient = organization.org_type === 'client';
  const workspaceType = isClient ? 'Client' : 'Vendor';

  const [activePage, setActivePage] = useState('Overview');
  const [selectedResearchRequest, setSelectedResearchRequest] =
    useState<ResearchRequest | null>(null);

  const [selectedAIResearchBrief, setSelectedAIResearchBrief] =
    useState<AIResearchBriefDetail | null>(null);

  const clientNavigation = [
    { label: 'Overview', icon: LayoutDashboard },
    { label: 'Research Requests', icon: Search },    { label: 'Projects', icon: FolderKanban },
    { label: 'Vendors', icon: BriefcaseBusiness },
    { label: 'Reports', icon: FileText },
    { label: 'Team', icon: Users },
    { label: 'Settings', icon: Settings },
  ];

  const vendorNavigation = [
    { label: 'Overview', icon: LayoutDashboard },
    { label: 'Company Profile', icon: Building2 },
    { label: 'Audience & Panels', icon: PanelsTopLeft },
    { label: 'Capabilities', icon: Target },
    { label: 'Quality & Compliance', icon: ShieldCheck },
    { label: 'Opportunities', icon: BriefcaseBusiness },
    { label: 'Team', icon: Users },
    { label: 'Settings', icon: Settings },
  ];

  const navigation = isClient ? clientNavigation : vendorNavigation;

  return (
    <div className="workspace-shell">
      <aside className="workspace-sidebar">
        <div className="workspace-brand">
          <div className="workspace-brand-mark">OB</div>
          <div>
            <strong>Opinion Bunch</strong>
            <small>Research Marketplace</small>
          </div>
        </div>

        <div className={`workspace-type-label ${isClient ? 'client' : 'vendor'}`}>
          {workspaceType} workspace
        </div>

        <div className="workspace-organization">
          <div className="workspace-org-icon">
            <Building2 size={18} />
          </div>

          <div className="workspace-org-info">
            <strong>{organization.name}</strong>
            <small>{membership.role}</small>
          </div>
        </div>

        <nav className="workspace-navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                className={`workspace-nav-item ${
                  activePage === item.label ? 'active' : ''
                }`}
                onClick={() => setActivePage(item.label)}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="workspace-sidebar-bottom">
          <button
            className="workspace-back-button"
            onClick={onBackToHub}
          >
            <ArrowLeft size={17} />
            <span>Back to Workspace Hub</span>
          </button>
        </div>
      </aside>

      <main className="workspace-main">
        <header className="workspace-topbar">
          <div>
            <span className="workspace-breadcrumb">
              {workspaceType} Workspace
            </span>
            <h1>{activePage}</h1>
          </div>

          <div className="workspace-topbar-org">
            <span className={`workspace-org-badge ${isClient ? 'client' : 'vendor'}`}>
              {workspaceType}
            </span>
            <strong>{organization.name}</strong>
          </div>
        </header>

        <div className="workspace-page-content">
        {isClient && selectedResearchRequest ? (
          <ResearchRequestDetail
            type="manual"
            request={selectedResearchRequest}
            onBack={() => setSelectedResearchRequest(null)}
          />
        ) : isClient && selectedAIResearchBrief ? (
          <ResearchRequestDetail
            type="ai"
            brief={selectedAIResearchBrief}
            onBack={() => setSelectedAIResearchBrief(null)}
          />
        ) : activePage === 'Overview' ? (
          isClient ? (
            <ClientOverview
              organizationName={organization.name}
              onNavigate={setActivePage}
            />
          ) : (
            <>
              <section className="workspace-welcome">
                <div className="workspace-welcome-icon">
                  <Building2 size={24} />
                </div>

                <div>
                  <span className="workspace-eyebrow">
                    VENDOR WORKSPACE
                  </span>

                  <h2>Welcome to {organization.name}</h2>

                  <p>
                    Your vendor workspace is ready. Manage your company profile,
                    audiences, capabilities and research operations from one place.
                  </p>
                </div>
              </section>

              <div className="workspace-overview-grid">
                <article className="workspace-overview-card">
                  <span>Workspace</span>
                  <strong>Vendor</strong>
                  <small>Organization type</small>
                </article>

                <article className="workspace-overview-card">
                  <span>Organization</span>
                  <strong>{organization.name}</strong>
                  <small>Current workspace</small>
                </article>

                <article className="workspace-overview-card">
                  <span>Your role</span>
                  <strong>{membership.role}</strong>
                  <small>Organization access</small>
                </article>
              </div>
            </>
          )
        ) : isClient && activePage === 'Research Requests' ? (
        <ResearchRequests
          organizationId={organization.id}
          organizationName={organization.name}
          onOpenRequest={(request) => {
            setSelectedAIResearchBrief(null);
            setSelectedResearchRequest(request);
          }}
          onApprovedBrief={(brief) => {
            setSelectedResearchRequest(null);
            setSelectedAIResearchBrief(brief);
          }}
        />
            <ResearchRequests
                organizationId={organization.id}
                organizationName={organization.name}
            />
        ) : !isClient && activePage === 'Company Profile' ? (
            <VendorWorkspace
                organizationId={organization.id}
                organizationName={organization.name}
                role={membership.role}
            />
        ) : (
          <section className="workspace-placeholder">
            <div className="workspace-placeholder-icon">
              {(() => {
                const navigationItem = navigation.find(
                  (item) => item.label === activePage
                );

                if (!navigationItem) return null;

                const Icon = navigationItem.icon;

                return <Icon size={24} />;
              })()}
            </div>

            <span className="workspace-eyebrow">
              WORKSPACE MODULE
            </span>

            <h2>{activePage}</h2>

            <p>
              This module will be implemented in the upcoming development phase.
            </p>

            <div className="workspace-placeholder-status">
              <span className="workspace-status-dot" />
              Module planned
            </div>
          </section>
        )}
        </div>
      </main>
    </div>
  );
}
