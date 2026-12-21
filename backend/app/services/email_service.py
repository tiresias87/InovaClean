"""Trimiterea e-mailurilor prin SMTP (doar biblioteca standard Python, fara dependente noi)."""
import logging
import smtplib
import ssl
from email.message import EmailMessage
from html import escape

from app.core.config import settings

logger = logging.getLogger(__name__)


def build_password_reset_email(to_address: str, full_name: str, link: str, minutes: int) -> EmailMessage:
    message = EmailMessage()
    message["Subject"] = "Resetarea parolei – Innova Clean"
    message["From"] = settings.mail_from or settings.smtp_user
    message["To"] = to_address
    first_name = (full_name or "").split(" ")[0] or "Bună ziua"
    message.set_content(
        f"Bună, {first_name}!\n\n"
        "Am primit o cerere de resetare a parolei pentru contul tău din aplicația Innova Clean.\n\n"
        f"Deschide linkul de mai jos ca să alegi o parolă nouă (valabil {minutes} de minute, o singură dată):\n"
        f"{link}\n\n"
        "Dacă nu tu ai cerut resetarea, ignoră acest e-mail. Parola ta actuală rămâne neschimbată.\n\n"
        "Innova Clean\n"
    )
    safe_link = escape(link, quote=True)
    message.add_alternative(
        f"""<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#10201A">
<h2 style="color:#0F3D2E">Resetarea parolei</h2>
<p>Bună, {escape(first_name)}!</p>
<p>Am primit o cerere de resetare a parolei pentru contul tău din aplicația <b>Innova Clean</b>.</p>
<p><a href="{safe_link}" style="display:inline-block;background:#0F3D2E;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:bold">Alege o parolă nouă</a></p>
<p style="color:#5B6B64;font-size:13px">Linkul e valabil {minutes} de minute și poate fi folosit o singură dată.<br>
Dacă nu tu ai cerut resetarea, ignoră acest e-mail. Parola ta actuală rămâne neschimbată.</p>
</div>""",
        subtype="html",
    )
    return message


def send_email(message: EmailMessage) -> bool:
    """Trimite mesajul. Intoarce False (si scrie in log) daca SMTP nu e configurat sau trimiterea esueaza."""
    if not settings.email_configured:
        logger.warning("E-mailul nu a fost trimis: SMTP_HOST / SMTP_USER / SMTP_PASSWORD nu sunt setate.")
        return False
    try:
        context = ssl.create_default_context()
        if settings.smtp_port == 465:
            with smtplib.SMTP_SSL(settings.smtp_host, settings.smtp_port, context=context, timeout=15) as server:
                server.login(settings.smtp_user, settings.smtp_password)
                server.send_message(message)
        else:
            with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=15) as server:
                server.starttls(context=context)
                server.login(settings.smtp_user, settings.smtp_password)
                server.send_message(message)
        return True
    except Exception:  # nu expunem detaliile serverului de e-mail catre utilizator
        logger.exception("Trimiterea e-mailului a esuat")
        return False
