from django.utils import timezone

from rest_framework import permissions, status
from rest_framework.exceptions import NotFound, PermissionDenied
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.organizations.models import Organization, Membership

from .models import VendorProfile
from .serializers import (
    VendorProfileSerializer,
    VendorVerificationSubmitSerializer,
)


def get_active_membership(user, org_id):
    """
    Get the authenticated user's active membership
    in the requested organization.
    """

    membership = Membership.objects.filter(
        organization_id=org_id,
        user=user,
        status=Membership.Status.ACTIVE,
        organization__is_active=True,
    ).select_related("organization").first()

    if not membership:
        raise NotFound(
            "Organization not found or you do not have active access."
        )

    return membership


def require_vendor_organization(membership):
    """
    Vendor endpoints must only be used by Vendor organizations.
    """

    if membership.organization.org_type != Organization.Type.VENDOR:
        raise NotFound("Vendor organization not found.")


def can_edit_vendor_profile(membership):
    return membership.role in [
        Membership.Role.OWNER,
        Membership.Role.ADMIN,
        Membership.Role.MANAGER,
    ]


class VendorProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_profile(self, organization):
        profile, _ = VendorProfile.objects.get_or_create(
            organization=organization
        )
        return profile

    def get(self, request, org_id):
        membership = get_active_membership(request.user, org_id)

        require_vendor_organization(membership)

        profile = self.get_profile(membership.organization)

        serializer = VendorProfileSerializer(profile)

        return Response(serializer.data)

    def put(self, request, org_id):
        membership = get_active_membership(request.user, org_id)

        require_vendor_organization(membership)

        if not can_edit_vendor_profile(membership):
            raise PermissionDenied(
                "You do not have permission to edit the vendor profile."
            )

        profile = self.get_profile(membership.organization)

        serializer = VendorProfileSerializer(
            profile,
            data=request.data,
        )

        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(serializer.data)

    def patch(self, request, org_id):
        membership = get_active_membership(request.user, org_id)

        require_vendor_organization(membership)

        if not can_edit_vendor_profile(membership):
            raise PermissionDenied(
                "You do not have permission to edit the vendor profile."
            )

        profile = self.get_profile(membership.organization)

        serializer = VendorProfileSerializer(
            profile,
            data=request.data,
            partial=True,
        )

        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(serializer.data)


class VendorVerificationSubmitView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    REQUIRED_FIELDS = [
        "company_description",
        "contact_name",
        "contact_email",
        "contact_phone",
        "declared_audience_size",
        "respondent_types",
        "countries",
        "languages",
        "recruitment_methods",
        "quality_control_methods",
    ]

    def post(self, request, org_id):
        membership = get_active_membership(request.user, org_id)

        require_vendor_organization(membership)

        if not can_edit_vendor_profile(membership):
            raise PermissionDenied(
                "Only organization owners, admins, and managers "
                "can submit a vendor profile for verification."
            )

        serializer = VendorVerificationSubmitSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        profile, _ = VendorProfile.objects.get_or_create(
            organization=membership.organization
        )

        missing_fields = []

        for field_name in self.REQUIRED_FIELDS:
            value = getattr(profile, field_name)

            if value is None:
                missing_fields.append(field_name)

            elif isinstance(value, str) and not value.strip():
                missing_fields.append(field_name)

            elif isinstance(value, list) and not value:
                missing_fields.append(field_name)

            elif isinstance(value, (int, float)) and value <= 0:
                missing_fields.append(field_name)

        if missing_fields:
            return Response(
                {
                    "detail": (
                        "Vendor profile is incomplete. "
                        "Complete the required fields before submission."
                    ),
                    "missing_fields": missing_fields,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if profile.verification_status == (
            VendorProfile.VerificationStatus.VERIFIED
        ):
            return Response(
                {
                    "detail": "This vendor profile is already verified."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        profile.verification_status = (
            VendorProfile.VerificationStatus.PENDING
        )

        profile.save(
            update_fields=[
                "verification_status",
                "updated_at",
            ]
        )

        return Response(
            {
                "detail": (
                    "Vendor profile submitted successfully "
                    "for verification."
                ),
                "verification_status": profile.verification_status,
                "submitted_at": timezone.now(),
            },
            status=status.HTTP_200_OK,
        )