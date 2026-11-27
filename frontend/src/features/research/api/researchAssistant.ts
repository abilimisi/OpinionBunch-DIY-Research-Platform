import { request } from '../../../core/api/http'

import type {
  ResearchAssistantStartResponse,
  ResearchAssistantMessageResponse,
  ResearchAssistantGenerateResponse,
  GeneratedResearchBrief,
  SavedResearchSessionsResponse,
  RetrievedResearchSession,
  ResearchAssistantApproveResponse,

} from '../types/assistant'

export const researchAssistantApi = {
  start: (organizationId: string, message?: string) =>
    request<ResearchAssistantStartResponse>(
      '/research/assistant/start/',
      {
        method: 'POST',
        body: JSON.stringify({
          organization: organizationId,
          ...(message ? { message } : {}),
        }),
      },
      true,
    ),

  sendMessage: (sessionId: string, message: string) =>
    request<ResearchAssistantMessageResponse>(
      '/research/assistant/message/',
      {
        method: 'POST',
        body: JSON.stringify({
          session_id: sessionId,
          message,
        }),
      },
      true,
    ),

  generateBrief: (sessionId: string) =>
    request<ResearchAssistantGenerateResponse>(
      '/research/assistant/generate-brief/',
      {
        method: 'POST',
        body: JSON.stringify({
          session_id: sessionId,
        }),
      },
      true,
    ),

  saveBrief(sessionId: string, generatedBrief: GeneratedResearchBrief) {
    return request(
      '/research/assistant/save-brief/',
      {
        method: 'POST',
        body: JSON.stringify({
          session_id: sessionId,
          generated_brief: generatedBrief,
        }),
      },
      true
    )
  },

  approveBrief: (sessionId: string) =>
    request<ResearchAssistantApproveResponse>(
      '/research/assistant/approve-brief/',
      {
        method: 'POST',
        body: JSON.stringify({
          session_id: sessionId,
        }),
      },
      true,
    ),

  listSessions(organizationId: string) {
    return request<SavedResearchSessionsResponse>(
      `/research/assistant/sessions/?organization_id=${organizationId}`,
      {},
      true
    )
  },

  getSession(sessionId: string) {
    return request<RetrievedResearchSession>(
      `/research/assistant/sessions/${sessionId}/`,
      {},
      true
    )
  },
}