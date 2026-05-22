const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePassword = (password) => {
  if (!password || password.length < 8 || password.length > 16) {
    return false;
  }
  const hasUppercase = /[A-Z]/.test(password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  return hasUppercase && hasSpecial;
};

const validateSignup = (req, res, next) => {
  const { name, email, password, address } = req.body;
  const errors = {};

  if (!name || name.trim().length < 20 || name.trim().length > 60) {
    errors.name = 'Name must be between 20 and 60 characters.';
  }

  if (!email || !validateEmail(email)) {
    errors.email = 'Please provide a valid email address.';
  }

  if (!password || !validatePassword(password)) {
    errors.password = 'Password must be 8-16 characters, including at least one uppercase letter and one special character.';
  }

  if (!address || address.trim().length > 400) {
    errors.address = 'Address is required and must not exceed 400 characters.';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = {};

  if (!email || !validateEmail(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  next();
};

const validatePasswordUpdate = (req, res, next) => {
  const { newPassword } = req.body;
  const errors = {};

  if (!newPassword || !validatePassword(newPassword)) {
    errors.newPassword = 'New password must be 8-16 characters, including at least one uppercase letter and one special character.';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  next();
};

const validateAdminUserAdd = (req, res, next) => {
  const { name, email, password, address, role } = req.body;
  const errors = {};

  if (!name || name.trim().length < 20 || name.trim().length > 60) {
    errors.name = 'Name must be between 20 and 60 characters.';
  }

  if (!email || !validateEmail(email)) {
    errors.email = 'Please provide a valid email address.';
  }

  if (!password || !validatePassword(password)) {
    errors.password = 'Password must be 8-16 characters, including at least one uppercase letter and one special character.';
  }

  if (!address || address.trim().length > 400) {
    errors.address = 'Address is required and must not exceed 400 characters.';
  }

  const validRoles = ['admin', 'user', 'store_owner'];
  if (!role || !validRoles.includes(role)) {
    errors.role = 'Please specify a valid role (admin, user, or store_owner).';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  next();
};

module.exports = {
  validateSignup,
  validateLogin,
  validatePasswordUpdate,
  validateAdminUserAdd,
};
