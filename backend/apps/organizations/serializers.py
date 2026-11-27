from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Organization, Membership
User = get_user_model()

class OrganizationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Organization
        fields = ["id", "name", "slug", "org_type", "is_active", "created_at"]
        read_only_fields = ["id", "slug", "is_active", "created_at"]

class MembershipSerializer(serializers.ModelSerializer):
    organization = OrganizationSerializer(read_only=True)
    user_id = serializers.IntegerField(source="user.id", read_only=True)
    email = serializers.EmailField(source="user.email", read_only=True)
    first_name = serializers.CharField(source="user.first_name", read_only=True)
    last_name = serializers.CharField(source="user.last_name", read_only=True)
    class Meta:
        model = Membership
        fields = ["id", "organization", "user_id", "email", "first_name", "last_name", "role", "status", "joined_at"]
        read_only_fields = fields

class MemberAddSerializer(serializers.Serializer):
    email = serializers.EmailField()
    role = serializers.ChoiceField(choices=[(r, label) for r, label in Membership.Role.choices if r != Membership.Role.OWNER])
    def validate_email(self, value):
        value = value.lower().strip()
        if not User.objects.filter(email=value).exists():
            raise serializers.ValidationError("No account exists with this email. Invite-by-email will be added in a later phase.")
        return value

class MemberRoleSerializer(serializers.Serializer):
    role = serializers.ChoiceField(choices=Membership.Role.choices)
