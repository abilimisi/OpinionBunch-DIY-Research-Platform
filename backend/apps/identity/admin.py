from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User
@admin.register(User)
class MarketplaceUserAdmin(UserAdmin):
    ordering = ("email",)
    list_display = ("email", "username", "first_name", "last_name", "is_staff", "email_verified")
    fieldsets = UserAdmin.fieldsets + (("Marketplace", {"fields": ("email_verified", "phone")}),)
    add_fieldsets = UserAdmin.add_fieldsets + (("Marketplace", {"fields": ("email",)}),)
