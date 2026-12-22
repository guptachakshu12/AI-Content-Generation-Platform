
from rest_framework import viewsets, permissions

from .models import BrandVoice
from .serializers import BrandVoiceSerializer


class BrandVoiceViewSet(viewsets.ModelViewSet):

    serializer_class = BrandVoiceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return BrandVoice.objects.filter(
            user=self.request.user
        ).order_by('-created_at')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
