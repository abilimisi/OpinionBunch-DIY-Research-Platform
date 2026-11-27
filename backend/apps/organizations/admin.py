from django.contrib import admin
from .models import Organization, Membership
@admin.register(Organization)
class OrganizationAdmin(admin.ModelAdmin):
    list_display = ("name", "org_type", "slug", "is_active", "created_at")
    search_fields = ("name", "slug")
    list_filter = ("org_type", "is_active")
@admin.register(Membership)
class MembershipAdmin(admin.ModelAdmin):
    list_display = ("organization", "user", "role", "status", "joined_at")
    list_filter = ("role", "status")
    search_fields = ("organization__name", "user__email")
