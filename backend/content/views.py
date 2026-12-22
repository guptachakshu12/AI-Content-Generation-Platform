
from django.db.models import Max

from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import ContentPiece, ContentVersion
from .serializers import (
    ContentPieceSerializer,
    ContentVersionSerializer
)


class ContentPieceViewSet(viewsets.ModelViewSet):

    serializer_class = ContentPieceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return ContentPiece.objects.filter(
            user=self.request.user
        ).order_by('-created_at')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    # Save the previous content before updating
    def perform_update(self, serializer):

        old_content = self.get_object()

        last_version = ContentVersion.objects.filter(
            content_piece=old_content
        ).aggregate(
            latest=Max('version_number')
        )['latest'] or 0

        ContentVersion.objects.create(
            content_piece=old_content,
            version_number=last_version + 1,
            body=old_content.body,
            change_description='Automatically saved before editing'
        )

        serializer.save()

    # Get all versions of a content piece
    @action(detail=True, methods=['get'], url_path='versions')
    def versions(self, request, pk=None):

        content = self.get_object()

        versions = ContentVersion.objects.filter(
            content_piece=content
        ).order_by('-version_number')

        serializer = ContentVersionSerializer(
            versions,
            many=True
        )

        return Response({
            'success': True,
            'content_id': content.id,
            'total_versions': versions.count(),
            'versions': serializer.data
        })

    # Restore a previous content version
    @action(detail=True, methods=['post'], url_path='restore')
    def restore(self, request, pk=None):

        content = self.get_object()

        version_id = request.data.get('version_id')

        if not version_id:
            return Response(
                {
                    'success': False,
                    'message': 'Version ID is required.'
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            selected_version = ContentVersion.objects.get(
                id=version_id,
                content_piece=content
            )

        except ContentVersion.DoesNotExist:
            return Response(
                {
                    'success': False,
                    'message': 'Version not found.'
                },
                status=status.HTTP_404_NOT_FOUND
            )

        # Save current content before restoring
        last_version = ContentVersion.objects.filter(
            content_piece=content
        ).aggregate(
            latest=Max('version_number')
        )['latest'] or 0

        ContentVersion.objects.create(
            content_piece=content,
            version_number=last_version + 1,
            body=content.body,
            change_description=(
                f'Saved before restoring version '
                f'{selected_version.version_number}'
            )
        )

        # Restore selected version
        content.body = selected_version.body
        content.word_count = len(selected_version.body.split())
        content.save()

        return Response(
            {
                'success': True,
                'message': 'Content version restored successfully.',
                'restored_version': selected_version.version_number,
                'content_id': content.id,
                'body': content.body
            },
            status=status.HTTP_200_OK
        )


class ContentVersionViewSet(viewsets.ModelViewSet):

    serializer_class = ContentVersionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return ContentVersion.objects.filter(
            content_piece__user=self.request.user
        ).order_by('-version_number')
