const nodemailer = require('nodemailer');
const env = require('../../../config/env');
const logger = require('../../../utils/logger');

/**
 * Dispatcher for Email messages over the configured SMTP provider.
 */
class EmailDispatcher {
  static async send({ recipientEmail, subject, htmlBody, textBody, logId }) {
    if (!recipientEmail) {
      throw new Error('Missing recipient email address');
    }

    const { host, port, secure, user, password, from } = env.smtp;
    if (!host || !from) {
      throw new Error('SMTP_HOST and SMTP_FROM must be configured to send email');
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      ...(user && password ? { auth: { user, pass: password } } : {}),
    });

    const result = await transporter.sendMail({
      from,
      to: recipientEmail,
      subject,
      ...(htmlBody ? { html: htmlBody } : {}),
      ...(textBody ? { text: textBody } : {}),
    });

    logger.info(`[Email Dispatcher] Email sent to ${recipientEmail} (LogID: ${logId})`);
    return { providerId: result.messageId, provider: 'smtp' };
  }
}

module.exports = EmailDispatcher;
