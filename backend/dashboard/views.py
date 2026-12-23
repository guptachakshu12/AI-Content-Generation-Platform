
from datetime import timedelta

from django.db.models import Count
from django.db.models.functions import TruncDate
from django.utils import timezone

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

    today = timezone.localdate()
    month_start = today.replace(day=1)
    previous_month_end = month_start - timedelta(days=1)
    previous_month_start = previous_month_end.replace(day=1)

    # Activity chart range: 7, 30 or 90 days.
    try:
        days = int(request.query_params.get("days", 7))
    except (TypeError, ValueError):
        days = 7

    if days not in [7, 30, 90]:
        days = 7

    start_date = today - timedelta(days=days - 1)

    projects = Project.objects.filter(user=user)
    brand_voices = BrandVoice.objects.filter(user=user)
    content = ContentPiece.objects.filter(user=user)

    # 1. Overview statistics
    total_projects = projects.count()
    total_brand_voices = brand_voices.count()
    total_content = content.count()

    published_content = content.filter(status="published").count()

    published_percentage = (
        round((published_content / total_content) * 100, 1)
        if total_content else 0
    )

    # 2. Monthly content creation
    content_created_this_month = content.filter(
        created_at__date__gte=month_start,
        created_at__date__lte=today
    ).count()

    content_created_previous_month = content.filter(
        created_at__date__gte=previous_month_start,
        created_at__date__lte=previous_month_end
    ).count()

    if content_created_previous_month:
        monthly_content_change = round(
            (
                (content_created_this_month - content_created_previous_month)
                / content_created_previous_month
            ) * 100,
            1
        )
    else:
        monthly_content_change = (
            100 if content_created_this_month > 0 else 0
        )

    # 3. Active projects this month.
    active_projects_this_month = projects.filter(
        updated_at__date__gte=month_start,
        updated_at__date__lte=today
    ).count()

    # 4. Content grouped by type.
    content_by_type = (
        content.values("content_type")
        .annotate(total=Count("id"))
        .order_by("content_type")
    )

    # 5. Content grouped by workflow status.
    content_by_status = (
        content.values("status")
        .annotate(total=Count("id"))
        .order_by("status")
    )

    # 6. Daily content creation activity.
    activity_results = (
        content.filter(
            created_at__date__gte=start_date,
            created_at__date__lte=today
        )
        .annotate(day=TruncDate("created_at"))
        .values("day")
        .annotate(total=Count("id"))
        .order_by("day")
    )

    activity_lookup = {
        item["day"]: item["total"]
        for item in activity_results
    }

    activity = [
        {
            "date": (start_date + timedelta(days=offset)).isoformat(),
            "total": activity_lookup.get(
                start_date + timedelta(days=offset), 0
            )
        }
        for offset in range(days)
    ]

    # 7. Ten most recently updated content pieces.
    recent_content = (
        content.select_related("project")
        .order_by("-updated_at")[:10]
    )

    recent_content_data = []

    for item in recent_content:
        recent_content_data.append({
            "id": item.id,
            "title": item.title,
            "content_type": item.content_type,
            "status": item.status,
            "project_name": item.project.name,
            "created_at": item.created_at.isoformat(),
            "updated_at": item.updated_at.isoformat()
        })

    # 8. Return dashboard statistics.
    return Response(
        {
            "success": True,
            "message": "Dashboard statistics retrieved successfully.",
            "data": {
                "overview": {
                    "total_projects": total_projects,
                    "total_brand_voices": total_brand_voices,
                    "total_content": total_content,
                    "published_content": published_content,
                    "published_percentage": published_percentage,
                    "content_created_this_month": content_created_this_month,
                    "content_created_previous_month": content_created_previous_month,
                    "monthly_content_change": monthly_content_change,
                    "active_projects_this_month": active_projects_this_month
                },
                "content_by_type": list(content_by_type),
                "content_by_status": list(content_by_status),
                "activity": activity,
                "recent_content": recent_content_data
            }
        },
        status=status.HTTP_200_OK
    )
