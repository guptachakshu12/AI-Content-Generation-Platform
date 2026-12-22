
from rest_framework.routers import DefaultRouter

from .views import ContentPieceViewSet, ContentVersionViewSet

router = DefaultRouter()

router.register(
    r'content',
    ContentPieceViewSet,
    basename='content'
)

router.register(
    r'versions',
    ContentVersionViewSet,
    basename='content-version'
)

urlpatterns = router.urls
