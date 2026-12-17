const express = require('express');
const authController = require('../controllers/auth.controller');
const invitationController = require('../controllers/invitation.controller');
const authValidator = require('../validators/auth.validator');
const { auth, authorize } = require('../middleware/auth.middleware');
const { errorResponse } = require('../utils/formatResponse');

const router = express.Router();

const validateBody = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });
  if (error) {
    return errorResponse(res, error.details[0].message, 400);
  }
  req.body = value;
  return next();
};

router.post('/register', validateBody(authValidator.register.body), authController.register);
router.post('/login', validateBody(authValidator.login.body), authController.login);
router.post('/google', authController.googleSignIn);
router.post('/logout', authController.logout);
router.post('/invitations', auth, authorize('OWNER', 'ADMIN'), invitationController.create);
router.post('/accept-invitation', invitationController.accept);

module.exports = router;
