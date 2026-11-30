
import { useState } from 'react';
import {
  ArrowLeft,
  FileText,
  Target,
  Users,
  MapPin,
  Calendar,
  Clock,
  Wallet,
  Activity,
  ClipboardList,
  History,
  ChevronRight,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

import type { ResearchRequest } from '../../../services/api';
import type {
  GeneratedResearchBrief,
  ResearchBriefFields,
} from '../types/assistant';

import './ResearchRequestDetail.css';

export type AIResearchBriefDetail = {
  sessionId: string;
  organizationId: string;
  title: string;
  generatedBrief: GeneratedResearchBrief;
  extractedFields: ResearchBriefFields;
  briefStatus: 'draft' | 'approved';
  approvedAt: string | null;
};

type ResearchRequestDetailProps = {
  onBack: () => void;
} & (
  | {
      type: 'manual';
      request: ResearchRequest;
    }
  | {
      type: 'ai';
      brief: AIResearchBriefDetail;
    }
);

type DetailTab = 'overview' | 'specifications' | 'activity';

function formatDate(value?: string | null) {
  if (!value) return 'Not available';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function getStatusClass(status: string) {
  return status
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/_/g, '-');
}

export function ResearchRequestDetail(props: ResearchRequestDetailProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');

  const isAI = props.type === 'ai';

  const manualRequest = props.type === 'manual' ? props.request : null;
  const aiBrief = props.type === 'ai' ? props.brief : null;

  const title = isAI
    ? aiBrief!.generatedBrief.title || aiBrief!.title
    : manualRequest!.title;

  const methodology = isAI
    ? aiBrief!.extractedFields.methodology
    : manualRequest!.methodology;

  const sampleSize = isAI
    ? aiBrief!.extractedFields.sample_size
    : manualRequest!.sample_size;

  const geography = isAI
    ? aiBrief!.extractedFields.geography
    : manualRequest!.geography;

  const timeline = isAI
    ? aiBrief!.extractedFields.timeline
    : manualRequest!.timeline;

  const status = isAI
    ? aiBrief!.briefStatus
    : manualRequest!.status;

  const tabs = [
    {
      id: 'overview' as const,
      label: 'Overview',
      icon: FileText,
    },
    {
      id: 'specifications' as const,
      label: 'Specifications',
      icon: ClipboardList,
    },
    {
      id: 'activity' as const,
      label: 'Activity',
      icon: History,
    },
  ];

  return (
    <div className="research-detail-page">
      {/* BACK NAVIGATION */}
      <button
        type="button"
        className="research-detail-back"
        onClick={props.onBack}
      >
        <ArrowLeft size={16} />
        <span>Back to Research Requests</span>
      </button>

      {/* HEADER */}
      <section className="research-detail-header">
        <div className="research-detail-header-main">
          <div className="research-detail-header-top">
            <span className="research-detail-eyebrow">
              {isAI ? 'AI RESEARCH BRIEF' : 'RESEARCH REQUEST'}
            </span>

            <span
              className={`research-detail-status ${getStatusClass(status)}`}
            >
              {status}
            </span>
          </div>

          <h1>{title}</h1>

          <p className="research-detail-subtitle">
            {isAI
              ? 'Review your AI-generated research brief, approved details and research specifications.'
              : 'Review your research brief, requirements and request information.'}
          </p>

          <div className="research-detail-meta">
            <span>
              <FileText size={14} />
              {isAI
                ? `AI Session ${aiBrief!.sessionId}`
                : `Request #${manualRequest!.id}`}
            </span>

            <span>
              <Calendar size={14} />
              {isAI
                ? aiBrief!.briefStatus === 'approved'
                  ? `Approved ${formatDate(aiBrief!.approvedAt)}`
                  : 'Draft saved'
                : `Created ${formatDate(manualRequest!.created_at)}`}
            </span>
          </div>
        </div>

        <div className="research-detail-header-icon">
          {isAI ? <Sparkles size={28} /> : <ClipboardList size={28} />}
        </div>
      </section>

      {/* SUMMARY CARDS */}
      <section className="research-detail-summary-grid">
        <article className="research-detail-summary-card">
          <div className="research-detail-summary-icon blue">
            <Target size={18} />
          </div>

          <div>
            <span>Methodology</span>
            <strong>{methodology || 'Not specified'}</strong>
          </div>
        </article>

        <article className="research-detail-summary-card">
          <div className="research-detail-summary-icon green">
            <Users size={18} />
          </div>

          <div>
            <span>Target Sample</span>
            <strong>
              {sampleSize
                ? `${sampleSize.toLocaleString()} respondents`
                : 'Not specified'}
            </strong>
          </div>
        </article>

        <article className="research-detail-summary-card">
          <div className="research-detail-summary-icon purple">
            <MapPin size={18} />
          </div>

          <div>
            <span>Geography</span>
            <strong>{geography || 'Not specified'}</strong>
          </div>
        </article>

        <article className="research-detail-summary-card">
          <div className="research-detail-summary-icon orange">
            <Clock size={18} />
          </div>

          <div>
            <span>Timeline</span>
            <strong>{timeline || 'Not scheduled'}</strong>
          </div>
        </article>
      </section>

      {/* DETAIL NAVIGATION */}
      <section className="research-detail-workspace">
        <nav
          className="research-detail-tabs"
          aria-label="Research request sections"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;

            return (
              <button
                key={tab.id}
                type="button"
                className={`research-detail-tab ${
                  activeTab === tab.id ? 'active' : ''
                }`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={16} />
                <span>{tab.label}</span>

                {activeTab === tab.id && (
                  <span className="research-detail-tab-indicator" />
                )}
              </button>
            );
          })}
        </nav>

        {/* OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="research-detail-content">
            {isAI ? (
              <>
                {/* AI EXECUTIVE SUMMARY */}
                <section className="research-detail-section">
                  <div className="research-detail-section-heading">
                    <div className="research-detail-section-icon blue">
                      <Sparkles size={18} />
                    </div>

                    <div>
                      <h2>Executive summary</h2>
                      <p>
                        Summary of the saved AI research brief.
                      </p>
                    </div>
                  </div>

                  <div className="research-detail-text-card">
                    {aiBrief!.generatedBrief.executive_summary ||
                      'No executive summary available.'}
                  </div>
                </section>

                {/* GENERATED BRIEF SECTIONS */}
                {aiBrief!.generatedBrief.sections.map((section, index) => (
                  <section
                    className="research-detail-section"
                    key={`${section.heading}-${index}`}
                  >
                    <div className="research-detail-section-heading">
                      <div className="research-detail-section-icon purple">
                        <FileText size={18} />
                      </div>

                      <div>
                        <h2>{section.heading}</h2>
                        <p>Section from the saved research brief.</p>
                      </div>
                    </div>

                    <div className="research-detail-text-card">
                      {section.content}
                    </div>
                  </section>
                ))}

                {/* CONFIRMED DETAILS */}
                {aiBrief!.generatedBrief.client_confirmed_details.length > 0 && (
                  <section className="research-detail-section">
                    <div className="research-detail-section-heading">
                      <div className="research-detail-section-icon green">
                        <CheckCircle2 size={18} />
                      </div>

                      <div>
                        <h2>Client-confirmed details</h2>
                        <p>Details confirmed during the AI conversation.</p>
                      </div>
                    </div>

                    <div className="research-detail-text-card">
                      {aiBrief!.generatedBrief.client_confirmed_details.map(
                        (item, index) => (
                          <p key={index}>• {item}</p>
                        ),
                      )}
                    </div>
                  </section>
                )}

                {/* PROPOSED ITEMS */}
                {aiBrief!.generatedBrief.proposed_items.length > 0 && (
                  <section className="research-detail-section">
                    <div className="research-detail-section-heading">
                      <div className="research-detail-section-icon blue">
                        <ClipboardList size={18} />
                      </div>

                      <div>
                        <h2>Proposed items</h2>
                        <p>Items proposed during brief preparation.</p>
                      </div>
                    </div>

                    <div className="research-detail-text-card">
                      {aiBrief!.generatedBrief.proposed_items.map(
                        (item, index) => (
                          <p key={index}>• {item}</p>
                        ),
                      )}
                    </div>
                  </section>
                )}

                {/* INFORMATION GAPS */}
                {aiBrief!.generatedBrief.information_gaps.length > 0 && (
                  <section className="research-detail-section">
                    <div className="research-detail-section-heading">
                      <div className="research-detail-section-icon purple">
                        <Activity size={18} />
                      </div>

                      <div>
                        <h2>Information gaps</h2>
                        <p>Items that may need clarification later.</p>
                      </div>
                    </div>

                    <div className="research-detail-text-card">
                      {aiBrief!.generatedBrief.information_gaps.map(
                        (item, index) => (
                          <p key={index}>• {item}</p>
                        ),
                      )}
                    </div>
                  </section>
                )}
              </>
            ) : (
              <>
                {/* MANUAL OBJECTIVE */}
                <section className="research-detail-section">
                  <div className="research-detail-section-heading">
                    <div className="research-detail-section-icon blue">
                      <Target size={18} />
                    </div>

                    <div>
                      <h2>Research objective</h2>
                      <p>
                        What this research is intended to understand.
                      </p>
                    </div>
                  </div>

                  <div className="research-detail-text-card">
                    {manualRequest!.objective ||
                      'No research objective provided.'}
                  </div>
                </section>

                {/* MANUAL AUDIENCE */}
                <section className="research-detail-section">
                  <div className="research-detail-section-heading">
                    <div className="research-detail-section-icon green">
                      <Users size={18} />
                    </div>

                    <div>
                      <h2>Target audience</h2>
                      <p>Who should participate in this research.</p>
                    </div>
                  </div>

                  <div className="research-detail-text-card">
                    {manualRequest!.target_audience ||
                      'No target audience specified.'}
                  </div>
                </section>

                {/* MANUAL REQUIREMENTS */}
                <section className="research-detail-section">
                  <div className="research-detail-section-heading">
                    <div className="research-detail-section-icon purple">
                      <FileText size={18} />
                    </div>

                    <div>
                      <h2>Additional requirements</h2>
                      <p>Additional instructions for this research.</p>
                    </div>
                  </div>

                  <div className="research-detail-text-card">
                    {manualRequest!.additional_requirements ||
                      'No additional requirements provided.'}
                  </div>
                </section>
              </>
            )}
          </div>
        )}

        {/* SPECIFICATIONS */}
        {activeTab === 'specifications' && (
          <div className="research-detail-content">
            <div className="research-detail-coming-soon">
              <div className="research-detail-coming-icon">
                <ClipboardList size={24} />
              </div>

              <h2>Research specifications</h2>

              <p>
                Detailed research specifications will be organized
                in this section in Phase 5.3.
              </p>

              <div className="research-detail-preview-grid">
                <div>
                  <span>Methodology</span>
                  <strong>{methodology || 'Not specified'}</strong>
                </div>

                <div>
                  <span>Sample size</span>
                  <strong>{sampleSize || 'Not specified'}</strong>
                </div>

                <div>
                  <span>Incidence rate</span>
                  <strong>
                    {isAI
                      ? aiBrief!.extractedFields.incidence_rate
                        ? `${aiBrief!.extractedFields.incidence_rate}%`
                        : 'Not specified'
                      : manualRequest!.incidence_rate
                        ? `${manualRequest!.incidence_rate}%`
                        : 'Not specified'}
                  </strong>
                </div>

                <div>
                  <span>Length of interview</span>
                  <strong>
                    {isAI
                      ? aiBrief!.extractedFields.loi_minutes
                        ? `${aiBrief!.extractedFields.loi_minutes} minutes`
                        : 'Not specified'
                      : manualRequest!.loi_minutes
                        ? `${manualRequest!.loi_minutes} minutes`
                        : 'Not specified'}
                  </strong>
                </div>

                <div>
                  <span>Budget range</span>
                  <strong>
                    {isAI
                      ? aiBrief!.extractedFields.budget_range ||
                        'Not specified'
                      : manualRequest!.budget_range || 'Not specified'}
                  </strong>
                </div>

                <div>
                  <span>Timeline</span>
                  <strong>{timeline || 'Not specified'}</strong>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ACTIVITY */}
        {activeTab === 'activity' && (
          <div className="research-detail-content">
            <div className="research-detail-coming-soon">
              <div className="research-detail-coming-icon">
                <Activity size={24} />
              </div>

              <h2>Request activity</h2>

              <p>
                The activity timeline and request history will
                be implemented in Phase 5.4.
              </p>

              <div className="research-detail-activity-preview">
                <div className="research-detail-activity-dot" />

                <div>
                 <strong>
                  {isAI
                    ? aiBrief!.briefStatus === 'approved'
                      ? 'AI research brief approved'
                      : 'AI research brief draft saved'
                    : 'Research request created'}
                </strong>

                <span>
                  {isAI
                    ? aiBrief!.briefStatus === 'approved'
                      ? formatDate(aiBrief!.approvedAt)
                      : 'Draft'
                    : formatDate(manualRequest!.created_at)}
                </span>
                </div>

                <ChevronRight size={15} />
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
