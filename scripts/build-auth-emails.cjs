#!/usr/bin/env node
// Q43b: K-Labs Studio's Supabase authentication emails, generated from ONE shared layout so all six stay consistent.
// Writes supabase/templates/<name>.html (paste into Supabase → Authentication → Emails) and supabase/templates/README.md.
//   node scripts/build-auth-emails.cjs
// Node built-ins only. Supabase fills the Go-template variables ({{ .TokenHash }}, {{ .Email }}, {{ .NewEmail }},
// {{ .Token }}) when it sends each email; nothing else in these files uses {{ }}.
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'supabase', 'templates');
const STUDIO_URL = 'https://studio.klabs.co.nz/';
const SIGNUP_URL = STUDIO_URL + '?confirm-signup=1';
// Q53: the canonical mark (assets/logo.svg) as a hosted PNG, because most email clients do not show SVG. 144 px shown at 40 px.
const LOGO_URL = 'https://studio.klabs.co.nz/assets/email/k-labs-studio-mark-144.png';
const LOGO_SIZE = 40;

// Studio's identity (css/theme.css): satin black, panel, gunmetal edge, warm off-white and titanium, deep red.
const C = {
  page: '#060708', panel: '#0d1012', edge: '#242a2d', codeBg: '#12161a',
  heading: '#f1eee7', text: '#ddd6c9', titanium: '#ada99d', muted: '#9a9c94', link: '#cfc8ba',
  button: '#8f1f2b', buttonEdge: '#b42736', buttonText: '#ffffff',
};
const SUPPORT_URL = 'mailto:kevin@klabs.co.nz';
const SUPPORT_FOOTER = `              Need help? Email <a href="${SUPPORT_URL}" style="color:${C.link};text-decoration:underline;overflow-wrap:anywhere;">kevin@klabs.co.nz</a>. Replies to this automated email aren't monitored.<br>\n`;
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif";
const MONO = "'SF Mono',SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace";

// Long addresses wrap instead of widening the email.
const addr = (v) => `<span style="color:${C.heading};word-break:break-word;overflow-wrap:anywhere;">{{ ${v} }}</span>`;

const TEMPLATES = [
  {
    file: 'confirm-signup.html', dashboard: 'Confirm sign up', subjectField: 'mailer_subjects_confirmation', contentField: 'mailer_templates_confirmation_content',
    subject: 'Confirm your K-Labs Studio account',
    preheader: 'Confirm your email address to finish creating your account.',
    heading: 'Confirm your email address',
    // Q53: say plainly who is writing and why, before asking for a click.
    paragraphs: [
      'Thanks for signing up to K-Labs Studio, the custom rod building suite at studio.klabs.co.nz.',
      `Use this one-time code to confirm ${addr('.Email')} in Studio. Keep the code private.`,
    ],
    code: true,
    codeLink: SIGNUP_URL,
    security: 'If you didn’t create a K-Labs Studio account, you can ignore this email.',
    reason: 'You received this email because this address was used to create a K-Labs Studio account.',
    variables: ['.Token', '.Email'],
  },
  {
    file: 'reset-password.html', actionType: 'recovery', dashboard: 'Reset password', subjectField: 'mailer_subjects_recovery', contentField: 'mailer_templates_recovery_content',
    subject: 'Reset your K-Labs Studio password',
    preheader: 'Choose a new password for your K-Labs Studio account.',
    heading: 'Reset your password',
    paragraphs: [`We received a request to reset the password for ${addr('.Email')}.`],
    action: { label: 'Choose new password', note: 'The button opens Studio, where you can choose your new password.', recovery: 'If this link has expired, open Studio and choose Forgot password to request a new email.' },
    security: 'If you didn’t ask to reset your password, you can ignore this email. Your password stays the same unless you choose a new one.',
    reason: 'You received this email because a password reset was requested for this address.',
    variables: ['.TokenHash', '.Email'],
  },
  {
    file: 'invite-user.html', actionType: 'invite', dashboard: 'Invite user', subjectField: 'mailer_subjects_invite', contentField: 'mailer_templates_invite_content',
    subject: 'You’re invited to K-Labs Studio',
    preheader: 'Accept your invitation and create your password.',
    heading: 'You’re invited',
    paragraphs: ['{{ if .Data.invitation_first_name }}Hi {{ .Data.invitation_first_name }},{{ else }}Hello,{{ end }}',
      `You’ve been invited to join K-Labs Studio, the custom rod building suite, as ${addr('.Email')}.`],
    action: { label: 'Accept invitation', note: 'The button opens Studio, where you create your password to finish setting up your account.', recovery: 'If this invitation has expired, ask the person who invited you to send a new invitation.' },
    security: 'If you weren’t expecting this invitation, you can ignore this email.',
    reason: 'You received this email because an invitation to K-Labs Studio was sent to this address.',
    variables: ['.TokenHash', '.Email', '.Data.invitation_first_name'],
  },
  {
    file: 'change-email.html', actionType: 'email_change', dashboard: 'Change email address', subjectField: 'mailer_subjects_email_change', contentField: 'mailer_templates_email_change_content',
    subject: 'Confirm your K-Labs Studio email change',
    preheader: 'Confirm the change to your account’s email address.',
    heading: 'Confirm your email change',
    paragraphs: [`A request was made to change the email address for a K-Labs Studio account from ${addr('.Email')} to ${addr('.NewEmail')}.`],
    action: { label: 'Confirm change', note: 'Open Studio and continue to confirm this request. If both addresses receive a message, confirm each one.', recovery: 'If this link has expired, use Contact K-Labs Studio on the Policies page for help.' },
    security: 'If you didn’t request this change, don’t open the link. To protect your account, use Forgot password on the Studio sign-in screen to set a new password.',
    reason: 'You received this email because an email address change was requested for a K-Labs Studio account that uses this address.',
    variables: ['.TokenHash', '.Email', '.NewEmail'],
  },
  {
    file: 'magic-link.html', actionType: 'magiclink', dashboard: 'Magic link or OTP', subjectField: 'mailer_subjects_magic_link', contentField: 'mailer_templates_magic_link_content',
    subject: 'Your K-Labs Studio sign-in link',
    preheader: 'Use this link to sign in to K-Labs Studio.',
    heading: 'Sign in to K-Labs Studio',
    paragraphs: [`Use the button below to sign in as ${addr('.Email')}.`],
    action: { label: 'Sign in', note: 'Open Studio and continue to sign in.', recovery: 'If this link has expired, sign in to Studio with your password or choose Forgot password.' },
    security: 'If you didn’t try to sign in, you can ignore this email. Don’t forward it: the link signs in to your account.',
    reason: 'You received this email because a sign-in link was requested for this address.',
    variables: ['.TokenHash', '.Email'],
  },
  {
    file: 'reauthentication.html', dashboard: 'Reauthentication', subjectField: 'mailer_subjects_reauthentication', contentField: 'mailer_templates_reauthentication_content',
    subject: 'Your K-Labs Studio verification code',
    preheader: 'Use this code to confirm it’s you.',
    heading: 'Confirm it’s you',
    paragraphs: ['Use this verification code to confirm a change to your K-Labs Studio account.'],
    code: true,
    security: 'Never share this code with anyone. If you didn’t request it, you can ignore this email, and consider using Forgot password on the Studio sign-in screen to set a new password.',
    reason: 'You received this email because a verification code was requested for a K-Labs Studio account.',
    variables: ['.Token'],
  },
];

const p = (html, style = '') => `<p style="margin:0 0 16px;font-family:${FONT};font-size:16px;line-height:1.6;color:${C.text};${style}">${html}</p>`;

function actionUrl(type) {
  return `${STUDIO_URL}#studio-email=${type}&amp;token_hash={{ .TokenHash }}`;
}

function button(label, href) {
  return `<table role="presentation" class="kl-button" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 12px;border-collapse:separate;">
                <tr>
                  <td align="center" bgcolor="${C.button}" style="background-color:${C.button};border:1px solid ${C.buttonEdge};border-radius:12px;">
                    <a href="${href}" target="_blank" style="display:inline-block;padding:16px 30px;font-family:${FONT};font-size:14px;line-height:18px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:${C.buttonText};text-decoration:none;border-radius:12px;">${label}</a>
                  </td>
                </tr>
              </table>`;
}

function codeBlock() {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 16px;">
                <tr>
                  <td align="center" bgcolor="${C.codeBg}" style="background-color:${C.codeBg};border:1px solid ${C.edge};border-radius:12px;padding:20px 12px 20px 21px;font-family:${MONO};font-size:30px;line-height:36px;font-weight:600;letter-spacing:0.3em;color:${C.heading};">{{ .Token }}</td>
                </tr>
              </table>`;
}

function render(t) {
  const codeLink = t.codeLink ? `${button('Open K-Labs Studio', t.codeLink)}
              ${p('Enter the code on the Check your email screen in Studio. If the code has expired, choose Resend confirmation email in Studio.', `font-size:14px;color:${C.muted};`)}` : '';
  const action = t.code ? codeBlock() + codeLink : `${button(t.action.label, actionUrl(t.actionType))}
              ${p(t.action.note, `font-size:14px;color:${C.muted};margin:0 0 16px;`)}
              ${p(t.action.recovery, `font-size:13px;line-height:1.55;color:${C.muted};margin:0;`)}`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="x-apple-disable-message-reformatting">
  <meta name="color-scheme" content="dark">
  <meta name="supported-color-schemes" content="dark">
  <title>${t.subject}</title>
  <style>
    @media (max-width: 520px) {
      .kl-card { padding: 30px 22px !important; }
      .kl-button { width: 100% !important; }
      .kl-button a { display: block !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:${C.page};" bgcolor="${C.page}">
  <div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;font-size:1px;line-height:1px;color:${C.page};">${t.preheader}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.page}" style="background-color:${C.page};">
    <tr>
      <td align="center" style="padding:40px 12px;">
        <!--[if mso]><table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">
          <tr>
            <td style="padding:0 6px 18px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td width="${LOGO_SIZE}" style="width:${LOGO_SIZE}px;padding:0 14px 0 0;"><img src="${LOGO_URL}" width="${LOGO_SIZE}" height="${LOGO_SIZE}" alt="" style="display:block;width:${LOGO_SIZE}px;height:${LOGO_SIZE}px;border:0;outline:none;text-decoration:none;border-radius:9px;"></td>
                  <td style="font-family:${FONT};font-size:12px;line-height:16px;font-weight:600;letter-spacing:0.32em;text-transform:uppercase;color:${C.titanium};">K-Labs Studio</td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td class="kl-card" bgcolor="${C.panel}" style="background-color:${C.panel};border:1px solid ${C.edge};border-radius:16px;padding:36px 34px;">
              <h1 style="margin:0 0 18px;font-family:${FONT};font-size:24px;line-height:1.3;font-weight:600;color:${C.heading};">${t.heading}</h1>
              ${t.paragraphs.map((x) => p(x)).join('\n              ')}
              ${action}
              ${p(t.code ? "This code expires and can be used once." : "This link expires and can be used once.", `font-size:13px;color:${C.muted};`)}
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0 20px;"><tr><td style="border-top:1px solid ${C.edge};font-size:0;line-height:0;height:1px;">&nbsp;</td></tr></table>
              ${p(t.security, `font-size:14px;line-height:1.6;color:${C.muted};margin:0;`)}
            </td>
          </tr>
          <tr>
            <td style="padding:20px 6px 0;font-family:${FONT};font-size:12px;line-height:1.6;color:${C.muted};">
              ${t.reason}<br>
${SUPPORT_FOOTER}              K-Labs Studio &middot; <a href="${STUDIO_URL}" target="_blank" style="color:${C.muted};text-decoration:underline;">studio.klabs.co.nz</a>
            </td>
          </tr>
        </table>
        <!--[if mso]></td></tr></table><![endif]-->
      </td>
    </tr>
  </table>
</body>
</html>
`;
}

function readme() {
  const rows = TEMPLATES.map((t) => `| ${t.dashboard} | \`${t.subject}\` | \`${t.file}\` | ${t.variables.map((v) => `\`{{ ${v} }}\``).join(', ')} |`).join('\n');
  return `# K-Labs Studio authentication emails (Supabase)

Generated by \`node scripts/build-auth-emails.cjs\` from one shared layout. Do not edit the HTML by hand; change the
script and regenerate. \`tests/auth-email-templates.test.cjs\` checks them.

Install in Supabase → Authentication → Emails → Templates. For each email, paste the **Subject** and replace the whole
**Message body** with the file's contents.

| Supabase template | Subject | File | Variables used |
|---|---|---|---|
${rows}

- Signup confirmation uses a one-time code and a plain link to ${SIGNUP_URL}. Opening the link cannot
  confirm the account. Keep the existing Confirm sign up template until the Studio confirmation screen is deployed,
  then install the new Confirm sign up template. Verify with an owner-controlled signup and resend.
- Deploy the Studio web build before installing these templates. Save the existing six bodies and subjects for rollback.
  Reset, invite, change email and magic link point to Studio with a Supabase token hash in the URL fragment.
  Studio clears the fragment and waits for Continue before sending it to Supabase for verification.
  Legacy emails remain supported during rollout. Reauthentication still uses a code.
- For the v358 invitation refinement, deploy only the updated \`owner-admin\` function first and preserve its JWT setting.
  Update only the **Invite user** message body with **invite-user.html** and keep its subject. Then release the web build.
  Verify one email-only invitation and one with a name and country using owner-controlled addresses.
- Supabase shares Email OTP expiry across these flows. Verify the dashboard value and stay within the provider limit.
  The templates describe expiry without promising a duration that could differ from the dashboard.
- One image: the canonical K-Labs Studio mark, hosted at ${LOGO_URL} (from \`assets/logo.svg\`). Deploy Studio
  before installing these templates so the image is live. If images are blocked, the K-Labs Studio wordmark beside it still shows.
- No web fonts, scripts or other external files. The footer links to ${STUDIO_URL} and to ${SUPPORT_URL}.
- The support-footer-only update uses \`node deploy-auth-support-contact.cjs\` from the Studio worktree. It patches only the six template bodies and verifies the subject and body readback. The deployed v331 template baseline already uses the required Auth functionality.
- Email click tracking must stay **off** for the sending domain: Supabase notes that tracking rewrites links and the
  rewritten links do not work.
`;
}

function generate() {
  const files = {};
  for (const t of TEMPLATES) files[t.file] = render(t);
  files['README.md'] = readme();
  return files;
}

if (require.main === module) {
  fs.mkdirSync(OUT, { recursive: true });
  const files = generate();
  for (const [name, content] of Object.entries(files)) fs.writeFileSync(path.join(OUT, name), content);
  console.log(`Auth emails: wrote ${Object.keys(files).length} files to supabase/templates/.`);
}

module.exports = { TEMPLATES, COLORS: C, STUDIO_URL, SIGNUP_URL, LOGO_URL, SUPPORT_URL, SUPPORT_FOOTER, generate, render };
