
"""
URL configuration for config project.
"""

from django.contrib import admin
from django.urls import path, include
from core.health import health_check


urlpatterns = [
    path('admin/', admin.site.urls),

    path("api/health/", health_check, name="health-check"),

    path('api/', include('projects.urls')),
    path('api/', include('brand_voices.urls')),
    path('api/', include('content.urls')),
    path('api/auth/', include('core.urls')),
    path('api/', include('generation.urls')),
    path("api/dashboard/", include("dashboard.urls")),

]
