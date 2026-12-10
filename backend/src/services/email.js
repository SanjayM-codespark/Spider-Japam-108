const nodemailer = require("nodemailer");
const { getAppConfig, onAppConfigChange } = require("./appConfig");

// SMTP settings and the app URL are managed in the admin panel (settings
// table). The transporter is rebuilt whenever those settings change.
let transporter = null;
onAppConfigChange(() => {
    transporter = null;
});

function getTransporter() {
    const config = getAppConfig();
    if (!config) return null;
    const { smtpHost, smtpPort, smtpUser, smtpPass } = config;
    if (!transporter && smtpHost && smtpUser && smtpPass) {
        transporter = nodemailer.createTransport({
            host: smtpHost,
            port: smtpPort,
            secure: smtpPort === 465,
            auth: {
                user: smtpUser,
                pass: smtpPass,
            },
        });
    }
    return transporter;
}

function appUrl() {
    const config = getAppConfig();
    if (config && config.appUrl) return config.appUrl;
    const basePath = (process.env.BASE_PATH || "/").trim();
    return `http://localhost:5173${basePath}`.replace(/\/+$/, "");
}

/**
 * Sends an email using the configured SMTP transport.
 * Returns { success: boolean, error?: string }.
 */
async function sendEmail({ to, subject, html, text }) {
    const t = getTransporter();
    if (!t) {
        return { success: false, error: "SMTP not configured" };
    }

    try {
        await t.sendMail({
            from: getAppConfig().smtpFrom || getAppConfig().smtpUser,
            to,
            subject,
            text,
            html,
        });
        return { success: true };
    } catch (err) {
        console.error("Email send error:", err);
        return { success: false, error: err.message };
    }
}

/**
 * Sends a password reset email with a token link.
 * The link points to the web reset password page.
 */
async function sendPasswordResetEmail(email, token, name) {
    const resetLink = `${appUrl()}/reset-password?token=${token}`;

    const subject = "Reset your Japam108 password";
    const text = `Hi ${name || ""},\n\nYou requested a password reset for your Japam108 account.\n\nClick the link below to reset your password:\n${resetLink}\n\nThis link expires in 1 hour.\n\nIf you didn't request this, please ignore this email.\n\n— The Japam108 Team`;
    const html = `
        <div style="font-family: Montserrat, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h2 style="color: #2c3e50;">Reset your Japam108 password</h2>
            <p>Hi ${name || ""},</p>
            <p>You requested a password reset for your Japam108 account.</p>
            <p>
                <a href="${resetLink}" style="display: inline-block; padding: 12px 24px; background-color: #e67e22; color: white; text-decoration: none; border-radius: 4px;">
                    Reset Password
                </a>
            </p>
            <p>Or copy this link: <a href="${resetLink}">${resetLink}</a></p>
            <p>This link expires in 1 hour.</p>
            <p>If you didn't request this, please ignore this email.</p>
            <hr style="margin: 20px 0; border: none; border-top: 1px solid #eee;">
            <p style="color: #7f8c8d; font-size: 12px;">— The Japam108 Team</p>
        </div>
    `;

    return sendEmail({ to: email, subject, text, html });
}

module.exports = { sendEmail, sendPasswordResetEmail };