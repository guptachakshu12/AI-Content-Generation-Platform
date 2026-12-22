
from django.conf import settings
from google import genai


def generate_with_gemini(prompt):
    """
    Sends a prompt to Gemini and returns generated text.
    """

    client = genai.Client(
        api_key=settings.GEMINI_API_KEY
    )

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt
    )

    if not response.text:
        raise Exception("Gemini returned an empty response.")

    return response.text
