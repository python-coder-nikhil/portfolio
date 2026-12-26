import gzip
import json
import os
import re
import smtplib
import threading
import time
from email.message import EmailMessage
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs

ROOT = Path(__file__).resolve().parent
MAX_BODY = 100_000
RATE_WINDOW_SECONDS = 600
RATE_MAX_REQUESTS = 5
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
RATE_BUCKETS = {}
RATE_LOCK = threading.Lock()


def load_dotenv(path=ROOT / ".env"):
    if not path.exists():
        return
    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip()
        if len(value) >= 2 and value[0] == value[-1] and value[0] in {"'", '"'}:
            value = value[1:-1]
        os.environ.setdefault(key, value)


load_dotenv()


def env(key, default=""):
    return os.environ.get(key, default).strip()


def smtp_config():
    try:
        port = int(env("SMTP_PORT", "587") or "587")
    except ValueError:
        port = 587
    return {
        "host": env("SMTP_HOST"),
        "port": port,
        "user": env("SMTP_USER"),
        "password": env("SMTP_PASSWORD"),
        "from_addr": env("SMTP_FROM") or env("SMTP_USER"),
        "to_addr": env("CONTACT_TO") or "ns998011@gmail.com",
    }


def is_rate_limited(ip):
    now = time.time()
    with RATE_LOCK:
        hits = [stamp for stamp in RATE_BUCKETS.get(ip, []) if now - stamp < RATE_WINDOW_SECONDS]
        if len(hits) >= RATE_MAX_REQUESTS:
            RATE_BUCKETS[ip] = hits
            return True
        hits.append(now)
        RATE_BUCKETS[ip] = hits
        if len(RATE_BUCKETS) > 1000:
            for key in list(RATE_BUCKETS):
                RATE_BUCKETS[key] = [t for t in RATE_BUCKETS[key] if now - t < RATE_WINDOW_SECONDS]
                if not RATE_BUCKETS[key]:
                    RATE_BUCKETS.pop(key, None)
        return False


def parse_body(handler):
    try:
        length = int(handler.headers.get("Content-Length") or 0)
    except ValueError:
        raise ValueError("bad_length")
    if length > MAX_BODY:
        raise ValueError("too_large")
    raw = handler.rfile.read(length) if length else b""
    content_type = handler.headers.get("Content-Type", "")
    if "application/json" in content_type:
        data = json.loads(raw.decode("utf-8") or "{}")
        if not isinstance(data, dict):
            raise ValueError("bad_json")
        return {str(k): "" if v is None else str(v) for k, v in data.items()}
    parsed = parse_qs(raw.decode("utf-8"), keep_blank_values=True)
    return {key: values[0] for key, values in parsed.items()}


def clean_fields(data):
    return {
        "name": str(data.get("name", "")).strip(),
        "email": str(data.get("email", "")).strip(),
        "subject": str(data.get("subject", "")).strip(),
        "message": str(data.get("message", "")).strip(),
        "website": str(data.get("website", "")).strip(),
    }


def validation_error(fields):
    if len(fields["name"]) < 2:
        return "Please enter your name."
    if not EMAIL_RE.match(fields["email"]):
        return "Please enter a valid email address."
    if len(fields["subject"]) < 3:
        return "Please enter a subject."
    if len(fields["message"]) < 10:
        return "Please enter at least 10 characters."
    return None


def send_contact_email(fields):
    config = smtp_config()
    if not config["host"] or not config["user"] or not config["password"]:
        return False, "Email service is not configured yet. Please email ns998011@gmail.com directly."

    message = EmailMessage()
    message["Subject"] = f"Portfolio contact: {fields['subject']}"
    message["From"] = config["from_addr"]
    message["To"] = config["to_addr"]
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
        if config["port"] == 465:
            with smtplib.SMTP_SSL(config["host"], config["port"], timeout=15) as smtp:
                smtp.login(config["user"], config["password"])
                smtp.send_message(message)
        else:
            with smtplib.SMTP(config["host"], config["port"], timeout=15) as smtp:
                smtp.starttls()
                smtp.login(config["user"], config["password"])
                smtp.send_message(message)
        return True, ""
    except Exception as exc:
        print(f"SMTP error: {type(exc).__name__}: {exc}")
        return False, "Unable to send email right now. Please email ns998011@gmail.com directly."


GZIP_EXTENSIONS = {".html", ".css", ".js", ".svg", ".txt", ".xml", ".json"}


class ContactHandler(SimpleHTTPRequestHandler):
    def send_head(self):
        path = self.translate_path(self.path)
        if os.path.isdir(path):
            path = os.path.join(path, "index.html")
        accepts_gzip = "gzip" in self.headers.get("Accept-Encoding", "")
        if (
            accepts_gzip
            and os.path.isfile(path)
            and os.path.splitext(path)[1].lower() in GZIP_EXTENSIONS
        ):
            try:
                data = Path(path).read_bytes()
            except OSError:
                return super().send_head()
            body = gzip.compress(data, compresslevel=6)
            self.send_response(200)
            self.send_header("Content-Type", self.guess_type(path))
            self.send_header("Content-Encoding", "gzip")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-cache")
            self.end_headers()
            self.wfile.write(body)
            return None
        return super().send_head()

    def send_json(self, status, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        if self.path.split("?", 1)[0] != "/api/contact":
            self.send_json(404, {"ok": False, "error": "Not found."})
            return

        try:
            fields = clean_fields(parse_body(self))
        except ValueError as exc:
            if str(exc) == "too_large":
                self.send_json(413, {"ok": False, "error": "Request is too large."})
            else:
                self.send_json(400, {"ok": False, "error": "Invalid request."})
            return
        except Exception:
            self.send_json(400, {"ok": False, "error": "Invalid request."})
            return

        if fields["website"]:
            self.send_json(200, {"ok": True, "message": "Message sent."})
            return

        if is_rate_limited(self.client_address[0]):
            self.send_json(429, {"ok": False, "error": "Too many messages. Please try again later or email ns998011@gmail.com directly."})
            return

        error = validation_error(fields)
        if error:
            self.send_json(400, {"ok": False, "error": error})
            return

        ok, message = send_contact_email(fields)
        if ok:
            self.send_json(200, {"ok": True, "message": "Thank you for reaching out! Your message has been sent successfully. Nikhil will get back to you soon."})
        else:
            self.send_json(503, {"ok": False, "error": message})


def main():
    host = env("HOST", "localhost") or "localhost"
    try:
        port = int(env("PORT", "8001") or "8001")
    except ValueError:
        port = 8001
    handler = partial(ContactHandler, directory=str(ROOT))
    server = ThreadingHTTPServer((host, port), handler)
    config = smtp_config()
    display_host = "localhost"
    print(f"Serving portfolio at http://{display_host}:{port}")
    if host == "localhost":
        print("Listening on all interfaces — reachable via localhost and your LAN IP.")
    print(f"Contact API: POST /api/contact")
    print(f"SMTP configured: {'yes' if config['host'] and config['user'] and config['password'] else 'no'}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
