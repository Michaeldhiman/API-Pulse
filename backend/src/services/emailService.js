import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

class EmailService {
  constructor() {
    this.transporter = null;
    this.isConfigured = false;
    this.initTransporter();
  }

  initTransporter() {
    if (env.SMTP.HOST && env.SMTP.USER && env.SMTP.PASS) {
      try {
        this.transporter = nodemailer.createTransport({
          host: env.SMTP.HOST,
          port: env.SMTP.PORT,
          secure: env.SMTP.SECURE,
          auth: {
            user: env.SMTP.USER,
            pass: env.SMTP.PASS,
          },
        });
        this.isConfigured = true;
        logger.info('SMTP transporter configured successfully.');
      } catch (err) {
        logger.warn({ err: err.message }, 'Failed to initialize SMTP transporter. Falling back to mock email logger.');
        this.isConfigured = false;
      }
    } else {
      logger.info('No SMTP credentials configured. Email notifications will be logged to console in mock mode.');
      this.isConfigured = false;
    }
  }

  async sendEmail({ to, subject, html, text }) {
    if (!to) {
      logger.warn('Email recipient missing. Skipping notification.');
      return false;
    }

    if (this.isConfigured && this.transporter) {
      try {
        const info = await this.transporter.sendMail({
          from: env.SMTP.FROM,
          to,
          subject,
          text,
          html,
        });
        logger.info({ messageId: info.messageId, recipient: to, subject }, 'Email notification dispatched successfully.');
        return true;
      } catch (error) {
        logger.error({ err: error.message, recipient: to }, 'Failed to send email via SMTP transporter.');
        return false;
      }
    } else {
      // Mock logger mode
      logger.info({
        to,
        from: env.SMTP.FROM,
        subject,
        previewText: text || 'HTML email content',
      }, '?? [MOCK EMAIL ALERT DISPATCHED]');
      return true;
    }
  }

  async sendIncidentAlert({ userEmail, apiName, apiUrl, statusCode, reason, startedAt }) {
    const formattedDate = new Date(startedAt).toUTCString();
    const subject = `🚨 API Incident Detected: ${apiName} is DOWN`;
    const text = `Alert: ${apiName} (${apiUrl}) is currently DOWN.\nReason: ${reason || 'Health check failed'}\nStatus Code: ${statusCode || 'N/A'}\nDetected At: ${formattedDate}`;
    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background-color: #0f172a; color: #f8fafc; border-radius: 12px; border: 1px solid #334155;">
        <div style="display: flex; align-items: center; margin-bottom: 16px;">
          <span style="background-color: #ef4444; color: white; padding: 4px 12px; border-radius: 9999px; font-weight: bold; font-size: 14px;">DOWN</span>
          <h2 style="margin: 0 0 0 12px; font-size: 20px; color: #f8fafc;">Incident Alert: ${apiName}</h2>
        </div>
        <p style="color: #cbd5e1; font-size: 15px; line-height: 1.5;">
          Our monitoring system detected continuous health check failures for your registered API endpoint.
        </p>
        <div style="background-color: #1e293b; padding: 16px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ef4444;">
          <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
            <tr>
              <td style="padding: 6px 0; color: #94a3b8; width: 140px;">API Target:</td>
              <td style="padding: 6px 0; color: #f1f5f9; word-break: break-all;"><code>${apiUrl}</code></td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #94a3b8;">Status Code:</td>
              <td style="padding: 6px 0; color: #f87171; font-weight: bold;">${statusCode || 'No Response'}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #94a3b8;">Failure Reason:</td>
              <td style="padding: 6px 0; color: #f87171;">${reason || 'Health check expectation not met'}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #94a3b8;">Detected At:</td>
              <td style="padding: 6px 0; color: #f1f5f9;">${formattedDate}</td>
            </tr>
          </table>
        </div>
        <p style="color: #64748b; font-size: 13px; margin-top: 24px;">
          You will receive a recovery notification once the API returns to a healthy state.
        </p>
      </div>
    `;

    return this.sendEmail({ to: userEmail, subject, html, text });
  }

  async sendRecoveryAlert({ userEmail, apiName, apiUrl, startedAt, resolvedAt, downtimeMinutes }) {
    const formattedResolved = new Date(resolvedAt).toUTCString();
    const subject = `✅ API Recovered: ${apiName} is back UP`;
    const text = `Resolved: ${apiName} (${apiUrl}) has recovered and is back UP.\nDowntime Duration: ${downtimeMinutes} minutes\nRecovered At: ${formattedResolved}`;
    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background-color: #0f172a; color: #f8fafc; border-radius: 12px; border: 1px solid #334155;">
        <div style="display: flex; align-items: center; margin-bottom: 16px;">
          <span style="background-color: #10b981; color: white; padding: 4px 12px; border-radius: 9999px; font-weight: bold; font-size: 14px;">RECOVERED</span>
          <h2 style="margin: 0 0 0 12px; font-size: 20px; color: #f8fafc;">Service Restored: ${apiName}</h2>
        </div>
        <p style="color: #cbd5e1; font-size: 15px; line-height: 1.5;">
          The incident for <strong>${apiName}</strong> has been resolved. The endpoint is responding successfully to health checks.
        </p>
        <div style="background-color: #1e293b; padding: 16px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10b981;">
          <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
            <tr>
              <td style="padding: 6px 0; color: #94a3b8; width: 140px;">API Target:</td>
              <td style="padding: 6px 0; color: #f1f5f9; word-break: break-all;"><code>${apiUrl}</code></td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #94a3b8;">Total Downtime:</td>
              <td style="padding: 6px 0; color: #34d399; font-weight: bold;">${downtimeMinutes} min</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #94a3b8;">Recovered At:</td>
              <td style="padding: 6px 0; color: #f1f5f9;">${formattedResolved}</td>
            </tr>
          </table>
        </div>
        <p style="color: #64748b; font-size: 13px; margin-top: 24px;">
          Monitoring continues automatically.
        </p>
      </div>
    `;

    return this.sendEmail({ to: userEmail, subject, html, text });
  }

  async sendWelcomeEmail({ userEmail, userName }) {
    const displayName = userName || 'Developer';
    const subject = '🎉 Welcome to API Pulse — Your API Monitoring & Observability Platform';
    const text = `Welcome to API Pulse, ${displayName}!\n\nYour account has been successfully created. You can now register and monitor your APIs with real-time health checks, latency tracking, and instant downtime alerts.\n\nGet started: ${env.CLIENT_URL || 'http://localhost:5173'}/dashboard`;
    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 28px; background-color: #0d131f; color: #f8fafc; border-radius: 16px; border: 1px solid #1e293b; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.5);">
        <div style="display: flex; align-items: center; margin-bottom: 24px; border-bottom: 1px solid #1e293b; padding-bottom: 16px;">
          <div style="background: linear-gradient(135deg, #0284c7, #0ea5e9); padding: 8px 14px; border-radius: 8px; font-weight: bold; font-size: 16px; letter-spacing: 0.5px; color: white; display: inline-block;">
            📡 API PULSE
          </div>
        </div>

        <h1 style="font-size: 22px; font-weight: bold; color: #ffffff; margin-top: 0; margin-bottom: 12px;">
          Welcome to API Pulse, ${displayName}! 🚀
        </h1>

        <p style="color: #94a3b8; font-size: 15px; line-height: 1.6; margin-bottom: 20px;">
          Your account is active and ready to use. API Pulse is built to give you real-time visibility into your backend APIs, microservices, and webhooks.
        </p>

        <div style="background-color: #131d2e; border: 1px solid #1e293b; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
          <h3 style="color: #38bdf8; font-size: 14px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5px; margin-top: 0; margin-bottom: 14px;">
            What you can do right now:
          </h3>
          <ul style="color: #cbd5e1; font-size: 14px; line-height: 1.8; margin: 0; padding-left: 20px;">
            <li><strong>Register Monitored Endpoints:</strong> Set custom intervals (10s to 10m), timeouts, and HTTP methods.</li>
            <li><strong>Latency & Percentiles:</strong> Visualize P95, P99, and average response times over 24H, 7D, and 30D.</li>
            <li><strong>Downtime Alerts:</strong> Configure failure thresholds to receive automated email notifications when outages occur.</li>
            <li><strong>Live Telemetry Logs:</strong> Inspect every response status code, header, and error message in real time.</li>
          </ul>
        </div>

        <div style="text-align: center; margin: 30px 0;">
          <a href="${env.CLIENT_URL || 'http://localhost:5173'}/dashboard" 
             style="background: linear-gradient(135deg, #0284c7, #38bdf8); color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 8px; font-weight: bold; font-size: 14px; display: inline-block; box-shadow: 0 4px 14px 0 rgba(2, 132, 199, 0.39);">
            Open Dashboard →
          </a>
        </div>

        <p style="color: #64748b; font-size: 12px; text-align: center; margin-top: 32px; border-top: 1px solid #1e293b; pt-16px; padding-top: 16px;">
          Have questions or feedback? Simply reply to this email.<br/>
          © 2026 API Pulse. All rights reserved.
        </p>
      </div>
    `;

    return this.sendEmail({ to: userEmail, subject, html, text });
  }
}

export const emailService = new EmailService();
