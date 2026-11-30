from django.contrib import admin
from django.db.models import Case, When, IntegerField

from .models import VendorProfile


@admin.register(VendorProfile)
class VendorProfileAdmin(admin.ModelAdmin):

    # -------------------------------------------------
    # LIST VIEW
    # -------------------------------------------------

    list_display = (
        "organization",
        "legal_company_name_display",
        "verification_status",
        "declared_audience_size",
        "currently_available_capacity",
        "verified_audience_size",
        "contact_name",
        "contact_email",
        "updated_at",
    )

    list_filter = (
        "verification_status",
        "company_type",
        "registration_type",
    )

    search_fields = (
        "organization__name",
        "legal_company_name",
        "contact_name",
        "contact_email",
        "contact_phone",
        "registration_number",
    )

    list_per_page = 25

    # -------------------------------------------------
    # CUSTOM DISPLAY
    # -------------------------------------------------

    @admin.display(description="Legal Company Name")
    def legal_company_name_display(self, obj):
        return obj.legal_company_name or "—"

    # -------------------------------------------------
    # PRIORITIZE PENDING VERIFICATION
    # -------------------------------------------------

    def get_queryset(self, request):
        queryset = super().get_queryset(request)

        return queryset.annotate(
            verification_priority=Case(
                When(
                    verification_status="pending",
                    then=0,
                ),
                When(
                    verification_status="unverified",
                    then=1,
                ),
                When(
                    verification_status="rejected",
                    then=2,
                ),
                When(
                    verification_status="verified",
                    then=3,
                ),
                default=4,
                output_field=IntegerField(),
            )
        ).order_by(
            "verification_priority",
            "-updated_at",
        )

    # -------------------------------------------------
    # READ-ONLY SYSTEM FIELDS
    # -------------------------------------------------

    readonly_fields = (
        "created_at",
        "updated_at",
    )

    # -------------------------------------------------
    # DETAIL VIEW SECTIONS
    # -------------------------------------------------

    fieldsets = (

        (
            "Company Identity",
            {
                "fields": (
                    "organization",
                    "legal_company_name",
                    "company_type",
                    "year_founded",
                    "employee_size",
                    "headquarters_address",
                    "registration_type",
                    "registration_number",
                ),
            },
        ),

        (
            "Company Information",
            {
                "fields": (
                    "company_description",
                    "website",
                    "contact_name",
                    "contact_email",
                    "contact_phone",
                ),
            },
        ),

        (
            "Audience & Capacity",
            {
                "fields": (
                    "declared_audience_size",
                    "currently_available_capacity",
                    "max_daily_completes",
                    "typical_delivery_days",
                ),
            },
        ),

        (
            "Audience Capabilities",
            {
                "fields": (
                    "respondent_types",
                    "audience_segments",
                    "industry_specialties",
                ),
            },
        ),

        (
            "Geography & Languages",
            {
                "fields": (
                    "countries",
                    "regions",
                    "cities",
                    "languages",
                ),
            },
        ),

        (
            "Recruitment & Research Capabilities",
            {
                "fields": (
                    "recruitment_methods",
                    "survey_modes",
                    "supported_quota_dimensions",
                ),
            },
        ),

        (
            "Quality & Technology",
            {
                "fields": (
                    "quality_control_methods",
                    "integrations",
                ),
            },
        ),

        (
            "OpinionBunch Verification Review",
            {
                "description": (
                    "Platform administrators review and manage "
                    "vendor verification information here."
                ),
                "fields": (
                    "verification_status",
                    "verified_audience_size",
                    "verified_at",
                    "verification_notes",
                ),
            },
        ),

        (
            "System Information",
            {
                "fields": (
                    "created_at",
                    "updated_at",
                ),
            },
        ),
    )