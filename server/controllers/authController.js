const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const dbStore = require('../services/dbStore');

const JWT_SECRET = process.env.JWT_SECRET || 'attendx_super_secret_jwt_key_2026_prod';

exports.login = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }

  const user = dbStore.findUserByEmail(email);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User with this email was not found.' });
  }

  const isMatch = bcrypt.compareSync(password, user.password);
  if (!isMatch) {
    return res.status(401).json({ success: false, message: 'Invalid password credentials.' });
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  const { password: _, ...userWithoutPassword } = user;

  res.json({
    success: true,
    message: 'Login successful',
    token,
    user: userWithoutPassword
  });
};

exports.signup = (req, res) => {
  const { name, email, password, role, department, rollNumber } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ success: false, message: 'Name, email, password, and role are required.' });
  }

  const existing = dbStore.findUserByEmail(email);
  if (existing) {
    return res.status(400).json({ success: false, message: 'User with this email already exists.' });
  }

  const salt = bcrypt.genSaltSync(10);
  const hashedPassword = bcrypt.hashSync(password, salt);

  const newUser = dbStore.addUser({
    name,
    email,
    password: hashedPassword,
    role,
    department: department || 'Computer Science',
    rollNumber: rollNumber || `STD-${Math.floor(1000 + Math.random() * 9000)}`
  });

  const token = jwt.sign(
    { id: newUser.id, email: newUser.email, role: newUser.role, name: newUser.name },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  const { password: _, ...userWithoutPassword } = newUser;

  res.status(201).json({
    success: true,
    message: 'Account created successfully!',
    token,
    user: userWithoutPassword
  });
};

exports.getCurrentUser = (req, res) => {
  const user = dbStore.findUserById(req.user.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }
  const { password, ...userWithoutPassword } = user;
  res.json({ success: true, user: userWithoutPassword });
};
