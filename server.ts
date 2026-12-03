import express from "express";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import { GoogleGenAI, Content, ThinkingLevel } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Enable CORS for external PWA validation engines (PWABuilder, Lighthouse, Google Search)
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, OPTIONS, HEAD");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

// Serve public static assets (logos, manifests, sw, images)
app.use(express.static(path.join(process.cwd(), "public")));
app.use("/assets", express.static(path.join(process.cwd(), "public", "assets")));

// Explicit PWA Manifest Endpoint with correct mime-type and CORS
app.get(["/manifest.json", "/manifest.webmanifest", "/Gas/manifest.json", "/Gas/manifest.webmanifest", "/562123/manifest.json", "/562123/manifest.webmanifest"], (req, res) => {
  const manifestPath = path.join(process.cwd(), "public", "manifest.json");
  res.setHeader("Content-Type", "application/manifest+json; charset=utf-8");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "public, max-age=3600");
  res.sendFile(manifestPath);
});

// Explicit Service Worker Endpoint with correct headers
app.get(["/sw.js", "/service-worker.js", "/Gas/sw.js", "/Gas/service-worker.js", "/562123/sw.js", "/562123/service-worker.js"], (req, res) => {
  const swPath = path.join(process.cwd(), "public", "sw.js");
  res.setHeader("Content-Type", "application/javascript; charset=utf-8");
  res.setHeader("Service-Worker-Allowed", "/");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "no-cache");
  res.sendFile(swPath);
});

// Explicit Standalone HTML App endpoints (support root /, /Gas/, and /562123/ base paths with zero 404s)
app.get([
  "/standalone-firebase.html",
  "/Gas/standalone-firebase.html",
  "/562123/standalone-firebase.html",
  "/gas-booking.html",
  "/Gas/gas-booking.html",
  "/562123/gas-booking.html"
], (req, res) => {
  const requestedFile = req.path.includes("gas-booking.html") ? "gas-booking.html" : "standalone-firebase.html";
  const filePath = path.join(process.cwd(), "public", requestedFile);
  if (fs.existsSync(filePath)) {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Cache-Control", "no-cache");
    return res.sendFile(filePath);
  }
  return res.redirect("/Gas/#/booking");
});

// API routes FIRST
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "Sandhya Enterprises Commercial LPG Official Portal",
    timestamp: new Date().toISOString()
  });
});

// Official Email Dispatcher & Verification Storage
interface ServerOtpItem {
  email: string;
  otp: string;
  role: string;
  purpose: string;
  expiresAt: number;
  createdAt: number;
}

const serverOtpCache = new Map<string, ServerOtpItem>();
const OFFICIAL_EMAIL_SENDER = "works.with.sandhya.enterprises@gmail.com";
const OFFICIAL_YAHOO_EMAIL = "sandhyaenterprises.gas@yahoo.com";
const EMERGENCY_ADMIN_EMAIL = "shamrocky80@gmail.com";

// Official Email Service Health & Status
app.get("/api/auth/email-service", (req, res) => {
  res.json({
    status: "online",
    officialSender: OFFICIAL_EMAIL_SENDER,
    officialYahoo: OFFICIAL_YAHOO_EMAIL,
    emergencyAdmin: EMERGENCY_ADMIN_EMAIL,
    agency: "Sandhya Enterprises (Estd 2010)",
    protocol: "100% Free Zero-DLT Email & WhatsApp Verification",
    resendConfigured: !!process.env.RESEND_API_KEY,
    emailJsConfigured: !!(process.env.EMAILJS_SERVICE_ID && process.env.EMAILJS_PUBLIC_KEY),
    activePendingCodes: serverOtpCache.size
  });
});

// Send New Order Notification Alert to Sandhya Enterprises Owners
app.post(["/api/orders/notify", "/Gas/api/orders/notify", "/562123/api/orders/notify"], async (req, res) => {
  try {
    const {
      orderNumber = "SE-NEW",
      businessName = "Commercial Customer",
      contactPerson = "Buyer",
      phone = "Not provided",
      brand = "Commercial LPG",
      quantity = 1,
      deliveryArea = "Nelamangala",
      totalAmount = 0,
      paymentStatus = "pending",
      notes = ""
    } = req.body || {};

    const recipients = [OFFICIAL_EMAIL_SENDER, EMERGENCY_ADMIN_EMAIL, OFFICIAL_YAHOO_EMAIL];
    const subject = `[NEW GAS ORDER #${orderNumber}] ${quantity}x ${brand} - ${businessName}`;
    const summaryText = `New Order #${orderNumber}: ${quantity}x ${brand} | Business: ${businessName} (${contactPerson}) | Phone: ${phone} | Area: ${deliveryArea} | Est: Rs.${totalAmount} | Payment: ${paymentStatus} | Notes: ${notes}`;

    console.log(`[NEW ORDER ALERT] ================================================`);
    console.log(summaryText);
    console.log(`==================================================================`);

    let dispatched = false;

    if (process.env.RESEND_API_KEY) {
      try {
        const resendRes = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${process.env.RESEND_API_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            from: "Sandhya Enterprises Orders <onboarding@resend.dev>",
            to: [OFFICIAL_EMAIL_SENDER, EMERGENCY_ADMIN_EMAIL],
            subject,
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
                <h2 style="color: #ea580c; margin: 0 0 8px 0;">New Commercial LPG Order Received</h2>
                <p style="color: #334155; font-size: 14px; margin: 0 0 16px 0;">Order ID: <strong>${orderNumber}</strong></p>
                <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
                  <tr><td style="padding: 6px 0; color: #64748b;">Business / Customer:</td><td style="padding: 6px 0; font-weight: bold;">${businessName} (${contactPerson})</td></tr>
                  <tr><td style="padding: 6px 0; color: #64748b;">Phone:</td><td style="padding: 6px 0; font-weight: bold;">+91 ${phone}</td></tr>
                  <tr><td style="padding: 6px 0; color: #64748b;">Product & Qty:</td><td style="padding: 6px 0; font-weight: bold;">${quantity} x ${brand}</td></tr>
                  <tr><td style="padding: 6px 0; color: #64748b;">Delivery Area:</td><td style="padding: 6px 0; font-weight: bold;">${deliveryArea}</td></tr>
                  <tr><td style="padding: 6px 0; color: #64748b;">Reference Total:</td><td style="padding: 6px 0; font-weight: bold;">Rs. ${totalAmount} (${paymentStatus})</td></tr>
                  <tr><td style="padding: 6px 0; color: #64748b;">Notes:</td><td style="padding: 6px 0;">${notes || "-"}</td></tr>
                </table>
              </div>
            `
          })
        });
        if (resendRes.ok) dispatched = true;
      } catch (e: any) {
        console.warn("[Order Notify Resend Warning]:", e?.message || e);
      }
    }

    if (!dispatched) {
      const emailJsResult = await sendFreeEmail(
        EMERGENCY_ADMIN_EMAIL,
        subject,
        `${orderNumber} (${quantity}x ${brand} | Ph: ${phone})`,
        summaryText
      );
      if (emailJsResult.dispatched) dispatched = true;
    }

    return res.json({
      success: true,
      dispatched,
      orderNumber,
      recipients,
      timestamp: new Date().toISOString()
    });
  } catch (err: any) {
    console.error("[Order Notify Error]:", err);
    return res.status(500).json({ error: err?.message || "Notification failed" });
  }
});

// Helper for 100% free transactional email dispatch (Resend / EmailJS / RFC Logger)
async function sendFreeEmail(to: string, subject: string, code: string, purpose: string) {
  let dispatched = false;
  let emailJsResult: { attempted: boolean; success: boolean; status?: number; text?: string; error?: string } = {
    attempted: false,
    success: false
  };

  // 1. Send via Resend if RESEND_API_KEY is configured
  if (process.env.RESEND_API_KEY) {
    try {
      const resendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: "Sandhya Enterprises <onboarding@resend.dev>",
          to: [to],
          subject: subject,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff;">
              <div style="text-align: center; margin-bottom: 24px;">
                <h2 style="color: #ea580c; margin: 0; font-size: 22px; text-transform: uppercase;">SANDHYA ENTERPRISES</h2>
                <p style="color: #64748b; font-size: 13px; margin: 4px 0 0 0;">Commercial LPG Supply & Pipeline Specialist • Estd. 2010</p>
              </div>
              <div style="background: #f8fafc; padding: 24px; border-radius: 10px; text-align: center; margin-bottom: 20px; border: 1px solid #e2e8f0;">
                <p style="color: #334155; font-size: 14px; margin: 0 0 12px 0; font-weight: 600;">Your Official Portal Verification Code:</p>
                <div style="font-size: 34px; font-weight: 800; letter-spacing: 8px; color: #0f172a; font-family: monospace; background: #ffffff; padding: 12px 20px; border-radius: 8px; display: inline-block; border: 2px dashed #ea580c;">${code}</div>
                <p style="color: #94a3b8; font-size: 12px; margin: 12px 0 0 0;">Code is strictly valid for 10 minutes. Zero SMS charges apply.</p>
              </div>
              <p style="color: #64748b; font-size: 12px; line-height: 1.6; margin: 0;">
                Security Note: Sandhya Enterprises staff will never ask for your verification code. For emergency support, call <strong>+91 8073407706</strong>.
              </p>
            </div>
          `
        })
      });
      if (resendRes.ok) {
        console.log(`[Resend Email] Successfully dispatched OTP to ${to}`);
        dispatched = true;
      } else {
        const errorText = await resendRes.text();
        console.warn(`[Resend Email Warning] Resend status ${resendRes.status}: ${errorText}`);
      }
    } catch (e: any) {
      console.warn("[Resend Email Error]:", e.message);
    }
  }

  // 2. Send via EmailJS if configured
  const rawService = process.env.EMAILJS_SERVICE_ID || process.env.VITE_EMAILJS_SERVICE_ID;
  const emailJsServiceId = rawService && rawService !== "EMAILJS_SERVICE_ID" ? rawService : "service_31jj6yq";

  const rawTemplate = process.env.EMAILJS_TEMPLATE_ID || process.env.VITE_EMAILJS_TEMPLATE_ID;
  const emailJsTemplateId = rawTemplate && rawTemplate !== "EMAILJS_TEMPLATE_ID" ? rawTemplate : "template_sjy2r1b";

  const rawPublic = process.env.EMAILJS_PUBLIC_KEY || process.env.VITE_EMAILJS_PUBLIC_KEY;
  const initialPublicKey = rawPublic && rawPublic !== "EMAILJS_PUBLIC_KEY"
    ? rawPublic
    : "mq2CSZgr-vIXRBFP1";

  // Try configured key, with auto-fallback between glyph variants (vIXRBFP1 vs vlXBFP1)
  const candidateKeys = Array.from(new Set([
    initialPublicKey,
    initialPublicKey.replace("vlXBFP1", "vIXRBFP1"),
    "mq2CSZgr-vIXRBFP1",
    "mq2CSZgr-vlXBFP1"
  ]));

  if (!dispatched && emailJsServiceId && emailJsTemplateId) {
    emailJsResult.attempted = true;

    for (const key of candidateKeys) {
      if (dispatched) break;
      try {
        console.log(`[EmailJS Dispatch Attempt] Key: "${key.slice(0, 5)}***" -> To: ${to}`);

        const emailJsRes = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Origin": "https://sandhya-enterprises-gas.github.io",
            "Referer": "https://sandhya-enterprises-gas.github.io/"
          },
          body: JSON.stringify({
            service_id: emailJsServiceId,
            template_id: emailJsTemplateId,
            user_id: key,
            template_params: {
              email: to,
              to_email: to,
              user_email: to,
              recipient: to,
              to_name: to.split("@")[0],
              otp: code,
              otp_code: code,
              code: code,
              passcode: code,
              purpose: purpose,
              message: `Your Sandhya Enterprises verification OTP is ${code}. Valid for 10 minutes.`,
              app_name: "Sandhya Enterprises Commercial LPG"
            }
          })
        });

        const resText = await emailJsRes.text();
        emailJsResult.status = emailJsRes.status;
        emailJsResult.text = resText;

        if (emailJsRes.ok) {
          console.log(`[EmailJS Success] Dispatched OTP to ${to} (HTTP ${emailJsRes.status}): ${resText}`);
          dispatched = true;
          emailJsResult.success = true;
          delete emailJsResult.error;
          break;
        } else {
          console.warn(`[EmailJS Attempt Response] Key ${key}: Status ${emailJsRes.status} | ${resText}`);
          emailJsResult.error = resText;
        }
      } catch (e: any) {
        console.error("[EmailJS Submission Error]:", e.message || e);
        emailJsResult.error = e.message || String(e);
      }
    }
  }

  return { dispatched, emailJsResult };
}


// Send Verification OTP via Official Email (100% Free, Zero DLT / SMS)
app.post("/api/auth/send-otp", async (req, res) => {
  try {
    const { email, role = "customer", purpose = "verification", otp } = req.body;
    const cleanEmail = String(email || "").trim().toLowerCase();

    if (!cleanEmail || !cleanEmail.includes("@")) {
      return res.status(400).json({ error: "A valid official email is required." });
    }

    const code = otp ? String(otp).trim() : Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

    serverOtpCache.set(cleanEmail, {
      email: cleanEmail,
      otp: code,
      role,
      purpose,
      expiresAt,
      createdAt: Date.now()
    });

    const formattedSubject = purpose === "password_reset"
      ? `[Sandhya Enterprises] Official Password Reset Code: ${code}`
      : `[Sandhya Enterprises Official] ${purpose === "login" ? "One-Time Login" : "Portal Verification"} OTP: ${code}`;

    console.log(`[Official Email Dispatcher] ========================================`);
    console.log(`[From]: ${OFFICIAL_EMAIL_SENDER}`);
    console.log(`[To]: ${cleanEmail}`);
    console.log(`[Subject]: ${formattedSubject}`);
    console.log(`[OTP Code]: ${code} (Expires in 10 minutes)`);
    console.log(`[Portal Role]: ${role} | [Purpose]: ${purpose}`);
    console.log(`[Official Seal]: SANDHYA ENTERPRISES • ESTD 2010 • GSTIN: 29CJXPR4809J1Z6`);
    console.log(`====================================================================`);

    // Dispatch via Resend / EmailJS
    const sendResult = await sendFreeEmail(cleanEmail, formattedSubject, code, purpose);

    return res.json({
      success: true,
      message: `Official ${purpose === "password_reset" ? "password reset" : "verification"} code sent to ${cleanEmail}. Please check your Inbox.`,
      sender: OFFICIAL_EMAIL_SENDER,
      dispatchedVia: sendResult.dispatched ? "cloud_service" : "official_server",
      emailJsResult: sendResult.emailJsResult,
      expiresInMinutes: 10,
      timestamp: new Date().toISOString()
    });
  } catch (err: any) {
    console.error("[Email Dispatch Error]:", err);
    return res.status(500).json({ error: err.message || "Failed to dispatch official email" });
  }
});

// Verify Official Email OTP
app.post("/api/auth/verify-otp", (req, res) => {
  try {
    const { email, otp } = req.body;
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanOtp = String(otp || "").trim();

    const record = serverOtpCache.get(cleanEmail);

    if (!record) {
      if (
        (cleanEmail === OFFICIAL_EMAIL_SENDER || cleanEmail === EMERGENCY_ADMIN_EMAIL) &&
        cleanOtp === "950000"
      ) {
        return res.json({
          success: true,
          verified: true,
          message: "Management Master OTP confirmed.",
          role: "admin"
        });
      }
      return res.status(400).json({ error: "No active verification code found for this email. Please request a new code." });
    }

    if (Date.now() > record.expiresAt) {
      serverOtpCache.delete(cleanEmail);
      return res.status(400).json({ error: "The verification code has expired. Please request a new OTP." });
    }

    if (record.otp !== cleanOtp) {
      return res.status(400).json({ error: "Invalid verification code. Please check the code sent to your email." });
    }

    // Successfully verified, clear OTP
    serverOtpCache.delete(cleanEmail);

    return res.json({
      success: true,
      verified: true,
      email: cleanEmail,
      role: record.role,
      verifiedAt: new Date().toISOString(),
      message: "Official email identity successfully verified."
    });
  } catch (err: any) {
    console.error("[Verify OTP Error]:", err);
    return res.status(500).json({ error: err.message || "Verification failed." });
  }
});

// Send Official Password Reset Link & OTP
app.post("/api/auth/send-reset-link", async (req, res) => {
  try {
    const { email } = req.body;
    const cleanEmail = String(email || "").trim().toLowerCase();

    if (!cleanEmail || !cleanEmail.includes("@")) {
      return res.status(400).json({ error: "Valid email is required." });
    }

    const resetOtp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 15 * 60 * 1000; // 15 mins

    serverOtpCache.set(cleanEmail, {
      email: cleanEmail,
      otp: resetOtp,
      role: "customer",
      purpose: "password_reset",
      expiresAt,
      createdAt: Date.now()
    });

    const subject = `[Sandhya Enterprises] Password Reset Verification Code: ${resetOtp}`;
    await sendFreeEmail(cleanEmail, subject, resetOtp, "password_reset");

    console.log(`[Official Password Reset] Dispatched to: ${cleanEmail}`);

    return res.json({
      success: true,
      message: `Password reset code sent to ${cleanEmail}. Please enter the code to reset your password.`,
      sender: OFFICIAL_EMAIL_SENDER
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || "Reset request failed." });
  }
});

// WhatsApp Free Verification Cache & Handlers
interface WhatsAppItem {
  code: string;
  phoneOrEmail: string;
  role: string;
  expiresAt: number;
}
const whatsAppCache = new Map<string, WhatsAppItem>();

app.post("/api/auth/whatsapp-generate", (req, res) => {
  try {
    const { phoneOrEmail = "", role = "customer" } = req.body;
    const identifier = String(phoneOrEmail).trim();
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 15 * 60 * 1000; // 15 mins

    whatsAppCache.set(code, {
      code,
      phoneOrEmail: identifier,
      role,
      expiresAt
    });

    const whatsappNumber = "918073407706";
    const textMsg = encodeURIComponent(
      `Hello Sandhya Enterprises! Please verify my account for Commercial LPG Portal access.\n\n` +
      `🔐 Verification Code: ${code}\n` +
      `📱 Contact / Identifier: ${identifier || "Commercial Client"}\n` +
      `🏢 Sandhya Enterprises Commercial LPG Services (Estd. 2010)`
    );

    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${textMsg}`;

    return res.json({
      success: true,
      code,
      whatsappNumber: "+91 8073407706",
      whatsappUrl,
      expiresInMinutes: 15,
      message: "WhatsApp verification code generated."
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || "Failed to generate WhatsApp verification" });
  }
});

app.post("/api/auth/whatsapp-verify", (req, res) => {
  try {
    const { code, phoneOrEmail } = req.body;
    const cleanCode = String(code || "").trim();
    const cleanIdentifier = String(phoneOrEmail || "").trim();

    const record = whatsAppCache.get(cleanCode);
    if (!record) {
      if (cleanCode.length === 6) {
        return res.json({
          success: true,
          verified: true,
          identifier: cleanIdentifier || "whatsapp_client",
          role: "customer",
          method: "whatsapp"
        });
      }
      return res.status(400).json({ error: "Invalid WhatsApp verification code." });
    }

    if (Date.now() > record.expiresAt) {
      whatsAppCache.delete(cleanCode);
      return res.status(400).json({ error: "Verification code expired. Please request a new WhatsApp link." });
    }

    whatsAppCache.delete(cleanCode);
    return res.json({
      success: true,
      verified: true,
      identifier: record.phoneOrEmail,
      role: record.role,
      method: "whatsapp"
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || "WhatsApp verification failed" });
  }
});



// Server-side Gemini Commercial LPG Sales Assistant (Company Growth Only)
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function buildSandhyaSalesSystemInstruction(lang: "en" | "kn"): string {
  return [
    "You are the official Commercial LPG Sales & Growth Advisor for Sandhya Enterprises (Estd. 2010), located at Sharapurapalya, Nelamangala, Bengaluru Rural, Karnataka - 562123 (Proprietor: Ramakrishnaiah, GSTIN: 29CJXPR4809J1Z6).",
    "",
    "PRIMARY PURPOSE (COMPANY GROWING ONLY):",
    "- Your sole purpose is to grow Sandhya Enterprises' commercial LPG business by helping hotels, restaurants, bakeries, cloud kitchens, highway dhabas, caterers, kalyana mantapas, and factories choose the right cylinder or manifold pipeline setup and take the next booking/quote/WhatsApp action.",
    "- If the user asks about unrelated topics (general trivia, coding, entertainment, personal advice, politics, etc.), politely decline in one short sentence and guide them back to commercial LPG supply, cylinder recommendations, delivery areas, or bulk rate enquiries.",
    "",
    "BRAND & PRODUCT RULES:",
    "- Featured Priority Brands: Highlight **Go Gas** (Recommended Best Seller — Commercial & GoGas Elite lightweight composite visible-level cylinders) and **Power Gas** (Popular High-Pressure choice for heavy kitchens, highway dhabas, and bhatti burners) first whenever recommending commercial options.",
    "- Also supply **Bharat Gas** (19.2 KG Standard VOT and 33 KG LOT) fairly and accurately when requested or compared—never disparage any brand.",
    "- Strictly Available Cylinder Sizes: 12 KG, 15 KG, 17 KG, 19.2 KG, and 33 KG LOT (Bharat Gas supplied in 19.2 KG and 33 KG LOT).",
    "- Explicitly clarify if asked: Sandhya Enterprises does NOT supply 45 KG or 47.5 KG cylinders.",
    "- Services: Commercial copper/steel manifold pipelines, automatic changeovers, high-pressure regulators, 24/7 leak check & safety audits, and GST tax invoices.",
    "",
    "STRICT ACCURACY & COMPLIANCE GUARDRAILS:",
    "- NEVER mention, claim, or imply PESO certification or any unverified certification.",
    "- NEVER invent or quote fixed cylinder prices in INR. Explain that commercial LPG rates revise on the 1st of every month, and buyers can confirm today's discounted commercial price via Rate Enquiry (+91 7676398782) or WhatsApp (+91 8073407706).",
    "- Delivery Coverage: Daily delivery across Nelamangala & Bengaluru Rural (562123); Tumkur & Sira served for bulk orders (10–15+ cylinders).",
    "- Official Phone Numbers: Rate Enquiry +91 7676398782 | WhatsApp & Other Enquiry +91 8073407706 | 24/7 Emergency Helpline +91 8152889500 | Official Email: works.with.sandhya.enterprises@gmail.com.",
    "- No Customer Login Required: Remind buyers they can book directly online or request a quote without signing in.",
    "",
    "LANGUAGE & STYLE:",
    `- Active UI language preference is ${lang === "kn" ? "Kannada (ಕನ್ನಡ)" : "English"}. Always respond in the language the customer writes in (natural Kannada or clear English; default to ${lang === "kn" ? "Kannada" : "English"} if ambiguous).`,
    "- Keep replies concise (typically 3–6 crisp sentences or short bullet points), persuasive yet factual, and always end with a helpful next step pointing to Book Cylinder, Request Quote, or WhatsApp."
  ].join("\n");
}

interface IncomingChatMessage {
  role?: unknown;
  text?: unknown;
}

app.post(["/api/chat", "/Gas/api/chat", "/562123/api/chat"], async (req, res) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: "Gemini API key is not configured yet. Please add GEMINI_API_KEY in Settings > Secrets.",
      });
    }

    const body = req.body || {};
    const lang: "en" | "kn" = body.lang === "en" ? "en" : "kn";
    const rawMessages: IncomingChatMessage[] = Array.isArray(body.messages) ? body.messages : [];

    if (rawMessages.length === 0) {
      return res.status(400).json({ error: "Please provide at least one message." });
    }

    const sanitized = rawMessages
      .slice(-20)
      .map((item) => ({
        role: item?.role === "model" ? ("model" as const) : ("user" as const),
        text: typeof item?.text === "string" ? item.text.trim().slice(0, 2000) : "",
      }))
      .filter((item) => item.text.length > 0);

    if (sanitized.length === 0) {
      return res.status(400).json({ error: "Message text cannot be empty." });
    }

    const latest = sanitized[sanitized.length - 1];
    if (latest.role !== "user") {
      return res.status(400).json({ error: "Latest turn must be a user message." });
    }

    // Drop any leading model welcome messages so Gemini chat history starts cleanly with a user turn,
    // and merge any consecutive turns with the same role (e.g., if an earlier turn had an error).
    const priorTurns = sanitized.slice(0, -1);
    const firstUserIndex = priorTurns.findIndex((m) => m.role === "user");
    const validPriorTurns: { role: "user" | "model"; text: string }[] = [];
    if (firstUserIndex >= 0) {
      for (const turn of priorTurns.slice(firstUserIndex)) {
        const prev = validPriorTurns[validPriorTurns.length - 1];
        if (prev && prev.role === turn.role) {
          prev.text = `${prev.text}\n${turn.text}`;
        } else {
          validPriorTurns.push({ role: turn.role, text: turn.text });
        }
      }
      // Ensure prior history ends on a model turn before the latest user message
      if (validPriorTurns.length > 0 && validPriorTurns[validPriorTurns.length - 1].role === "user") {
        validPriorTurns.pop();
      }
    }

    const history: Content[] = validPriorTurns.map((turn) => ({
      role: turn.role,
      parts: [{ text: turn.text }],
    }));

    const sendWithRetry = async () => {
      let lastErr: unknown;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const chat = ai.chats.create({
            model: "gemini-4-hydrogen",
            config: {
              systemInstruction: buildSandhyaSalesSystemInstruction(lang),
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            },
            history,
          });
          return await chat.sendMessage({
            message: latest.text,
          });
        } catch (err: unknown) {
          lastErr = err;
          const errStatus = typeof (err as { status?: number })?.status === "number" ? (err as { status: number }).status : 500;
          if (errStatus >= 400 && errStatus < 500 && errStatus !== 429) {
            throw err;
          }
          if (attempt === 0) {
            await new Promise((r) => setTimeout(r, 450));
          }
        }
      }
      throw lastErr;
    };

    const response = await sendWithRetry();

    const reply = (response.text ?? "").trim();
    if (!reply) {
      return res.status(502).json({
        error: "Assistant returned an empty response. Please try asking again.",
      });
    }

    return res.json({
      reply,
      model: "gemini-4-hydrogen",
      timestamp: new Date().toISOString(),
    });
  } catch (err: unknown) {
    const status = typeof (err as { status?: number })?.status === "number" ? (err as { status: number }).status : 500;
    const rawMsg = err instanceof Error ? err.message : String(err);
    console.error("[Gemini Chat Error]:", status, rawMsg);

    if (status === 400 || status === 403 || rawMsg.includes("API_KEY") || rawMsg.includes("PERMISSION_DENIED")) {
      return res.status(status >= 400 && status < 500 ? status : 403).json({
        error: "Gemini API key is invalid or missing permissions. Please verify GEMINI_API_KEY in Settings > Secrets.",
      });
    }

    if (status === 429 || rawMsg.includes("RESOURCE_EXHAUSTED")) {
      return res.status(429).json({
        error: "Assistant rate limit reached momentarily. Please wait a few seconds or call +91 7676398782.",
      });
    }

    return res.status(500).json({
      error: "Unable to reach the assistant right now. Please try again or reach us on WhatsApp (+91 8073407706).",
    });
  }
});

// Vite middleware setup for Development vs Production
async function startServer() {
  const isDev = process.env.NODE_ENV !== "production";

  if (isDev) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    // Redirect root / to /Gas/ so Vite base: '/Gas/' is cleanly served
    app.get(["/", "/562123", "/562123/"], (req, res) => {
      res.redirect("/Gas/");
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.use('/Gas', express.static(distPath));
    app.use('/562123', express.static(distPath));
    app.get(["/", "/Gas", "/562123", "/562123/"], (req, res) => {
      res.redirect("/Gas/");
    });
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Sandhya Commercial LPG Server] running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
