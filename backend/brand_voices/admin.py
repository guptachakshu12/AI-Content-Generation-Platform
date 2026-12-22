
from django.contrib import admin
from .models import BrandVoice


@admin.register(BrandVoice)
class BrandVoiceAdmin(admin.ModelAdmin):

    list_display = ('id', 'name', 'user', 'tone', 'created_at')

    search_fields = ('name', 'description', 'tone')

    list_filter = ('tone', 'created_at')
  