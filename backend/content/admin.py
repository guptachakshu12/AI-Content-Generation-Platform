from django.contrib import admin
from .models import ContentPiece, ContentVersion


@admin.register(ContentPiece)
class ContentPieceAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'title',
        'content_type',
        'tone',
        'status',
        'user',
        'created_at',
    )

    list_filter = (
        'content_type',
        'status',
        'tone',
        'created_at',
    )

    search_fields = ('title', 'body')

    readonly_fields = ('created_at', 'updated_at')


@admin.register(ContentVersion)
class ContentVersionAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'content_piece',
        'version_number',
        'change_description',
        'created_at',
    )

    list_filter = ('created_at',)

    search_fields = ('content_piece__title', 'body')

    readonly_fields = ('created_at',)

