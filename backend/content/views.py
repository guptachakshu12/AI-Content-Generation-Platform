
from rest_framework import viewsets, permissions

from .models import ContentPiece
from .serializers import ContentPieceSerializer
from .models import ContentVersion
from .serializers import ContentVersionSerializer


class ContentPieceViewSet(viewsets.ModelViewSet):

    serializer_class = ContentPieceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return ContentPiece.objects.filter(
            user=self.request.user
        ).order_by('-created_at')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class ContentVersionViewSet(viewsets.ModelViewSet):

    serializer_class = ContentVersionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return ContentVersion.objects.filter(
            content_piece__user=self.request.user
        ).order_by('-version_number')

