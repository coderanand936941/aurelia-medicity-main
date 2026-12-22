/**
 * Optional external email delivery configuration (works even on static GitHub Pages!).
 *
 * The built-in Hospital Mailbox ALWAYS works immediately:
 *   - Demo Mode: stores in-app emails in localStorage (`mail_messages` + `mail_queue`)
 *   - Live Firebase Mode: stores in Firestore `mail_messages` (instant sync with Admin portal)
 *     AND queues outbound email jobs in `mail_queue` (compatible with the official
 *     Firebase "Trigger Email from Firestore" extension).
 *
 * Additionally, if you want direct browser-to-inbox emails via EmailJS without a server,
 * populate these three variables in `.env`:
 *   VITE_EMAILJS_SERVICE_ID=...
 *   VITE_EMAILJS_TEMPLATE_ID=...
 *   VITE_EMAILJS_PUBLIC_KEY=...
 */
export const EMAIL_CONFIG = {
  emailJsServiceId: import.meta.env.VITE_EMAILJS_SERVICE_ID || '',
  emailJsTemplateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID || '',
  emailJsPublicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY || '',
  defaultReplyTo: 'care@aureliamedicity.com',
};

export const isEmailJsEnabled = Boolean(
  EMAIL_CONFIG.emailJsServiceId &&
    EMAIL_CONFIG.emailJsTemplateId &&
    EMAIL_CONFIG.emailJsPublicKey
);

/**
 * Optional client-side dispatch via EmailJS REST API (no extra npm dependency needed).
 */
export async function dispatchViaEmailJs({ toEmail, toName, fromName, fromEmail, subject, body, priority }) {
  if (!isEmailJsEnabled) return { sent: false, reason: 'emailjs_not_configured' };
  try {
    const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: EMAIL_CONFIG.emailJsServiceId,
        template_id: EMAIL_CONFIG.emailJsTemplateId,
        user_id: EMAIL_CONFIG.emailJsPublicKey,
        template_params: {
          to_email: toEmail,
          to_name: toName || toEmail,
          from_name: fromName,
          from_email: fromEmail,
          reply_to: fromEmail || EMAIL_CONFIG.defaultReplyTo,
          subject,
          message: body,
          priority: priority || 'normal',
        },
      }),
    });
    if (!res.ok) {
      return { sent: false, reason: `http_${res.status}` };
    }
    return { sent: true };
  } catch (err) {
    console.warn('[EmailJS] Delivery failed:', err);
    return { sent: false, reason: 'network_error' };
  }
}
