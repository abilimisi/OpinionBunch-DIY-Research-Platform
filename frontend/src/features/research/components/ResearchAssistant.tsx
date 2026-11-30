import { useState } from 'react'
import { useEffect } from 'react';
import { Bot, Send, Sparkles, Loader2 } from 'lucide-react'
import { researchAssistantApi } from '../api/researchAssistant'
import type {
  AssistantMessage,
  ResearchBriefFields,
  GeneratedResearchBrief,
  SavedResearchSession,
} from '../types/assistant'
import './ResearchAssistant.css'
import type { AIResearchBriefDetail } from './ResearchRequestDetail';

type ResearchAssistantProps = {
  organizationId: string;
  onApproved?: (brief: AIResearchBriefDetail) => void;
  onSaved?: () => void | Promise<void>;
  autoStart?: boolean;
  selectedSessionId?: string | null;
}

type RequirementItemProps = {
  label: string
  value: string | number | null
}

function RequirementItem({ label, value }: RequirementItemProps) {
  const hasValue = value !== null && value !== ''

  return (
    <div className={`assistant-requirement-item ${hasValue ? 'captured' : 'missing'}`}>
      <div className="assistant-requirement-label">{label}</div>
      <div className="assistant-requirement-value">
        {hasValue ? value : 'Not provided yet'}
      </div>
    </div>
  )
}

export function ResearchAssistant({
  organizationId,
  onApproved,
  onSaved,
  autoStart = false,
  selectedSessionId = null,
}: ResearchAssistantProps) {
  
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [messages, setMessages] = useState<AssistantMessage[]>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [fields, setFields] = useState<ResearchBriefFields | null>(null)
  const [missingFields, setMissingFields] = useState<string[]>([])
  const [clarificationQuestions, setClarificationQuestions] = useState<string[]>([])
  const [readyForReview, setReadyForReview] = useState(false)
  const [generatedBrief, setGeneratedBrief] = useState<GeneratedResearchBrief | null>(null)
  const [editableBrief, setEditableBrief] = useState<GeneratedResearchBrief | null>(null)
  const [saveMessage, setSaveMessage] = useState('')
  const [briefStatus, setBriefStatus] = useState<
    'not_generated' | 'generated' | 'draft' | 'approved'
  >('not_generated');

  const [briefApprovedAt, setBriefApprovedAt] = useState<string | null>(null)
  const [savedSessions, setSavedSessions] = useState<SavedResearchSession[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const [sessionsError, setSessionsError] = useState('');
  const [showRegenerateConfirmation, setShowRegenerateConfirmation] = useState(false)
  
  const startAssistant = async () => {
    setBusy(true)
    setError('')

    try {
      const response = await researchAssistantApi.start(organizationId)

      setSessionId(response.session_id)
      setMessages([
        {
          role: 'assistant',
          content: response.assistant_message,
        },
      ])
      setFields(response.extracted_fields)
      setMissingFields(response.missing_fields)
      setClarificationQuestions(response.clarification_questions)
      setReadyForReview(response.ready_for_review)
      setGeneratedBrief(null)
      setEditableBrief(null)
      setBriefStatus('not_generated')
      setBriefApprovedAt(null)
      setSaveMessage('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start research assistant')
    } finally {
      setBusy(false)
    }
  }
  useEffect(() => {
    if (autoStart && !selectedSessionId) {
      startAssistant()
    }
  }, [autoStart, selectedSessionId])

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault()

    const message = input.trim()
    if (!message || !sessionId || busy) return

    setInput('')
    setMessages(previous => [...previous, { role: 'user', content: message }])
    setBusy(true)
    setError('')

    try {
      const response = await researchAssistantApi.sendMessage(sessionId, message)

      setMessages(previous => [
        ...previous,
        {
          role: 'assistant',
          content: response.assistant_message,
        },
      ])

      setFields(response.extracted_fields)
      setMissingFields(response.missing_fields)
      setClarificationQuestions(response.clarification_questions)
      setReadyForReview(response.ready_for_review)
      setGeneratedBrief(null)
      setEditableBrief(null)
      setBriefStatus('not_generated')
      setBriefApprovedAt(null)
      setSaveMessage('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Message failed')
    } finally {
      setBusy(false)
    }
  }

  const generateBrief = async () => {
    if (!sessionId || busy || briefStatus === 'approved') return

    // Protect an existing draft from accidental regeneration
    if (editableBrief || generatedBrief) {
      const confirmed = window.confirm(
        'Regenerate Research Brief?\n\n' +
          'This will create a new brief from your research conversation. ' +
          'Your current manually edited draft may be overwritten.\n\n' +
          'Do you want to continue?'
      )

      if (!confirmed) return
    }

    setBusy(true)
    setError('')
    setSaveMessage('')

    try {
      const response = await researchAssistantApi.generateBrief(sessionId)

      setGeneratedBrief(response.generated_brief)
      setBriefStatus(response.brief_status)
      setBriefApprovedAt(null)

      setEditableBrief({
        ...response.generated_brief,
        sections: response.generated_brief.sections.map(section => ({
          ...section,
        })),
      })

      // Keep the Research Requirements title synchronized
      setFields(previous =>
        previous
          ? {
              ...previous,
              title: response.generated_brief.title,
            }
          : previous
      )

      setMissingFields(response.missing_fields)
      setClarificationQuestions(response.clarification_questions)
      setReadyForReview(response.ready_for_review)

      setSaveMessage('Research brief generated successfully.')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not generate brief'
      )
    } finally {
      setBusy(false)
    }
  }
  const saveBrief = async () => {
    if (
      !sessionId ||
      !editableBrief ||
      busy ||
      briefStatus === 'approved'
    ) return

    setBusy(true)
    setError('')
    setSaveMessage('')

    try {
      await researchAssistantApi.saveBrief(sessionId, editableBrief)

      setBriefStatus('draft');

      setGeneratedBrief(editableBrief)

      // Synchronize the title with Research Requirements sidebar
      setFields(previous =>
        previous
          ? {
              ...previous,
              title: editableBrief.title,
            }
          : previous
      )

      // Update Saved Research list
      setSavedSessions(previous =>
        previous.map(session =>
          session.session_id === sessionId
            ? {
                ...session,
                title: editableBrief.title,
                brief_status: 'draft',
                updated_at: new Date().toISOString(),
              }
            : session
        )
      )

      setSaveMessage('Research brief draft saved successfully.')
      await onSaved?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save research brief')
    } finally {
      setBusy(false)
    }
  }

  const approveBrief = async () => {
    if (!sessionId || !editableBrief || busy || briefStatus === 'approved') return

    setBusy(true)
    setError('')
    setSaveMessage('')

    try {
      // Save the latest edits first so approval applies to the current brief.
      await researchAssistantApi.saveBrief(sessionId, editableBrief)

      const response = await researchAssistantApi.approveBrief(sessionId)

      setGeneratedBrief(response.generated_brief)
      setFields(previous =>
        previous
          ? {
              ...previous,
              title: response.generated_brief.title,
            }
          : previous
      )
      setBriefStatus(response.brief_status)
      setBriefApprovedAt(response.brief_approved_at)
      setSaveMessage('Research brief approved successfully.')
      onApproved?.({
        sessionId,
        organizationId,
        title: response.generated_brief.title,
        generatedBrief: response.generated_brief,
        extractedFields: {
          ...(fields ?? {
            title: null,
            objective: null,
            methodology: null,
            target_audience: null,
            geography: null,
            sample_size: null,
            incidence_rate: null,
            loi_minutes: null,
            timeline: null,
            budget_range: null,
            additional_requirements: null,
          }),
          title: response.generated_brief.title,
        },
        briefStatus: 'approved',
        approvedAt: response.brief_approved_at,
      })

      setSavedSessions(previous =>
        previous.map(session =>
          session.session_id === sessionId
            ? {
                ...session,
                brief_status: 'approved',
                title: response.generated_brief.title,
                updated_at: new Date().toISOString(),
              }
            : session
        )
      );
      // Refresh the Research Library after approval
      await onSaved?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not approve research brief')
    } finally {
      setBusy(false)
    }
  }

  const resetAssistant = () => {
    setSessionId(null)
    setMessages([])
    setInput('')
    setFields(null)
    setMissingFields([])
    setClarificationQuestions([])
    setReadyForReview(false)
    setGeneratedBrief(null)
    setEditableBrief(null)
    setBriefStatus('not_generated')
    setBriefApprovedAt(null)
    setError('')
    setSaveMessage('')
  }

  useEffect(() => {
    if (!organizationId) {
      setSavedSessions([]);
      return;
    }

    const loadSavedSessions = async () => {
      setSessionsLoading(true);
      setSessionsError('');

      try {
        const response = await researchAssistantApi.listSessions(organizationId);
        setSavedSessions(response.sessions);
      } catch (err) {
        setSessionsError(
          err instanceof Error ? err.message : 'Failed to load saved research sessions.'
        );
      } finally {
        setSessionsLoading(false);
      }
    };

    loadSavedSessions();
  }, [organizationId]);

  const handleOpenSavedSession = async (savedSession: SavedResearchSession) => {
    console.log('Saved research clicked:', savedSession.session_id, savedSession.title)
    setBusy(true)
    setError('')
    setSaveMessage('')

    try {
      const response = await researchAssistantApi.getSession(savedSession.session_id)

      if (
        response.brief_status === 'approved' &&
        response.generated_brief
      ) {
        onApproved?.({
          sessionId: response.session_id,
          organizationId,
          title: response.generated_brief.title,
          generatedBrief: response.generated_brief,
          extractedFields: {
            ...(response.extracted_fields ?? {}),
            title: response.generated_brief.title,
          },
          briefStatus: 'approved',
          approvedAt: response.brief_approved_at,
        });

        return;
      }

      setSessionId(response.session_id)
      setMessages(response.conversation)
      setFields(
        response.generated_brief
          ? {
              ...response.extracted_fields,
              title: response.generated_brief.title,
            }
          : response.extracted_fields
      )
      setMissingFields(response.missing_fields)
      setClarificationQuestions(response.clarification_questions)
      setReadyForReview(response.ready_for_review)
      setBriefStatus(response.brief_status)
      setBriefApprovedAt(response.brief_approved_at)
      setGeneratedBrief(response.generated_brief)

      setEditableBrief(
        response.generated_brief
          ? {
              ...response.generated_brief,
              sections: response.generated_brief.sections.map(section => ({
                ...section,
              })),
            }
          : null
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to reopen saved research session.'
      )
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    if (!selectedSessionId || sessionsLoading) return;

    // Already opened this session
    if (sessionId === selectedSessionId) return;

    const selectedSession = savedSessions.find(
      session => session.session_id === selectedSessionId
    );

    if (selectedSession) {
      handleOpenSavedSession(selectedSession);
    }
  }, [selectedSessionId, savedSessions, sessionsLoading, sessionId]);

  return (
    <section className="research-assistant">
      <div className="research-assistant-header">
        <div className="research-assistant-icon">
          <Bot size={22} />
        </div>

        <div>
          <h2>AI Research Builder</h2>
          <p>Describe your research. We'll help structure the brief.</p>
        </div>
      </div>


      {/* <div className="saved-research-panel">
        <div className="saved-research-header">
          <div>
            <h3>Saved Research</h3>
            <p>Continue working on a previous research request.</p>
          </div>

          <span className="saved-research-count">
            {savedSessions.length}
          </span>
        </div>

        {sessionsLoading && (
          <div className="saved-research-loading">
            <Loader2 size={16} className="spin" />
            Loading saved research…
          </div>
        )}

        {sessionsError && (
          <div className="saved-research-error">
            {sessionsError}
          </div>
        )}

        {!sessionsLoading &&
          !sessionsError &&
          savedSessions.length === 0 && (
            <div className="saved-research-empty">
              No saved research sessions yet.
            </div>
          )}

        {!sessionsLoading && savedSessions.length > 0 && (
          <div className="saved-research-list">
            {savedSessions.map(session => (
              <div
                key={session.session_id}
                className={`saved-research-item ${
                  sessionId === session.session_id ? 'active' : ''
                }`}
                role="button"
                tabIndex={0}
                onClick={() => handleOpenSavedSession(session)}
                onKeyDown={event => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    handleOpenSavedSession(session)
                  }
                }}
              >
                <div className="saved-research-item-info">
                  <h4>{session.title}</h4>

                  <div className="saved-research-meta">
                    <span>
                      {session.brief_status === 'approved'
                        ? 'Approved'
                        : session.brief_status === 'generated'
                        ? 'Brief Generated'
                        : 'Conversation in Progress'}
                    </span>

                    <span>
                      {new Date(session.updated_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div> */}

      {!sessionId ? (
      <>
        
        <div className="research-assistant-start">
          <div className="assistant-intro">
            <Sparkles size={28} />
            <h3>Build your research brief through conversation</h3>
            <p>
              Tell us what you want to understand, who you want to reach,
              where the research should happen, and what decisions it will support.
            </p>
          </div>

          <button
            type="button"
            className="primary"
            onClick={startAssistant}
            disabled={busy}
          >
            {busy ? <Loader2 size={16} className="spin" /> : <Sparkles size={16} />}
            {busy ? 'Starting assistant…' : 'Start AI Research Builder'}
          </button>
        </div>
        </>
        ) : (
        <>
          
            <div className="assistant-workspace-grid">
            <div className="assistant-conversation">
                {messages.map((message, index) => (
                <div
                    key={index}
                    className={`assistant-message ${message.role}`}
                >
                    <div className="assistant-message-role">
                    {message.role === 'assistant' ? 'OpinionBunch AI' : 'You'}
                    </div>
                    <div className="assistant-message-content">
                    {message.content}
                    </div>
                </div>
                ))}

                {busy && (
                <div className="assistant-thinking">
                    <Loader2 size={16} className="spin" />
                    <span>Thinking…</span>
                </div>
                )}
            </div>

            <aside className="assistant-requirements-panel">
                <div className="assistant-requirements-header">
                <h3>Research Requirements</h3>
                <span className="assistant-requirements-status">
                    {fields
                    ? `${Object.values(fields).filter(value => value !== null && value !== '').length} captured`
                    : 'Awaiting details'}
                </span>
                </div>

                {fields ? (
                <div className="assistant-requirements-list">
                    <RequirementItem label="Research Title" value={fields.title} />
                    <RequirementItem label="Objective" value={fields.objective} />
                    <RequirementItem label="Methodology" value={fields.methodology} />
                    <RequirementItem label="Target Audience" value={fields.target_audience} />
                    <RequirementItem label="Geography" value={fields.geography} />
                    <RequirementItem label="Sample Size" value={fields.sample_size} />
                    <RequirementItem label="Incidence Rate" value={fields.incidence_rate} />
                    <RequirementItem label="Length of Interview" value={fields.loi_minutes ? `${fields.loi_minutes} minutes` : null} />
                    <RequirementItem label="Timeline" value={fields.timeline} />
                    <RequirementItem label="Budget Range" value={fields.budget_range} />
                    <RequirementItem label="Additional Requirements" value={fields.additional_requirements} />
                </div>
                ) : (
                <div className="assistant-requirements-empty">
                    Your research details will appear here as you discuss your study with the AI assistant.
                </div>
                )}

                {missingFields.length > 0 && (
                <div className="assistant-missing-requirements">
                    <h4>Still needed</h4>
                    <ul>
                    {missingFields.map((field, index) => (
                        <li key={index}>{field.replace(/_/g, ' ')}</li>
                    ))}
                    </ul>
                </div>
                )}

                {clarificationQuestions.length > 0 && (
                <div className="assistant-clarification-panel">
                    <h4>Questions to clarify</h4>
                    <ul>
                    {clarificationQuestions.map((question, index) => (
                        <li key={index}>{question}</li>
                    ))}
                    </ul>
                </div>
                )}
            </aside>
            </div>
          <form className="assistant-input-form" onSubmit={sendMessage}>
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Describe your research requirements…"
              rows={3}
              disabled={busy || briefStatus === 'approved'}
            />

            <button
              type="submit"
              className="primary"
              disabled={busy || briefStatus === 'approved' || !input.trim()}
              title="Send message"
            >
              <Send size={16} />
              Send
            </button>
          </form>

          <div className="assistant-actions">
            <button
              type="button"
              className="secondary"
              onClick={resetAssistant}
              disabled={busy}
            >
              Start over
            </button>

            <button
              type="button"
              className="primary"
              onClick={generateBrief}
              disabled={busy || !readyForReview || briefStatus === 'approved'}
            >
              <Sparkles size={16} />

              {editableBrief || generatedBrief
                ? 'Regenerate Research Brief'
                : 'Generate Research Brief'}
            </button>
          </div>

          {error && <div className="error-box">{error}</div>}

          {fields && (
            <div className="assistant-progress">
              <strong>Requirements captured</strong>
              <p>
                {missingFields.length === 0
                  ? 'All required research details appear to be captured.'
                  : `${missingFields.length} required detail(s) still need clarification.`}
              </p>

              {clarificationQuestions.length > 0 && (
                <ul>
                  {clarificationQuestions.map((question, index) => (
                    <li key={index}>{question}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {editableBrief && (
            <div className="generated-brief-preview">
              <div className="brief-status-panel">
                {briefStatus === 'approved' ? (
                  <>
                    <strong>✓ Research Brief Approved</strong>
                    <p>
                      This brief has been reviewed and approved. It is now ready
                      for the next workflow stage.
                    </p>

                    {briefApprovedAt && (
                      <small>
                        Approved on: {new Date(briefApprovedAt).toLocaleString()}
                      </small>
                    )}
                  </>
             ) : briefStatus === 'generated' || briefStatus === 'draft' ? (
                <>
                  <strong>Draft Research Brief</strong>
                  <p>
                    Review and edit the brief. Save your changes before approving it.
                  </p>
                </>
              ) : (
                  <>
                    <strong>Research Brief</strong>
                    <p>Review the generated research brief below.</p>
                  </>
                )}
              </div>
                <div className="brief-review-heading">
                <h3>Review Your Research Brief</h3>
                <p>
                  Review the brief, make any necessary changes, and save your draft.
                  Once you're satisfied with the requirements, approve it to proceed
                  to the next workflow stage.
                </p>
                </div>

                <div className="brief-edit-field">
                <label htmlFor="brief-title">Research Title</label>
                <input
                    id="brief-title"
                    type="text"
                    value={editableBrief.title}
                    disabled={briefStatus === 'approved'}
                    onChange={e =>
                    setEditableBrief(previous =>
                        previous
                        ? { ...previous, title: e.target.value }
                        : previous
                    )
                    }
                />
                </div>

                <div className="brief-edit-field">
                <label htmlFor="brief-summary">Executive Summary</label>
                <textarea
                    id="brief-summary"
                    rows={5}
                    value={editableBrief.executive_summary}
                    disabled={briefStatus === 'approved'}
                    onChange={e =>
                    setEditableBrief(previous =>
                        previous
                        ? { ...previous, executive_summary: e.target.value }
                        : previous
                    )
                    }
                />
                </div>

                <div className="brief-sections-preview">
                <h4>Brief Sections</h4>

                {editableBrief.sections.map((section, index) => (
                    <article key={index}>
                    <div className="brief-edit-field">
                        <label htmlFor={`brief-section-heading-${index}`}>
                        Section Heading
                        </label>

                        <input
                        id={`brief-section-heading-${index}`}
                        type="text"
                        value={section.heading}
                        disabled={briefStatus === 'approved'}
                        onChange={e =>
                            setEditableBrief(previous =>
                            previous
                                ? {
                                    ...previous,
                                    sections: previous.sections.map((item, sectionIndex) =>
                                    sectionIndex === index
                                        ? { ...item, heading: e.target.value }
                                        : item
                                    ),
                                }
                                : previous
                            )
                        }
                        />
                    </div>

                    <div className="brief-edit-field">
                        <label htmlFor={`brief-section-content-${index}`}>
                        Section Content
                        </label>

                        <textarea
                        id={`brief-section-content-${index}`}
                        rows={6}
                        value={section.content}
                        disabled={briefStatus === 'approved'}
                        onChange={e =>
                            setEditableBrief(previous =>
                            previous
                                ? {
                                    ...previous,
                                    sections: previous.sections.map((item, sectionIndex) =>
                                    sectionIndex === index
                                        ? { ...item, content: e.target.value }
                                        : item
                                    ),
                                }
                                : previous
                            )
                        }
                        />
                    </div>
                    </article>
                ))}
                </div>
                <div className="brief-save-actions">
                  <button
                    type="button"
                    className="secondary"
                    onClick={saveBrief}
                    disabled={busy || briefStatus === 'approved'}
                  >
                    {busy ? 'Processing…' : 'Save Draft'}
                  </button>

                  {briefStatus !== 'approved' && (
                    <button
                      type="button"
                      className="primary"
                      onClick={approveBrief}
                      disabled={busy || !editableBrief?.title.trim() || !editableBrief?.executive_summary.trim()}
                    >
                      {busy ? 'Processing…' : 'Approve Brief'}
                    </button>
                  )}

                  {briefStatus === 'approved' && (
                    <span className="brief-approved-label">
                      ✓ Approved
                    </span>
                  )}

                  {saveMessage && (
                    <div className="success-box">{saveMessage}</div>
                  )}
                </div>
            </div>
            )}
        </>
      )}
    </section>
  )
}