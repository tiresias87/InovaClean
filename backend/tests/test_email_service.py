from app.services.email_service import build_password_reset_email


def test_reset_email_has_link_in_text_and_html():
    link = "https://exemplu.ro/#/resetare-parola/abc_DEF-123"
    message = build_password_reset_email("contact@exemplu.ro", "Daniel Popescu", link, 60)
    assert message["To"] == "contact@exemplu.ro"
    assert "Resetarea parolei" in message["Subject"]
    text = message.get_body(preferencelist=("plain",)).get_content()
    html = message.get_body(preferencelist=("html",)).get_content()
    assert link in text and "Daniel" in text and "60 de minute" in text
    assert 'href="https://exemplu.ro/#/resetare-parola/abc_DEF-123"' in html


def test_reset_email_escapes_name_in_html():
    message = build_password_reset_email("a@b.ro", "<script>x</script>", "https://e.ro/#/resetare-parola/t", 60)
    html = message.get_body(preferencelist=("html",)).get_content()
    assert "<script>" not in html
