const APP_NAME = "AI Assistant";
const PRIMARY = "#7c3aed";
const PRIMARY_DARK = "#4f46e5";
const SURFACE = "#ffffff";
const BACKGROUND = "#f6f5ff";
const TEXT = "#0f172a";
const MUTED = "#64748b";
const BORDER = "#e6e2ff";

const getLogoMarkup = () => `
  <table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 0 18px;">
    <tr>
      <td style="vertical-align:middle;">
        <div style="width:56px;height:56px;border-radius:18px;background:linear-gradient(135deg, #8b5cf6, #4f46e5);text-align:center;line-height:56px;font-size:22px;font-weight:800;color:#ffffff;letter-spacing:0.04em;box-shadow:0 12px 24px rgba(79, 70, 229, 0.28);">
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

const buildEmailLayout = ({ eyebrow, title, intro, code, expiresIn, footerNote, bodyContent, footerText, headerMessage }) => {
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
                    <div style="display:inline-block;padding:8px 12px;border-radius:999px;background:rgba(255,255,255,0.18);color:#f5f3ff;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;">
                      ${eyebrow}
                    </div>
                    <p style="margin:16px 0 0;color:rgba(255,255,255,0.9);font-size:15px;line-height:1.7;">
                      ${headerMessage || 'Secure access for your learning workspace.'}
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
                    ${bodyContent || `
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 24px;">
                      <tr>
                        <td style="border:1px solid ${BORDER};border-radius:20px;background:#faf8ff;padding:24px;text-align:center;">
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
                    `}
                    <div style="padding:18px 20px;border-radius:16px;background:#f8f7ff;border:1px solid ${BORDER};font-size:14px;line-height:1.7;color:${MUTED};">
                      ${footerNote}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td style="padding:0 36px 32px;font-size:12px;line-height:1.7;color:${MUTED};">
                    ${footerText || `Sent by ${APP_NAME}. If you did not request this email, you can safely ignore it.`}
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

const escapeHtml = (value = '') =>
    String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

const formatFeedbackParagraphs = (message) =>
    escapeHtml(message)
        .split(/\r?\n\r?\n/)
        .map((paragraph) => `<p style="margin:0 0 14px;font-size:15px;line-height:1.8;color:${TEXT};">${paragraph.replace(/\r?\n/g, '<br />')}</p>`)
        .join('');

export const getAdminFeedbackEmailTemplate = ({ adminName, userName, subject, message, learning = {} }) => {
    const safeAdminName = escapeHtml(adminName || 'The admin');
    const safeUserName = escapeHtml(userName || 'there');
    const safeSubject = escapeHtml(subject || 'Feedback on your learning progress');
    const overview = learning.overview || {};
    const masteryScore = Number(overview.masteryScore) || 0;
    const completedQuizzes = Number(overview.completedQuizzes) || 0;
    const totalDocuments = Number(overview.totalDocuments) || 0;

    return {
        subject: `Feedback from admin: ${subject}`,
        text: `Hi ${userName},\n\n${message}\n\nCurrent snapshot:\n- Mastery score: ${masteryScore}%\n- Completed quizzes: ${completedQuizzes}\n- Documents studied: ${totalDocuments}\n\nSent by ${adminName} from ${APP_NAME}.`,
        html: buildEmailLayout({
            eyebrow: 'Admin Feedback',
            title: safeSubject,
            intro: `Hi ${safeUserName}, your admin shared feedback after reviewing your learning progress.`,
            bodyContent: `
              <div style="margin:0 0 24px;padding:24px;border:1px solid ${BORDER};border-radius:20px;background:#ffffff;">
                ${formatFeedbackParagraphs(message)}
              </div>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 24px;">
                <tr>
                  <td style="padding:0 8px 0 0;">
                    <div style="border:1px solid ${BORDER};border-radius:18px;background:#faf8ff;padding:18px 20px;">
                      <div style="font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:${MUTED};margin-bottom:8px;">Mastery score</div>
                      <div style="font-size:28px;font-weight:800;color:${PRIMARY_DARK};">${masteryScore}%</div>
                    </div>
                  </td>
                  <td style="padding:0 0 0 8px;">
                    <div style="border:1px solid ${BORDER};border-radius:18px;background:#f8f7ff;padding:18px 20px;">
                      <div style="font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:${MUTED};margin-bottom:8px;">Completed quizzes</div>
                      <div style="font-size:28px;font-weight:800;color:${TEXT};">${completedQuizzes}</div>
                    </div>
                  </td>
                </tr>
              </table>
            `,
            footerNote: `${safeAdminName} reviewed your progress across ${totalDocuments} document${totalDocuments === 1 ? '' : 's'}. Keep going, you're building momentum.`,
            footerText: `Sent by ${APP_NAME} on behalf of ${safeAdminName}.`,
        }),
    };
};

export const getExamReminderEmailTemplate = (userName, subject, date, time) => {
    const safeUserName = escapeHtml(userName || 'Student');
    const safeSubject = escapeHtml(subject || 'your upcoming exam');
    
    // Format the date for reading
    const parsedDate = new Date(date);
    const dateStr = isNaN(parsedDate.getTime()) ? date : parsedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    const timeStr = time ? `at ${time}` : '';

    return {
        subject: `Reminder: ${subject} exam tomorrow!`,
        text: `Hi ${safeUserName},\n\nJust a quick reminder that your exam for ${safeSubject} is scheduled for tomorrow, ${dateStr} ${timeStr}.\n\nDon't forget to review your materials on the platform!\n\nGood luck!`,
        html: buildEmailLayout({
            eyebrow: '🔔 EXAM REMINDER',
            title: `Your exam is tomorrow!`,
            intro: `Hi <strong>${safeUserName}</strong>, this is an automated reminder that your <strong>${safeSubject}</strong> exam is scheduled for tomorrow.`,
            headerMessage: 'Stay prepared and conquer your upcoming exams.',
            bodyContent: `
              <div style="margin:0 0 24px;padding:32px;border:none;border-radius:24px;background:linear-gradient(145deg, #f8faff, #f1f5ff);box-shadow:inset 0 2px 4px rgba(255,255,255,0.8), 0 8px 24px rgba(79, 70, 229, 0.04);text-align:center;">
                
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:24px;">
                  <tr>
                    <td align="center">
                      <div style="width:64px;height:64px;background:linear-gradient(135deg, #f59e0b, #f97316);border-radius:20px;display:inline-block;line-height:64px;box-shadow:0 12px 24px rgba(245, 158, 11, 0.25);">
                        <span style="font-size:32px;vertical-align:middle;color:white;">📅</span>
                      </div>
                    </td>
                  </tr>
                </table>

                <div style="font-size:13px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:#818cf8;margin-bottom:8px;">Exam Date</div>
                <div style="font-size:28px;font-weight:900;color:#1e293b;margin-bottom:20px;letter-spacing:-0.02em;">${dateStr}</div>
                ${time ? `
                <div style="width:40px;height:2px;background:#e2e8f0;margin:0 auto 20px;"></div>
                <div style="font-size:13px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:#818cf8;margin-bottom:8px;">Exam Time</div>
                <div style="font-size:24px;font-weight:800;color:#334155;">${time}</div>
                ` : ''}
              </div>
              <div style="background:#fff7ed;border-left:4px solid #f59e0b;padding:16px 20px;border-radius:0 12px 12px 0;margin:0 0 16px;">
                <p style="margin:0;font-size:15px;line-height:1.6;color:#9a3412;font-weight:500;">
                  <strong>Pro Tip:</strong> Ensure you are fully prepared. Take a moment today to review your summaries, run through flashcards, and complete practice quizzes.
                </p>
              </div>
            `,
            footerNote: `We wish you the best of luck on your exam! You've got this.`,
            footerText: `Sent by ${APP_NAME} to help you stay on track.`,
        }),
    };
};

