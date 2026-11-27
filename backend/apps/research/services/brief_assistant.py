"""Conversation orchestration and structured research brief extraction."""
import json
from .ai_provider import chat_completion, AIProviderError

BRIEF_FIELDS = [
    "title", "objective", "methodology", "target_audience", "geography",
    "sample_size", "incidence_rate", "loi_minutes", "timeline", "budget_range",
    "additional_requirements",
]

SYSTEM_PROMPT = """You are OpinionBunch's Research Brief Assistant.
Help a client convert their research needs into a precise, structured research brief.
Do not invent facts, audience criteria, geography, sample sizes, budgets, timelines,
methodology, incidence rates, or length of interview. Mark unknown information as null
or an empty string and ask concise clarification questions only when important.
Distinguish client-provided details from suggestions. Never calculate feasibility,
pricing, vendor availability, or guarantee survey completion; those are later workflow
phases. Be helpful, professional, and concise.

Return ONLY a valid JSON object with this exact shape:
{
  "assistant_message": "string",
  "extracted_fields": {
    "title": "string or null", "objective": "string or null",
    "methodology": "string or null", "target_audience": "string or null",
    "geography": "string or null", "sample_size": "integer or null",
    "incidence_rate": "integer or null", "loi_minutes": "integer or null",
    "timeline": "string or null", "budget_range": "string or null",
    "additional_requirements": "string or null"
  },
  "missing_fields": ["field names"],
  "clarification_questions": ["question strings"],
  "ready_for_review": "boolean"
}
ready_for_review is true only when required fields title, objective, methodology,
target_audience, geography, and sample_size are adequately specified. If the client
has not specified methodology, ask whether they have a preference or suggest options
without silently selecting one. Keep optional fields optional. Treat the provided
current brief and conversation as authoritative; do not discard previously supplied
facts unless the client explicitly changes them.
"""


def _normalize_payload(raw):
    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        # Some compatible providers may wrap JSON in a markdown fence.
        cleaned = raw.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.split("\n", 1)[-1]
            if cleaned.endswith("```"):
                cleaned = cleaned[:-3]
        data = json.loads(cleaned)
    if not isinstance(data, dict):
        raise ValueError("AI response must be a JSON object")
    fields = data.get("extracted_fields") or {}
    normalized = {key: fields.get(key) for key in BRIEF_FIELDS}
    return {
        "assistant_message": str(data.get("assistant_message", "")),
        "extracted_fields": normalized,
        "missing_fields": list(data.get("missing_fields") or []),
        "clarification_questions": list(data.get("clarification_questions") or []),
        "ready_for_review": bool(data.get("ready_for_review", False)),
    }


def process_message(conversation, current_brief, user_message):
    history = list(conversation or [])[-20:]
    user_message = user_message.strip()
    if not user_message:
        raise ValueError("Message cannot be empty")
    context = {
        "current_brief": current_brief or {},
        "latest_client_message": user_message,
        "field_names": BRIEF_FIELDS,
    }
    messages = [{"role": "system", "content": SYSTEM_PROMPT}]
    messages.extend(history)
    messages.append({"role": "user", "content": json.dumps(context, ensure_ascii=False)})
    raw = chat_completion(messages)
    result = _normalize_payload(raw)
    updated_history = history + [
        {"role": "user", "content": user_message},
        {"role": "assistant", "content": result["assistant_message"]},
    ]
    return result, updated_history



def generate_brief_document(conversation, current_brief):
    """Generate a complete research brief document from confirmed client inputs."""

    document_prompt = """You are OpinionBunch's professional market research brief writer
and research planning assistant.

Your task is to transform the client's conversation and extracted research
requirements into a structured, professional, useful Research Brief.

PURPOSE OF THIS DOCUMENT:
This Research Brief will be used by OpinionBunch to understand the client's
research requirement, identify suitable research vendors, request vendor feasibility
and proposals, and eventually compare vendor responses.

It must therefore be clear enough for a research vendor to understand:
- What the client wants to investigate
- Why the research is required
- What the research should answer
- Who needs to be studied
- Where the research needs to take place
- What the client requires
- What has been proposed but not yet confirmed
- What information is still missing

SOURCE OF INFORMATION:
Use ONLY information supported by the extracted brief or conversation history.

Do not invent:
- Client requirements
- Research facts
- Target audience characteristics
- Sample sizes or allocations
- Methodology
- Geographic coverage
- Quotas
- Incidence rates
- Survey or interview duration
- Budget
- Timeline
- Recruitment requirements
- Deliverables
- Client decisions or approvals

INFORMATION STATUS:
Clearly distinguish between:

1. CLIENT-CONFIRMED
Information explicitly provided by the client or explicitly accepted by the client.

2. PROPOSED
Research methodology, sample design, deliverables, timeline, budget, or other
recommendations suggested by AI or the research team but not confirmed by the client.

3. ASSUMPTION
A reasonable interpretation made to organize the requirement, but which has not
been explicitly confirmed. Clearly label it as an assumption.

4. TO BE CONFIRMED
Information that is missing, unclear, contradictory, or requires a decision.

Never silently convert a proposed item, assumption, or unknown into a
client-confirmed requirement.

RESEARCH REQUIREMENT CLARITY:
- Clearly explain the research background and business/research problem.
- Explain the purpose of the research.
- Identify the decision the research is intended to support, when stated.
- Separate research objectives from specific research questions.
- Preserve the client's actual research priorities.
- Clearly describe the target population.
- Separate mandatory eligibility requirements from optional/preferred criteria
  when the information supports this distinction.
- Clearly express AND/OR eligibility logic whenever it is provided or can be
  unambiguously determined.
- Do not invent eligibility logic when it is unclear. Identify it as requiring
  confirmation.
- Clearly identify required geographic coverage.
- Include important audience segments and comparisons requested by the client.
- Do not invent quotas or sample allocations.
- Explain the research scope without unnecessarily repeating objectives or questions.

VENDOR-USEFULNESS:
The brief must help OpinionBunch identify suitable vendors and help vendors assess
the requirement and respond meaningfully.

Where relevant, make the following information clear:
- Research type and subject area
- Target audience and recruitment qualifications
- Geography
- Required respondent groups or segments
- Required sample size and distribution
- Preferred or proposed methodology
- Survey/interview duration
- Research scope and key topics
- Required comparisons or analysis
- Expected deliverables
- Timeline
- Budget constraints
- Languages
- Materials or stimulus requirements
- Special restrictions or requirements

Do not claim respondent availability, vendor capability, feasibility, pricing,
incidence, or completion timelines have been validated.

CLIENT REQUIREMENTS VS RESEARCH DESIGN:
Keep the client's actual requirements distinct from preliminary research design
recommendations.

If the client specified a methodology, sample size, timeline, budget, or
deliverable, identify it as client-confirmed only when supported by the
conversation.

If AI or the research team suggested any of these, label them as proposed.

If the client has not specified something, do not force an arbitrary value.
Identify it as To be confirmed or include it in information gaps.

DELIVERABLES:
Clearly describe deliverables requested or confirmed by the client.

If deliverables are recommended rather than confirmed, label them as Proposed.

Do not assume that every research project requires a report, presentation,
raw dataset, dashboard, cross-tabs, recommendations, or any other deliverable.

QUALITY AND WRITING:
- Write professionally and clearly.
- Make the document suitable for client review and vendor understanding.
- Avoid unnecessary repetition across sections.
- Do not use overly generic content.
- Preserve specific details provided by the client.
- Do not make the document unnecessarily long.
- If information is incomplete, create a useful draft and clearly identify gaps.
- Do not claim that research has already been conducted.
- Do not calculate feasibility, pricing, respondent availability, or guarantee
  project completion.
- Do not treat the brief as an approved research execution plan.

OUTPUT FORMAT:
Return ONLY valid JSON using exactly this structure:

{
  "title": "Research brief title",
  "executive_summary": "Brief summary",
  "sections": [
    {
      "heading": "Section heading",
      "content": "Section content"
    }
  ],
  "client_confirmed_details": [
    "Information explicitly confirmed by the client"
  ],
  "proposed_items": [
    "Clearly labeled proposed recommendations"
  ],
  "information_gaps": [
    "Information requiring confirmation"
  ]
}

SECTION STRUCTURE:
Create relevant sections from the following list. Include sections only when
relevant, but do not omit important information simply because the client has
not yet confirmed it. Missing information should be identified appropriately.

1. Research Background / Context
2. Business Problem / Research Purpose
3. Decision to be Supported
4. Research Objectives
5. Key Research Questions
6. Research Methodology
7. Target Audience and Eligibility Criteria
8. Geographic Coverage
9. Audience Segments and Comparisons
10. Sample Size and Distribution
11. Survey / Research Scope
12. Recruitment Requirements
13. Expected Outcomes and Deliverables
14. Timeline
15. Budget
16. Languages
17. Materials / Stimulus
18. Additional Requirements and Constraints
19. Assumptions and Items Requiring Confirmation

For operational information such as methodology, sample size, quotas, timeline,
budget, LOI, incidence, recruitment, deliverables and language requirements,
identify the status where applicable:

- Client-confirmed
- Proposed
- Assumption
- To be confirmed

Do not create separate sections for every status if that makes the document
unnecessarily repetitive. Status can be clearly stated within the relevant
section content.

CLIENT_CONFIRMED_DETAILS:
Populate this array only with information explicitly stated by the client or
explicitly accepted by the client. Do not include AI recommendations.

PROPOSED_ITEMS:
Populate this array with recommendations that may help the research design or
execution, but which have not been explicitly accepted by the client.

INFORMATION_GAPS:
Populate this array with important missing, ambiguous, contradictory, or
unconfirmed information that may affect research design, vendor matching,
feasibility, vendor proposals, execution, or client decisions.

The brief should be comprehensive enough to support future vendor matching and
feasibility requests, while remaining focused and readable.
"""

    context = {
        "extracted_brief": current_brief or {},
        "conversation_history": conversation or [],
    }

    messages = [
        {
            "role": "system",
            "content": document_prompt,
        },
        {
            "role": "user",
            "content": json.dumps(context, ensure_ascii=False),
        },
    ]

    raw = chat_completion(messages)

    try:
        document = json.loads(raw)
    except json.JSONDecodeError:
        cleaned = raw.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.split("\n", 1)[-1]
            if cleaned.endswith("```"):
                cleaned = cleaned[:-3].strip()
        document = json.loads(cleaned)

    if not isinstance(document, dict):
        raise ValueError("Generated research brief must be a JSON object.")

    if not isinstance(document.get("sections"), list):
        raise ValueError("Generated research brief has an invalid sections structure.")

    return document

