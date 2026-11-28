from django.contrib import admin
from django.urls import path, include
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from apps.core.views import health_check
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from apps.identity.views import SignupView, MeView
from apps.organizations.views import OrganizationCreateView, MyOrganizationsView, OrganizationMembersView, MemberRoleView, OrganizationInvitationsView, InvitationResendView, InvitationAcceptView
from apps.vendors import urls as vendor_urls

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/health/", health_check, name="health"),
    path("api/v1/auth/signup/", SignupView.as_view(), name="signup"),
    path("api/v1/auth/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/v1/auth/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("api/v1/auth/me/", MeView.as_view(), name="me"),
    path("api/v1/organizations/", OrganizationCreateView.as_view(), name="organization-create"),
    path("api/v1/organizations/mine/", MyOrganizationsView.as_view(), name="organization-mine"),
    path("api/v1/organizations/<uuid:org_id>/members/", OrganizationMembersView.as_view(), name="organization-members"),
    path("api/v1/organizations/<uuid:org_id>/members/<int:member_id>/", MemberRoleView.as_view(), name="organization-member-detail"),
    path("api/v1/organizations/<uuid:org_id>/invitations/", OrganizationInvitationsView.as_view(), name="organization-invitations"),
    path("api/v1/organizations/<uuid:org_id>/invitations/<uuid:invitation_id>/", InvitationResendView.as_view(), name="organization-invitation-detail"),
    path("api/v1/organizations/invitations/accept/", InvitationAcceptView.as_view(), name="organization-invitation-accept"),
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="api-docs"),

    path("api/v1/", include("apps.research.urls")),
    path("api/v1/", include(vendor_urls)),
]
