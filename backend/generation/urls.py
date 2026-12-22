
from django.urls import path
from .views import (
    generate_content,
    generate_batch,
    rewrite_content,
    repurpose_content,
    translate_content,
    analyze_seo,
)
urlpatterns = [
    path("generate/", generate_content, name="generate-content"),
    path("generate/batch/", generate_batch, name="generate-batch"),
    path("rewrite/", rewrite_content, name="rewrite-content"),
    path("repurpose/", repurpose_content, name="repurpose-content"),
    path("translate/", translate_content, name="translate-content"),
    path("seo/analyze/", analyze_seo, name="analyze-seo"),

]
