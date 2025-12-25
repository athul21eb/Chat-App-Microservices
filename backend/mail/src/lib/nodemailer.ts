import { createTransport } from "nodemailer";
import { SMTP_PASS, SMTP_USER } from "../config/env.js";
import { logger } from "./logger.js";

const createOTPEmailTemplate = (otp: string) => {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Your OTP Code</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 100vh; display: flex; align-items: center; justify-content: center;">
      <table role="presentation" style="width: 100%; max-width: 600px; margin: 40px auto; background: transparent;">
        <tr>
          <td style="padding: 20px;">
            <!-- Main Card -->
            <div style="background: white; border-radius: 24px; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3); overflow: hidden;">

              <!-- Header with Gradient -->
              <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 30px; text-align: center;">
                <div style="background: rgba(255, 255, 255, 0.2); backdrop-filter: blur(10px); border-radius: 50%; width: 80px; height: 80px; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center; border: 3px solid rgba(255, 255, 255, 0.3);">
                  <span style="font-size: 40px;">🔐</span>
                </div>
                <h1 style="margin: 0; color: white; font-size: 28px; font-weight: 700; text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);">Verification Code</h1>
                <p style="margin: 10px 0 0; color: rgba(255, 255, 255, 0.9); font-size: 16px;">Your secure access code is ready</p>
              </div>

              <!-- Content -->
              <div style="padding: 40px 30px;">
                <p style="margin: 0 0 30px; color: #4a5568; font-size: 16px; line-height: 1.6; text-align: center;">
                  Hello! 👋<br>
                  Use the code below to complete your verification:
                </p>

                <!-- OTP Code Box -->
                <div style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); border-radius: 16px; padding: 4px; margin: 30px 0;">
                  <div style="background: white; border-radius: 14px; padding: 30px; text-align: center;">
                    <div style="font-size: 14px; color: #718096; margin-bottom: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px;">Your OTP Code</div>
                    <div style="font-size: 48px; font-weight: 800; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; letter-spacing: 8px; font-family: 'Courier New', monospace;">
                      ${otp}
                    </div>
                  </div>
                </div>

                <!-- Info Box -->
                <div style="background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%); border-radius: 12px; padding: 20px; margin: 30px 0;">
                  <div style="display: flex; align-items: flex-start;">
                    <span style="font-size: 24px; margin-right: 12px;">⏰</span>
                    <div>
                      <p style="margin: 0; color: #744210; font-size: 14px; line-height: 1.6;">
                        <strong>Important:</strong> This code will expire in <strong>5 minutes</strong>. Please use it promptly to complete your verification.
                      </p>
                    </div>
                  </div>
                </div>

                <!-- Security Notice -->
                <div style="background: #f7fafc; border-left: 4px solid #667eea; border-radius: 8px; padding: 20px; margin: 30px 0;">
                  <p style="margin: 0; color: #4a5568; font-size: 14px; line-height: 1.6;">
                    🛡️ <strong>Security Tip:</strong> Never share this code with anyone. Our team will never ask for your verification code.
                  </p>
                </div>

                <p style="margin: 30px 0 0; color: #718096; font-size: 14px; line-height: 1.6; text-align: center;">
                  If you didn't request this code, please ignore this email or contact our support team.
                </p>
              </div>

              <!-- Footer -->
              <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center;">
                <p style="margin: 0 0 10px; color: rgba(255, 255, 255, 0.9); font-size: 16px; font-weight: 600;">
                  💬 Chat App
                </p>
                <p style="margin: 0; color: rgba(255, 255, 255, 0.7); font-size: 13px;">
                  Secure • Fast • Reliable
                </p>
                <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid rgba(255, 255, 255, 0.2);">
                  <p style="margin: 0; color: rgba(255, 255, 255, 0.6); font-size: 12px;">
                    © ${new Date().getFullYear()} Chat App. All rights reserved.
                  </p>
                </div>
              </div>

            </div>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
};

const sendMail = async (
  to: string,
  subject: string,
  otp: string
): Promise<void> => {
  try {
    const transporter = createTransport({
      host: "smtp.gmail.com",
      port: 587,
      secure: false, // use STARTTLS (upgrade connection to TLS after connecting)
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: '"Chat App 💬" <' + SMTP_USER + ">",
      to,
      subject,
      html: createOTPEmailTemplate(otp),
      text: `Your OTP code is: ${otp}. This code will expire in 5 minutes.`, // Fallback for email clients that don't support HTML
    });

    logger.info("OTP mail sent successfully", { to });
  } catch (error) {
    logger.error("Failed to send OTP mail", error, { to });
    throw error;
  }
};

export default sendMail;
