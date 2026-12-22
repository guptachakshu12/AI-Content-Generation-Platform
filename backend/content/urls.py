
from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import ContentPieceViewSet, ContentVersionViewSet


router = DefaultRouter()

router.register(
    "content",
    ContentPieceViewSet,
    basename="content"
)

router.register(
    "versions",
    ContentVersionViewSet,
    basename="versions"
)


urlpatterns = [
    path("", include(router.urls)),
]
