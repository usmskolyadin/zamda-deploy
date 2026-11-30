import os
from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail
from django.conf import settings
import requests
from django.conf import settings


def send_email(to_email, subject, html_content, text_content=None):
    url = "https://comms.twilio.com/v1/Emails"

    payload = {
        "from": {
            "address": settings.DEFAULT_FROM_EMAIL,
            "name": "ZAMDA",
        },
        "to": [
            {
                "address": to_email,
            }
        ],
        "content": {
            "subject": subject,
            "html": html_content,
        },
    }

    if text_content is not None:
        payload["content"]["text"] = text_content

    try:
        response = requests.post(
            url,
            json=payload,
            auth=(
                settings.TWILIO_ACCOUNT_SID,
                settings.TWILIO_AUTH_TOKEN,
            ),
            timeout=15,
        )
        
        if not response.ok:
            raise RuntimeError(
                f"Twilio Email error {response.status_code}: {response.text}"
            )

        return response.status_code

    except requests.RequestException as e:
        raise RuntimeError(f"Twilio Email error: {e}") from e