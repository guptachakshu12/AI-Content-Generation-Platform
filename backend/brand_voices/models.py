
from django.db import models
from django.contrib.auth.models import User


class BrandVoice(models.Model):

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="brand_voices"
    )

    name = models.CharField(max_length=150)

    description = models.TextField(blank=True)

    tone = models.CharField(max_length=100)

    personality = models.TextField(
        help_text="Describe the personality of this brand."
    )

    writing_guidelines = models.TextField(
        help_text="Rules the AI should follow while writing."
    )

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name
