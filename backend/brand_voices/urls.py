
from rest_framework.routers import DefaultRouter
from .views import BrandVoiceViewSet

router = DefaultRouter()

router.register(
    r'brand-voices',
    BrandVoiceViewSet,
    basename='brand-voice'
)

urlpatterns = router.urls
