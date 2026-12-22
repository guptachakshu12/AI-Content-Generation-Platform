
from django.db import models
from django.contrib.auth.models import User
from projects.models import Project
from brand_voices.models import BrandVoice


class ContentPiece(models.Model):

    CONTENT_TYPES = [
        ('blog', 'Blog'),
        ('social', 'Social Media Post'),
        ('email', 'Email'),
        ('product', 'Product Description'),
        ('ad', 'Ad Copy'),
        ('newsletter', 'Newsletter'),
        ('landing_page', 'Landing Page'),
        ('press_release', 'Press Release'),
    ]

    STATUS_CHOICES = [
        ('draft', 'Draft'),
        ('review', 'Review'),
        ('approved', 'Approved'),
        ('published', 'Published'),
    ]

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='content_pieces'
    )

    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name='content_pieces'
    )

    brand_voice = models.ForeignKey(
        BrandVoice,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='content_pieces'
    )

    title = models.CharField(max_length=255)

    content_type = models.CharField(
        max_length=50,
        choices=CONTENT_TYPES
    )

    body = models.TextField()

    tone = models.CharField(max_length=100)

    target_audience = models.CharField(
        max_length=150,
        blank=True
    )

    word_count = models.PositiveIntegerField(default=0)

    readability_score = models.FloatField(
        null=True,
        blank=True
    )

    token_usage = models.PositiveIntegerField(
        null=True,
        blank=True
    )

    response_time = models.FloatField(
        null=True,
        blank=True,
        help_text="AI response time in seconds"
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='draft'
    )

    tags = models.ManyToManyField(
    'Tag',
    blank=True,
    related_name='content_pieces'
    )

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title


class ContentVersion(models.Model):

    content_piece = models.ForeignKey(
        ContentPiece,
        on_delete=models.CASCADE,
        related_name='versions'
    )

    version_number = models.PositiveIntegerField()

    body = models.TextField()

    change_description = models.CharField(
        max_length=255,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-version_number']
        unique_together = ('content_piece', 'version_number')

    def __str__(self):
        return f"{self.content_piece.title} - Version {self.version_number}"


class Tag(models.Model):

    name = models.CharField(
        max_length=100,
        unique=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


