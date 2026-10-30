import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

function parseJsonLikeResponse(raw: string) {
  if (!raw) return {};

  try {
    return JSON.parse(raw);
  } catch {
    return { message: raw };
  }
}

async function sendWithSmtp(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) {
  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpPort = Number(process.env.SMTP_PORT || 587);
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  const mailReceiver = process.env.MAIL_RECEIVER?.trim() || "jusufskopljak2605@gmail.com";
  const mailFrom = process.env.MAIL_FROM?.trim() || smtpUser || mailReceiver;

  if (
    !smtpHost ||
    !smtpUser ||
    !smtpPass ||
    smtpHost === "smtp.example.com" ||
    smtpUser === "your-smtp-user" ||
    smtpPass === "your-smtp-password"
  ) {
    return { ok: false, reason: "missing_smtp_config" };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    const emailSubject = payload.subject || `Nova poruka sa portfolija od: ${payload.name}`;
    const safeSenderName = payload.name.replace(/["<>]/g, "").trim() || "Portfolio Kontakt";

    await transporter.sendMail({
      from: `"${safeSenderName} (Portfolio)" <${mailFrom}>`,
      to: mailReceiver,
      replyTo: payload.email,
      subject: emailSubject,
      text: `${payload.message}\n\n-----\nIme: ${payload.name}\nEmail: ${payload.email}`,
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111827;">
          <h2 style="margin-bottom: 12px;">Nova poruka sa portfolija</h2>
          <p><strong>Ime:</strong> ${payload.name}</p>
          <p><strong>Email:</strong> ${payload.email}</p>
          <p><strong>Predmet:</strong> ${emailSubject}</p>
          <div style="margin-top: 18px; padding: 12px 14px; background: #f4f4f5; border-radius: 8px;">
            ${payload.message.replace(/\n/g, "<br />")}
          </div>
        </div>
      `,
    });

    return { ok: true };
  } catch (err: any) {
    console.error("SMTP greška prilikom slanja:", err);
    return { ok: false, reason: "smtp_send_failed", details: err?.message };
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Neispravni podaci forme." }, { status: 400 });
    }

    const { name, email, subject, message, website } = body;

    if (typeof website === "string" && website.trim()) {
      return NextResponse.json({ success: true });
    }

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof message !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !message.trim()
    ) {
      return NextResponse.json(
        { error: "Molimo popunite sva obavezna polja (ime, email, poruka)." },
        { status: 400 }
      );
    }

    const normalizedName = name.trim();
    const normalizedEmail = email.trim();
    const normalizedSubject = typeof subject === "string" ? subject.trim() : "";
    const normalizedMessage = message.trim();

    if (
      normalizedName.length > 120 ||
      normalizedEmail.length > 254 ||
      normalizedSubject.length > 160 ||
      normalizedMessage.length > 5000 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      return NextResponse.json(
        { error: "Uneseni podaci nisu ispravni ili su predugi." },
        { status: 400 }
      );
    }

    const smtpSend = await sendWithSmtp({
      name: normalizedName,
      email: normalizedEmail,
      subject: normalizedSubject || `Nova poruka sa portfolija od: ${normalizedName}`,
      message: normalizedMessage,
    });

    if (smtpSend.ok) {
      return NextResponse.json({
        success: true,
        message: "Poruka je uspješno poslana.",
      });
    }

    const recipientEmail = process.env.MAIL_RECEIVER || "jusufskopljak2605@gmail.com";
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://skopljak.net";

    const response = await fetch(`https://formsubmit.co/ajax/${recipientEmail}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Origin: siteUrl,
        Referer: `${siteUrl}/`,
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      },
      body: JSON.stringify({
        name: normalizedName,
        email: normalizedEmail,
        _subject: normalizedSubject || `Nova poruka sa portfolija od: ${normalizedName}`,
        message: normalizedMessage,
        _template: "table",
        _captcha: "false",
      }),
    });

    const rawResponse = await response.text();
    const result = parseJsonLikeResponse(rawResponse);
    const needsActivation =
      typeof result.message === "string" &&
      (result.message.toLowerCase().includes("activation") ||
        result.message.toLowerCase().includes("activate"));
    const isSuccess =
      result.success === "true" ||
      result.success === true ||
      needsActivation;

    if (!response.ok || !isSuccess) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Automatsko slanje trenutno ne radi zbog problema kod email usluge. Koristite direktni mail klijent ili konfigurirajte SMTP provider.",
          details: result.message || rawResponse || `HTTP ${response.status}`,
          provider: "smtp_fallback",
          smtpReason: smtpSend.reason,
          fallback: true,
        },
        { status: response.status >= 500 ? 502 : 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: result.message || "Poruka je uspješno obrađena i proslijeđena na email adresu.",
      needsActivation,
    });
  } catch (err: any) {
    console.error("Greška u /api/contact:", err);
    return NextResponse.json(
      {
        error: "Greška na serveru prilikom slanja.",
        details: err?.message,
        fallback: true,
      },
      { status: 500 }
    );
  }
}
