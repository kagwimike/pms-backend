const Joi = require('joi');

const password = Joi.string()
  .min(12)
  .max(72)
  .custom((value, helpers) => (
    Buffer.byteLength(value, 'utf8') <= 72 ? value : helpers.error('string.max')
  ))
  .required();

const register = {
  body: Joi.object().keys({
    email: Joi.string().trim().lowercase().required().email(),
    password,
    username: Joi.string().trim().min(3).max(50).pattern(/^[a-zA-Z0-9_]+$/).required(),
    role: Joi.string().valid('OWNER', 'TENANT', 'GUEST').required(),
    phone: Joi.string().trim().max(30).allow('', null),
    first_name: Joi.string().trim().max(100).allow(''),
    last_name: Joi.string().trim().max(100).allow(''),
    tenant_id_passport: Joi.string().trim().max(100).allow('', null),
  }),
};

const login = {
  body: Joi.object().keys({
    email: Joi.string().trim().lowercase().required().email(),
    password: Joi.string().required(),
  }),
};

const createInvitationSchema = Joi.object().keys({
  email: Joi.string().trim().lowercase().required().email(),
  username: Joi.string().trim().min(3).max(50).pattern(/^[a-zA-Z0-9_]+$/).required(),
  first_name: Joi.string().trim().min(1).max(100).required(),
  last_name: Joi.string().trim().max(100).allow(''),
  phone: Joi.string().trim().max(30).allow('', null),
  tenant_id_passport: Joi.string().trim().max(100).allow('', null),
  citizenship: Joi.string().trim().max(100).allow('', null),
  gender: Joi.string().valid('MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY'),
  role: Joi.string().valid('TENANT', 'CARETAKER', 'AGENT', 'VENDOR').required(),
});

const acceptInvitationSchema = Joi.object().keys({
  token: Joi.string().hex().length(64).required(),
  password,
});

module.exports = {
  register,
  login,
  createInvitationSchema,
  acceptInvitationSchema,
};
