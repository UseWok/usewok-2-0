// Email sent by the app's own features (support replies, notices), through Lovable's managed email service.
const SENDER_DOMAIN = "notify.usewok.com";

const escapeHtml = (text) => String(text ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export async function sendAppEmail({ to, subject, body, from_name, template_name, variables } = {}) {
  if (!to) throw new Error("A recipient is required.");
  if (template_name === "SupportReply") {
    const v = variables || {};
    const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
    return sendTemplateEmail("support-reply", to, {
      fromName: v.agent_name || undefined,
      fromLocal: "support",
      templateData: {
        firstMessage: v.first_message,
        agentName: v.agent_name,
        agentAvatar: v.agent_avatar,
        replyText: v.reply_text,
        stickerUrl: v.sticker_url || undefined,
        imageUrls: Array.isArray(v.image_urls) ? v.image_urls : [],
        workspaceUrl: v.workspace_url || undefined,
      },
    });
  }
  const apiKey = process.env.LOVABLE_API_KEY;
  if (!apiKey) throw new Error("Email is not configured.");
  const { sendLovableEmail, EmailAPIError } = await import("@lovable.dev/email-js");
  const html = /<[a-z][\s\S]*>/i.test(String(body || "")) ? String(body) : `<p>${escapeHtml(body).replace(/\n/g, "<br>")}</p>`;
  try {
    await sendLovableEmail(
      {
        to,
        from: { name: from_name || "UseWok", address: `noreply@${SENDER_DOMAIN}` },
        sender_domain: SENDER_DOMAIN,
        subject: String(subject || "UseWok"),
        html,
        text: String(body || "").replace(/<[^>]+>/g, ""),
        purpose: "transactional",
        label: template_name || "app",
        idempotency_key: crypto.randomUUID(),
      },
      { apiKey, sendUrl: process.env.LOVABLE_SEND_URL },
    );
  } catch (error) {
    if (error instanceof EmailAPIError && error.code === "recipient_suppressed") return { sent: false };
    throw error;
  }
  return { sent: true };
}
