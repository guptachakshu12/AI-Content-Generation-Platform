from django.db import connection
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status


@api_view(["GET"])
@permission_classes([AllowAny])
def health_check(request):
    try:
        # Check whether PostgreSQL is reachable
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")

        return Response(
            {
                "success": True,
                "status": "healthy",
                "message": "Backend and database are running.",
                "database": "connected"
            },
            status=status.HTTP_200_OK
        )

    except Exception:
        return Response(
            {
                "success": False,
                "status": "unhealthy",
                "message": "Database connection failed.",
                "database": "unavailable"
            },
            status=status.HTTP_503_SERVICE_UNAVAILABLE
        )
