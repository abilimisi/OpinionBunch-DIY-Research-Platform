from django.core.exceptions import ValidationError
from django.db import models

from apps.organizations.models import Organization


class VendorProfile(models.Model):
    class VerificationStatus(models.TextChoices):
        UNVERIFIED = "unverified", "Unverified"
        PENDING = "pending", "Pending Verification"
        VERIFIED = "verified", "Verified"
        REJECTED = "rejected", "Rejected"

    # -------------------------------------------------
    # Company identity
    # -------------------------------------------------

    legal_company_name = models.CharField(
        max_length=250,
        blank=True,
        help_text="Legal name of the registered company.",
    )

    company_type = models.CharField(
        max_length=50,
        blank=True,
        help_text="Business entity type.",
    )

    year_founded = models.PositiveSmallIntegerField(
        null=True,
        blank=True,
        help_text="Year the company was established.",
    )

    employee_size = models.CharField(
        max_length=50,
        blank=True,
        help_text="Approximate company employee size.",
    )

    headquarters_address = models.TextField(
        blank=True,
        help_text="Primary headquarters or registered business address.",
    )

    registration_type = models.CharField(
        max_length=50,
        blank=True,
        help_text="Registration identifier type, such as CIN, LLPIN, GSTIN, PAN, or Other.",
    )

    registration_number = models.CharField(
        max_length=100,
        blank=True,
        help_text="Company registration or identification number.",
    )

    # Connects to our existing Vendor organization.
    organization = models.OneToOneField(
        Organization,
        on_delete=models.CASCADE,
        related_name="vendor_profile",
    )

    # -------------------------------------------------
    # Company information
    # -------------------------------------------------
    company_description = models.TextField(blank=True)
    website = models.URLField(blank=True)

    contact_name = models.CharField(
        max_length=150,
        blank=True,
    )

    contact_email = models.EmailField(blank=True)

    contact_phone = models.CharField(
        max_length=30,
        blank=True,
    )

    # -------------------------------------------------
    # Respondent supply and capacity
    # -------------------------------------------------
    declared_audience_size = models.PositiveBigIntegerField(
        default=0,
        help_text="Total audience/panel size declared by the vendor.",
    )

    currently_available_capacity = models.PositiveIntegerField(
        default=0,
        help_text="Estimated respondents currently available for projects.",
    )

    max_daily_completes = models.PositiveIntegerField(
        default=0,
        help_text="Maximum completes the vendor claims they can deliver per day.",
    )

    typical_delivery_days = models.PositiveSmallIntegerField(
        null=True,
        blank=True,
        help_text="Vendor's typical delivery duration in days.",
    )

    # -------------------------------------------------
    # Audience capabilities
    # -------------------------------------------------
    respondent_types = models.JSONField(
        default=list,
        blank=True,
        help_text="Examples: B2C, B2B, healthcare professionals, students.",
    )

    audience_segments = models.JSONField(
        default=list,
        blank=True,
        help_text="Audience segments the vendor can recruit.",
    )

    industry_specialties = models.JSONField(
        default=list,
        blank=True,
        help_text="Industries or specialized audience areas.",
    )

    # -------------------------------------------------
    # Geography and languages
    # -------------------------------------------------
    countries = models.JSONField(
        default=list,
        blank=True,
    )

    regions = models.JSONField(
        default=list,
        blank=True,
    )

    cities = models.JSONField(
        default=list,
        blank=True,
    )

    languages = models.JSONField(
        default=list,
        blank=True,
    )

    # -------------------------------------------------
    # Recruitment and research capabilities
    # -------------------------------------------------
    recruitment_methods = models.JSONField(
        default=list,
        blank=True,
        help_text="Examples: owned panel, community, social media, referrals.",
    )

    survey_modes = models.JSONField(
        default=list,
        blank=True,
        help_text="Examples: online, CATI, CAPI, face-to-face.",
    )

    supported_quota_dimensions = models.JSONField(
        default=list,
        blank=True,
        help_text="Quota dimensions the vendor can support.",
    )

    # -------------------------------------------------
    # Quality and technology
    # -------------------------------------------------
    quality_control_methods = models.JSONField(
        default=list,
        blank=True,
    )

    integrations = models.JSONField(
        default=list,
        blank=True,
        help_text="APIs, survey platform integrations and technical capabilities.",
    )

    # -------------------------------------------------
    # Verification - controlled by OpinionBunch
    # -------------------------------------------------
    verification_status = models.CharField(
        max_length=20,
        choices=VerificationStatus.choices,
        default=VerificationStatus.UNVERIFIED,
    )

    verified_audience_size = models.PositiveBigIntegerField(
        null=True,
        blank=True,
        help_text="Audience size verified by OpinionBunch.",
    )

    verified_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    verification_notes = models.TextField(
        blank=True,
        help_text="Internal verification notes.",
    )

    # -------------------------------------------------
    # System timestamps
    # -------------------------------------------------
    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    class Meta:
        ordering = ["organization__name"]
        verbose_name = "Vendor Profile"
        verbose_name_plural = "Vendor Profiles"

    def clean(self):
        if self.organization_id and self.organization.org_type != Organization.Type.VENDOR:
            raise ValidationError(
                "VendorProfile can only be attached to a Vendor organization."
            )

    def __str__(self):
        return f"Vendor Profile - {self.organization.name}"