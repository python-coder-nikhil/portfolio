from http.server import BaseHTTPRequestHandler
import json
import os
import re
import smtplib
import time
from email.message import EmailMessage
from collections import defaultdict

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

# Rate limiting: max 5 requests per IP per 10 minutes
RATE_LIMIT = 5
RATE_WINDOW = 600  # 10 minutes
request_counts = defaultdict(list)


def get_env(key, default=""):
    return os.environ.get(key, default).strip()


def is_rate_limited(ip):
    """Check if IP has exceeded rate limit"""
    now = time.time()
    # Clean old requests
    request_counts[ip] = [t for t in request_counts[ip] if now - t < RATE_WINDOW]
    
    if len(request_counts[ip]) >= RATE_LIMIT:
        return True
    
    request_counts[ip].append(now)
    return False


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


class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        """Handle POST requests"""
        try:
            # Rate limiting
            client_ip = self.client_address[0]
            if is_rate_limited(client_ip):
                self.send_response(429)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({
                    "ok": False, 
                    "error": "Too many requests. Please wait 10 minutes before trying again."
                }).encode())
                return

            # Get request body
            content_length = int(self.headers.get('Content-Length', 0))
            if content_length > 10000:  # 10KB limit
                self.send_response(413)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"ok": False, "error": "Request too large."}).encode())
                return
                
            body = self.rfile.read(content_length).decode('utf-8')
            
            # Parse JSON
            try:
                data = json.loads(body) if body else {}
            except json.JSONDecodeError:
                self.send_error(400, "Invalid JSON")
                return

            if not isinstance(data, dict):
                self.send_error(400, "Invalid request")
                return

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
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"ok": True, "message": "Message sent."}).encode())
                return

            # Validation
            if len(fields["name"]) < 2:
                self.send_error(400, json.dumps({"ok": False, "error": "Please enter your name."}))
                return

            if not EMAIL_RE.match(fields["email"]):
                self.send_error(400, json.dumps({"ok": False, "error": "Please enter a valid email address."}))
                return

            if len(fields["subject"]) < 3:
                self.send_error(400, json.dumps({"ok": False, "error": "Please enter a subject."}))
                return

            if len(fields["message"]) < 10:
                self.send_error(400, json.dumps({"ok": False, "error": "Please enter at least 10 characters."}))
                return

            # Send email
            ok, error_msg = send_email(fields)
            if ok:
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"ok": True, "message": "Thank you for reaching out! Your message has been sent successfully. Nikhil will get back to you soon."}).encode())
            else:
                self.send_response(503)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"ok": False, "error": error_msg}).encode())

        except Exception as e:
            print(f"Error: {type(e).__name__}: {e}")
            self.send_error(500, json.dumps({"ok": False, "error": "Internal server error."}))

    def do_OPTIONS(self):
        """Handle CORS preflight"""
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()

    def do_GET(self):
        """Handle GET requests"""
        self.send_response(405)
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        self.wfile.write(json.dumps({"ok": False, "error": "Method not allowed"}).encode())

    def log_message(self, format, *args):
        """Suppress default logging"""
        pass
