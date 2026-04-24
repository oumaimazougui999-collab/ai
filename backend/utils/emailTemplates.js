const APP_NAME = "AI Assistant";
const PRIMARY = "#10b981";
const PRIMARY_DARK = "#047857";
const SURFACE = "#ffffff";
const BACKGROUND = "#f8fafc";
const TEXT = "#0f172a";
const MUTED = "#64748b";
const BORDER = "#e2e8f0";

const getLogoMarkup = () => `
  <table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 0 18px;">
    <tr>
      <td style="vertical-align:middle;">
        <div style="width:56px;height:56px;border-radius:18px;background:linear-gradient(135deg, #34d399, #0f766e);text-align:center;line-height:56px;font-size:22px;font-weight:800;color:#ffffff;letter-spacing:0.04em;box-shadow:0 12px 24px rgba(15, 118, 110, 0.28);">
          AI
        </div>
      </td>
      <td style="vertical-align:middle;padding-left:14px;">
        <div style="font-size:22px;line-height:1.1;font-weight:800;color:#ffffff;">
          ${APP_NAME}
        </div>
        <div style="font-size:12px;line-height:1.4;color:rgba(255,255,255,0.82);letter-spacing:0.08em;text-transform:uppercase;">
          Smart Learning
        </div>
      </td>
    </tr>
  </table>`;

const buildEmailLayout = ({ eyebrow, title, intro, code, expiresIn, footerNote }) => {
    const html = `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>${title}</title>
      </head>
      <body style="margin:0;padding:0;background:${BACKGROUND};font-family:Arial,'Helvetica Neue',Helvetica,sans-serif;color:${TEXT};">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:${BACKGROUND};padding:32px 16px;">
          <tr>
            <td align="center">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:${SURFACE};border:1px solid ${BORDER};border-radius:24px;overflow:hidden;">
                <tr>
                  <td style="background:linear-gradient(135deg, ${PRIMARY_DARK}, ${PRIMARY});padding:32px 36px;text-align:left;">
                    ${getLogoMarkup()}
                    <div style="display:inline-block;padding:8px 12px;border-radius:999px;background:rgba(255,255,255,0.18);color:#ecfdf5;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;">
                      ${eyebrow}
                    </div>
                    <p style="margin:16px 0 0;color:rgba(255,255,255,0.9);font-size:15px;line-height:1.7;">
                      Secure access for your learning workspace.
                    </p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:36px;">
                    <h2 style="margin:0 0 12px;font-size:26px;line-height:1.25;color:${TEXT};font-weight:700;">
                      ${title}
                    </h2>
                    <p style="margin:0 0 24px;font-size:15px;line-height:1.7;color:${MUTED};">
                      ${intro}
                    </p>
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 24px;">
                      <tr>
                        <td style="border:1px solid ${BORDER};border-radius:20px;background:#f8fffc;padding:24px;text-align:center;">
                          <div style="font-size:12px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:${MUTED};margin-bottom:10px;">
                            Security Code
                          </div>
                          <div style="font-size:36px;line-height:1;font-weight:800;letter-spacing:0.3em;color:${PRIMARY_DARK};font-family:'Courier New',Courier,monospace;padding-left:0.3em;">
                            ${code}
                          </div>
                          <p style="margin:16px 0 0;font-size:14px;line-height:1.6;color:${MUTED};">
                            This code expires in ${expiresIn}.
                          </p>
                        </td>
                      </tr>
                    </table>
                    <div style="padding:18px 20px;border-radius:16px;background:#f8fafc;border:1px solid ${BORDER};font-size:14px;line-height:1.7;color:${MUTED};">
                      ${footerNote}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td style="padding:0 36px 32px;font-size:12px;line-height:1.7;color:${MUTED};">
                    Sent by ${APP_NAME}. If you did not request this email, you can safely ignore it.
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>`;

    return html.trim();
};

export const getVerificationEmailTemplate = (otp) => {
    const title = "Verify your email address";
    return {
        subject: "Verify your AI Assistant account",
        text: `Verify your AI Assistant account.\n\nYour verification code is ${otp}.\nIt expires in 10 minutes.\n\nIf you did not create this account, you can ignore this email.`,
        html: buildEmailLayout({
            eyebrow: "Email Verification",
            title,
            intro: "Use the verification code below to confirm your email address and finish setting up your account.",
            code: otp,
            expiresIn: "10 minutes",
            footerNote: "Enter this code on the verification screen in the app. We never ask you to share this code with anyone."
        }),
    };
};

export const getResetPasswordEmailTemplate = (otp) => {
    const title = "Reset your password";
    return {
        subject: "Reset your AI Assistant password",
        text: `Reset your AI Assistant password.\n\nYour password reset code is ${otp}.\nIt expires in 15 minutes.\n\nIf you did not request a password reset, you can ignore this email.`,
        html: buildEmailLayout({
            eyebrow: "Password Reset",
            title,
            intro: "We received a request to reset your password. Use the code below to choose a new one securely.",
            code: otp,
            expiresIn: "15 minutes",
            footerNote: "For your security, only enter this code inside AI Assistant. If this request was not made by you, no further action is needed."
        }),
    };
};
