"""Transactional email messages owned by the accounts domain."""

from django.conf import settings
from django.core.mail import EmailMultiAlternatives
from django.utils.html import escape


def send_institution_admin_invitation(*, recipient_email: str, acceptance_token: str, expires_at) -> None:
    """Send the secure organization-establishment invitation.

    The token is deliberately present only in this message and the immediate
    API response. It is never stored in the database in recoverable form.
    """
    acceptance_url = (
        f"{settings.FRONTEND_PUBLIC_URL}/create-organization/{acceptance_token}"
    )
    expires_text = expires_at.strftime("%d %b %Y, %H:%M %Z")
    subject = "You have been invited to set up an ErgonX organization"
    text_body = (
        "You have been selected as the first Institution Administrator for a new "
        "ErgonX organization.\n\n"
        f"Create your organization and administrator account: {acceptance_url}\n\n"
        f"This single-use link expires on {expires_text}. If you were not expecting "
        "this invitation, you can ignore this email."
    )
    html_body = f"""
    <div style=\"font-family:Arial,sans-serif;color:#0f172a;line-height:1.55;max-width:620px\">
      <p style=\"font-weight:700;letter-spacing:0.12em;color:#0284c7\">ERGONX</p>
      <h1 style=\"font-size:24px\">Set up your ErgonX organization</h1>
      <p>You have been selected as the first Institution Administrator for a new organization.</p>
      <p><a href=\"{acceptance_url}\" style=\"display:inline-block;background:#0f172a;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:700\">Create organization</a></p>
      <p>This single-use link expires on <strong>{expires_text}</strong>.</p>
      <p style=\"color:#64748b;font-size:13px\">If you were not expecting this invitation, you can safely ignore this email.</p>
    </div>
    """
    message = EmailMultiAlternatives(
        subject=subject,
        body=text_body,
        from_email=settings.DEFAULT_FROM_EMAIL,
        to=[recipient_email],
    )
    message.attach_alternative(html_body, "text/html")
    message.send(fail_silently=False)


def send_password_reset(*, recipient_email: str, uid: str, token: str) -> None:
    """Send a reset link; Django's token becomes invalid after password change."""
    reset_url = f"{settings.FRONTEND_PUBLIC_URL}/reset-password/{uid}/{token}"
    subject = "Reset your ErgonX password"
    text_body = (
        "We received a request to reset your ErgonX password.\n\n"
        f"Set a new password: {reset_url}\n\n"
        "If you did not request a password reset, you can ignore this email."
    )
    html_body = f"""
    <div style=\"font-family:Arial,sans-serif;color:#0f172a;line-height:1.55;max-width:620px\">
      <p style=\"font-weight:700;letter-spacing:0.12em;color:#0284c7\">ERGONX</p>
      <h1 style=\"font-size:24px\">Reset your password</h1>
      <p>We received a request to reset your ErgonX password.</p>
      <p><a href=\"{reset_url}\" style=\"display:inline-block;background:#0f172a;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:700\">Set new password</a></p>
      <p style=\"color:#64748b;font-size:13px\">If you did not request this reset, you can safely ignore this email.</p>
    </div>
    """
    message = EmailMultiAlternatives(subject=subject, body=text_body, from_email=settings.DEFAULT_FROM_EMAIL, to=[recipient_email])
    message.attach_alternative(html_body, "text/html")
    message.send(fail_silently=False)


def send_email_mfa_code(*, recipient_email: str, code: str, expires_at) -> None:
    """Send a short-lived MFA code without persisting the plaintext value."""
    message = EmailMultiAlternatives(
        subject="Your ErgonX verification code",
        body=f"Your ErgonX verification code is {code}. It expires at {expires_at:%H:%M %Z}.",
        from_email=settings.DEFAULT_FROM_EMAIL,
        to=[recipient_email],
    )
    message.send(fail_silently=False)


def send_employee_self_service_invitation(*, recipient_email: str, acceptance_token: str, institution_name: str, expires_at) -> None:
    """Deliver the single-use employee account activation link."""
    acceptance_url = f"{settings.FRONTEND_PUBLIC_URL}/accept-invitation/{acceptance_token}"
    expires_text = expires_at.strftime("%d %b %Y, %H:%M %Z")
    subject = f"Join {institution_name} on ErgonX"
    text_body = (
        f"You have been invited to join {institution_name} on ErgonX.\n\n"
        f"Create your employee account: {acceptance_url}\n\n"
        f"This single-use link expires on {expires_text}."
    )
    html_body = f'''<div style="font-family:Arial,sans-serif;color:#0f172a;line-height:1.55;max-width:620px">
      <p style="font-weight:700;letter-spacing:.12em;color:#0284c7">ERGONX</p>
      <h1 style="font-size:24px">Your employee account is ready</h1>
      <p>You have been invited to join <strong>{institution_name}</strong>. Create your account to access Employee Self-Service.</p>
      <p><a href="{acceptance_url}" style="display:inline-block;background:#0f172a;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:700">Create account</a></p>
      <p>This single-use link expires on <strong>{expires_text}</strong>.</p>
    </div>'''
    message = EmailMultiAlternatives(subject=subject, body=text_body, from_email=settings.DEFAULT_FROM_EMAIL, to=[recipient_email])
    message.attach_alternative(html_body, "text/html")
    message.send(fail_silently=False)


def send_demo_request_notice(*, recipients: list[str], demo_request) -> None:
    """Tell platform administrators that someone asked to be shown ErgonX."""
    review_url = f"{settings.FRONTEND_PUBLIC_URL}/platform/demo-requests"
    name = f"{demo_request.first_name} {demo_request.last_name}"
    subject = f"New ErgonX demo request: {demo_request.organization_name}"
    text_body = (
        f"{name}, {demo_request.job_title} at {demo_request.organization_name}, asked for a demo.\n"
        f"Email: {demo_request.email}\nPhone: {demo_request.phone}\n\n"
        f"Follow up from the platform console: {review_url}"
    )
    html_body = f"""
    <div style="font-family:Arial,sans-serif;color:#0f172a;line-height:1.55;max-width:620px">
      <p style="font-weight:700;letter-spacing:0.12em;color:#0284c7">ERGONX</p>
      <h1 style="font-size:24px">New demo request</h1>
      <p><strong>{escape(name)}</strong>, {escape(demo_request.job_title)} at <strong>{escape(demo_request.organization_name)}</strong>, asked for a demo.</p>
      <p>{escape(demo_request.email)} · {escape(demo_request.phone)}</p>
      <p><a href="{review_url}" style="display:inline-block;background:#0f172a;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:700">Open demo requests</a></p>
    </div>
    """
    message = EmailMultiAlternatives(subject=subject, body=text_body, from_email=settings.DEFAULT_FROM_EMAIL, to=recipients)
    message.attach_alternative(html_body, "text/html")
    message.send(fail_silently=False)


def send_institution_access_request_notice(*, recipients: list[str], access_request) -> None:
    """Tell platform administrators that an organization asked for an invitation."""
    review_url = f"{settings.FRONTEND_PUBLIC_URL}/platform"
    subject = f"New ErgonX access request: {access_request.institution_name}"
    text_body = (
        f"{access_request.contact_name} ({access_request.email}) asked for an invitation for "
        f"{access_request.institution_name}.\n\n"
        f"Review it in the platform console: {review_url}"
    )
    html_body = f"""
    <div style=\"font-family:Arial,sans-serif;color:#0f172a;line-height:1.55;max-width:620px\">
      <p style=\"font-weight:700;letter-spacing:0.12em;color:#0284c7\">ERGONX</p>
      <h1 style=\"font-size:24px\">New access request</h1>
      <p><strong>{escape(access_request.contact_name)}</strong> ({escape(access_request.email)}) asked for an invitation for <strong>{escape(access_request.institution_name)}</strong>.</p>
      <p><a href=\"{review_url}\" style=\"display:inline-block;background:#0f172a;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:700\">Review request</a></p>
    </div>
    """
    message = EmailMultiAlternatives(
        subject=subject,
        body=text_body,
        from_email=settings.DEFAULT_FROM_EMAIL,
        to=recipients,
    )
    message.attach_alternative(html_body, "text/html")
    message.send(fail_silently=False)


def send_plan_upgrade_request_notice(*, recipients: list[str], institution, requested_by, plan_name: str, note: str = "") -> None:
    """Tell platform administrators that an organisation asked to move to a bigger plan."""
    review_url = f"{settings.FRONTEND_PUBLIC_URL}/platform/organizations/{institution.id}"
    who = requested_by.get_full_name() or requested_by.email
    subject = f"Plan upgrade request: {institution.name} → {plan_name}"
    text_body = (
        f"{who} ({requested_by.email}) asked to move {institution.name} to the {plan_name} plan.\n"
        + (f"Note: {note}\n" if note else "")
        + f"\nAssign the plan from the platform console: {review_url}"
    )
    html_body = f"""
    <div style="font-family:Arial,sans-serif;color:#0f172a;line-height:1.55;max-width:620px">
      <p style="font-weight:700;letter-spacing:0.12em;color:#0284c7">ERGONX</p>
      <h1 style="font-size:24px">Plan upgrade request</h1>
      <p><strong>{escape(who)}</strong> ({escape(requested_by.email)}) asked to move <strong>{escape(institution.name)}</strong> to the <strong>{escape(plan_name)}</strong> plan.</p>
      {f"<p>{escape(note)}</p>" if note else ""}
      <p><a href="{review_url}" style="display:inline-block;background:#0f172a;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:700">Open organisation</a></p>
    </div>
    """
    message = EmailMultiAlternatives(subject=subject, body=text_body, from_email=settings.DEFAULT_FROM_EMAIL, to=recipients)
    message.attach_alternative(html_body, "text/html")
    message.send(fail_silently=False)
