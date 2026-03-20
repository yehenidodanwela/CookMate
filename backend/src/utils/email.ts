import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const smtpHost = process.env.SMTP_HOST;
const smtpPort = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : undefined;
const smtpUser = process.env.SMTP_USER;
const smtpPass = process.env.SMTP_PASS;
const emailFrom = process.env.EMAIL_FROM ?? "CookMate <no-reply@cookmate.app>";

export const sendResetCodeEmail = async (to: string, code: string): Promise<boolean> => {
  if (!smtpHost || !smtpPort || !smtpUser || !smtpPass) {
    console.warn(
      "[email] SMTP not configured. Skipping email send. Reset code:",
      code,
      "for",
      to
    );
    return false;
  }

  console.log(`[email] Attempting to send reset code to: ${to}`);

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465, // true for 465, false for 587
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
    // Add timeouts to prevent hanging if connection fails
    connectionTimeout: 10000, // 10 seconds
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });

  const mailOptions = {
    from: emailFrom,
    to,
    subject: "Your CookMate password reset code",
    text: `Your CookMate password reset code is: ${code}\n\nEnter it in the app to reset your password. This code expires in 15 minutes.`,
    html: `<p>Your CookMate password reset code is:</p><h2>${code}</h2><p>Enter it in the app to reset your password. This code expires in 15 minutes.</p>`,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`[email] Reset code sent successfully to ${to}. MessageId: ${info.messageId}`);
    return true;
  } catch (error) {
    console.error(`[email] Failed to send reset code to ${to}:`, error);
    return false;
  }
};

