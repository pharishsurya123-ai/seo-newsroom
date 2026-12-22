import nodemailer from "nodemailer";
import { db } from "./db";
import { getBaseUrl } from "./utils";

const ADMIN_EMAIL = process.env.ADMIN_NOTIFICATION_EMAIL || "pharishsurya123@gmail.com";
const SMTP_USER = process.env.SMTP_USER || "pharishsurya123@gmail.com";
const SMTP_PASS = process.env.SMTP_PASS || "";

export function createGmailComposeUrl(to: string, subject: string, body: string): string {
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;
}

let transporter: any = null;

function getTransporter(): any {
  if (transporter) return transporter;

  if (SMTP_PASS) {
    try {
      transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: SMTP_USER,
          pass: SMTP_PASS,
        },
      });
      return transporter;
    } catch (err) {
      console.warn("Failed to initialize Nodemailer transporter:", err);
      return null;
    }
  }

  return null;
}

export async function sendCommentNotification(params: {
  authorName: string;
  authorEmail: string;
  content: string;
  postTitle: string;
  postSlug: string;
  postType: string;
}) {
  const { authorName, authorEmail, content, postTitle, postSlug, postType } = params;
  const baseUrl = getBaseUrl();
  const articleUrl = `${baseUrl}/${postType === "BLOG" ? "blog" : "news"}/${postSlug}`;
  const gmailReplyUrl = createGmailComposeUrl(
    authorEmail,
    `Re: Your comment on "${postTitle}" - SEO Newsroom`,
    `Hi ${authorName},\n\nThank you for reading our article "${postTitle}" (${articleUrl}).\n\nRegarding your comment:\n"${content}"\n\n`
  );
  const adminCommentsUrl = `${baseUrl}/admin/comments`;

  const subject = `[SEO Newsroom] New Blog Comment from ${authorName}`;

  const html = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b; line-height: 1.6; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 20px auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; background: #ffffff; }
    .header { background: #0f172a; color: #ffffff; padding: 24px; border-bottom: 3px solid #dc2626; }
    .header h1 { margin: 0; font-size: 20px; font-weight: 800; letter-spacing: -0.5px; }
    .badge { display: inline-block; background: #dc2626; color: #ffffff; font-size: 11px; font-weight: bold; padding: 3px 8px; border-radius: 4px; text-transform: uppercase; margin-bottom: 8px; }
    .content { padding: 24px; }
    .field { margin-bottom: 16px; }
    .label { font-size: 12px; font-weight: 700; color: #64748b; text-transform: uppercase; margin-bottom: 4px; }
    .value { font-size: 15px; color: #0f172a; }
    .message-box { background: #f8fafc; border: 1px solid #e2e8f0; border-left: 4px solid #dc2626; padding: 16px; border-radius: 6px; font-style: italic; margin: 16px 0; }
    .cta-group { margin-top: 24px; display: flex; gap: 12px; }
    .btn { display: inline-block; padding: 12px 20px; font-size: 13px; font-weight: 700; text-decoration: none; border-radius: 8px; text-align: center; }
    .btn-primary { background: #dc2626; color: #ffffff; }
    .btn-secondary { background: #f1f5f9; color: #0f172a; border: 1px solid #cbd5e1; }
    .footer { background: #f8fafc; padding: 16px 24px; font-size: 12px; color: #64748b; text-align: center; border-top: 1px solid #e2e8f0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="badge">Reader Discussion Alert</div>
      <h1>New Comment on Your Article</h1>
    </div>
    <div class="content">
      <div class="field">
        <div class="label">Article</div>
        <div class="value"><strong><a href="${articleUrl}" style="color: #dc2626; text-decoration: none;">${postTitle}</a></strong></div>
      </div>
      <div class="field">
        <div class="label">Reader Name</div>
        <div class="value">${authorName}</div>
      </div>
      <div class="field">
        <div class="label">Reader Email</div>
        <div class="value"><a href="mailto:${authorEmail}" style="color: #dc2626;">${authorEmail}</a></div>
      </div>
      <div class="field">
        <div class="label">Reader Comment / Reply</div>
        <div class="message-box">"${content}"</div>
      </div>
      <div class="cta-group">
        <a href="${gmailReplyUrl}" target="_blank" class="btn btn-primary" style="color: #ffffff;">✉️ 1-Click Reply in Gmail</a>
        <a href="${adminCommentsUrl}" target="_blank" class="btn btn-secondary" style="margin-left: 8px;">🛡️ Moderate in Admin Panel</a>
      </div>
    </div>
    <div class="footer">
      Delivered directly from SEO Newsroom • Notification sent to ${ADMIN_EMAIL}
    </div>
  </div>
</body>
</html>
`;

  // 1. Try sending via Nodemailer if SMTP configured
  const transport = getTransporter();
  if (transport) {
    try {
      await transport.sendMail({
        from: `"SEO Newsroom Alerts" <${SMTP_USER}>`,
        to: ADMIN_EMAIL,
        replyTo: authorEmail,
        subject,
        html,
      });
      console.log(`[Email Service] Delivered comment alert to ${ADMIN_EMAIL} via Gmail SMTP.`);
      return { sent: true };
    } catch (err: any) {
      console.warn("[Email Service] SMTP dispatch failed:", err.message);
    }
  }

  // 2. Activity Log fallback
  try {
    await db.activityLog.create({
      data: {
        action: "COMMENT_EMAIL_QUEUED",
        entityType: "Comment",
        entityId: postSlug,
        details: `Notification prepared for ${ADMIN_EMAIL} from reader ${authorEmail}: "${content.substring(0, 50)}..."`,
      },
    });
  } catch {}

  return { sent: Boolean(transport), queued: true };
}

export async function sendContactNotification(params: {
  name: string;
  email: string;
  subject?: string | null;
  message: string;
  type: string;
  pitchTopic?: string | null;
  sampleUrls?: string | null;
}) {
  const { name, email, subject: msgSubject, message, type, pitchTopic, sampleUrls } = params;
  const baseUrl = getBaseUrl();
  const resolvedSubject = pitchTopic || msgSubject || "New Inquiry on SEO Newsroom";
  const gmailReplyUrl = createGmailComposeUrl(
    email,
    `Re: ${resolvedSubject} - SEO Newsroom`,
    `Hi ${name},\n\nThank you for contacting SEO Newsroom regarding "${resolvedSubject}".\n\n`
  );
  const adminMessagesUrl = `${baseUrl}/admin/messages`;

  const emailSubject = `[SEO Newsroom] ${type === "WRITE_FOR_US" ? "New Contributor Pitch" : "New Contact Inquiry"} from ${name}`;

  const html = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b; line-height: 1.6; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 20px auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; background: #ffffff; }
    .header { background: #0f172a; color: #ffffff; padding: 24px; border-bottom: 3px solid #dc2626; }
    .header h1 { margin: 0; font-size: 20px; font-weight: 800; letter-spacing: -0.5px; }
    .badge { display: inline-block; background: #dc2626; color: #ffffff; font-size: 11px; font-weight: bold; padding: 3px 8px; border-radius: 4px; text-transform: uppercase; margin-bottom: 8px; }
    .content { padding: 24px; }
    .field { margin-bottom: 16px; }
    .label { font-size: 12px; font-weight: 700; color: #64748b; text-transform: uppercase; margin-bottom: 4px; }
    .value { font-size: 15px; color: #0f172a; }
    .message-box { background: #f8fafc; border: 1px solid #e2e8f0; border-left: 4px solid #dc2626; padding: 16px; border-radius: 6px; white-space: pre-wrap; margin: 16px 0; }
    .btn { display: inline-block; padding: 12px 20px; font-size: 13px; font-weight: 700; text-decoration: none; border-radius: 8px; text-align: center; }
    .btn-primary { background: #dc2626; color: #ffffff; }
    .btn-secondary { background: #f1f5f9; color: #0f172a; border: 1px solid #cbd5e1; }
    .footer { background: #f8fafc; padding: 16px 24px; font-size: 12px; color: #64748b; text-align: center; border-top: 1px solid #e2e8f0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="badge">${type === "WRITE_FOR_US" ? "Contributor Pitch" : "General Contact"}</div>
      <h1>${resolvedSubject}</h1>
    </div>
    <div class="content">
      <div class="field">
        <div class="label">Sender Name</div>
        <div class="value"><strong>${name}</strong></div>
      </div>
      <div class="field">
        <div class="label">Sender Email</div>
        <div class="value"><a href="mailto:${email}" style="color: #dc2626;">${email}</a></div>
      </div>
      ${sampleUrls ? `<div class="field"><div class="label">Sample Clips</div><div class="value font-mono">${sampleUrls}</div></div>` : ""}
      <div class="field">
        <div class="label">Message Body</div>
        <div class="message-box">${message}</div>
      </div>
      <div style="margin-top: 24px;">
        <a href="${gmailReplyUrl}" target="_blank" class="btn btn-primary" style="color: #ffffff;">✉️ Reply via Gmail</a>
        <a href="${adminMessagesUrl}" target="_blank" class="btn btn-secondary" style="margin-left: 8px;">View in Admin Panel</a>
      </div>
    </div>
    <div class="footer">
      Delivered directly to ${ADMIN_EMAIL} from SEO Newsroom Editorial Portal
    </div>
  </div>
</body>
</html>
`;

  const transport = getTransporter();
  if (transport) {
    try {
      await transport.sendMail({
        from: `"SEO Newsroom Inquiries" <${SMTP_USER}>`,
        to: ADMIN_EMAIL,
        replyTo: email,
        subject: emailSubject,
        html,
      });
      console.log(`[Email Service] Delivered contact inquiry to ${ADMIN_EMAIL} via Gmail SMTP.`);
      return { sent: true };
    } catch (err: any) {
      console.warn("[Email Service] SMTP dispatch failed:", err.message);
    }
  }

  return { sent: Boolean(transport), queued: true };
}

export async function sendSubscriberNotification(params: {
  email: string;
  source?: string | null;
}) {
  const { email, source } = params;
  const baseUrl = getBaseUrl();
  const subject = `[SEO Newsroom] New Newsletter Subscriber: ${email}`;

  const html = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1e293b; padding: 20px; }
    .box { border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; max-width: 500px; margin: 0 auto; }
    .badge { background: #10b981; color: white; padding: 4px 8px; border-radius: 4px; font-size: 11px; font-weight: bold; }
  </style>
</head>
<body>
  <div class="box">
    <span class="badge">New Subscriber</span>
    <h2 style="margin: 12px 0 8px;">A new reader subscribed to Daily Algorithm Dispatch</h2>
    <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
    <p><strong>Source:</strong> ${source || "website"}</p>
    <p><a href="${baseUrl}/admin/subscribers">View All Subscribers in Admin Dashboard</a></p>
  </div>
</body>
</html>
`;

  const transport = getTransporter();
  if (transport) {
    try {
      await transport.sendMail({
        from: `"SEO Newsroom Subscribers" <${SMTP_USER}>`,
        to: ADMIN_EMAIL,
        replyTo: email,
        subject,
        html,
      });
      return { sent: true };
    } catch (err) {}
  }

  return { sent: false, queued: true };
}

export async function sendCronAlertNotification(params: {
  slot: string;
  requestedCount: number;
  publishedCount: number;
  errorMessage: string;
  details?: string[];
}) {
  const { slot, requestedCount, publishedCount, errorMessage, details = [] } = params;
  const baseUrl = getBaseUrl();
  const subject = `[SEO Newsroom Alert] Auto-Publisher (${slot}) Published ${publishedCount}/${requestedCount}`;

  const detailsHtml =
    details.length > 0
      ? `<ul>${details.map((d) => `<li><code>${d}</code></li>`).join("")}</ul>`
      : "";

  const html = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1e293b; padding: 20px; }
    .box { border: 1px solid #fecaca; border-left: 4px solid #dc2626; border-radius: 8px; padding: 20px; max-width: 600px; margin: 0 auto; background: #fff; }
    .badge { background: #dc2626; color: white; padding: 4px 8px; border-radius: 4px; font-size: 11px; font-weight: bold; text-transform: uppercase; }
    pre { background: #f8fafc; padding: 12px; border-radius: 6px; overflow-x: auto; font-size: 13px; }
  </style>
</head>
<body>
  <div class="box">
    <span class="badge">Cron Failure Alert</span>
    <h2 style="margin: 12px 0 8px;">Auto-Publisher Attention Needed (${slot})</h2>
    <p><strong>Published:</strong> ${publishedCount} / ${requestedCount}</p>
    <p><strong>Time (UTC):</strong> ${new Date().toISOString()}</p>
    <pre>${errorMessage}</pre>
    ${detailsHtml}
    <p><a href="${baseUrl}/admin">Open Admin Dashboard</a></p>
  </div>
</body>
</html>
`;

  const transport = getTransporter();
  if (!transport) return { sent: false };
  try {
    await transport.sendMail({
      from: `"SEO Newsroom Cron Monitor" <${SMTP_USER}>`,
      to: ADMIN_EMAIL,
      subject,
      html,
    });
    return { sent: true };
  } catch (err: any) {
    console.warn("[Email Service] Cron alert email failed:", err?.message || err);
    return { sent: false };
  }
}
