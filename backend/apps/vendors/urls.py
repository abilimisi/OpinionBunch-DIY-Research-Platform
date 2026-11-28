from django.urls import path

from .views import (
    VendorProfileView,
    VendorVerificationSubmitView,
)


urlpatterns = [
    path(
        "organizations/<uuid:org_id>/vendor-profile/",
        VendorProfileView.as_view(),
        name="vendor-profile",
    ),
    path(
        "organizations/<uuid:org_id>/vendor-profile/submit-verification/",
        VendorVerificationSubmitView.as_view(),
        name="vendor-profile-submit-verification",
    ),
]