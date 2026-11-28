
import { useEffect, useState } from 'react';
import { Bot, FileText } from 'lucide-react';
import {
  researchApi,
  type ResearchRequest,
} from '../../../services/api';
import { ResearchAssistant } from './ResearchAssistant';
import './ResearchRequests.css';

interface ResearchRequestsProps {
  organizationId: string;
  organizationName: string;
}

interface ResearchForm {
  title: string;
  objective: string;
  methodology: string;
  target_audience: string;
  geography: string;
  sample_size: number;
  incidence_rate: number;
  loi_minutes: number;
  timeline: string;
  budget_range: string;
  additional_requirements: string;
}

type BuilderMode = 'ai' | 'manual';

const initialResearchForm: ResearchForm = {
  title: '',
  objective: '',
  methodology: 'Online survey',
  target_audience: '',
  geography: '',
  sample_size: 500,
  incidence_rate: 50,
  loi_minutes: 10,
  timeline: '',
  budget_range: '',
  additional_requirements: '',
};

export function ResearchRequests({
  organizationId,
  organizationName,
}: ResearchRequestsProps) {
  const [activeBuilder, setActiveBuilder] =
    useState<BuilderMode>('ai');

  const [researchList, setResearchList] =
    useState<ResearchRequest[]>([]);

  const [researchBusy, setResearchBusy] = useState(false);
  const [researchMsg, setResearchMsg] = useState('');
  const [researchError, setResearchError] = useState('');

  const [researchForm, setResearchForm] =
    useState<ResearchForm>(initialResearchForm);

  const loadResearch = async () => {
    setResearchBusy(true);
    setResearchError('');

    try {
      const requests = await researchApi.list(organizationId);
      setResearchList(requests);
    } catch (err) {
      setResearchError(
        err instanceof Error
          ? err.message
          : 'Unable to load research requests'
      );
    } finally {
      setResearchBusy(false);
    }
  };

  useEffect(() => {
    setResearchList([]);
    setResearchMsg('');
    setResearchError('');
    loadResearch();
  }, [organizationId]);

  const updateField = <K extends keyof ResearchForm>(
    field: K,
    value: ResearchForm[K]
  ) => {
    setResearchForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const saveResearchRequest = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setResearchBusy(true);
    setResearchError('');
    setResearchMsg('');

    try {
      await researchApi.create({
        ...researchForm,
        organization: organizationId,
      });

      setResearchMsg('Research request saved as Draft.');
      setResearchForm(initialResearchForm);

      const requests = await researchApi.list(organizationId);
      setResearchList(requests);
    } catch (err) {
      setResearchError(
        err instanceof Error
          ? err.message
          : 'Could not save research request'
      );
    } finally {
      setResearchBusy(false);
    }
  };

  return (
    <div className="research-requests-page">
      {/* PAGE HEADER */}
      <header className="research-requests-heading">
        <div>
          <span className="research-requests-eyebrow">
            CLIENT RESEARCH
          </span>

          <h1>Research Requests</h1>

          <p>
            Create, structure and manage research requests for{' '}
            <strong>{organizationName}</strong>.
          </p>
        </div>
      </header>

      {/* FEEDBACK */}
      {researchError && (
        <div className="error-box">
          {researchError}
        </div>
      )}

      {researchMsg && (
        <div className="success-box">
          {researchMsg}
        </div>
      )}

      {/* BUILDER SECTION */}
      <section className="research-requests-builder-section">
        <div className="research-requests-builder-intro">
          <div>
            <span className="research-requests-eyebrow">
              CREATE RESEARCH
            </span>

            <h2>Start a research request</h2>

            <p>
              Choose how you want to build your research brief.
            </p>
          </div>
        </div>

        {/* BUILDER SWITCHER */}
        <div
          className="research-requests-builder-tabs"
          role="tablist"
          aria-label="Research builder type"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeBuilder === 'ai'}
            className={`research-requests-builder-tab ${
              activeBuilder === 'ai' ? 'active' : ''
            }`}
            onClick={() => setActiveBuilder('ai')}
          >
            <div className="research-requests-tab-icon ai">
              <Bot size={19} />
            </div>

            <div className="research-requests-tab-content">
              <strong>AI-assisted builder</strong>
              <span>
                Build your research brief through conversation
              </span>
            </div>

            <span className="research-requests-tab-indicator" />
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeBuilder === 'manual'}
            className={`research-requests-builder-tab ${
              activeBuilder === 'manual' ? 'active' : ''
            }`}
            onClick={() => setActiveBuilder('manual')}
          >
            <div className="research-requests-tab-icon manual">
              <FileText size={19} />
            </div>

            <div className="research-requests-tab-content">
              <strong>Manual builder</strong>
              <span>
                Enter your research requirements directly
              </span>
            </div>

            <span className="research-requests-tab-indicator" />
          </button>
        </div>

        {/* AI BUILDER */}
        <div
        className="research-requests-builder-content"
        role="tabpanel"
        hidden={activeBuilder !== 'ai'}
        >
        <ResearchAssistant
            organizationId={organizationId}
        />
        </div>

        {/* MANUAL BUILDER */}
        {activeBuilder === 'manual' && (
          <div
            className="research-requests-builder-content"
            role="tabpanel"
            hidden={activeBuilder !== 'manual'}
          >
            <div className="research-requests-manual-heading">
              <div className="research-requests-section-icon manual">
                <FileText size={18} />
              </div>

              <div>
                <h3>Manual Research Request Builder</h3>

                <p>
                  Complete the fields below to create your
                  research brief.
                </p>
              </div>
            </div>

            <form
              className="research-form"
              onSubmit={saveResearchRequest}
            >
              <label>
                Research title

                <input
                  required
                  value={researchForm.title}
                  onChange={(event) =>
                    updateField('title', event.target.value)
                  }
                  placeholder="e.g. Consumer attitudes towards electric vehicles"
                />
              </label>

              <label>
                Research objective

                <textarea
                  required
                  rows={3}
                  value={researchForm.objective}
                  onChange={(event) =>
                    updateField('objective', event.target.value)
                  }
                  placeholder="What business decision will this research support?"
                />
              </label>

              <div className="form-row">
                <label>
                  Methodology

                  <select
                    value={researchForm.methodology}
                    onChange={(event) =>
                      updateField(
                        'methodology',
                        event.target.value
                      )
                    }
                  >
                    <option>Online survey</option>
                    <option>CATI</option>
                    <option>IDI</option>
                    <option>FGD</option>
                    <option>CLT</option>
                    <option>Mixed methodology</option>
                    <option>Other</option>
                  </select>
                </label>

                <label>
                  Geography

                  <input
                    required
                    value={researchForm.geography}
                    onChange={(event) =>
                      updateField('geography', event.target.value)
                    }
                    placeholder="India / cities / regions"
                  />
                </label>
              </div>

              <label>
                Target audience

                <textarea
                  required
                  rows={2}
                  value={researchForm.target_audience}
                  onChange={(event) =>
                    updateField(
                      'target_audience',
                      event.target.value
                    )
                  }
                  placeholder="Who should be interviewed? Include demographics or screening criteria."
                />
              </label>

              <div className="form-row three-columns">
                <label>
                  Sample size (N)

                  <input
                    type="number"
                    min="1"
                    max="1000000"
                    required
                    value={researchForm.sample_size}
                    onChange={(event) =>
                      updateField(
                        'sample_size',
                        Number(event.target.value)
                      )
                    }
                  />
                </label>

                <label>
                  Incidence rate (%)

                  <input
                    type="number"
                    min="1"
                    max="100"
                    required
                    value={researchForm.incidence_rate}
                    onChange={(event) =>
                      updateField(
                        'incidence_rate',
                        Number(event.target.value)
                      )
                    }
                  />
                </label>

                <label>
                  LOI (minutes)

                  <input
                    type="number"
                    min="1"
                    max="240"
                    required
                    value={researchForm.loi_minutes}
                    onChange={(event) =>
                      updateField(
                        'loi_minutes',
                        Number(event.target.value)
                      )
                    }
                  />
                </label>
              </div>

              <div className="form-row">
                <label>
                  Timeline

                  <input
                    value={researchForm.timeline}
                    onChange={(event) =>
                      updateField('timeline', event.target.value)
                    }
                    placeholder="e.g. 3 weeks from launch"
                  />
                </label>

                <label>
                  Budget range

                  <input
                    value={researchForm.budget_range}
                    onChange={(event) =>
                      updateField(
                        'budget_range',
                        event.target.value
                      )
                    }
                    placeholder="Optional"
                  />
                </label>
              </div>

              <label>
                Additional requirements

                <textarea
                  rows={2}
                  value={researchForm.additional_requirements}
                  onChange={(event) =>
                    updateField(
                      'additional_requirements',
                      event.target.value
                    )
                  }
                  placeholder="Quota, language, deliverables, quality requirements..."
                />
              </label>

              <button
                type="submit"
                className="primary"
                disabled={researchBusy}
              >
                {researchBusy
                  ? 'Saving...'
                  : 'Save research request as draft'}
              </button>
            </form>
          </div>
        )}
      </section>

      {/* MANUAL RESEARCH REQUESTS */}
      <section className="research-requests-list-section">
        <div className="research-requests-list-heading">
          <div>
            <span className="research-requests-eyebrow">
              YOUR WORK
            </span>

            <h2>Your research requests</h2>

            <p>
              Saved manual research briefs for this organization.
            </p>
          </div>

          <span className="research-requests-count">
            {researchList.length}
          </span>
        </div>

        {researchBusy && researchList.length === 0 ? (
          <p className="muted">
            Loading research requests...
          </p>
        ) : researchList.length === 0 ? (
          <div className="research-requests-empty">
            <FileText size={24} />

            <h3>No manual research requests yet</h3>

            <p>
              Research requests created using the manual builder
              will appear here.
            </p>
          </div>
        ) : (
          <div className="research-requests-list">
            {researchList.map((request) => (
              <article
                className="research-item"
                key={request.id}
              >
                <div>
                  <strong>{request.title}</strong>

                  <p>
                    {request.methodology} · N={request.sample_size} ·{' '}
                    {request.geography}
                  </p>

                  <small>
                    {new Date(
                      request.created_at
                    ).toLocaleString()}
                  </small>
                </div>

                <span className="invite-status">
                  {request.status}
                </span>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
