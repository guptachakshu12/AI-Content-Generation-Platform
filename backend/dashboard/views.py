from django.db.models import Count

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from projects.models import Project
from brand_voices.models import BrandVoice
from content.models import ContentPiece


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def dashboard_stats(request):

    user = request.user

    # 1. Total projects
    total_projects = Project.objects.filter(
        user=user
    ).count()

    # 2. Total brand voices
    total_brand_voices = BrandVoice.objects.filter(
        user=user
    ).count()

    # 3. Total content pieces
    total_content = ContentPiece.objects.filter(
        user=user
    ).count()

    # 4. Content grouped by type
    content_by_type = (
        ContentPiece.objects
        .filter(user=user)
        .values("content_type")
        .annotate(total=Count("id"))
        .order_by("content_type")
    )

    # 5. Content grouped by status
    content_by_status = (
        ContentPiece.objects
        .filter(user=user)
        .values("status")
        .annotate(total=Count("id"))
        .order_by("status")
    )

    # 6. Five most recently created content pieces
    recent_content = (
        ContentPiece.objects
        .filter(user=user)
        .select_related("project")
        .order_by("-created_at")[:5]
    )

    recent_content_data = []

    for item in recent_content:
        recent_content_data.append({
            "id": item.id,
            "title": item.title,
            "content_type": item.content_type,
            "status": item.status,
            "project_name": item.project.name,
            "created_at": item.created_at.isoformat()
        })

    # 7. Return dashboard statistics
    return Response(
        {
            "success": True,
            "message": "Dashboard statistics retrieved successfully.",
            "data": {
                "overview": {
                    "total_projects": total_projects,
                    "total_brand_voices": total_brand_voices,
                    "total_content": total_content
                },
                "content_by_type": list(content_by_type),
                "content_by_status": list(content_by_status),
                "recent_content": recent_content_data
            }
        },
        status=status.HTTP_200_OK
    )

