
from rest_framework import serializers
from .models import ContentPiece, ContentVersion, Tag


class TagSerializer(serializers.ModelSerializer):

    class Meta:
        model = Tag
        fields = ['id', 'name']


class ContentPieceSerializer(serializers.ModelSerializer):

    tags = TagSerializer(many=True, read_only=True)

    tag_ids = serializers.PrimaryKeyRelatedField(
        queryset=Tag.objects.all(),
        many=True,
        write_only=True,
        source='tags',
        required=False
    )

    class Meta:
        model = ContentPiece

        fields = [
            'id',
            'project',
            'brand_voice',
            'title',
            'content_type',
            'body',
            'tone',
            'target_audience',
            'word_count',
            'readability_score',
            'token_usage',
            'response_time',
            'status',
            'tags',
            'tag_ids',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'word_count',
            'readability_score',
            'token_usage',
            'response_time',
            'created_at',
            'updated_at',
        ]


class ContentVersionSerializer(serializers.ModelSerializer):

    class Meta:
        model = ContentVersion

        fields = [
            'id',
            'content_piece',
            'version_number',
            'body',
            'change_description',
            'created_at',
        ]

        read_only_fields = [
            'id',
            'created_at',
        ]
