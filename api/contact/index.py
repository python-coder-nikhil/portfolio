import json
import os
import re
import smtplib
from email.message import EmailMessage

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def get_env(key, default=""):
    return os.environ.get(key, default).strip()


def send_email(fields):
    """Send contact form email via SMTP"""
    host = get_env("SMTP_HOST")
    port = int(get_env("SMTP_PORT", "587") or "587")
    user = get_env("SMTP_USER")
    password = get_env("SMTP_PASSWORD")
    from_addr = get_env("SMTP_FROM") or user
    to_addr = get_env("CONTACT_TO") or "ns998011@gmail.com"

    if not host or not user or not password:
        return False, "Email service not configured. Please email ns998011@gmail.com directly."

    message = EmailMessage()
    message["Subject"] = f"Portfolio contact: {fields['subject']}"
    message["From"] = from_addr
    message["To"] = to_addr
    message["Reply-To"] = fields["email"]
    message.set_content(
        "\n".join(
            [
                f"Name: {fields['name']}",
                f"Email: {fields['email']}",
                f"Subject: {fields['subject']}",
                "",
                fields["message"],
            ]
        )
    )

    try:
        if port == 465:
            with smtplib.SMTP_SSL(host, port, timeout=15) as smtp:
                smtp.login(user, password)
                smtp.send_message(message)
        else:
            with smtplib.SMTP(host, port, timeout=15) as smtp:
                smtp.starttls()
                smtp.login(user, password)
                smtp.send_message(message)
        return True, ""
    except Exception as e:
        print(f"SMTP error: {type(e).__name__}: {e}")
        return False, "Unable to send email. Please email ns998011@gmail.com directly."


def handler(request):
    """Vercel serverless function handler"""
    # Only allow POST
    if request.method != "POST":
        return {
            "statusCode": 405,
            "headers": {"Content-Type": "application/json"},
            "body": json.dumps({"ok": False, "error": "Method not allowed"}),
        }

    try:
        # Parse request body
        if hasattr(request, "json"):
            data = request.json()
        else:
            body = request.get("body", "{}")
            if isinstance(body, bytes):
                body = body.decode("utf-8")
            data = json.loads(body or "{}")

        if not isinstance(data, dict):
            raise ValueError("Invalid request")

        # Extract and clean fields
        fields = {
            "name": str(data.get("name", "")).strip(),
            "email": str(data.get("email", "")).strip(),
            "subject": str(data.get("subject", "")).strip(),
            "message": str(data.get("message", "")).strip(),
            "website": str(data.get("website", "")).strip(),
        }

        # Honeypot check (spam protection)
        if fields["website"]:
            return {
                "statusCode": 200,
                "headers": {"Content-Type": "application/json"},
                "body": json.dumps({"ok": True, "message": "Message sent."}),
            }

        # Validation
        if len(fields["name"]) < 2:
            return {
                "statusCode": 400,
                "headers": {"Content-Type": "application/json"},
                "body": json.dumps({"ok": False, "error": "Please enter your name."}),
            }

        if not EMAIL_RE.match(fields["email"]):
            return {
                "statusCode": 400,
                "headers": {"Content-Type": "application/json"},
                "body": json.dumps({"ok": False, "error": "Please enter a valid email address."}),
            }

        if len(fields["subject"]) < 3:
            return {
                "statusCode": 400,
                "headers": {"Content-Type": "application/json"},
                "body": json.dumps({"ok": False, "error": "Please enter a subject."}),
            }

        if len(fields["message"]) < 10:
            return {
                "statusCode": 400,
                "headers": {"Content-Type": "application/json"},
                "body": json.dumps({"ok": False, "error": "Please enter at least 10 characters."}),
            }

        # Send email
        ok, error_msg = send_email(fields)
        if ok:
            return {
                "statusCode": 200,
                "headers": {"Content-Type": "application/json"},
                "body": json.dumps({"ok": True, "message": "Message sent. I will get back to you soon."}),
            }
        else:
            return {
                "statusCode": 503,
                "headers": {"Content-Type": "application/json"},
                "body": json.dumps({"ok": False, "error": error_msg}),
            }

    except json.JSONDecodeError:
        return {
            "statusCode": 400,
            "headers": {"Content-Type": "application/json"},
            "body": json.dumps({"ok": False, "error": "Invalid request."}),
        }
    except Exception as e:
        print(f"Error: {type(e).__name__}: {e}")
        return {
            "statusCode": 500,
            "headers": {"Content-Type": "application/json"},
            "body": json.dumps({"ok": False, "error": "Internal server error."}),
        }
