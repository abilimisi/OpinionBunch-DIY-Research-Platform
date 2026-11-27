from django.utils.text import slugify
from django.contrib.auth import get_user_model
from django.db import transaction
from rest_framework import generics, permissions, status
from rest_framework.exceptions import PermissionDenied, NotFound, ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView
from drf_spectacular.utils import extend_schema, OpenApiResponse
from .models import Organization, Membership
from .serializers import OrganizationSerializer, MembershipSerializer, MemberAddSerializer, MemberRoleSerializer
User = get_user_model()

def membership_for(user, org_id):
    try:
        return Membership.objects.select_related("organization").get(organization_id=org_id, user=user, status=Membership.Status.ACTIVE, organization__is_active=True)
    except Membership.DoesNotExist:
        raise NotFound("Organization not found or you do not have active access.")

def can_manage(membership):
    return membership.role in [Membership.Role.OWNER, Membership.Role.ADMIN]

class OrganizationCreateView(generics.CreateAPIView):
    serializer_class = OrganizationSerializer
    permission_classes = [permissions.IsAuthenticated]
    def perform_create(self, serializer):
        org_type = serializer.validated_data.get("org_type")
        if org_type == Organization.Type.INTERNAL:
            raise PermissionDenied("Internal organizations can only be created by platform administrators.")
        name = serializer.validated_data["name"]
        base = slugify(name) or "organization"
        slug = base; n = 2
        while Organization.objects.filter(slug=slug).exists():
            slug = f"{base}-{n}"; n += 1
        org = serializer.save(slug=slug)
        Membership.objects.create(organization=org, user=self.request.user, role=Membership.Role.OWNER)

class MyOrganizationsView(generics.ListAPIView):
    serializer_class = MembershipSerializer
    permission_classes = [permissions.IsAuthenticated]
    def get_queryset(self):
        return Membership.objects.filter(user=self.request.user, status=Membership.Status.ACTIVE, organization__is_active=True).select_related("organization", "user")

class OrganizationMembersView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    def get(self, request, org_id):
        membership_for(request.user, org_id)
        qs = Membership.objects.filter(organization_id=org_id).select_related("user", "organization")
        return Response(MembershipSerializer(qs, many=True).data)
    def post(self, request, org_id):
        actor = membership_for(request.user, org_id)
        if not can_manage(actor): raise PermissionDenied("Only owners and admins can add members.")
        serializer = MemberAddSerializer(data=request.data); serializer.is_valid(raise_exception=True)
        target = User.objects.get(email=serializer.validated_data["email"])
        role = serializer.validated_data["role"]
        existing = Membership.objects.filter(organization_id=org_id, user=target).first()
        if existing:
            if existing.status == Membership.Status.ACTIVE: raise ValidationError("This user is already an active member.")
            existing.status = Membership.Status.ACTIVE; existing.role = role; existing.save(update_fields=["status", "role"])
            return Response(MembershipSerializer(existing).data, status=200)
        member = Membership.objects.create(organization_id=org_id, user=target, role=role, status=Membership.Status.ACTIVE)
        return Response(MembershipSerializer(member).data, status=201)

class MemberRoleView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    def patch(self, request, org_id, member_id):
        actor = membership_for(request.user, org_id)
        if actor.role not in [Membership.Role.OWNER, Membership.Role.ADMIN]: raise PermissionDenied("Only owners and admins can change roles.")
        target = Membership.objects.filter(id=member_id, organization_id=org_id).first()
        if not target: raise NotFound("Member not found.")
        serializer = MemberRoleSerializer(data=request.data); serializer.is_valid(raise_exception=True)
        new_role = serializer.validated_data["role"]
        if target.role == Membership.Role.OWNER or new_role == Membership.Role.OWNER:
            if actor.role != Membership.Role.OWNER: raise PermissionDenied("Only an owner can transfer or modify owner privileges.")
        target.role = new_role; target.save(update_fields=["role"])
        return Response(MembershipSerializer(target).data)
    def delete(self, request, org_id, member_id):
        actor = membership_for(request.user, org_id)
        target = Membership.objects.filter(id=member_id, organization_id=org_id).first()
        if not target: raise NotFound("Member not found.")
        if target.role == Membership.Role.OWNER:
            if actor.role != Membership.Role.OWNER: raise PermissionDenied("Only an owner can remove an owner.")
            owners = Membership.objects.filter(organization_id=org_id, role=Membership.Role.OWNER, status=Membership.Status.ACTIVE).count()
            if owners <= 1: raise ValidationError("Cannot remove the last active owner.")
        elif not can_manage(actor): raise PermissionDenied("Only owners and admins can remove members.")
        if target.user_id == request.user.id and target.role == Membership.Role.OWNER:
            raise ValidationError("Transfer ownership before leaving this organization.")
        target.status = Membership.Status.SUSPENDED; target.save(update_fields=["status"])
        return Response(status=204)


# Organization invitations: token is stored as a SHA-256 hash, never as plaintext.
import hashlib
import secrets
from datetime import timedelta
from django.utils import timezone
from django.core.mail import EmailMultiAlternatives
from django.conf import settings
from .models import Invitation
from rest_framework import serializers

class InvitationCreateSerializer(serializers.Serializer):
    email = serializers.EmailField()
    role = serializers.ChoiceField(choices=[(r, r) for r in ["admin", "manager", "member", "viewer"]])

class InvitationSerializer(serializers.ModelSerializer):
    organization_name = serializers.CharField(source="organization.name", read_only=True)
    invited_by_email = serializers.EmailField(source="invited_by.email", read_only=True)
    class Meta:
        model = Invitation
        fields = ["id", "organization", "organization_name", "email", "role", "status", "invited_by_email", "expires_at", "accepted_at", "created_at"]
        read_only_fields = fields

def _hash_invitation_token(token):
    return hashlib.sha256(token.encode("utf-8")).hexdigest()

def _send_invitation(invitation, token):
    frontend_url = getattr(settings, "FRONTEND_URL", "http://localhost:5173")
    invite_url = f"{frontend_url.rstrip('/')}/accept-invitation?token={token}"
    subject = f"Invitation to join {invitation.organization.name} — Opinion Bunch"
    text_body = (f"You have been invited to join {invitation.organization.name} as {invitation.role}.\n\n"
                 f"Accept your invitation: {invite_url}\n\n"
                 f"This invitation expires {invitation.expires_at.isoformat()}. If you were not expecting this invitation, you can ignore this email.")
    html_body = f"""<!doctype html><html><body style='font-family:Arial,sans-serif;background:#f4f7fb;padding:32px;color:#17324d'>
    <div style='max-width:560px;margin:auto;background:white;border-radius:16px;padding:32px;border:1px solid #dbe5ef'>
    <h2 style='margin-top:0'>You're invited to Opinion Bunch</h2><p>You have been invited to join <strong>{invitation.organization.name}</strong> as <strong>{invitation.role}</strong>.</p>
    <p><a href='{invite_url}' style='display:inline-block;background:#173d63;color:white;padding:14px 22px;border-radius:8px;text-decoration:none;font-weight:bold'>Accept invitation</a></p>
    <p>If the button doesn't work, copy this link:</p><p style='word-break:break-all'>{invite_url}</p>
    <p>This invitation expires {invitation.expires_at.isoformat()}.</p><p style='color:#718096;font-size:12px'>If you were not expecting this invitation, you can ignore this email.</p></div></body></html>"""
    email = EmailMultiAlternatives(subject, text_body, getattr(settings, "DEFAULT_FROM_EMAIL", "noreply@opinionbunch.local"), [invitation.email])
    email.attach_alternative(html_body, "text/html")
    email.send(fail_silently=False)

class OrganizationInvitationsView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    @extend_schema(responses={200: InvitationSerializer(many=True)}, description="List organization invitations. Owner/admin only.")
    def get(self, request, org_id):
        actor = membership_for(request.user, org_id)
        if not can_manage(actor): raise PermissionDenied("Only owners and admins can view invitations.")
        qs = Invitation.objects.filter(organization_id=org_id).select_related("organization", "invited_by")
        return Response(InvitationSerializer(qs, many=True).data)
    @extend_schema(request=InvitationCreateSerializer, responses={201: InvitationSerializer}, description="Create an organization invitation. Owner/admin only.")
    def post(self, request, org_id):
        actor = membership_for(request.user, org_id)
        if not can_manage(actor): raise PermissionDenied("Only owners and admins can invite members.")
        serializer = InvitationCreateSerializer(data=request.data); serializer.is_valid(raise_exception=True)
        email = serializer.validated_data["email"].strip().lower(); role = serializer.validated_data["role"]
        if actor.role != Membership.Role.OWNER and role == Membership.Role.ADMIN:
            # Admin may invite other admins; owner privilege remains owner-only.
            pass
        existing_member = Membership.objects.filter(organization_id=org_id, user__email__iexact=email, status=Membership.Status.ACTIVE).exists()
        if existing_member: raise ValidationError("This email is already an active organization member.")
        pending = Invitation.objects.filter(organization_id=org_id, email__iexact=email, status=Invitation.Status.PENDING, expires_at__gt=timezone.now()).first()
        if pending: raise ValidationError("A pending invitation already exists for this email.")
        raw_token = secrets.token_urlsafe(32)
        invitation = Invitation.objects.create(organization_id=org_id, email=email, role=role, invited_by=request.user, token_hash=_hash_invitation_token(raw_token), expires_at=timezone.now()+timedelta(days=7))
        _send_invitation(invitation, raw_token)
        return Response(InvitationSerializer(invitation).data, status=status.HTTP_201_CREATED)

class InvitationResendView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    @extend_schema(request=None, responses={200: OpenApiResponse(description="Invitation resent, with updated invitation details.")}, description="Resend a pending invitation and refresh its token/expiry.")
    def post(self, request, org_id, invitation_id):
        actor = membership_for(request.user, org_id)
        if not can_manage(actor): raise PermissionDenied("Only owners and admins can resend invitations.")
        invitation = Invitation.objects.filter(id=invitation_id, organization_id=org_id).first()
        if not invitation: raise NotFound("Invitation not found.")
        if invitation.status != Invitation.Status.PENDING: raise ValidationError("Only pending invitations can be resent.")
        raw_token = secrets.token_urlsafe(32)
        invitation.token_hash = _hash_invitation_token(raw_token); invitation.expires_at = timezone.now()+timedelta(days=7); invitation.save(update_fields=["token_hash", "expires_at", "updated_at"])
        _send_invitation(invitation, raw_token)
        return Response({"detail": "Invitation resent", "invitation": InvitationSerializer(invitation).data})
    @extend_schema(request=None, responses={204: OpenApiResponse(description="Invitation canceled.")}, description="Cancel a pending invitation. Owner/admin only.")
    def delete(self, request, org_id, invitation_id):
        actor = membership_for(request.user, org_id)
        if not can_manage(actor): raise PermissionDenied("Only owners and admins can cancel invitations.")
        invitation = Invitation.objects.filter(id=invitation_id, organization_id=org_id).first()
        if not invitation: raise NotFound("Invitation not found.")
        if invitation.status != Invitation.Status.PENDING: raise ValidationError("Only pending invitations can be canceled.")
        invitation.status = Invitation.Status.CANCELED; invitation.save(update_fields=["status", "updated_at"])
        return Response(status=204)

class InvitationAcceptSerializer(serializers.Serializer):
    token = serializers.CharField(min_length=20, help_text="Invitation token received in the invitation email.")

class InvitationAcceptView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    @extend_schema(request=InvitationAcceptSerializer, responses={200: OpenApiResponse(description="Invitation accepted and membership activated.")})
    def post(self, request):
        token = request.data.get("token", "")
        if not isinstance(token, str) or len(token) < 20: raise ValidationError("A valid invitation token is required.")
        invitation = Invitation.objects.filter(token_hash=_hash_invitation_token(token)).select_related("organization").first()
        if not invitation: raise NotFound("Invitation token is invalid.")
        if invitation.status != Invitation.Status.PENDING: raise ValidationError("This invitation is no longer pending.")
        if invitation.expires_at <= timezone.now():
            invitation.status = Invitation.Status.EXPIRED; invitation.save(update_fields=["status", "updated_at"])
            raise ValidationError("This invitation has expired.")
        if request.user.email.strip().lower() != invitation.email.strip().lower(): raise PermissionDenied("Sign in with the invited email address to accept this invitation.")
        with transaction.atomic():
            membership, created = Membership.objects.get_or_create(organization=invitation.organization, user=request.user, defaults={"role": invitation.role, "status": Membership.Status.ACTIVE})
            if not created:
                if membership.status == Membership.Status.ACTIVE: raise ValidationError("You are already an active member of this organization.")
                membership.role = invitation.role; membership.status = Membership.Status.ACTIVE; membership.save(update_fields=["role", "status"])
            invitation.status = Invitation.Status.ACCEPTED; invitation.accepted_by=request.user; invitation.accepted_at=timezone.now(); invitation.save(update_fields=["status", "accepted_by", "accepted_at", "updated_at"])
        return Response({"detail": "Invitation accepted", "membership": MembershipSerializer(membership).data}, status=200)
