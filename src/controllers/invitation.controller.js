const { successResponse, errorResponse } = require('../utils/formatResponse');
const invitationService = require('../services/invitation.service');
const { createInvitationSchema, acceptInvitationSchema } = require('../validators/auth.validator');

const validate = (schema, input) => {
  const { error, value } = schema.validate(input, {
    abortEarly: false,
    stripUnknown: true,
  });
  if (error) {
    throw error;
  }
  return value;
};

const create = async (req, res) => {
  try {
    const data = validate(createInvitationSchema, req.body);
    await invitationService.createInvitation({
      ...data,
      invitedBy: req.user.id,
    });
    return successResponse(res, null, 'Invitation email sent', 201);
  } catch (error) {
    const statusCode = error.statusCode || (error.isJoi ? 400 : 500);
    return errorResponse(res, error.isJoi ? error.details[0].message : error.message, statusCode);
  }
};

const accept = async (req, res) => {
  try {
    const data = validate(acceptInvitationSchema, req.body);
    const user = await invitationService.acceptInvitation(data);
    return successResponse(res, {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    }, 'Invitation accepted. You can now sign in.');
  } catch (error) {
    const statusCode = error.statusCode || (error.isJoi ? 400 : 500);
    return errorResponse(res, error.isJoi ? error.details[0].message : error.message, statusCode);
  }
};

module.exports = { create, accept };
