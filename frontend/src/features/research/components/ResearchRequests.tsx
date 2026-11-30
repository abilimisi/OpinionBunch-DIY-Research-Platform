import { useEffect, useRef, useState } from 'react';
import {
  Bot,
  FileText,
  Sparkles,
  ArrowRight,
  Search,
  SlidersHorizontal,
  Grid2X2,
  List,
  Layers,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import {
  researchAssistantApi,
} from '../api/researchAssistant';

import type {
  SavedResearchSession,
} from '../types/assistant';
import {
  researchApi,
  type ResearchRequest,
} from '../../../services/api';
import { ResearchAssistant } from './ResearchAssistant';
import './ResearchRequests.css';
import type { AIResearchBriefDetail } from './ResearchRequestDetail';

interface ResearchRequestsProps {
  organizationId: string;
  organizationName: string;
  onOpenRequest: (request: ResearchRequest) => void;
  onApprovedBrief: (brief: AIResearchBriefDetail) => void;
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
type ResearchLibraryItem = {
  id: string;
  source: 'ai' | 'manual';
  title: string;
  description: string;
  status: string;
  updatedAt: string;
  aiSession?: SavedResearchSession;
  manualRequest?: ResearchRequest;
};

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
  onOpenRequest,
  onApprovedBrief,
}: ResearchRequestsProps) {
  const [activeBuilder, setActiveBuilder] =
    useState<BuilderMode>('ai');

  const [showActiveBuilder, setShowActiveBuilder] =
    useState(false);

  const builderSectionRef = useRef<HTMLElement | null>(null);

  const [researchList, setResearchList] =
    useState<ResearchRequest[]>([]);

  const [aiResearchList, setAiResearchList] =
    useState<SavedResearchSession[]>([]);

  const [librarySearch, setLibrarySearch] = useState('');
  const [libraryFilter, setLibraryFilter] = useState('all');
  const [libraryView, setLibraryView] = useState<'grid' | 'list'>('grid');

  const [showLibraryFilters, setShowLibraryFilters] = useState(false);
  const [libraryStatusFilter, setLibraryStatusFilter] = useState('all');

  const [aiResearchBusy, setAiResearchBusy] =
    useState(false);

  const [aiResearchError, setAiResearchError] =
    useState('');

  const [researchBusy, setResearchBusy] = useState(false);
  const [researchMsg, setResearchMsg] = useState('');
  const [researchError, setResearchError] = useState('');

  const [researchForm, setResearchForm] =
    useState<ResearchForm>(initialResearchForm);

  const [selectedAISessionId, setSelectedAISessionId] = useState<string | null>(null);

 // AUTO-SCROLL TO ACTIVE RESEARCH BUILDER
  useEffect(() => {
    if (!showActiveBuilder) return;

    const timer = window.setTimeout(() => {
      builderSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 100);

    return () => window.clearTimeout(timer);
  }, [showActiveBuilder, activeBuilder]);

  const loadResearch = async () => {
    if (!organizationId) return;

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

  const loadAIResearch = async () => {
    if (!organizationId) return;

    setAiResearchBusy(true);
    setAiResearchError('');

    try {
      const response = await researchAssistantApi.listSessions(organizationId);
      setAiResearchList(response.sessions);
    } catch (err) {
      setAiResearchError(
        err instanceof Error
          ? err.message
          : 'Unable to load AI research sessions'
      );
    } finally {
      setAiResearchBusy(false);
    }
  };

  useEffect(() => {
    if (!organizationId) return;

    setAiResearchList([]);
    loadAIResearch();
  }, [organizationId]);

  const manualLibraryItems: ResearchLibraryItem[] =
    researchList.map((request) => {
      const normalizedStatus = String(request.status ?? '')
        .toLowerCase()
        .trim();

      return {
        id: String(request.id),
        source: 'manual',
        title: request.title,
        description: `${request.methodology} · N=${request.sample_size} · ${request.geography}`,
        status:
          normalizedStatus === 'approved'
            ? 'Approved'
            : normalizedStatus === 'draft'
              ? 'Draft'
              : request.status,
        updatedAt: request.created_at,
        manualRequest: request,
      };
    });

   // Only show AI research that the user explicitly saved as Draft
  // or that has been Approved.
  // Sessions that are not generated or are merely generated are hidden.
  const aiLibraryItems: ResearchLibraryItem[] =
    aiResearchList
      .filter(
        (session) =>
          session.brief_status === 'draft' ||
          session.brief_status === 'approved'
      )
      .map((session) => ({
        id: session.session_id,
        source: 'ai',
        title: session.title || 'Untitled AI Research',
        description: 'AI-assisted research brief',
        status: session.brief_status,
        updatedAt: session.updated_at,
        aiSession: session,
      }));

    const allLibraryItems = [
      ...aiLibraryItems,
      ...manualLibraryItems,
    ];

    const libraryCounts = {
      all: allLibraryItems.length,
      ai: allLibraryItems.filter((item) => item.source === 'ai').length,
      manual: allLibraryItems.filter((item) => item.source === 'manual').length,
      inProgress: allLibraryItems.filter((item) =>
        item.status.toLowerCase().includes('progress')
      ).length,
      approved: allLibraryItems.filter(
        (item) => item.status.toLowerCase() === 'approved'
      ).length,
      drafts: allLibraryItems.filter(
        (item) => item.status.toLowerCase() === 'draft'
      ).length,
    };

    const filteredLibraryItems = allLibraryItems.filter((item) => {
      const searchTerm = librarySearch.toLowerCase().trim();

      const matchesSearch =
        item.title.toLowerCase().includes(searchTerm) ||
        item.description.toLowerCase().includes(searchTerm);

      const matchesCategory =
        libraryFilter === 'all' ||
        (libraryFilter === 'manual' && item.source === 'manual') ||
        (libraryFilter === 'ai' && item.source === 'ai') ||
        (libraryFilter === 'drafts' &&
          item.status.toLowerCase() === 'draft') ||
        (libraryFilter === 'in-progress' &&
          item.status.toLowerCase().includes('progress')) ||
        (libraryFilter === 'approved' &&
          item.status.toLowerCase() === 'approved');

      const matchesStatus =
        libraryStatusFilter === 'all' ||
        item.status.toLowerCase() === libraryStatusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });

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

      await loadResearch();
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

        {/* RESEARCH CREATION CARDS */}
        <div className="research-creation-cards">
          {/* AI ASSISTED BUILDER */}
          <article className="research-creation-card ai">
            <div className="research-creation-card-main">
              <div className="research-creation-card-icon ai">
                <Bot size={24} />
              </div>

              <div className="research-creation-card-content">
                <div className="research-creation-card-title-row">
                  <h3>AI-Assisted Builder</h3>

                  <span className="research-creation-recommended">
                    <Sparkles size={11} />
                    Recommended
                  </span>
                </div>

                <p>
                  Build a complete research brief through a smart
                  conversation with AI. Describe your idea and let
                  AI help structure your research requirements.
                </p>

                <button
                  type="button"
                  className="research-creation-card-action ai"
                  onClick={() => {
                    setSelectedAISessionId(null);
                    setActiveBuilder('ai');
                    setShowActiveBuilder(true);
                  }}
                >
                  <span>Start with AI</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>

            <div className="research-creation-card-decoration ai">
              <Sparkles size={30} />
            </div>
          </article>

          {/* MANUAL BUILDER */}
          <article className="research-creation-card manual">
            <div className="research-creation-card-main">
              <div className="research-creation-card-icon manual">
                <FileText size={24} />
              </div>

              <div className="research-creation-card-content">
                <div className="research-creation-card-title-row">
                  <h3>Manual Builder</h3>
                </div>

                <p>
                  Define your research requirements step by step
                  using a structured form. Maintain full control
                  over every research specification.
                </p>

                <button
                  type="button"
                  className="research-creation-card-action manual"
                onClick={() => {
                  setSelectedAISessionId(null);
                  setActiveBuilder('manual');
                  setShowActiveBuilder(true);
                }}
                >
                  <span>Create Manually</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>

            <div className="research-creation-card-decoration manual">
              <FileText size={30} />
            </div>
          </article>
        </div>

      </section>

      {/* RESEARCH LIBRARY */}
      <section className="research-requests-list-section research-library-section">
        {/* LIBRARY HEADER */}
        <div className="research-library-header">
          <div className="research-library-heading-main">
            <div className="research-library-heading-icon">
              <Layers size={21} />
            </div>

            <div>
              <h2>Your Research Library</h2>
              <p>
                All your research requests, whether created with AI or manually.
              </p>
            </div>
          </div>

          {/* TOOLBAR */}
          <div className="research-library-header-controls">
            <div className="research-library-search-wrapper">
              <Search size={17} />

              <input
                type="search"
                className="research-library-search"
                placeholder="Search research by title, objective, or keyword..."
                value={librarySearch}
                onChange={(event) => setLibrarySearch(event.target.value)}
              />
            </div>

            <button
              type="button"
              className={`research-library-filter-button ${
                showLibraryFilters ? 'active' : ''
              }`}
              onClick={() => setShowLibraryFilters((previous) => !previous)}
            >
              <SlidersHorizontal size={15} />
              <span>Filter</span>
            </button>

            <div className="research-library-view-toggle">
              <button
                type="button"
                title="Grid view"
                aria-label="Grid view"
                className={libraryView === 'grid' ? 'active' : ''}
                onClick={() => setLibraryView('grid')}
              >
                <Grid2X2 size={17} />
              </button>

              <button
                type="button"
                title="List view"
                aria-label="List view"
                className={libraryView === 'list' ? 'active' : ''}
                onClick={() => setLibraryView('list')}
              >
                <List size={17} />
              </button>
            </div>
          </div>
        </div>

        {/* CATEGORY TABS */}
        <div className="research-library-category-tabs">
          {[
            {
              value: 'all',
              label: 'All Research',
              count: libraryCounts.all,
              icon: <Layers size={17} />,
            },
            {
              value: 'ai',
              label: 'AI Created',
              count: libraryCounts.ai,
              icon: <Bot size={17} />,
            },
            {
              value: 'manual',
              label: 'Manual Created',
              count: libraryCounts.manual,
              icon: <FileText size={17} />,
            },
            {
              value: 'in-progress',
              label: 'In Progress',
              count: libraryCounts.inProgress,
              icon: <Clock size={17} />,
            },
            {
              value: 'approved',
              label: 'Approved',
              count: libraryCounts.approved,
              icon: <CheckCircle2 size={17} />,
            },
            {
              value: 'drafts',
              label: 'Drafts',
              count: libraryCounts.drafts,
              icon: <FileText size={17} />,
            },
          ].map((tab) => (
            <button
              key={tab.value}
              type="button"
              className={`research-library-category-tab ${
                libraryFilter === tab.value ? 'active' : ''
              }`}
              onClick={() => setLibraryFilter(tab.value)}
            >
              <span className="research-library-category-icon">
                {tab.icon}
              </span>

              <span className="research-library-category-label">
                {tab.label}
              </span>

              <span className="research-library-category-count">
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* ADDITIONAL STATUS FILTER */}
        {showLibraryFilters && (
          <div className="research-library-extra-filters">
            <label htmlFor="research-library-status-filter">
              Filter by status
            </label>

            <select
              id="research-library-status-filter"
              value={libraryStatusFilter}
              onChange={(event) => setLibraryStatusFilter(event.target.value)}
            >
              <option value="all">All statuses</option>
              <option value="draft">Draft</option>
              <option value="approved">Approved</option>
              <option value="in progress">In Progress</option>
            </select>

            <button
              type="button"
              onClick={() => {
                setLibraryStatusFilter('all');
                setLibraryFilter('all');
                setLibrarySearch('');
              }}
            >
              Clear filters
            </button>
          </div>
        )}

        {/* LOADING / ERROR */}
        {aiResearchError && (
          <div className="research-library-error">
            {aiResearchError}
          </div>
        )}

        {/* EMPTY / LOADING STATE */}
        {(researchBusy || aiResearchBusy) &&
        allLibraryItems.length === 0 ? (
          <div className="research-library-empty">
            <div className="research-library-empty-icon">
              <Layers size={22} />
            </div>

            <h3>Loading your research library</h3>
            <p>Your research requests are being loaded.</p>
          </div>
        ) : filteredLibraryItems.length === 0 ? (
          <div className="research-library-empty">
            <div className="research-library-empty-icon">
              <Search size={22} />
            </div>

            <h3>No research found</h3>

            <p>
              {librarySearch || libraryFilter !== 'all' ||
              libraryStatusFilter !== 'all'
                ? 'Try changing your search or filters.'
                : 'Your research briefs will appear here once you create them.'}
            </p>
          </div>
        ) : (
          /* RESEARCH CARDS */
          <div
            className={`research-library-cards ${
              libraryView === 'grid'
                ? 'grid-view'
                : 'list-view'
            }`}
          >
            {filteredLibraryItems.map((item) => (
              <article
                className="research-library-card research-item-clickable"
                key={`${item.source}-${item.id}`}
                role="button"
                tabIndex={0}
                aria-label={`Open research request: ${item.title}`}
                onClick={() => {
                  if (item.source === 'manual' && item.manualRequest) {
                    onOpenRequest(item.manualRequest);
                  } else if (item.source === 'ai' && item.aiSession) {
                    setSelectedAISessionId(item.aiSession.session_id);
                    setActiveBuilder('ai');
                    setShowActiveBuilder(true);
                  }
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();

                    if (item.source === 'manual' && item.manualRequest) {
                      onOpenRequest(item.manualRequest);
                   } else if (item.source === 'ai' && item.aiSession) {
                      setSelectedAISessionId(item.aiSession.session_id);
                      setActiveBuilder('ai');
                      setShowActiveBuilder(true);
                    }
                  }
                }}
              >
                {/* CARD BADGES */}
                <div className="research-library-card-top">
                  <span
                    className={`research-library-source-badge ${item.source}`}
                  >
                    {item.source === 'ai' ? 'AI Built' : 'Manual'}
                  </span>

                  <span
                    className={`research-library-status-badge ${
                      item.status.toLowerCase().replace(/\s+/g, '-')
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                {/* CARD TITLE */}
                <div className="research-library-card-title-row">
                  <div
                    className={`research-library-card-icon ${item.source}`}
                  >
                    {item.source === 'ai' ? (
                      <Bot size={20} />
                    ) : (
                      <FileText size={20} />
                    )}
                  </div>

                  <h3>{item.title}</h3>
                </div>

                {/* DESCRIPTION */}
                <p className="research-library-card-description">
                  {item.description}
                </p>

                {/* DATE */}
                <div className="research-library-card-date">
                  <Clock size={15} />

                  <span>
                    {item.status.toLowerCase() === 'approved'
                      ? 'Approved: '
                      : 'Updated: '}

                    {new Date(item.updatedAt).toLocaleDateString(
                      'en-IN',
                      {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      }
                    )}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

               {/* ACTIVE BUILDER WORKSPACE */}
        {showActiveBuilder && (
          <section
            ref={builderSectionRef}
            className="research-active-builder"
          >
            <div className="research-active-builder-header">
              <div>
                <span className="research-requests-eyebrow">
                  {activeBuilder === 'ai'
                    ? 'AI-ASSISTED RESEARCH'
                    : 'MANUAL RESEARCH'}
                </span>

                <h2>
                  {activeBuilder === 'ai'
                    ? 'AI Research Builder'
                    : 'Manual Research Builder'}
                </h2>

                <p>
                  {activeBuilder === 'ai'
                    ? 'Build your research brief through an AI-guided conversation.'
                    : 'Complete the research requirements using the structured form.'}
                </p>
              </div>

              <button
                type="button"
                className="research-active-builder-close"
                onClick={() => setShowActiveBuilder(false)}
              >
                Close Builder
              </button>
            </div>

            {/* AI BUILDER */}
            {activeBuilder === 'ai' && (
              <div className="research-active-builder-content">
             <ResearchAssistant
                organizationId={organizationId}
                onApproved={onApprovedBrief}
                onSaved={loadAIResearch}
                selectedSessionId={selectedAISessionId}
                autoStart={!selectedAISessionId}
              />
              </div>
            )}

            {/* MANUAL BUILDER */}
            {activeBuilder === 'manual' && (
              <div className="research-active-builder-content">
                <div className="research-requests-manual-heading">
                  <div className="research-requests-section-icon manual">
                    <FileText size={18} />
                  </div>

                  <div>
                    <h3>Manual Research Request Builder</h3>

                    <p>
                      Complete the fields below to create your research brief.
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
        )}

    
    </div>
  );
}