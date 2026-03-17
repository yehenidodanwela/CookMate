import nodemailer from "nodemailer";

const smtpHost = process.env.SMTP_HOST;
const smtpPort = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : undefined;
const smtpUser = process.env.SMTP_USER;
const smtpPass = process.env.SMTP_PASS;
const emailFrom = process.env.EMAIL_FROM ?? "CookMate <no-reply@cookmate.app>";

export const sendResetCodeEmail = async (to: string, code: string) => {
  if (!smtpHost || !smtpPort || !smtpUser || !smtpPass) {
    console.warn(
      "SMTP not configured. Skipping email send. Reset code:",
      code,
      "for",
      to
    );
    return;
  }

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465, // true for 465, false for other ports
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  const mailOptions = {
    from: emailFrom,
    to,
    subject: "Your CookMate password reset code",
    text: `Your CookMate password reset code is: ${code}\n\nEnter it in the app to reset your password. This code expires in 15 minutes.`,
    html: `<p>Your CookMate password reset code is:</p><h2>${code}</h2><p>Enter it in the app to reset your password. This code expires in 15 minutes.</p>`,
  };

  await transporter.sendMail(mailOptions);
};
