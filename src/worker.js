import { sendResendEmail } from "./resend.js";

function json(data, init = {}) {
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json; charset=utf-8");

  return new Response(JSON.stringify(data), {
    ...init,
    headers
  });
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

async function handleContact(request, env) {
  const formData = await request.formData();
  const honeypot = String(formData.get("company") || "").trim();

  if (honeypot) {
    return json({ ok: true });
  }

  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const phone = String(formData.get("phone") || "").trim();
  const service = String(formData.get("service") || "").trim();
  const subject = String(formData.get("subject") || "").trim();
  const message = String(formData.get("message") || "").trim();

  if (!name || !email || !message) {
    return json(
      { ok: false, error: "Name, email, and message are required." },
      { status: 400 }
    );
  }

  const emailSubject = subject
    ? `Wood Buffalo Paving: ${subject}`
    : `Wood Buffalo Paving inquiry from ${name}`;

  const text = [
    "New contact request from the static site.",
    "",
    `Name: ${name}`,
    `Email: ${email}`,
    `Phone: ${phone || "Not provided"}`,
    `Subject: ${subject || "Not provided"}`,
    `Project type: ${service || "Not provided"}`,
    "",
    "Message:",
    message
  ].join("\n");

  const html = `
    <h1>New contact request</h1>
    <ul>
      <li><strong>Name:</strong> ${escapeHtml(name)}</li>
      <li><strong>Email:</strong> ${escapeHtml(email)}</li>
      <li><strong>Phone:</strong> ${escapeHtml(phone || "Not provided")}</li>
      <li><strong>Subject:</strong> ${escapeHtml(subject || "Not provided")}</li>
      <li><strong>Project type:</strong> ${escapeHtml(service || "Not provided")}</li>
    </ul>
    <p><strong>Message</strong></p>
    <p>${escapeHtml(message).replaceAll("\n", "<br />")}</p>
  `;

  await sendResendEmail(env, {
    subject: emailSubject,
    text,
    html,
    headers: email ? { "Reply-To": email } : undefined
  });

  return json({ ok: true });
}

async function handleSubscribe(request, env) {
  const formData = await request.formData();
  const honeypot = String(formData.get("company") || "").trim();

  if (honeypot) {
    return json({ ok: true });
  }

  const email = String(formData.get("email") || "").trim();

  if (!email) {
    return json({ ok: false, error: "Email is required." }, { status: 400 });
  }

  await sendResendEmail(env, {
    subject: "Wood Buffalo Paving subscription request",
    text: `Subscription request from ${email}`,
    html: `<p>Subscription request from <strong>${escapeHtml(email)}</strong></p>`
  });

  return json({ ok: true });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "POST" && url.pathname === "/api/contact") {
      try {
        return await handleContact(request, env);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unable to submit form right now.";
        return json({ ok: false, error: message }, { status: 500 });
      }
    }

    if (request.method === "POST" && url.pathname === "/api/subscribe") {
      try {
        return await handleSubscribe(request, env);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unable to submit form right now.";
        return json({ ok: false, error: message }, { status: 500 });
      }
    }

    if (env.ASSETS) {
      if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
        const assetUrl = new URL(request.url);
        assetUrl.pathname = "/index.html";
        return env.ASSETS.fetch(new Request(assetUrl, request));
      }

      return env.ASSETS.fetch(request);
    }

    return new Response("Asset binding is not configured.", { status: 500 });
  }
};
