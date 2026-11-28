
import {
  Search,
  FolderKanban,
  BriefcaseBusiness,
  FileText,
  Plus,
  ArrowRight,
  Sparkles,
  Activity,
} from 'lucide-react';
import './client-overview.css';

interface ClientOverviewProps {
  organizationName: string;
  onNavigate: (page: string) => void;
}

export function ClientOverview({
  organizationName,
  onNavigate,
}: ClientOverviewProps) {
  const quickActions = [
    {
      title: 'Create Research Request',
      description: 'Start a new research brief with your requirements.',
      icon: Plus,
      page: 'Research Requests',
      accent: 'blue',
    },
    {
      title: 'Explore Vendors',
      description: 'Discover research providers for your requirements.',
      icon: BriefcaseBusiness,
      page: 'Vendors',
      accent: 'purple',
    },
    {
      title: 'View Projects',
      description: 'Manage your research projects and progress.',
      icon: FolderKanban,
      page: 'Projects',
      accent: 'green',
    },
    {
      title: 'Research Assistant',
      description: 'Use AI to structure and refine your research brief.',
      icon: Sparkles,
      page: 'Research Assistant',
      accent: 'orange',
    },
  ];

  return (
    <div className="client-overview">
      <section className="client-overview-welcome">
        <div className="client-overview-welcome-content">
          <span className="client-overview-eyebrow">
            CLIENT WORKSPACE
          </span>

          <h2>Welcome back</h2>

          <p>
            Manage your research activities for{' '}
            <strong>{organizationName}</strong> from one place.
          </p>
        </div>

        <div className="client-overview-welcome-visual">
          <div className="client-overview-visual-circle">
            <Search size={34} />
          </div>
        </div>
      </section>

      <section className="client-overview-stats">
        <div className="client-overview-stat">
          <div className="client-overview-stat-icon blue">
            <FileText size={18} />
          </div>

          <div>
            <span>Research Requests</span>
            <strong>—</strong>
            <small>Backend data integration pending</small>
          </div>
        </div>

        <div className="client-overview-stat">
          <div className="client-overview-stat-icon green">
            <FolderKanban size={18} />
          </div>

          <div>
            <span>Active Projects</span>
            <strong>—</strong>
            <small>Backend data integration pending</small>
          </div>
        </div>

        <div className="client-overview-stat">
          <div className="client-overview-stat-icon purple">
            <BriefcaseBusiness size={18} />
          </div>

          <div>
            <span>Vendors</span>
            <strong>—</strong>
            <small>Backend data integration pending</small>
          </div>
        </div>

        <div className="client-overview-stat">
          <div className="client-overview-stat-icon orange">
            <Activity size={18} />
          </div>

          <div>
            <span>Deliverables</span>
            <strong>—</strong>
            <small>Backend data integration pending</small>
          </div>
        </div>
      </section>

      <section className="client-overview-section">
        <div className="client-overview-section-heading">
          <div>
            <h3>Quick actions</h3>
            <p>Start working on your research activities.</p>
          </div>
        </div>

        <div className="client-overview-actions">
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <button
                key={action.title}
                className="client-overview-action-card"
                onClick={() => onNavigate(action.page)}
              >
                <div
                  className={`client-overview-action-icon ${action.accent}`}
                >
                  <Icon size={20} />
                </div>

                <div className="client-overview-action-content">
                  <h4>{action.title}</h4>
                  <p>{action.description}</p>
                </div>

                <ArrowRight
                  size={17}
                  className="client-overview-action-arrow"
                />
              </button>
            );
          })}
        </div>
      </section>

      <section className="client-overview-section">
        <div className="client-overview-section-heading">
          <div>
            <h3>Recent research</h3>
            <p>Your latest research requests will appear here.</p>
          </div>

          <button
            className="client-overview-text-button"
            onClick={() => onNavigate('Research Requests')}
          >
            Create research
            <ArrowRight size={14} />
          </button>
        </div>

        <div className="client-overview-empty-state">
          <div className="client-overview-empty-icon">
            <FileText size={24} />
          </div>

          <h4>No research requests yet</h4>

          <p>
            Once you create research requests, they will appear here
            for quick access.
          </p>

          <button
            className="client-overview-primary-button"
            onClick={() => onNavigate('Research Requests')}
          >
            <Plus size={16} />
            Create your first research request
          </button>
        </div>
      </section>

      <section className="client-overview-section">
        <div className="client-overview-section-heading">
          <div>
            <h3>Recent activity</h3>
            <p>Updates and activity across your workspace.</p>
          </div>
        </div>

        <div className="client-overview-activity-empty">
          <Activity size={18} />

          <span>
            Activity will appear here as you begin working in your
            workspace.
          </span>
        </div>
      </section>
    </div>
  );
}
