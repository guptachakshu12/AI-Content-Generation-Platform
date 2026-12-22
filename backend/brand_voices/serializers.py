
from rest_framework import serializers
from .models import BrandVoice


class BrandVoiceSerializer(serializers.ModelSerializer):

    class Meta:
        model = BrandVoice

        fields = [
            'id',
            'name',
            'description',
            'tone',
            'personality',
            'writing_guidelines',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'created_at',
            'updated_at',
        ]
