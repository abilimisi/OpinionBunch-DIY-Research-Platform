import uuid
from django.conf import settings
from django.db import models
from apps.organizations.models import Organization

class ResearchRequest(models.Model):
    STATUS_CHOICES = [("draft","Draft"),("submitted","Submitted"),("feasibility","Feasibility"),("quoted","Quoted"),("accepted","Accepted"),("cancelled","Cancelled")]
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey(Organization, on_delete=models.CASCADE, related_name="research_requests")
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="research_requests")
    title = models.CharField(max_length=240)
    objective = models.TextField()
    methodology = models.CharField(max_length=80)
    target_audience = models.TextField()
    geography = models.CharField(max_length=240)
    sample_size = models.PositiveIntegerField()
    incidence_rate = models.PositiveSmallIntegerField(default=50)
    loi_minutes = models.PositiveSmallIntegerField(default=10)
    timeline = models.CharField(max_length=240, blank=True)
    budget_range = models.CharField(max_length=120, blank=True)
    additional_requirements = models.TextField(blank=True)
    status = models.CharField(max_length=24, choices=STATUS_CHOICES, default="draft")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    class Meta: ordering = ["-created_at"]
    def __str__(self): return self.title


class ResearchAssistantSession(models.Model):
    STATUS_CHOICES = [
        ("active", "Active"),
        ("completed", "Completed"),
        ("archived", "Archived"),
    ]

    BRIEF_STATUS_CHOICES = [
        ("not_generated", "Not Generated"),
        ("generated", "Generated"),
        ("draft", "Draft"),
        ("approved", "Approved"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey(
        Organization,
        on_delete=models.CASCADE,
        related_name="research_assistant_sessions",
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="research_assistant_sessions",
    )

    conversation = models.JSONField(default=list, blank=True)
    extracted_brief = models.JSONField(default=dict, blank=True)
    missing_fields = models.JSONField(default=list, blank=True)
    clarification_questions = models.JSONField(default=list, blank=True)
    ready_for_review = models.BooleanField(default=False)

    # Phase 2: Actual generated research brief document
    generated_brief = models.JSONField(default=dict, blank=True)
    brief_status = models.CharField(
        max_length=20,
        choices=BRIEF_STATUS_CHOICES,
        default="not_generated",
    )
    brief_generated_at = models.DateTimeField(null=True, blank=True)
    brief_approved_at = models.DateTimeField(null=True, blank=True)

    status = models.CharField(
        max_length=16,
        choices=STATUS_CHOICES,
        default="active",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-updated_at"]

    def __str__(self):
        return f"Research assistant session {self.id} ({self.organization_id})"
