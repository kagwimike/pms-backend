const crypto = require('crypto');
const { Op } = require('sequelize');
const { sequelize } = require('../config/db');
const User = require('../models/User');
const UserInvitation = require('../models/UserInvitation');
const ApiError = require('../utils/ApiError');
const env = require('../config/env');
const EmailDispatcher = require('./communication/dispatchers/email');

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

const createInvitation = async ({ email, username, first_name, last_name, phone, tenant_id_passport, citizenship, gender, role, invitedBy }) => {
  if (!env.frontendBaseUrl) {
    throw new ApiError(503, 'FRONTEND_BASE_URL must be configured before invitations can be sent');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const [existingEmail, existingUsername] = await Promise.all([
    User.findOne({ where: { email: normalizedEmail } }),
    User.findOne({ where: { username } }),
  ]);
  if (existingEmail || existingUsername) {
    throw new ApiError(409, 'An account already exists with that email or username');
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const invitation = await UserInvitation.create({
    email: normalizedEmail,
    username,
    first_name,
    last_name: last_name || '',
    phone: phone || null,
    tenant_id_passport: tenant_id_passport || null,
    citizenship: citizenship || null,
    gender: gender || null,
    role,
    token_hash: hashToken(rawToken),
    invited_by: invitedBy,
    expires_at: new Date(Date.now() + 48 * 60 * 60 * 1000),
  });

  const invitationUrl = `${env.frontendBaseUrl.replace(/\/+$/, '')}/#/accept-invitation?token=${encodeURIComponent(rawToken)}`;
  try {
    await EmailDispatcher.send({
      recipientEmail: normalizedEmail,
      subject: 'You are invited to PMS Pro',
      textBody: `Hello ${first_name},\n\nYou have been invited to PMS Pro. Set your password using this one-time link (expires in 48 hours):\n${invitationUrl}\n\nIf you were not expecting this invitation, you can ignore this email.`,
      htmlBody: `<p>Hello ${escapeHtml(first_name)},</p><p>You have been invited to PMS Pro.</p><p><a href="${escapeHtml(invitationUrl)}">Set your password</a></p><p>This one-time link expires in 48 hours. If you were not expecting this invitation, you can ignore this email.</p>`,
      logId: `ACCOUNT-INVITE-${invitation.id}`,
    });
  } catch (error) {
    await invitation.destroy();
    throw new ApiError(503, 'Invitation email could not be delivered. Check SMTP configuration and try again.');
  }
};

const acceptInvitation = async ({ token, password }) => {
  const invitation = await UserInvitation.findOne({
    where: {
      token_hash: hashToken(token),
      accepted_at: null,
      expires_at: { [Op.gt]: new Date() },
    },
  });
  if (!invitation) {
    throw new ApiError(400, 'This invitation is invalid, expired, or already used');
  }

  return sequelize.transaction(async (transaction) => {
    const lockedInvitation = await UserInvitation.findByPk(invitation.id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!lockedInvitation || lockedInvitation.accepted_at || lockedInvitation.expires_at <= new Date()) {
      throw new ApiError(400, 'This invitation is invalid, expired, or already used');
    }

    const [existingEmail, existingUsername] = await Promise.all([
      User.findOne({ where: { email: lockedInvitation.email }, transaction }),
      User.findOne({ where: { username: lockedInvitation.username }, transaction }),
    ]);
    if (existingEmail || existingUsername) {
      throw new ApiError(409, 'An account already exists with this invitation');
    }

    const user = await User.create({
      email: lockedInvitation.email,
      username: lockedInvitation.username,
      first_name: lockedInvitation.first_name,
      last_name: lockedInvitation.last_name,
      phone: lockedInvitation.phone,
      tenant_id_passport: lockedInvitation.tenant_id_passport,
      citizenship: lockedInvitation.citizenship,
      gender: lockedInvitation.gender,
      role: lockedInvitation.role,
      password,
      is_verified: true,
    }, { transaction });
    lockedInvitation.accepted_at = new Date();
    await lockedInvitation.save({ transaction });
    return user;
  });
};

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}[character]));

module.exports = { createInvitation, acceptInvitation };
