from django.urls import path

from .views import (
    ResearchRequestListCreateView,
    ResearchRequestDetailView,
    ResearchAssistantStartView,
    ResearchAssistantMessageView,
    ResearchAssistantGenerateBriefView,
    ResearchAssistantSaveBriefView,
    ResearchAssistantRetrieveSessionView,
    ResearchAssistantListSessionsView,
    ResearchAssistantApproveBriefView,
)

urlpatterns = [
    path("research-requests/", ResearchRequestListCreateView.as_view(), name="research-request-list-create"),
    path("research-requests/<uuid:id>/", ResearchRequestDetailView.as_view(), name="research-request-detail"),

    path("research/assistant/start/", ResearchAssistantStartView.as_view(), name="research-assistant-start"),
    path("research/assistant/message/", ResearchAssistantMessageView.as_view(), name="research-assistant-message"),
    path("research/assistant/generate-brief/", ResearchAssistantGenerateBriefView.as_view(), name="research-assistant-generate-brief"),
    path("research/assistant/save-brief/", ResearchAssistantSaveBriefView.as_view(), name="research-assistant-save-brief"),
    path(
        "research/assistant/sessions/<uuid:session_id>/",
        ResearchAssistantRetrieveSessionView.as_view(),
        name="research-assistant-retrieve-session",
    ),
    path(
        "research/assistant/sessions/",
        ResearchAssistantListSessionsView.as_view(),
        name="research-assistant-list-sessions",
    ),
    path(
        "research/assistant/approve-brief/",
        ResearchAssistantApproveBriefView.as_view(),
        name="research-assistant-approve-brief",
    ),
]