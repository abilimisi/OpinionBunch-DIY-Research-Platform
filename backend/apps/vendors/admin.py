from django.contrib import admin

from .models import VendorProfile


@admin.register(VendorProfile)
class VendorProfileAdmin(admin.ModelAdmin):
    list_display = (
        "organization",
        "verification_status",
        "declared_audience_size",
        "currently_available_capacity",
        "max_daily_completes",
        "created_at",
    )

    list_filter = (
        "verification_status",
    )

    search_fields = (
        "organization__name",
        "contact_name",
        "contact_email",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )

    fieldsets = (
        (
            "Organization",
            {
                "fields": ("organization",),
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
            "Supply Capacity",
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
            "Recruitment & Research",
            {
                "fields": (
                    "recruitment_methods",
                    "survey_modes",
                    "supported_quota_dimensions",
                ),
            },
        ),
        (
            "Quality & Integrations",
            {
                "fields": (
                    "quality_control_methods",
                    "integrations",
                ),
            },
        ),
        (
            "OpinionBunch Verification",
            {
                "fields": (
                    "verification_status",
                    "verified_audience_size",
                    "verified_at",
                    "verification_notes",
                ),
            },
        ),
        (
            "System",
            {
                "fields": (
                    "created_at",
                    "updated_at",
                ),
            },
        ),
    )