# Emails that Supabase sends

First the sender, then the texts. On the free plan Supabase lets you change the texts only after you set your own sender.

## 1. The sender (SMTP)

Supabase: Authentication, Emails, SMTP Settings. Turn on "Enable custom SMTP" and copy these from `.env.local`:

| Supabase asks for | Name in `.env.local` |
|---|---|
| Sender email address | MAIL_FROM (only the address) |
| Sender name | AI Idea Generator |
| Host | SMTP_HOST |
| Port number | SMTP_PORT |
| Username | SMTP_USER |
| Password | SMTP_PASS |

Use an address of your own domain, such as `hello@aiideagenerator.in`, and verify that domain in Brevo. Emails sent as a Gmail address through Brevo often go to Spam or are refused.
In Brevo, turn off click tracking. It changes the links, and changed login links can stop working.

## 2. The texts

Supabase: Authentication, Emails, Templates. Open each one, type the subject, and paste the whole file.
The logo is `public/email-logo.png` on the live website, so it shows once https://aiideagenerator.in is live. Until then the name shows without it.
The links use the Site URL from Authentication, URL Configuration, so set that first.
Emails 7 to 13 are only sent when you turn them on in the Security part of the same page. This website doesn't use them. Leave them turned off and set up only numbers 1 to 6.

| Email | Subject | File |
|---|---|---|
| Confirm sign up | Confirm your email for AI Idea Generator | [01-confirm-sign-up.html](01-confirm-sign-up.html) |
| Invite user | You're invited to AI Idea Generator | [02-invite-user.html](02-invite-user.html) |
| Magic link or OTP | Your login link for AI Idea Generator | [03-magic-link.html](03-magic-link.html) |
| Change email address | Confirm your new email address | [04-change-email.html](04-change-email.html) |
| Reset password | Choose a new password | [05-reset-password.html](05-reset-password.html) |
| Reauthentication | Your code for AI Idea Generator | [06-reauthentication.html](06-reauthentication.html) |
| Password changed | Your password was changed | [07-password-changed.html](07-password-changed.html) |
| Email address changed | Your email address was changed | [08-email-changed.html](08-email-changed.html) |
| Phone number changed | Your phone number was changed | [09-phone-changed.html](09-phone-changed.html) |
| Sign-in method linked | A new way to log in was added | [10-login-method-added.html](10-login-method-added.html) |
| Sign-in method removed | A way to log in was removed | [11-login-method-removed.html](11-login-method-removed.html) |
| Verification method added | An extra login check was added | [12-extra-check-added.html](12-extra-check-added.html) |
| Verification method removed | An extra login check was removed | [13-extra-check-removed.html](13-extra-check-removed.html) |
