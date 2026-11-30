from rest_framework import generics, permissions
from rest_framework.exceptions import PermissionDenied
from apps.organizations.models import Membership
from .models import ResearchRequest
from .serializers import ResearchRequestSerializer

class ResearchRequestListCreateView(generics.ListCreateAPIView):
    serializer_class = ResearchRequestSerializer
    permission_classes = [permissions.IsAuthenticated]
    def get_queryset(self):
        org_id=self.request.query_params.get("organization")
        memberships=Membership.objects.filter(user=self.request.user, status="active")
        if org_id: memberships=memberships.filter(organization_id=org_id)
        return ResearchRequest.objects.filter(organization__memberships__in=memberships).distinct()
    def perform_create(self,serializer):
        org=serializer.validated_data["organization"]
        membership=Membership.objects.filter(user=self.request.user,organization=org,status="active").first()
        if not membership: raise PermissionDenied("You are not an active member of this organization.")
        if membership.role not in ["owner","admin","manager","member"]: raise PermissionDenied("Your role cannot create research requests.")
        if getattr(org,"org_type",None) not in ["client","internal"]: raise PermissionDenied("Research requests can only be created by client/internal organizations.")
        serializer.save(created_by=self.request.user)
class ResearchRequestDetailView(generics.RetrieveAPIView):
    serializer_class=ResearchRequestSerializer
    permission_classes=[permissions.IsAuthenticated]
    lookup_field="id"
    def get_queryset(self):
        return ResearchRequest.objects.filter(organization__memberships__user=self.request.user,organization__memberships__status="active").distinct()

# Phase 2A: AI Research Brief Assistant API
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.exceptions import ValidationError, NotFound
from .models import ResearchAssistantSession
from django.utils import timezone
from .services.brief_assistant import process_message, generate_brief_document
from .services.ai_provider import AIProviderError


def _active_research_membership(user, organization_id):
    membership = Membership.objects.filter(
        user=user, organization_id=organization_id, status="active"
    ).select_related("organization").first()
    if not membership:
        raise PermissionDenied("You are not an active member of this organization.")
    if getattr(membership.organization, "org_type", None) not in ["client", "internal"]:
        raise PermissionDenied("Research assistants are available to client/internal organizations only.")
    if membership.role not in ["owner", "admin", "manager", "member"]:
        raise PermissionDenied("Your role cannot use the research assistant.")
    return membership


class ResearchAssistantStartView(APIView):
    permission_classes = [permissions.IsAuthenticated]



    def post(self, request):
        organization_id = request.data.get("organization")
        if not organization_id:
            raise ValidationError({"organization": "Organization ID is required."})
        membership = _active_research_membership(request.user, organization_id)
        session = ResearchAssistantSession.objects.create(
            organization=membership.organization,
            user=request.user,
        )
        initial_message = str(request.data.get("message", "")).strip()
        if initial_message:
            try:
                result, history = process_message([], {}, initial_message)
            except AIProviderError as exc:
                session.delete()
                return Response({"detail": str(exc)}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
            except ValueError as exc:
                session.delete()
                raise ValidationError({"message": str(exc)})
            session.conversation = history
            session.extracted_brief = result["extracted_fields"]
            session.missing_fields = result["missing_fields"]
            session.clarification_questions = result["clarification_questions"]
            session.ready_for_review = result["ready_for_review"]
            session.save()
            return Response({"session_id": session.id, **result}, status=status.HTTP_201_CREATED)
        return Response({
            "session_id": session.id,
            "assistant_message": "Tell me what research you want to conduct. You can describe it naturally, including your objective, target audience, geography, sample size, and any preferences you already have.",
            "extracted_fields": {},
            "missing_fields": ["title", "objective", "methodology", "target_audience", "geography", "sample_size"],
            "clarification_questions": [],
            "ready_for_review": False,
        }, status=status.HTTP_201_CREATED)


class ResearchAssistantMessageView(APIView):
    permission_classes = [permissions.IsAuthenticated]



    def post(self, request):
        session_id = request.data.get("session_id")
        message = str(request.data.get("message", "")).strip()
        if not session_id or not message:
            raise ValidationError({"session_id": "Required.", "message": "A non-empty message is required."})
        session = ResearchAssistantSession.objects.filter(
            id=session_id, user=request.user, status="active",
            organization__memberships__user=request.user,
            organization__memberships__status="active",
        ).distinct().first()
        if not session:
            raise NotFound("Assistant session not found or no longer accessible.")
        try:
            result, history = process_message(session.conversation, session.extracted_brief, message)
        except AIProviderError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        except ValueError as exc:
            raise ValidationError({"message": str(exc)})
        session.conversation = history
        session.extracted_brief = result["extracted_fields"]
        session.missing_fields = result["missing_fields"]
        session.clarification_questions = result["clarification_questions"]
        session.ready_for_review = result["ready_for_review"]
        session.save()
        return Response({"session_id": session.id, **result})



class ResearchAssistantGenerateBriefView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        session_id = request.data.get("session_id")

        if not session_id:
            raise ValidationError({"session_id": "Required."})

        session = ResearchAssistantSession.objects.filter(
            id=session_id,
            user=request.user,
            status="active",
            organization__memberships__user=request.user,
            organization__memberships__status="active",
        ).distinct().first()

        if not session:
            raise NotFound("Assistant session not found or no longer accessible.")

        try:
            document = generate_brief_document(
                session.conversation,
                session.extracted_brief,
            )
        except AIProviderError as exc:
            return Response(
                {"detail": str(exc)},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        except ValueError as exc:
            return Response(
                {"detail": f"AI generated an invalid research brief: {exc}"},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        session.generated_brief = document
        session.brief_status = "generated"
        session.brief_generated_at = timezone.now()
        session.brief_approved_at = None
        session.save(
            update_fields=[
                "generated_brief",
                "brief_status",
                "brief_generated_at",
                "brief_approved_at",
                "updated_at",
            ]
        )

        return Response({
            "session_id": session.id,
            "generated_brief": session.generated_brief,
            "brief_status": session.brief_status,
            "brief_generated_at": session.brief_generated_at,
            "extracted_fields": session.extracted_brief,
            "missing_fields": session.missing_fields,
            "clarification_questions": session.clarification_questions,
            "ready_for_review": session.ready_for_review,
        })

class ResearchAssistantSaveBriefView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        session_id = request.data.get("session_id")
        brief = request.data.get("generated_brief")

        if not session_id:
            raise ValidationError({"session_id": "Required."})

        if not isinstance(brief, dict):
            raise ValidationError({
                "generated_brief": "A valid brief object is required."
            })

        session = ResearchAssistantSession.objects.filter(
            id=session_id,
            user=request.user,
            status="active",
            organization__memberships__user=request.user,
            organization__memberships__status="active",
        ).distinct().first()

        if not session:
            raise NotFound("Assistant session not found or no longer accessible.")

        if session.brief_status == "not_generated":
            raise ValidationError({
                "generated_brief": "Generate a brief before saving it."
            })

        if session.brief_status == "approved":
            raise ValidationError({
                "generated_brief": "An approved brief cannot be modified through Save Draft."
            })

        # Validate title and executive summary
        title = brief.get("title")
        executive_summary = brief.get("executive_summary")

        if not isinstance(title, str) or not title.strip():
            raise ValidationError({
                "generated_brief.title": "Title is required."
            })

        if not isinstance(executive_summary, str) or not executive_summary.strip():
            raise ValidationError({
                "generated_brief.executive_summary": "Executive summary is required."
            })

        # Validate sections
        sections = brief.get("sections")

        if not isinstance(sections, list):
            raise ValidationError({
                "generated_brief.sections": "Sections must be a list."
            })

        validated_sections = []

        for index, section in enumerate(sections):
            if not isinstance(section, dict):
                raise ValidationError({
                    "generated_brief.sections": f"Section {index + 1} must be an object."
                })

            heading = section.get("heading")
            content = section.get("content")

            if not isinstance(heading, str) or not heading.strip():
                raise ValidationError({
                    "generated_brief.sections": f"Section {index + 1} requires a heading."
                })

            if not isinstance(content, str):
                raise ValidationError({
                    "generated_brief.sections": f"Section {index + 1} content must be text."
                })

            validated_sections.append({
                "heading": heading.strip(),
                "content": content.strip(),
            })

        # Validate supporting lists
        list_fields = [
            "client_confirmed_details",
            "proposed_items",
            "information_gaps",
        ]

        validated_lists = {}

        for field in list_fields:
            value = brief.get(field, [])

            if not isinstance(value, list) or not all(
                isinstance(item, str) for item in value
            ):
                raise ValidationError({
                    f"generated_brief.{field}": "Must be a list of text items."
                })

            validated_lists[field] = value

        # Save the client-edited brief
        session.generated_brief = {
            "title": title.strip(),
            "executive_summary": executive_summary.strip(),
            "sections": validated_sections,
            **validated_lists,
        }

        session.brief_status = "draft"
        session.brief_approved_at = None

        session.save(update_fields=[
            "generated_brief",
            "brief_status",
            "brief_approved_at",
            "updated_at",
        ])

        return Response({
            "session_id": session.id,
            "generated_brief": session.generated_brief,
            "brief_status": session.brief_status,
            "brief_generated_at": session.brief_generated_at,
            "saved": True,
            "message": "Research brief draft saved successfully.",
        }, status=status.HTTP_200_OK)

class ResearchAssistantRetrieveSessionView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, session_id):
        session = ResearchAssistantSession.objects.filter(
            id=session_id,
            user=request.user,
            status="active",
            organization__memberships__user=request.user,
            organization__memberships__status="active",
        ).distinct().first()

        if not session:
            raise NotFound("Research assistant session not found.")

        return Response(
            {
                "session_id": str(session.id),
                "organization_id": str(session.organization_id),
                "conversation": session.conversation,
                "extracted_fields": session.extracted_brief,
                "missing_fields": session.missing_fields,
                "clarification_questions": session.clarification_questions,
                "ready_for_review": session.ready_for_review,
                "generated_brief": session.generated_brief,
                "brief_status": session.brief_status,
                "brief_generated_at": session.brief_generated_at,
                "brief_approved_at": session.brief_approved_at,
                "session_status": session.status,
                "created_at": session.created_at,
                "updated_at": session.updated_at,
            },
            status=status.HTTP_200_OK,
        )

class ResearchAssistantListSessionsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        organization_id = request.query_params.get("organization_id")

        if not organization_id:
            raise ValidationError("organization_id is required.")

        membership = _active_research_membership(
            request.user,
            organization_id,
        )

        sessions = ResearchAssistantSession.objects.filter(
            organization=membership.organization,
            user=request.user,
            status="active",
            brief_status__in=["draft", "approved"],
        ).order_by("-updated_at")

        results = []

        for session in sessions:
            brief = session.generated_brief or {}

            results.append(
                {
                    "session_id": str(session.id),
                    "organization_id": str(session.organization_id),
                    "title": brief.get("title")
                    or session.extracted_brief.get("title")
                    or "Untitled Research",
                    "brief_status": session.brief_status,
                    "ready_for_review": session.ready_for_review,
                    "brief_generated_at": session.brief_generated_at,
                    "updated_at": session.updated_at,
                    "created_at": session.created_at,
                }
            )

        return Response(
            {
                "organization_id": str(membership.organization_id),
                "sessions": results,
                "count": len(results),
            },
            status=status.HTTP_200_OK,
        )

class ResearchAssistantApproveBriefView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        session_id = request.data.get("session_id")

        if not session_id:
            raise ValidationError({"session_id": "Required."})

        session = ResearchAssistantSession.objects.filter(
            id=session_id,
            user=request.user,
            status="active",
            organization__memberships__user=request.user,
            organization__memberships__status="active",
        ).distinct().first()

        if not session:
            raise NotFound("Assistant session not found or no longer accessible.")

        if session.brief_status == "not_generated":
            raise ValidationError({
                "brief": "Generate a research brief before approving it."
            })

        if session.brief_status == "approved":
            return Response({
                "session_id": str(session.id),
                "generated_brief": session.generated_brief,
                "brief_status": session.brief_status,
                "brief_approved_at": session.brief_approved_at,
                "approved": True,
                "message": "This research brief is already approved.",
            })

        brief = session.generated_brief or {}

        if not brief.get("title") or not brief.get("executive_summary"):
            raise ValidationError({
                "brief": "The saved research brief is incomplete and cannot be approved."
            })

        if not isinstance(brief.get("sections"), list):
            raise ValidationError({
                "brief": "The research brief sections are invalid."
            })

        session.brief_status = "approved"
        session.brief_approved_at = timezone.now()

        session.save(update_fields=[
            "brief_status",
            "brief_approved_at",
            "updated_at",
        ])

        return Response({
            "session_id": str(session.id),
            "generated_brief": session.generated_brief,
            "brief_status": session.brief_status,
            "brief_approved_at": session.brief_approved_at,
            "approved": True,
            "message": "Research brief approved successfully.",
        }, status=status.HTTP_200_OK)