import nodemailer from "nodemailer";

// Create reusable transporter object using the default SMTP transport
// Using fallback to console.log if credentials are not provided (for development)
const createTransporter = () => {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn("⚠️ SMTP credentials not found in environment variables. Emails will be logged to console instead of sent.");
    return null;
  }
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: parseInt(process.env.SMTP_PORT || "587"),
    secure: process.env.SMTP_SECURE === "true", // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

const transporter = createTransporter();
const defaultFrom = `"EduNova Team" <${process.env.SMTP_USER || "noreply@edunova.app"}>`;

// Base HTML wrapper with futuristic styling
const getBaseTemplate = (content: string) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      background-color: #050505;
      color: #e5e5e5;
      margin: 0;
      padding: 0;
      line-height: 1.6;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #0a0a1a;
      border-radius: 16px;
      overflow: hidden;
      border: 1px solid rgba(176, 38, 255, 0.2);
      box-shadow: 0 0 40px rgba(176, 38, 255, 0.1);
    }
    .header {
      background: linear-gradient(135deg, #0a0a1a 0%, #1a0b2e 100%);
      padding: 40px 20px;
      text-align: center;
      border-bottom: 1px solid rgba(176, 38, 255, 0.2);
    }
    .logo {
      font-size: 28px;
      font-weight: 800;
      letter-spacing: -1px;
      background: linear-gradient(to right, #b026ff, #00d2ff);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin: 0;
    }
    .content {
      padding: 40px 30px;
      background-color: #0a0a1a;
    }
    .footer {
      padding: 20px 30px;
      background-color: #050505;
      font-size: 12px;
      color: #666;
      text-align: center;
      border-top: 1px solid rgba(255, 255, 255, 0.05);
    }
    .btn {
      display: inline-block;
      padding: 12px 24px;
      background: linear-gradient(to right, #b026ff, #00d2ff);
      color: #ffffff !important;
      text-decoration: none;
      border-radius: 8px;
      font-weight: bold;
      margin-top: 20px;
      text-align: center;
    }
    h1 {
      color: #ffffff;
      font-size: 24px;
      margin-top: 0;
    }
    p {
      margin-bottom: 16px;
      font-size: 15px;
    }
    .card {
      background-color: rgba(255,255,255,0.03);
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: 8px;
      padding: 20px;
      margin: 20px 0;
    }
    .data-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 8px;
      border-bottom: 1px solid rgba(255,255,255,0.05);
      padding-bottom: 8px;
    }
    .data-label {
      color: #888;
      font-size: 13px;
    }
    .data-value {
      color: #fff;
      font-weight: 500;
      font-size: 13px;
    }
  </style>
</head>
<body>
  <div style="padding: 40px 20px; background-color: #050505;">
    <div class="container">
      <div class="header">
        <h1 class="logo">EduNova</h1>
      </div>
      <div class="content">
        ${content}
      </div>
      <div class="footer">
        <p>This is an automated security notification from EduNova.<br>
        If you need assistance, please contact support@edunova.app</p>
        <p>&copy; ${new Date().getFullYear()} EduNova Platform. All rights reserved.</p>
      </div>
    </div>
  </div>
</body>
</html>
`;

export const sendWelcomeEmail = async (email: string, name: string) => {
  const content = `
    <h1>Welcome to EduNova 🚀</h1>
    <p>Hi ${name},</p>
    <p>Your account has been successfully created. Welcome to the future of educational project collaboration.</p>
    <p>EduNova is designed to help you build, showcase, and collaborate on cutting-edge projects. You now have full access to our marketplace, requests portal, and collaboration tools.</p>
    
    <div style="text-align: center; margin: 30px 0;">
      <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard" class="btn">Access Dashboard</a>
    </div>

    <div class="card">
      <h3 style="margin-top:0;color:#fff;">Getting Started</h3>
      <p style="margin-bottom:8px;">• <strong>Explore the Marketplace:</strong> Discover projects created by other innovators.</p>
      <p style="margin-bottom:8px;">• <strong>Submit Requests:</strong> Need a specific system built? Submit a custom request.</p>
      <p style="margin-bottom:0;">• <strong>Complete your Profile:</strong> Head to settings to customize your presence.</p>
    </div>

    <p>We're thrilled to have you on board!</p>
  `;

  const html = getBaseTemplate(content);
  const subject = "Welcome to EduNova 🚀";

  if (!transporter) {
    console.log(`[Email Mock] To: ${email} | Subject: ${subject}`);
    return { success: true, mock: true };
  }

  try {
    await transporter.sendMail({
      from: defaultFrom,
      to: email,
      subject,
      html,
    });
    console.log("[Email Success] Welcome email sent to:", email);
    return { success: true };
  } catch (error) {
    console.error("[Email Error] Failed to send welcome email:", error);
    return { success: false, error };
  }
};

export const sendLoginAlertEmail = async (email: string, name: string, ip?: string, userAgent?: string) => {
  const time = new Date().toLocaleString('en-US', { timeZoneName: 'short' });
  const content = `
    <h1>New Login Detected</h1>
    <p>Hi ${name},</p>
    <p>We detected a successful login to your EduNova account (<span style="color:#b026ff">${email}</span>).</p>
    
    <div class="card">
      <div class="data-row">
        <span class="data-label">Time:</span>
        <span class="data-value">${time}</span>
      </div>
      <div class="data-row">
        <span class="data-label">IP Address:</span>
        <span class="data-value">${ip || 'Unknown'}</span>
      </div>
      <div class="data-row" style="border:none; padding:0; margin:0;">
        <span class="data-label">Device/Browser:</span>
        <span class="data-value" style="text-align:right; max-width:60%; word-break:break-all;">${userAgent || 'Unknown'}</span>
      </div>
    </div>

    <p style="color: #ff4757; font-size: 14px; padding-top: 10px;">
      <strong>Security Notice:</strong> If this was you, you can safely ignore this email. If you did not authorize this login, please reset your password immediately and contact support.
    </p>

    <div style="text-align: center; margin: 30px 0;">
      <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/forgot-password" style="display:inline-block; padding:10px 20px; border:1px solid #ff4757; color:#ff4757; text-decoration:none; border-radius:6px; font-size:14px; font-weight:bold;">Secure Account</a>
    </div>
  `;

  const html = getBaseTemplate(content);
  const subject = "New Login Detected on Your EduNova Account";

  if (!transporter) {
    console.log(`[Email Mock] To: ${email} | Subject: ${subject}`);
    return { success: true, mock: true };
  }

  try {
    await transporter.sendMail({
      from: `"EduNova Security" <${process.env.SMTP_USER || "security@edunova.app"}>`,
      to: email,
      subject,
      html,
    });
    console.log("[Email Success] Login alert email sent to:", email);
    return { success: true };
  } catch (error) {
    console.error("[Email Error] Failed to send login alert:", error);
    return { success: false, error };
  }
};
