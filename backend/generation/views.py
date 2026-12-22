
import json
import time

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from projects.models import Project
from brand_voices.models import BrandVoice
from content.models import ContentPiece

from .services import generate_with_gemini


TONE_PRESETS = [
    "professional",
    "casual",
    "friendly",
    "persuasive",
    "formal",
    "creative",
    "informative",
    "humorous",
]


CONTENT_PROMPTS = {
    "blog": """
        Write an informative and engaging blog article.
        Include a suitable title, introduction, headings,
        detailed sections and a conclusion.
    """,

    "social": """
        Write an engaging social media post.
        Start with an attention-grabbing hook.
        Keep it concise, relatable and engaging.
        Include a suitable call to action and relevant hashtags.
    """,

    "email": """
        Write a professional email.
        Include a suitable subject line, greeting,
        clear message, call to action and sign-off.
    """,

    "product": """
        Write a persuasive product description.
        Explain the product's features, benefits,
        target customer and unique selling points.
    """,

    "ad": """
        Write compelling advertising copy.
        Include an attention-grabbing headline,
        persuasive benefits and a strong call to action.
    """,

    "newsletter": """
        Write an engaging newsletter.
        Include a subject line, introduction,
        useful updates, key information and a closing.
    """,

    "landing_page": """
        Write landing page copy.
        Include a strong headline, value proposition,
        benefits, supporting sections and a clear call to action.
    """,

    "press_release": """
        Write a formal press release.
        Include a headline, introduction,
        important announcement details and a closing.
    """,
}


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def generate_content(request):

    data = request.data

    # 1. Get input values
    content_type = data.get("content_type")
    topic = data.get("topic")
    tone = data.get("tone", "professional")
    target_audience = data.get("target_audience", "")
    word_count = data.get("word_count", 500)
    project_id = data.get("project")
    brand_voice_id = data.get("brand_voice")

    # 2. Validate required fields
    if not content_type or not topic or not project_id:
        return Response(
            {
                "success": False,
                "message": "content_type, topic and project are required."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    # 3. Validate content type
    if content_type not in CONTENT_PROMPTS:
        return Response(
            {
                "success": False,
                "message": "Invalid content type."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    # 4. Validate tone
    if tone not in TONE_PRESETS:
        return Response(
            {
                "success": False,
                "message": "Invalid tone.",
                "available_tones": TONE_PRESETS
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    # 5. Validate word count
    try:
        word_count = int(word_count)
        if word_count < 50 or word_count > 5000:
            raise ValueError
    except (ValueError, TypeError):
        return Response(
            {
                "success": False,
                "message": "Word count must be between 50 and 5000."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    # 6. Check that project belongs to logged-in user
    try:
        project = Project.objects.get(
            id=project_id,
            user=request.user
        )
    except (Project.DoesNotExist, ValueError, TypeError):
        return Response(
            {
                "success": False,
                "message": "Project not found."
            },
            status=status.HTTP_404_NOT_FOUND
        )

    # 7. Get optional Brand Voice
    brand_voice = None

    if brand_voice_id:
        try:
            brand_voice = BrandVoice.objects.get(
                id=brand_voice_id,
                user=request.user
            )
        except (BrandVoice.DoesNotExist, ValueError, TypeError):
            return Response(
                {
                    "success": False,
                    "message": "Brand Voice not found."
                },
                status=status.HTTP_404_NOT_FOUND
            )

    # 8. Build the specialized AI prompt
    prompt = f"""
    You are an expert marketing content writer.

    Content type: {content_type}

    Topic: {topic}

    Tone: {tone}

    Target audience: {target_audience or "General audience"}

    Target word count: Approximately {word_count} words.

    Instructions:
    {CONTENT_PROMPTS[content_type]}

    Write original, high-quality content.
    Follow the requested format and tone.
    """

    # 9. Apply Brand Voice if selected
    if brand_voice:
        prompt += f"""

        Brand Voice:
        Name: {brand_voice.name}
        Description: {brand_voice.description}
        Tone: {brand_voice.tone}
        Personality: {brand_voice.personality}
        Writing Guidelines: {brand_voice.writing_guidelines}

        Follow these brand voice guidelines while generating content.
        """

    # 10. Generate content using Gemini
    start_time = time.perf_counter()

    try:
        generated_text = generate_with_gemini(prompt)

        response_time = round(
            time.perf_counter() - start_time, 2
        )

    except Exception:
        return Response(
            {
                "success": False,
                "message": "AI content generation failed. Please try again."
            },
            status=status.HTTP_502_BAD_GATEWAY
        )

    # 11. Calculate actual word count
    actual_word_count = len(generated_text.split())

    # 12. Save generated content in PostgreSQL
    content = ContentPiece.objects.create(
        user=request.user,
        project=project,
        brand_voice=brand_voice,
        title=topic[:255],
        content_type=content_type,
        body=generated_text,
        tone=tone,
        target_audience=target_audience,
        word_count=actual_word_count,
        response_time=response_time,
        status="draft"
    )

    # 13. Return API response
    return Response(
        {
            "success": True,
            "message": "Content generated successfully.",
            "data": {
                "id": content.id,
                "title": content.title,
                "content_type": content.content_type,
                "body": content.body,
                "tone": content.tone,
                "target_audience": content.target_audience,
                "word_count": content.word_count,
                "response_time": content.response_time,
                "status": content.status,
                "project": content.project_id,
                "brand_voice": content.brand_voice_id,
                "created_at": content.created_at
            }
        },
        status=status.HTTP_201_CREATED
    )


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def generate_batch(request):

    data = request.data

    # 1. Get input values
    content_types = data.get("content_types")
    topic = data.get("topic")
    tone = data.get("tone", "professional")
    target_audience = data.get("target_audience", "")
    word_count = data.get("word_count", 500)
    project_id = data.get("project")
    brand_voice_id = data.get("brand_voice")

    # 2. Validate required fields
    if not content_types or not topic or not project_id:
        return Response(
            {
                "success": False,
                "message": "content_types, topic and project are required."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    # 3. Validate content types
    if not isinstance(content_types, list) or not all(
        isinstance(item, str) for item in content_types
    ):
        return Response(
            {
                "success": False,
                "message": "content_types must be a list of content types."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    if len(content_types) < 2 or len(content_types) > 8:
        return Response(
            {
                "success": False,
                "message": "Select between 2 and 8 content types."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    if len(set(content_types)) != len(content_types):
        return Response(
            {
                "success": False,
                "message": "Duplicate content types are not allowed."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    invalid_types = [
        item for item in content_types
        if item not in CONTENT_PROMPTS
    ]

    if invalid_types:
        return Response(
            {
                "success": False,
                "message": "Invalid content types.",
                "invalid_types": invalid_types
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    # 4. Validate tone
    if tone not in TONE_PRESETS:
        return Response(
            {
                "success": False,
                "message": "Invalid tone.",
                "available_tones": TONE_PRESETS
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    # 5. Validate word count
    try:
        word_count = int(word_count)

        if word_count < 50 or word_count > 5000:
            raise ValueError

    except (ValueError, TypeError):
        return Response(
            {
                "success": False,
                "message": "Word count must be between 50 and 5000."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    # 6. Check project ownership
    try:
        project = Project.objects.get(
            id=project_id,
            user=request.user
        )

    except (Project.DoesNotExist, ValueError, TypeError):
        return Response(
            {
                "success": False,
                "message": "Project not found."
            },
            status=status.HTTP_404_NOT_FOUND
        )

    # 7. Get optional Brand Voice
    brand_voice = None

    if brand_voice_id:
        try:
            brand_voice = BrandVoice.objects.get(
                id=brand_voice_id,
                user=request.user
            )

        except (BrandVoice.DoesNotExist, ValueError, TypeError):
            return Response(
                {
                    "success": False,
                    "message": "Brand Voice not found."
                },
                status=status.HTTP_404_NOT_FOUND
            )

    # 8. Generate each content type
    results = []
    errors = []

    for current_type in content_types:

        prompt = f"""
        You are an expert marketing content writer.

        Content type: {current_type}

        Topic: {topic}

        Tone: {tone}

        Target audience: {target_audience or "General audience"}

        Target word count: Approximately {word_count} words.

        Instructions:
        {CONTENT_PROMPTS[current_type]}

        Write original, high-quality content.
        Follow the requested format and tone.
        """

        # Apply Brand Voice
        if brand_voice:
            prompt += f"""

            Brand Voice:
            Name: {brand_voice.name}
            Description: {brand_voice.description}
            Tone: {brand_voice.tone}
            Personality: {brand_voice.personality}
            Writing Guidelines: {brand_voice.writing_guidelines}

            Follow these guidelines.
            """

        start_time = time.perf_counter()

        try:
            generated_text = generate_with_gemini(prompt)

            response_time = round(
                time.perf_counter() - start_time, 2
            )

            if not generated_text:
                raise ValueError("Empty AI response.")

            actual_word_count = len(generated_text.split())

            # Save each generated content piece
            content = ContentPiece.objects.create(
                user=request.user,
                project=project,
                brand_voice=brand_voice,
                title=f"{topic[:230]} - {current_type}",
                content_type=current_type,
                body=generated_text,
                tone=tone,
                target_audience=target_audience,
                word_count=actual_word_count,
                response_time=response_time,
                status="draft"
            )

            results.append({
                "id": content.id,
                "title": content.title,
                "content_type": content.content_type,
                "body": content.body,
                "word_count": content.word_count,
                "response_time": content.response_time,
                "status": content.status
            })

        except Exception:
            errors.append({
                "content_type": current_type,
                "message": "Generation failed for this content type."
            })

    # 9. Return results
    return Response(
        {
            "success": len(results) > 0,
            "message": "Batch generation completed.",
            "total_requested": len(content_types),
            "total_generated": len(results),
            "total_failed": len(errors),
            "generated_content": results,
            "errors": errors
        },
        status=(
            status.HTTP_201_CREATED
            if results
            else status.HTTP_502_BAD_GATEWAY
        )
    )


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def rewrite_content(request):

    data = request.data

    # 1. Get input values
    text = data.get("text")
    instruction = data.get("instruction")
    tone = data.get("tone", "")

    # 2. Validate required fields
    if not text or not instruction:
        return Response(
            {
                "success": False,
                "message": "Both text and instruction are required."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    if not isinstance(text, str) or not isinstance(instruction, str):
        return Response(
            {
                "success": False,
                "message": "Text and instruction must be strings."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    if len(text) > 20000:
        return Response(
            {
                "success": False,
                "message": "Selected text cannot exceed 20,000 characters."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    if len(instruction) > 500:
        return Response(
            {
                "success": False,
                "message": "Instruction cannot exceed 500 characters."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    if tone and tone not in TONE_PRESETS:
        return Response(
            {
                "success": False,
                "message": "Invalid tone.",
                "available_tones": TONE_PRESETS
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    # 3. Build rewrite prompt
    prompt = f"""
    You are an expert content editor.

    Rewrite the following selected text according to the instruction.

    Selected text:
    {text}

    Instruction:
    {instruction}

    Target tone:
    {tone if tone else "Keep the original tone"}

    Requirements:
    - Preserve the original meaning.
    - Improve clarity and readability.
    - Follow the user's instruction.
    - Return only the rewritten text.
    - Do not add explanations or introductory statements.
    """

    # 4. Call Gemini
    start_time = time.perf_counter()

    try:
        rewritten_text = generate_with_gemini(prompt)

        response_time = round(
            time.perf_counter() - start_time, 2
        )

        if not rewritten_text:
            raise ValueError("Empty AI response.")

    except Exception:
        return Response(
            {
                "success": False,
                "message": "AI rewriting failed. Please try again."
            },
            status=status.HTTP_502_BAD_GATEWAY
        )

    # 5. Return rewritten text
    return Response(
        {
            "success": True,
            "message": "Text rewritten successfully.",
            "data": {
                "original_text": text,
                "rewritten_text": rewritten_text,
                "instruction": instruction,
                "tone": tone or "original",
                "word_count": len(rewritten_text.split()),
                "response_time": response_time
            }
        },
        status=status.HTTP_200_OK
    )

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def repurpose_content(request):

    data = request.data

    # 1. Get input values
    content_id = data.get("content_id")
    content_types = data.get("content_types")

    # 2. Validate required fields
    if not content_id or not content_types:
        return Response(
            {
                "success": False,
                "message": "Content ID and content types are required."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    if not isinstance(content_types, list):
        return Response(
            {
                "success": False,
                "message": "Content types must be provided as a list."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    if len(content_types) < 3:
        return Response(
            {
                "success": False,
                "message": "Select at least 3 content formats."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    if len(content_types) != len(set(content_types)):
        return Response(
            {
                "success": False,
                "message": "Duplicate content types are not allowed."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    # 3. Find the original content belonging to the logged-in user
    try:
        source_content = ContentPiece.objects.get(
            id=content_id,
            user=request.user
        )
    except ContentPiece.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Content not found."
            },
            status=status.HTTP_404_NOT_FOUND
        )

    # 4. Validate selected formats
    invalid_types = [
        content_type
        for content_type in content_types
        if content_type not in CONTENT_PROMPTS
    ]

    if invalid_types:
        return Response(
            {
                "success": False,
                "message": "One or more content types are invalid.",
                "invalid_types": invalid_types,
                "available_types": list(CONTENT_PROMPTS.keys())
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    if source_content.content_type in content_types:
        return Response(
            {
                "success": False,
                "message": "Choose formats different from the original content type."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    # 5. Generate content in each selected format
    generated_content = []
    errors = []

    for current_type in content_types:

        prompt = f"""
You are an expert marketing content repurposing assistant.

Convert the following existing content into a
{current_type.replace("_", " ")}.

Original content:
{source_content.body}

Instructions for this format:
{CONTENT_PROMPTS[current_type]}

Maintain the original message, important facts,
and key information.

Target audience: {source_content.target_audience}
Tone: {source_content.tone}

Create high-quality content suitable for the selected format.
Return only the generated content.
"""

        # Apply the original brand voice if available
        if source_content.brand_voice:
            voice = source_content.brand_voice

            prompt += f"""

Brand voice:
Name: {voice.name}
Description: {voice.description}
Tone: {voice.tone}
Personality: {voice.personality}
Writing guidelines: {voice.writing_guidelines}

Follow these brand voice guidelines.
"""

        start_time = time.time()

        try:
            result = generate_with_gemini(prompt)

            if not result:
                raise ValueError("Gemini returned an empty response.")

            response_time = round(time.time() - start_time, 2)
            actual_word_count = len(result.split())

            # 6. Save each generated format as a new content piece
            new_content = ContentPiece.objects.create(
                user=request.user,
                project=source_content.project,
                brand_voice=source_content.brand_voice,
                title=f"{source_content.title} - {current_type.replace('_', ' ').title()}"[:255],
                content_type=current_type,
                body=result,
                tone=source_content.tone,
                target_audience=source_content.target_audience,
                word_count=actual_word_count,
                response_time=response_time,
                status="draft"
            )

            generated_content.append({
                "id": new_content.id,
                "title": new_content.title,
                "content_type": new_content.content_type,
                "body": new_content.body,
                "word_count": new_content.word_count,
                "response_time": new_content.response_time,
                "status": new_content.status
            })

        except Exception as error:
            errors.append({
                "content_type": current_type,
                "message": str(error)
            })

    # 7. Return results
    if not generated_content:
        return Response(
            {
                "success": False,
                "message": "Unable to generate any of the selected formats.",
                "errors": errors
            },
            status=status.HTTP_502_BAD_GATEWAY
        )

    return Response(
        {
            "success": True,
            "message": "Content repurposing completed.",
            "source_content_id": source_content.id,
            "generated_count": len(generated_content),
            "generated_content": generated_content,
            "errors": errors
        },
        status=status.HTTP_201_CREATED
    )

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def translate_content(request):

    data = request.data

    # 1. Get input values
    text = data.get("text")
    target_language = data.get("target_language")
    source_language = data.get("source_language", "auto-detect")
    tone = data.get("tone", "")

    # 2. Validate required fields
    if not text or not target_language:
        return Response(
            {
                "success": False,
                "message": "Text and target language are required."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    if not isinstance(text, str) or not isinstance(target_language, str):
        return Response(
            {
                "success": False,
                "message": "Text and target language must be strings."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    if not isinstance(source_language, str) or not isinstance(tone, str):
        return Response(
            {
                "success": False,
                "message": "Source language and tone must be strings."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    if not text.strip() or not target_language.strip():
        return Response(
            {
                "success": False,
                "message": "Text and target language cannot be empty."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    if len(text) > 20000:
        return Response(
            {
                "success": False,
                "message": "Text cannot exceed 20,000 characters."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    if len(target_language) > 100 or len(source_language) > 100:
        return Response(
            {
                "success": False,
                "message": "Language names cannot exceed 100 characters."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    if tone and tone not in TONE_PRESETS:
        return Response(
            {
                "success": False,
                "message": "Invalid tone.",
                "available_tones": TONE_PRESETS
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    # 3. Build translation prompt
    prompt = f"""
You are an expert multilingual translator.

Translate the text below into {target_language}.

Source language: {source_language}

Instructions:
- Preserve the original meaning and important information.
- Keep names, numbers, dates and facts accurate.
- Use natural and fluent {target_language}.
- Preserve the original formatting where possible.
- Do not add explanations, summaries or new information.
- Return only the translated text.
"""

    if tone:
        prompt += f"\nMaintain a {tone} writing tone."

    prompt += f"""

Text to translate:

{text}
"""

    # 4. Send the prompt to Gemini
    start_time = time.time()

    try:
        translated_text = generate_with_gemini(prompt)

        if not translated_text:
            raise ValueError("Gemini returned an empty response.")

        response_time = round(time.time() - start_time, 2)

    except Exception:
        return Response(
            {
                "success": False,
                "message": "Translation failed. Please try again later."
            },
            status=status.HTTP_502_BAD_GATEWAY
        )

    # 5. Return translated content
    return Response(
        {
            "success": True,
            "message": "Content translated successfully.",
            "data": {
                "original_text": text,
                "translated_text": translated_text,
                "source_language": source_language,
                "target_language": target_language,
                "tone": tone,
                "word_count": len(translated_text.split()),
                "response_time": response_time
            }
        },
        status=status.HTTP_200_OK
    )


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def analyze_seo(request):

    data = request.data

    # 1. Get input values
    text = data.get("text")
    target_keyword = data.get("target_keyword", "")

    # 2. Validate input
    if not text:
        return Response(
            {
                "success": False,
                "message": "Content text is required."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    if not isinstance(text, str):
        return Response(
            {
                "success": False,
                "message": "Content text must be a string."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    if not isinstance(target_keyword, str):
        return Response(
            {
                "success": False,
                "message": "Target keyword must be a string."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    if not text.strip():
        return Response(
            {
                "success": False,
                "message": "Content text cannot be empty."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    if len(text) > 20000:
        return Response(
            {
                "success": False,
                "message": "Content cannot exceed 20,000 characters."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    if len(target_keyword) > 200:
        return Response(
            {
                "success": False,
                "message": "Target keyword cannot exceed 200 characters."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    # 3. Build SEO analysis prompt
    prompt = f"""
You are an expert SEO content analyst.

Analyse the following content and provide a detailed SEO report.

Target keyword: {target_keyword if target_keyword else "Identify the best keyword"}

Content:
{text}

Analyse the content and return the following information:

1. primary_keyword: One main SEO keyword.
2. secondary_keywords: A list of 5 to 8 relevant keywords.
3. readability_score: A score from 0 to 100 based on how easy the content is to read.
4. readability_level: One of Easy, Moderate or Difficult.
5. seo_title_suggestions: Three SEO-friendly title suggestions.
6. meta_description: An SEO-friendly meta description of approximately 150-160 characters.
7. keyword_analysis: Explain how effectively the primary keyword is used.
8. recommendations: A list of 3 to 5 actionable SEO improvements.

Return ONLY valid JSON in this exact structure:

{{
    "primary_keyword": "example keyword",
    "secondary_keywords": [
        "keyword one",
        "keyword two"
    ],
    "readability_score": 75,
    "readability_level": "Easy",
    "seo_title_suggestions": [
        "First SEO title",
        "Second SEO title",
        "Third SEO title"
    ],
    "meta_description": "An SEO-friendly description.",
    "keyword_analysis": "Explanation of keyword usage.",
    "recommendations": [
        "Add relevant headings.",
        "Improve keyword placement."
    ]
}}

Do not include Markdown code fences or any text outside the JSON.
"""

    # 4. Send content to Gemini
    start_time = time.time()

    try:
        result = generate_with_gemini(prompt)

        if not result:
            raise ValueError("Gemini returned an empty response.")

        # Remove Markdown code fences if Gemini includes them
        cleaned_result = result.strip()

        if cleaned_result.startswith("```"):
            cleaned_result = cleaned_result.split("\n", 1)[1]
            cleaned_result = cleaned_result.rsplit("```", 1)[0].strip()

        # Convert Gemini JSON response into Python dictionary
        seo_data = json.loads(cleaned_result)

        # Validate important response fields
        required_fields = [
            "primary_keyword",
            "secondary_keywords",
            "readability_score",
            "readability_level",
            "seo_title_suggestions",
            "meta_description",
            "keyword_analysis",
            "recommendations"
        ]

        if not all(field in seo_data for field in required_fields):
            raise ValueError("Gemini returned an incomplete SEO report.")

        if not isinstance(seo_data["readability_score"], (int, float)):
            raise ValueError("Invalid readability score.")

        if not 0 <= seo_data["readability_score"] <= 100:
            raise ValueError("Readability score must be between 0 and 100.")

        for field in [
            "secondary_keywords",
            "seo_title_suggestions",
            "recommendations"
        ]:
            if not isinstance(seo_data[field], list):
                raise ValueError(f"Invalid format for {field}.")

        response_time = round(time.time() - start_time, 2)

    except Exception:
        return Response(
            {
                "success": False,
                "message": "SEO analysis failed. Please try again later."
            },
            status=status.HTTP_502_BAD_GATEWAY
        )

    # 5. Return SEO report
    return Response(
        {
            "success": True,
            "message": "SEO analysis completed successfully.",
            "data": {
                "seo_analysis": seo_data,
                "original_word_count": len(text.split()),
                "response_time": response_time
            }
        },
        status=status.HTTP_200_OK
    )
