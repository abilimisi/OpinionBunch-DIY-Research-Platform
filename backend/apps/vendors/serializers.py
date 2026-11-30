from rest_framework import serializers

from .models import VendorProfile


class VendorProfileSerializer(serializers.ModelSerializer):
    organization_id = serializers.UUIDField(read_only=True)

    class Meta:
        model = VendorProfile
        fields = [
            "id",
            "organization_id",

            # Company identity
            "legal_company_name",
            "company_type",
            "year_founded",
            "employee_size",
            "headquarters_address",
            "registration_type",
            "registration_number",

            # Company information
            "company_description",
            "website",
            "contact_name",
            "contact_email",
            "contact_phone",

            # Supply capacity
            "declared_audience_size",
            "currently_available_capacity",
            "max_daily_completes",
            "typical_delivery_days",

            # Audience capabilities
            "respondent_types",
            "audience_segments",
            "industry_specialties",

            # Geography
            "countries",
            "regions",
            "cities",
            "languages",

            # Recruitment and research
            "recruitment_methods",
            "survey_modes",
            "supported_quota_dimensions",

            # Quality and technology
            "quality_control_methods",
            "integrations",

            # Verification - read-only for vendors
            "verification_status",
            "verified_audience_size",
            "verified_at",

            # System
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "organization_id",
            "verification_status",
            "verified_audience_size",
            "verified_at",
            "created_at",
            "updated_at",
        ]

    def validate_declared_audience_size(self, value):
        if value < 0:
            raise serializers.ValidationError(
                "Audience size cannot be negative."
            )
        return value

    def validate_currently_available_capacity(self, value):
        if value < 0:
            raise serializers.ValidationError(
                "Available capacity cannot be negative."
            )
        return value

    def validate_max_daily_completes(self, value):
        if value < 0:
            raise serializers.ValidationError(
                "Daily completes cannot be negative."
            )
        return value

    def validate_typical_delivery_days(self, value):
        if value is not None and value < 1:
            raise serializers.ValidationError(
                "Typical delivery days must be at least 1."
            )
        return value

    def validate_year_founded(self, value):
        if value is None:
            return value

        from datetime import date

        current_year = date.today().year

        if value < 1800 or value > current_year:
            raise serializers.ValidationError(
                f"Year founded must be between 1800 and {current_year}."
            )

        return value


class VendorVerificationSubmitSerializer(serializers.Serializer):
    """
    Used only to validate whether a vendor profile is ready
    to be submitted for OpinionBunch verification.
    """

    confirm_information_accuracy = serializers.BooleanField()

    def validate_confirm_information_accuracy(self, value):
        if not value:
            raise serializers.ValidationError(
                "You must confirm that the information provided is accurate."
            )
        return value